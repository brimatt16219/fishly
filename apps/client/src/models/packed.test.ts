import { gzipSync } from 'node:zlib';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchModelFile, PACKED } from './packed';

const plain = new Uint8Array(5000).fill(7);
/** A host with these files, that answers everything else with "not found". */
function host(files: Record<string, Uint8Array>): string[] {
  const asked: string[] = [];
  vi.stubGlobal('fetch', async (url: string) => {
    asked.push(url);
    const file = files[url];
    return file ? new Response(new Uint8Array(file)) : new Response('', { status: 404 });
  });
  return asked;
}
afterEach(() => vi.unstubAllGlobals());

describe('a model file', () => {
  it('comes packed and is the same once opened', async () => {
    const asked = host({ [`a.glb${PACKED}`]: gzipSync(plain) });
    expect(new Uint8Array(await fetchModelFile('a.glb', true))).toEqual(plain);
    expect(asked).toEqual([`a.glb${PACKED}`]);
  });

  it('comes plain where there is no packed copy, or no way to open one', async () => {
    const asked = host({ 'a.glb': plain });
    expect(new Uint8Array(await fetchModelFile('a.glb', true))).toEqual(plain);
    expect(new Uint8Array(await fetchModelFile('a.glb', false))).toEqual(plain);
    expect(asked).toEqual([`a.glb${PACKED}`, 'a.glb', 'a.glb']);
    vi.stubGlobal('DecompressionStream', undefined);
    expect(new Uint8Array(await fetchModelFile('a.glb', true))).toEqual(plain);
  });

  it('says so if it does not come at all', async () => {
    host({});
    await expect(fetchModelFile('a.glb', true)).rejects.toThrow('did not come');
  });
});
