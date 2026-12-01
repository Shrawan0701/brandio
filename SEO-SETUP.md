# Brandio app icons and public-page SEO

Production origin: https://www.brandio.space

The installed app uses exports of the existing public/brandio-logo.png, with
192px and 512px icons, a separate Android maskable icon, an Apple touch icon,
and a versioned manifest link. Re-export after a logo change with
`python scripts/generate-icons.py` (Pillow required), then rebuild and deploy.
Existing home-screen shortcuts may need removal and reinstallation.

`npm run build` builds the React app and prerenders the actual public page
components. The homepage, features, public pricing (/payment), FAQ, about,
contact, privacy and terms have their own HTML content, titles, descriptions,
canonical URLs, social metadata and structured data before JavaScript runs.
The shared metadata in src/seo/metadata.js also controls client navigation.
The 1200x630 social card is generated from the existing logo and site copy.

The sitemap lists those eight public pages. /payment is the public pricing
page; /pricing remains the app's plan-selection screen. Account and private
workspace routes receive a separate React shell with noindex metadata.
Creator profile URLs use a separate crawlable shell so search engines can load
their public data. Published profiles set their own canonical URL and metadata;
unpublished or unavailable profiles switch to noindex once their state is known.
Private account data is not requested or included during prerendering.

Vercel routes serve the public HTML pages and preserve the app shell for auth,
workspace and creator URLs. The apex hostname redirects to www. Keep the www
hostname configured to serve the app rather than redirect back to the apex.
The existing Google Analytics ID G-FP5CR5HJ0R is preserved.

After deployment, submit https://www.brandio.space/sitemap.xml in the verified
Brandio Search Console property, and request indexing for the public pages.
No Search Console submissions, DNS/account changes or deployments were made.

Reference: https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap
