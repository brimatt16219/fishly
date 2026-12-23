/**
 * Model files as they travel. A model file is plain numbers and shrinks to about
 * a ninth, but hosts do not know the kind of file and send it as it is. So the
 * build (`vite.config.ts`) puts a packed copy beside each, under a name that no
 * host does anything to, and the page unpacks it. A browser that cannot, and
 * the development server, use the plain file.
 */

/** What the name of a packed copy ends in, after that of the plain file. */
export const PACKED = '.packed';

/** Fetches a model file, the packed copy if there is one that this browser can open. */
export async function fetchModelFile(url: string, packed: boolean): Promise<ArrayBuffer> {
  if (packed && typeof DecompressionStream !== 'undefined') {
    const response = await fetch(url + PACKED);
    if (response.ok && response.body) {
      const plain = response.body.pipeThrough(new DecompressionStream('gzip'));
      return new Response(plain).arrayBuffer();
    }
  }
  const response = await fetch(url);
  if (!response.ok) throw new Error(`The model file ${url} did not come: ${response.status}`);
  return response.arrayBuffer();
}
