// Exile Pocket — relais (proxy) vers les profils publics Path of Exile.
// À déployer sur Cloudflare Workers (gratuit). Voir proxy/README.md.
//
// Il ne relaie QUE 3 pages publiques en lecture seule (celles qu'utilise Path of Building) :
//   /get-characters      ?accountName=Pseudo#1234&realm=pc
//   /get-items           ?accountName=…&character=…&realm=pc
//   /get-passive-skills  ?accountName=…&character=…&realm=pc
// Aucun cookie ni mot de passe ne transite : seuls les profils publics sont lisibles.

// Optionnel : limite l'usage du relais à ton site, ex. ["https://ton-pseudo.github.io"].
// Laisse vide pour autoriser n'importe quelle page.
const ALLOWED_ORIGINS = [];

const ENDPOINTS = new Set(["get-characters", "get-items", "get-passive-skills"]);
const PARAMS = ["accountName", "character", "realm"];
const REALMS = new Set(["pc", "xbox", "sony"]);

export default {
  async fetch(request) {
    const origin = request.headers.get("Origin") || "";
    const allowed = !ALLOWED_ORIGINS.length || ALLOWED_ORIGINS.includes(origin);
    const cors = {
      "Access-Control-Allow-Origin": ALLOWED_ORIGINS.length ? (allowed ? origin : "null") : "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Accept",
      "Access-Control-Max-Age": "86400",
      "Vary": "Origin",
    };
    const reply = (status, message) =>
      new Response(JSON.stringify({ error: { message } }), { status, headers: { ...cors, "Content-Type": "application/json" } });

    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (request.method !== "GET") return reply(405, "Méthode non autorisée");
    if (!allowed) return reply(403, "Origine non autorisée");

    const url = new URL(request.url);
    const ep = url.pathname.replace(/^\/+|\/+$/g, "");
    if (!ENDPOINTS.has(ep)) return reply(404, "Introuvable");

    const q = new URLSearchParams();
    for (const k of PARAMS) {
      const v = url.searchParams.get(k);
      if (v) q.set(k, v.slice(0, 64));
    }
    if (!q.get("accountName")) return reply(400, "accountName manquant");
    if (!REALMS.has(q.get("realm") || "pc")) return reply(400, "realm invalide");

    let upstream;
    try {
      upstream = await fetch(`https://www.pathofexile.com/character-window/${ep}?${q}`, {
        headers: { "User-Agent": "ExilePocket-relay/1.0", "Accept": "application/json" },
        cf: { cacheTtl: 30, cacheEverything: true }, // 30 s de cache pour ménager les serveurs de GGG
      });
    } catch (e) {
      return reply(502, "pathofexile.com injoignable");
    }
    return new Response(await upstream.text(), {
      status: upstream.status,
      headers: {
        ...cors,
        "Content-Type": upstream.headers.get("Content-Type") || "application/json",
        "Cache-Control": "no-store",
      },
    });
  },
};
