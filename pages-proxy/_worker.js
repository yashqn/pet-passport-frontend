/* global Response */
/**
 * Cloudflare Pages Advanced Mode `_worker.js` for `https://pet-passport.pages.dev`.
 * Routes all HTTP & WebSocket traffic zero-hop to the private `pet-passport` Worker
 * via the `WEB` Service Binding with first-party `SameSite=Strict` cookies.
 */
const pagesProxy = {
  async fetch(request, env) {
    if (!env.WEB) {
      return new Response("Pet Passport WEB Service Binding is not configured.", { status: 503 });
    }
    return env.WEB.fetch(request);
  },
};

export default pagesProxy;
