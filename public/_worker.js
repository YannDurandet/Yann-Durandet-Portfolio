// Cloudflare Pages runs this in front of the static files. Until ZERO the site is the holding page; from ZERO on it is the 3D portfolio
// in /launch/. The server's clock decides, so nothing has to be deployed on the day and a visitor's wrong clock changes nothing.
const ZERO = Date.parse('2027-01-15T21:45:00+01:00');   // keep equal to CONFIG.countdownEnd in main.js

// Branch previews (<branch>.durandet-studio.pages.dev) and localhost may show the 3D site early: /?launch, or /?zero=10 for a full rehearsal
const isPreview = (host) => host === 'localhost' || host === '127.0.0.1' || (host.endsWith('.pages.dev') && host.split('.').length > 3);

export default {
  async fetch(request, env) {
    const url = new URL(request.url), at = Date.now(), open = at >= ZERO, preview = isPreview(url.hostname);
    const live = open || (preview && url.searchParams.has('launch'));
    const asset = (path) => env.ASSETS.fetch(new Request(new URL(path, url), request));

    if (url.pathname === '/clock') return Response.json({ now: at, live, left: Math.max(0, ZERO - at) }, { headers: { 'Cache-Control': 'no-store' } });

    if (url.pathname.startsWith('/launch/')) {
      if (!open && !preview) {   // not out yet: same answer as for any page that doesn't exist
        return new Response((await asset('/not-out-yet')).body, { status: 404, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
      }
      return env.ASSETS.fetch(request);
    }
    if (live && (url.pathname === '/' || url.pathname === '/index.html')) return asset('/launch/');

    if (live && ['/favicon.ico', '/apple-touch-icon.png'].includes(url.pathname)) return asset('/launch' + url.pathname);
    if (open && /^\/(dord|pinpire|sofia|vantage|privacy|terms)(\.html)?\/?$/.test(url.pathname)) return Response.redirect(url.origin + '/', 301);   // pages of the old portfolio

    const res = await env.ASSETS.fetch(request);
    return open && res.status === 404 ? asset('/launch/not-found') : res;
  },
};
