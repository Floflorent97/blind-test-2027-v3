const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

// Cache in-memory per instance; Deezer preview URLs are valid for a few weeks,
// so a short TTL cache is safe and avoids rate limits.
const cache = new Map<string, { url: string | null; ts: number }>();
const CACHE_TTL = 24 * 60 * 60 * 1000; // 24h

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const ids = url.searchParams.get("ids");
    if (!ids) {
      return new Response(JSON.stringify({ error: "ids required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const idList = ids.split(",").filter((s) => /^\d+$/.test(s)).slice(0, 40);
    const now = Date.now();
    const result: Record<string, string | null> = {};

    const missing: string[] = [];
    for (const id of idList) {
      const cached = cache.get(id);
      if (cached && now - cached.ts < CACHE_TTL) {
        result[id] = cached.url;
      } else {
        missing.push(id);
      }
    }

    await Promise.all(
      missing.map(async (id) => {
        try {
          const res = await fetch(`https://api.deezer.com/track/${id}`, {
            headers: { "User-Agent": "Mozilla/5.0" },
          });
          if (!res.ok) throw new Error(`status ${res.status}`);
          const data = await res.json();
          const preview: string | null = data?.preview ?? null;
          cache.set(id, { url: preview, ts: now });
          result[id] = preview;
        } catch {
          cache.set(id, { url: null, ts: now });
          result[id] = null;
        }
      })
    );

    return new Response(JSON.stringify({ previews: result }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
