import * as THREE from 'three/webgpu';
import { Overlay } from './debug/Overlay';
import { Keys } from './input/Keys';
import { CameraRig } from './render/CameraRig';
import { PixelPipeline } from './render/PixelPipeline';
import { PAD } from './render/resolution';
import { Sun } from './render/Sun';
import { buildDockScene, buildPlayer } from './scene/dockScene';

const WALK_SPEED = 4;

async function start(): Promise<void> {
  const params = new URLSearchParams(window.location.search);

  const scene = buildDockScene();
  const player = buildPlayer();
  player.position.set(2, 0.8, 12);
  scene.add(player);

  const rig = new CameraRig();
  const sun = new Sun(scene);
  const pipeline = new PixelPipeline(scene, rig.camera, { forceWebGL: params.has('gl') });
  await pipeline.init();
  document.body.prepend(pipeline.canvas);

  const overlayElement = document.getElementById('overlay');
  if (!overlayElement) throw new Error('Missing #overlay element');
  const overlay = new Overlay(overlayElement);
  const keys = new Keys();

  const resize = (): void => {
    const size = pipeline.resize(window.innerWidth, window.innerHeight, window.devicePixelRatio);
    rig.setViewSize(size.width, size.height);
    overlay.setInfo(
      `${pipeline.backendName}  picture ${size.width - PAD * 2}x${size.height - PAD * 2}  scale x${size.scale}\n` +
        'WASD move  Q/E turn camera',
    );
  };
  window.addEventListener('resize', resize);
  resize();

  // Development only: lets tests move the player and turn the camera from the console.
  if (import.meta.env.DEV) {
    Object.assign(window, { fishly: { player, rig, pipeline } });
  }

  const forward = new THREE.Vector3();
  const right = new THREE.Vector3();
  const move = new THREE.Vector3();
  const timer = new THREE.Timer();

  pipeline.renderer.setAnimationLoop(() => {
    timer.update();
    const delta = Math.min(timer.getDelta(), 0.1);

    if (keys.wasPressed('KeyQ')) rig.turn(-1);
    if (keys.wasPressed('KeyE')) rig.turn(1);

    rig.forward(forward);
    rig.rightward(right);
    move.set(0, 0, 0);
    if (keys.isHeld('KeyW')) move.add(forward);
    if (keys.isHeld('KeyS')) move.sub(forward);
    if (keys.isHeld('KeyD')) move.add(right);
    if (keys.isHeld('KeyA')) move.sub(right);
    if (move.lengthSq() > 0) {
      move.normalize();
      player.position.addScaledVector(move, WALK_SPEED * delta);
      player.rotation.y = Math.atan2(move.x, move.z);
    }

    rig.focus.copy(player.position);
    rig.update(delta);
    sun.update(rig.focus);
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
