# Justice for Jacky on .com

The Worker serves the public GitHub Pages site at both justice-for-jacky.com and www.justice-for-jacky.com. The browser stays on the requested host. Each translation uses that host for its sharing links, preview images and canonical URL. Publish website updates to the existing gh-pages branch. The Worker reads those updates from justice-for-jacky.org.

## Deployment

Use the Cloudflare account managing justice-for-jacky.com. Deploy this directory with Workers Builds or run `npm ci`, `npm test`, then `npm run deploy` with an authenticated Wrangler session. The configuration requests two Worker Custom Domains, which manage DNS and TLS. Check Settings → Domains & Routes for both names. Leave GitHub Pages, its CNAME and the .org DNS settings unchanged.

Check the home page and /zh-hant/?share=jacky on each domain. Both should return the requested language with no redirect between .com and .org. The .com host depends on the availability of the .org site.
