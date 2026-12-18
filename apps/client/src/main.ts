import * as THREE from 'three/webgpu';
import { Character } from './character/Character';
import { FishingLine } from './character/FishingLine';
import { DEFAULT_LOOK, randomLook } from './character/look';
import { Overlay } from './debug/Overlay';
import { Keys } from './input/Keys';
import { CAMERA_PITCH, CameraRig } from './render/CameraRig';
import { PixelPipeline } from './render/PixelPipeline';
import { PAD } from './render/resolution';
import { Sun } from './render/Sun';
import { buildDockScene } from './scene/dockScene';
import { formatHour } from './sky/dayCycle';
import { Sky } from './sky/Sky';
import { createRandom } from './util/random';
import { Water } from './water/Water';

const WALK_SPEED = 3.2;
/** How quickly the character turns to face the way it walks. */
const TURN_RATE = 14;
/** How far out a cast lands, in metres. */
const CAST_DISTANCE = 6;
/** Seconds between the stand-in fish splashes that show off ripples. */
const SPLASH_EVERY = 1.7;
/** How much faster the day runs while T is held. */
const FAST_FORWARD = 60;
const STEP_RATES = [6, 8, 12] as const;

async function start(): Promise<void> {
  const params = new URLSearchParams(window.location.search);

  const { scene, lanterns } = buildDockScene();
  const character = new Character(DEFAULT_LOOK);
  const player = character.root;
  player.position.set(2, 0.8, 12);
  scene.add(player);

  const line = new FishingLine();
  scene.add(line.object);

  const water = new Water();
  water.setCameraPitch(CAMERA_PITCH);
  scene.add(water.mesh);

  const rig = new CameraRig();
  const sun = new Sun(scene);
  const pipeline = new PixelPipeline(scene, rig.camera, { forceWebGL: params.has('gl') });
  const sky = new Sky(scene, sun, pipeline, water, lanterns);
  const startHour = Number(params.get('hour'));
  if (params.has('hour') && Number.isFinite(startHour)) sky.setHour(startHour);
  await pipeline.init();
  document.body.prepend(pipeline.canvas);

  const overlayElement = document.getElementById('overlay');
  if (!overlayElement) throw new Error('Missing #overlay element');
  const overlay = new Overlay(overlayElement);
  const keys = new Keys();

  let sizeText = '';
  let clockText = '';
  let notice = '';
  let noticeUntil = 0;
  const showInfo = (): void => {
    const animation = character.stepped ? `stepped ${character.stepsPerSecond}/s` : 'smooth';
    overlay.setInfo(
      `${sizeText}\n` +
        `Time ${clockText}   Animation ${animation}\n` +
        'WASD move  Q/E turn camera  Space cast or reel\n' +
        'C new look  M smooth/stepped  N step rate\n' +
        `[ ] change hour  P pause time  hold T fast${notice ? `\n${notice}` : ''}`,
    );
  };

  const resize = (): void => {
    const size = pipeline.resize(window.innerWidth, window.innerHeight, window.devicePixelRatio);
    rig.setViewSize(size.width, size.height);
    water.setPictureSize(size.width, size.height);
    sizeText = `${pipeline.backendName}  picture ${size.width - PAD * 2}x${size.height - PAD * 2}  scale x${size.scale}`;
    showInfo();
  };
  window.addEventListener('resize', resize);
  resize();

  // Development only: lets tests drive the scene from the console.
  if (import.meta.env.DEV) {
    Object.assign(window, { fishly: { player, character, line, rig, pipeline, water, sky } });
  }

  const forward = new THREE.Vector3();
  const right = new THREE.Vector3();
  const move = new THREE.Vector3();
  const rodTip = new THREE.Vector3();
  const castTarget = new THREE.Vector3();
  const timer = new THREE.Timer();
  const lookRandom = createRandom(Date.now());
  const raycaster = new THREE.Raycaster();
  const down = new THREE.Vector3(0, -1, 0);
  let facing = 0;
  let seconds = 0;
  let nextSplash = SPLASH_EVERY;

  /** True if there is open water at a spot, rather than land or the dock. */
  const isOpenWater = (x: number, z: number): boolean => {
    raycaster.set(castTarget.set(x, 40, z), down);
    const solid = scene.children.filter(
      (child) => child !== water.mesh && child !== player && child !== line.object,
    );
    const hit = raycaster.intersectObjects(solid, true)[0];
    return !hit || hit.point.y < -0.05;
  };

  character.onRelease = () => {
    character.rodTip(rodTip);
    line.cast(
      rodTip,
      player.position.x + Math.sin(facing) * CAST_DISTANCE,
      player.position.z + Math.cos(facing) * CAST_DISTANCE,
    );
  };
  line.onLand = (x, z) => water.addRipple(x, z);
  line.onStowed = () => character.finishFishing();

  const reelIn = (): void => {
    character.startReel();
    if (line.state === 'stowed') character.finishFishing();
    else line.reel();
  };

  pipeline.renderer.setAnimationLoop(() => {
    timer.update();
    const delta = Math.min(timer.getDelta(), 0.1);
    seconds = timer.getElapsed();

    if (keys.wasPressed('KeyQ')) rig.turn(-1);
    if (keys.wasPressed('KeyE')) rig.turn(1);

    rig.forward(forward);
    rig.rightward(right);
    move.set(0, 0, 0);
    if (keys.isHeld('KeyW')) move.add(forward);
    if (keys.isHeld('KeyS')) move.sub(forward);
    if (keys.isHeld('KeyD')) move.add(right);
    if (keys.isHeld('KeyA')) move.sub(right);
    const wantsToMove = move.lengthSq() > 0;

    // --- Casting and reeling ---
    if (keys.wasPressed('Space')) {
      if (character.action === 'free') {
        const x = player.position.x + Math.sin(facing) * CAST_DISTANCE;
        const z = player.position.z + Math.cos(facing) * CAST_DISTANCE;
        if (isOpenWater(x, z)) {
          character.startCast();
        } else {
          notice = 'Face open water to cast';
          noticeUntil = seconds + 2;
          showInfo();
        }
      } else {
        reelIn();
      }
    }
    // Walking away reels the line in first.
    if (wantsToMove && (character.action === 'fishing' || character.action === 'casting')) reelIn();
    if (notice && seconds > noticeUntil) {
      notice = '';
      showInfo();
    }

    // --- Walking ---
    let moved = 0;
    if (wantsToMove && character.action === 'free') {
      move.normalize();
      moved = WALK_SPEED * delta;
      player.position.addScaledVector(move, moved);
      const wanted = Math.atan2(move.x, move.z);
      const turn = Math.atan2(Math.sin(wanted - facing), Math.cos(wanted - facing));
      facing += turn * Math.min(1, delta * TURN_RATE);
      player.rotation.y = facing;
    }

    // --- Look and animation style ---
    if (keys.wasPressed('KeyC')) character.setLook(randomLook(lookRandom));
    if (keys.wasPressed('KeyM')) {
      character.stepped = !character.stepped;
      showInfo();
    }
    if (keys.wasPressed('KeyN')) {
      const index = STEP_RATES.indexOf(character.stepsPerSecond as (typeof STEP_RATES)[number]);
      character.stepsPerSecond = STEP_RATES[(index + 1) % STEP_RATES.length] ?? 8;
      showInfo();
    }
    character.update(delta, seconds, moved);
    line.update(delta, seconds, character.rodTip(rodTip));

    // --- Time of day ---
    if (keys.wasPressed('BracketLeft')) sky.setHour(sky.hour - 1);
    if (keys.wasPressed('BracketRight')) sky.setHour(sky.hour + 1);
    if (keys.wasPressed('KeyP')) sky.paused = !sky.paused;
    sky.speed = keys.isHeld('KeyT') ? FAST_FORWARD : 1;
    sky.update(delta, seconds);
    const clock = `${formatHour(sky.hour)}${sky.paused ? ' (paused)' : ''}`;
    if (clock !== clockText) {
      clockText = clock;
      showInfo();
    }

    // --- Water ---
    if (keys.wasPressed('KeyR')) water.addRipple(player.position.x, player.position.z);
    if (seconds >= nextSplash) {
      nextSplash = seconds + SPLASH_EVERY;
      const angle = seconds * 2.4;
      const distance = 6 + ((seconds * 7.3) % 9);
      water.addRipple(2 + Math.cos(angle) * distance, 20 + Math.sin(angle) * distance);
    }

    rig.focus.copy(player.position);
    rig.update(delta);
    sun.update(rig.focus);
    water.update(rig.focus, seconds);
    pipeline.render(rig.offset);

    overlay.frame(delta);
    keys.endFrame();
  });
}

start().catch((error: unknown) => {
  console.error(error);
  const overlay = document.getElementById('overlay');
  if (overlay) overlay.textContent = `Could not start: ${String(error)}`;
});
