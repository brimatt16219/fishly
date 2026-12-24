import * as THREE from 'three/webgpu';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { captureSprite } from './capture';

describe('a small picture of a model', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('is drawn without the layers of the world, which are there again afterwards', async () => {
    vi.stubGlobal('ImageData', class {});
    const world = { layers: 3 };
    const target = new THREE.RenderTarget(64, 64);
    let [outputs, into]: [unknown, unknown] = [world, null];
    const drawn: unknown[] = [];
    const renderer = {
      backend: { isWebGPUBackend: true },
      getMRT: () => outputs,
      setMRT: (to: unknown) => {
        outputs = to;
      },
      getRenderTarget: () => into,
      setRenderTarget: (to: unknown) => {
        into = to;
      },
      getClearAlpha: () => 1,
      getClearColor: () => {},
      setClearColor: () => {},
      render: () => drawn.push([outputs, into]),
      readRenderTargetPixelsAsync: async () => new Uint8Array(64 * 64 * 4),
    } as unknown as THREE.WebGPURenderer;
    await captureSprite(renderer, new THREE.Scene(), new THREE.Camera(), target);
    expect(drawn).toEqual([[null, target]]);
    expect([outputs, into]).toEqual([world, null]);
  });
});
