// Keep GitHub Pages on .org as the single source for all translations.
const source = "https://justice-for-jacky.org";
const domains = new Set(["justice-for-jacky.com", "www.justice-for-jacky.com"]);

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (!domains.has(url.hostname)) return new Response("Unknown host", { status: 404 });
    if (!["GET", "HEAD"].includes(request.method)) {
      return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });
    }
    const local = "https://" + url.hostname;
    // Use a fixed origin even for paths starting with // and do not forward cookies.
    const upstream = new URL(source);
    upstream.pathname = url.pathname;
    upstream.search = url.search;
    const headers = new Headers();
    for (const key of ["range", "if-range", "if-none-match", "if-modified-since"]) {
      if (request.headers.has(key)) headers.set(key, request.headers.get(key));
    }
    const result = await fetch(upstream.href, { method: request.method, headers, redirect: "manual" });
    const output = new Headers(result.headers);
    output.delete("set-cookie");
    // GitHub may add a trailing slash for a language directory.
    if (output.has("location")) {
      const target = new URL(output.get("location"), upstream);
      if (target.hostname !== upstream.hostname) return new Response("Unexpected redirect", { status: 502 });
      output.set("location", local + target.pathname + target.search + target.hash);
    }
    let body = result.body;
    if (body && output.get("content-type")?.includes("text/html")) {
      body = (await result.text()).replaceAll(source + "/", local + "/");
      for (const key of ["content-encoding", "content-length", "etag", "content-md5"]) output.delete(key);
    }
    return new Response(body, { status: result.status, headers: output });
  }
};
