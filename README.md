# Eknath — static personal site

The new Landing uses HTML, CSS and browser JavaScript. Node renders the shared profile and recent-content snapshot at build time; production needs no Node or PHP server and no installed packages.

```sh
npm run build
npm run preview
```

Open http://127.0.0.1:1318/. Deploy only the contents of `dist/`.

## Editing

- `src/index.html`: page composition and metadata template.
- `css/home.css`: Landing layout and responsive typography.
- `js/home.js`: theme preference and optional recent-content refresh.
- `data/landing.json`: Landing-specific editorial copy. The biography comes from canonical profile.json.
- `data/corner.json`: "From my corner", latest substantive Threads posts (newest first, keep three). After each approved post, add it at the top with date, opening line and post URL; skip jokes. No embed script, no tracking.
- `data/built.json`: the "What I’ve built" part: name, site (`url`), code (`code`) and one short line each.
- `src/partials/support-band.html`: the Support band, hidden for now and not included in the page. Paste it back into `src/index.html` to show it again. The footer link stays.
- `data/uses.json`: the `/uses/` page, my stack. One line per tool: name, url, text, and optionally `icon` (a name from the shared set, design.eknath.dev/icons/), `image` (a file in `images/stack/`) and `"mine": true` for the "Built by me" tag. `daily` is the row on the home page: what is opened every day. List only what was chosen for a reason, not the obvious tools. Without an icon the first letter is shown. Change `updated` too.
- `data/redirects.json`: Short-link redirect table (`eknath.dev/<slug> -> destination URL`). Built as static `dist/<slug>/index.html` redirects alongside a `dist/404.html` fallback that resolves case-insensitive slugs or returns unrecognized paths to `eknath.dev`.
- `data/profile.json`: generated from Command Center `shared/brand/profile.json`.
- `data/recent.json`: fallback snapshot from Command Center `npm run content:sync`.
- `css/ek-tokens.css`: generated from Command Center `shared/site-theme/ek-tokens.css`.

Change shared sources in Command Center, run `npm run theme:sync`, then rebuild this site. Manrope headings and DM Sans body type use Google Fonts with system fallbacks. Body text is at least 16px; metadata is secondary.

The generated HTML contains profile copy, socials, talk notes and recent items without JavaScript. Browser fetch failures leave that snapshot intact. Assets use relative URLs so the output works at both a GitHub project path and a custom domain.

## Publishing

This public repository owns both static source and deployment. The workflow builds on pushes to main and publishes only dist/. No PHP files, credentials or legacy source history are part of this repository.

GitHub Pages: https://eganathan.github.io/EK-LandingPage/

Canonical, social image and structured-data URLs are rendered from SITE_URL; configure-pages supplies the current configured Pages URL. After setting the custom domain, rerun the deployment so metadata uses it. Domain/DNS remapping is managed by the owner.

Legacy PHP source/history remains in the separate private eknath_dev repository. Do not copy it into this public repository.

## Contact

Primary contact, speaking and community actions open the owner-provided Google Form in a responsive native dialog. The iframe loads only when opened and keeps entered content when the dialog closes. Direct form links work without JavaScript; a new-tab link remains available in the dialog. Email and email-copy remain alternatives. Close/Escape return focus to the opener. No form responses are submitted during verification. The supplied form currently requires Google sign-in; anonymous access must be configured by the owner in Google Forms.

## Verification

Use build, JavaScript syntax, local asset, and browser checks. Do not add tests. Deployment is handled by the Pages workflow. Domain remapping is managed separately by the owner.

## Interactions

The home page answers three questions in order: who is this, what have they made, and how do I reach them. Say a thing once; details belong on the page it links to. Recent projects and references use native expandable summaries; article links remain a horizontal scroll strip with Previous/Next controls when needed. Copy email reports success or a usable fallback, and light/dark preference persists locally and is shared across HTTPS eknath.dev subdomains. No messages are sent by these controls.

Theme preference is implemented by generated js/ek-theme-preference.js (under the theme/static folder on Hugo sites). Load it before CSS. Dark is the default; an existing explicit choice is preserved. A valid ek-theme cookie on eknath.dev takes precedence over the per-origin local fallback. Switching theme writes only light/dark, with Domain=eknath.dev, Path=/, Max-Age=31536000, SameSite=Lax and Secure. Open pages resync on focus/visibility/pageshow. The cookie is only written on explicit theme selection. Other domains and localhost use localStorage only.

## Unified site header

The canonical component lives in Command Center shared/site-theme/header.html and ek-header.css. Theme sync generates it for Landing src/partials/header.html and the Hugo header partials, plus the same stylesheet in each public CSS folder. Do not hand-edit generated copies. Landing's build injects that partial, preserving its own page composition. Navigation is Home, Blog, Projects, QuickRef everywhere; only aria-current changes. Shared fixed grid sizing, always-reserved theme control and standardized root scrollbar prevent header movement between sites. Blog's local tools remain a separate secondary menu.

## Metadata and crawler output

The build renders title/description, canonical URL, Open Graph/Twitter tags and Person structured data from canonical profile data and SITE_URL. It emits robots.txt with sitemap discovery, a one-page sitemap.xml, and an optional llms.txt profile/link index. llms.txt is a plain-text convenience, not an indexing or ranking guarantee. Visible profile and metadata share the same maintained copy. Search Console indexing and search-result appearance have not been verified.
