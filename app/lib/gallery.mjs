const types = new Map([['mascot.webp','image/webp'], ['poster.webp','image/webp'], ['party.mp4','video/mp4']]);

// Only the three bounded web derivatives (largest 2.4 MB), never arbitrary R2 keys.
export async function galleryResponse(role, file, bucket, range) {
  const headers = new Headers({'Cache-Control':'private, no-store', 'X-Content-Type-Options':'nosniff'});
  const empty = status => new Response(null, {status, headers});
  if (role !== 'admin') return empty(403);
  if (!types.has(file)) return empty(404);
  try {
    const item = await bucket.get('private/end-of-year/' + file);
    if (!item) return empty(404);
    const data = await item.arrayBuffer();
    const size = data.byteLength;
    headers.set('Content-Type', types.get(file));
    headers.set('Accept-Ranges', 'bytes');
    const match = /^bytes=(\d*)-(\d*)$/.exec(range || '');
    if (match && (match[1] || match[2])) {
      const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
      const end = match[1] && match[2] ? Math.min(Number(match[2]), size-1) : size-1;
      if (start > end) {
        headers.set('Content-Range', `bytes */${size}`);
        return empty(416);
      }
      headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
      return new Response(data.slice(start, end+1), {status:206, headers});
    }
    return new Response(data, {headers});
  } catch { return empty(503); }
}
