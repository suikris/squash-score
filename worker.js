// Cloudflare Worker: relays Club Locker's live score feed to the Squash Score page.
// Club Locker's feed only lets clublocker.com pages read it, so this server-side
// copy adds the permission for suikris.github.io. Deployed by pasting into the
// Cloudflare dashboard (Workers & Pages > squash-relay > Edit code).

const ALLOWED_ORIGIN = 'https://suikris.github.io';

export default {
  async fetch(request) {
    const cors = {
      'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Cache-Control': 'no-store',
    };
    if (request.method === 'OPTIONS') return new Response(null, { headers: cors });

    // Only relay the one feed: /tournaments/<id>/live-matrix/<YYYY-MM-DD>
    const path = new URL(request.url).pathname;
    const m = path.match(/^\/tournaments\/(\d+)\/live-matrix\/(\d{4}-\d{2}-\d{2})$/);
    if (!m) return new Response('Not found', { status: 404, headers: cors });

    try {
      const upstream = await fetch(
        `https://api.ussquash.com/resources/tournaments/${m[1]}/live-matrix/${m[2]}`,
        { headers: { Accept: 'application/json' } }
      );
      return new Response(upstream.body, {
        status: upstream.status,
        headers: { ...cors, 'Content-Type': 'application/json' },
      });
    } catch (e) {
      return new Response('Club Locker unreachable', { status: 502, headers: cors });
    }
  },
};
