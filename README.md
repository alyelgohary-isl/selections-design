# Selections Interiors & Design

Five-page site for selectionsdesign.com: a static [Astro](https://astro.build) project deployed to GitHub Pages.

- `src/components/motion/DrawnFilm.astro` + `Sheet.astro` + `drawn-film.js`: the full-viewport "drawing sheet" sequence (home, Work and Studio heroes). Live layers, no frame sequences: each sheet is a photograph and an ink drawing made from it.
- `src/components/motion/ProcessDrawing.astro`: the pinned four-step shop drawing on the Millwork page (hand-authored SVG).
- `tools/draw.sh <photo> <slug> <width>`: makes the registered photo + drawing pair in `public/assets/img/`.
- `tools/restyle.sh <generated.png> <slug>`: puts an AI-restyled photo (same room and millwork, tidier contents) back at the original's exact size and keeps the original in `work/photos-original/`.
- `tools/redraw.sh <generated.png> <slug>`: swaps a traced drawing for a cleaner one generated with Nano Banana 2 in edit mode from the same photo (`tools/kie.py image --ar 3:2 --ref <photo>`; prompt and spend are logged in `work/gen/kie.log`). The generated drawings stay registered with the photo; `kie.py` needs `requests` (`work/.venv`).
- `src/styles/selections.css`: the theme, loaded after the template stylesheet. `src/data/projects.ts` and `clients.ts`: Work page and client schedule.
- `ScrollFilm`, `ScrollScrub` and `HeroLoop` in `src/components/motion/` are unused here.
- Ships `noindex` on the github.io preview and drops it on the production domain by itself (see Launch).

- `salon/`: **The Salon** (a coffee and tea console sold online), a separate plain-HTML site served at `/salon/`. `npm run build` copies `salon/docs/` into the build; see `salon/README.md` for editing it.

## Run it

```sh
npm install
npm run dev      # prints the local URL
npm run build    # static site in dist/
```

## Where things are

```
src/site.config.ts        brand, contact details, production domain, nav, footer, schema
src/pages/                index (home film), work/, millwork/, studio/, contact/, 404, sitemap.xml, robots.txt
src/styles/               style.css (base components) + selections.css (theme)
public/assets/img/        photographs and their line drawings (<slug>.webp, <slug>-line.webp)
public/js/config.js       form endpoint and reCAPTCHA site key
.github/workflows/        build and deploy to GitHub Pages on push to main
```

Forms post to the Formspree endpoint in `public/js/config.js`: the client's existing Formspree form, so enquiries reach the same inbox as before, with the same address copied. Submitting the contact form on the preview sends a real email to the client. reCAPTCHA is off until a site key is added there (the honeypot field is always on).

## Launch

The site is built to go live on `selectionsdesign.com` without a code change. The Pages workflow tells the build which host it is deploying to; on the production domain the pages drop `noindex` and `robots.txt` names `sitemap.xml`.

```sh
tools/launch.sh --check   # where the domain points today; changes nothing
tools/launch.sh           # attach the domain, rebuild, wait, verify every page, enforce HTTPS
tools/launch.sh --undo    # detach the domain; the github.io preview comes back
```

Order on the day:

1. The GitHub account serving the domain today removes it from its repository (Settings → Pages → Custom domain → Remove). GitHub allows a domain on one site only, so `tools/launch.sh` is refused until this is done.
2. Run `tools/launch.sh`. For about a minute, until the rebuild lands, the domain shows the site without its styles.
3. At the DNS host, change the `www` CNAME to `<owner>.github.io`, where the owner is the GitHub account or organisation that holds this repository (`tools/launch.sh --check` prints the exact value). The apex A records already point at GitHub Pages. Leave the MX record alone: it carries the client's email.

After launch the github.io address redirects to the domain. If GitHub refuses the domain because another account still holds it, verify the domain for this repository's owner first (owner Settings → Pages → Add a domain, then add the TXT record it shows at the DNS host). A verified domain can only be published by its owner's repositories, and nobody else can claim it later.

If the repository changes owner, point the local clone at it before launching (`git remote set-url origin https://github.com/<owner>/selections-design.git`): the script reads the owner from the remote, and it needs `gh` logged in as an admin of the repository.

Photographs are the property of Selections Interiors & Design and their photographers.
