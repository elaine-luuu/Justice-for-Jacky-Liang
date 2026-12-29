# We4Jacky.org

This Cloudflare Worker serves the live Justice for Jacky site on we4jacky.org and www.we4jacky.org. Both addresses keep their own host when visitors switch languages or share links. The original GitHub Pages site at justice-for-jacky.org remains the source for all content, so updates to gh-pages reach all domains.

[Deploy We4Jacky to Cloudflare](https://deploy.workers.cloudflare.com/?url=https://github.com/elaine-luuu/Justice-for-Jacky-Liang/tree/we4jacky/worker)

Use the Cloudflare account managing we4jacky.org. The worker name is we4jacky-org. Its two custom domains use Cloudflare-managed DNS and HTTPS. Confirm both hosts in Settings → Domains & Routes after deployment. Keep the existing GitHub Pages CNAME and the other Worker unchanged.

For local verification run `npm ci`, `npm test` and `npx wrangler deploy --dry-run` in this directory.
