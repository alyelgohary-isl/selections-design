# The Salon, by Selections

Website for The Salon, a made-to-order coffee and tea console built by Selections in Mississauga.

Everything that gets deployed is in **`docs/`**, served at https://selectionsdesign.com/salon/. Everything else in this folder is source, and is not served.

| Page | File | What it does |
|---|---|---|
| Home | `docs/index.html` | The piece, fitted drawers, materials with prices, six example builds, three dimensioned sizes, where it goes, how ordering works |
| Configurator | `docs/configure.html` | Model (curved, linear or open), size, wood, worktop, metal or frame finish and layout on a live 3D model, with a running total, an itemised breakdown and a specs note with drawer and shelf clearances |
| Luxury homes | `docs/luxury-homes.html` | The Salon at home, with a recommended build |
| Hospitality | `docs/hospitality.html` | Hotel suites, lounges and restaurant dining rooms, with a recommended build and trade contact |
| Terms | `docs/terms.html` | Terms of sale and website use |
| Privacy | `docs/privacy.html` | Privacy policy |

## How it is built

Plain HTML, CSS and JavaScript. No framework and no backend.

The pages share a header, a menu and a footer, so they are assembled from templates by one small script, `build.mjs`. It needs Node 18 or later and nothing else. Its output is the HTML in `docs/`, which is committed, so **the host needs no build step**.

```
docs/                     THE SITE. Deploy this folder.
  *.html                  written by build.mjs. Do not edit by hand.
  css/site.css            every page: colours, type, header, footer, sections
  css/configure.css       the configurator's layout
  js/catalog.js           sizes, finishes and PRICES            <- edit prices here
  js/site.config.js       business details: name, contact, payment links, shipping time   <- edit details here
  js/pricing.js           the price arithmetic
  js/build.js             checks a build and reads or writes it as a link or a build code
  js/pay.js               the payment link for a build
  js/site.js              menu, builds rail, and prices on the pages
  js/configure.js         the configurator
  js/viewer.js salon.js geom.js textures.js materials.js props.js rooms.js   the 3D model
  vendor/three/           Three.js 0.170.0, kept here so nothing loads from another company
  fonts/                  Jost, kept here for the same reason
  assets/                 pictures, drawings, swatches, favicons
  assets/brand/           the Selections logo as SVG
_src/                     page templates
  shell.html              the frame around every page: head, header, footer, menu
  shell-bare.html         the frame for the configurator
  partials/               header, menu, footer, the "Made by Selections" band, the announcement bar
  pages/                  one file per page
  pages.mjs               page titles and descriptions, and the six example builds
  icons.json              the icons (Phosphor, light weight)
  logo.json               the Selections logo as paths
build.mjs                 writes docs/*.html from _src/
notes/                    product brief, design notes, picture sources (local only, not in the public repo)
```

After changing a template, a price or a business detail:

```
node build.mjs
```

### The 3D model and its views

`salon.js` builds the piece from named parts, and `viewer.js` shows it in four views: Studio, Room, Exploded and Dimensions.

- **A part's name in the Exploded view** is set where the part is made in `salon.js`, in its `part(...)` line: the name, how far the part travels when the piece comes apart, the point its name is tied to and the side the name starts on. `short` is the name used on a phone, `minor` leaves it out there, and `also` lists other points the name may be tied to when the first is out of sight.
- **The views** are the buttons in `_src/pages/configure.html` (`data-view`). The framing of each is in `camPose()` and `explodedPose()` in `viewer.js`.

For checking, the configurator has two test modes. Neither changes anything for a visitor.

```
configure.html?test=1            still: nothing animates, a frame is drawn on request
configure.html?test=1&motion=1   the real animations
```

Both put a `window.__site` object on the page for a browser-automation script: the current build and price, `setView()`, `choose()`, `setSeparation()`, and `viewer.test` (where the camera is, how far apart the parts are, and every part name with its position).

## Run it locally

```
python3 -m http.server 8000 --directory docs
```

Then open http://localhost:8000. Opening a file straight from disk will not work, because browsers block module scripts on `file://`.

## Deploy

The Salon is published at **https://selectionsdesign.com/salon/** as part of the Selections site in this repository. `npm run build` at the repository root builds the main site and copies `salon/docs/` into it as `/salon/`; pushing to `main` deploys both. Nothing else is needed: after changing a template, a price or a business detail, run `node build.mjs` in this folder, commit `salon/docs/`, and push.

The full address of the site is `siteUrl` in `docs/js/site.config.js`. The pages use it for canonical links and link previews (`og:url`, `og:image`).

`notes/` (the product brief, design notes, where the pictures came from, and the list of things to confirm with the owner and a lawyer) is kept out of this public repository. Ask for a copy.

## Prices

Every price is in `docs/js/catalog.js`, in Canadian dollars at list price. `docs/js/pricing.js` turns them into what a visitor sees. A price of 0 means the choice is included.

- Each size has a base price. A made-to-measure piece is priced by its dimensions on the same scale (see `MEASURE`), so if you change the Standard or Grand price, change those rates with it.
- Each size includes its own number of drawers. Each one more costs `DRAWER_RULE.extra`.
- `node build.mjs --preview --out <folder>` writes a copy for a hosted preview that cannot carry `docs/vendor/`: the configurator then loads its 3D library from a public CDN and the privacy policy says so. The deployed site in `docs/` loads nothing from other companies.
- `build.mjs` writes list prices in Canadian dollars into the pages. `js/site.js` rewrites them when a page loads, in the visitor's currency and less any sale, from the same list the configurator uses. A page cannot disagree with the configurator.
- The rolling total is built for four-figure prices ($1,000 to $9,999). Outside that range it shows plain text.

### US dollars

Visitors in the United States see US dollars. The settings are under `usd` in `docs/js/site.config.js`.

- A US price is the Canadian price x `perCad` x (1 + `margin`), rounded up to the next $10. `perCad` is a fixed rate, 0.693 on December 15, 2026. **It does not follow the market. Update it when the rate moves.** `margin` is 0.08.
- Who sees US dollars, in order: a visitor who picked a currency with the switch in the footer or the configurator; then the country their connection comes from; then the time zone of their device.
- The country lookup needs the site to be served through Cloudflare, which answers at `/cdn-cgi/trace` on the site's own address. A static host cannot see a visitor's address by itself. Without Cloudflare the lookup fails quietly and the time zone decides. Set `countryUrl` to `''` to turn the lookup off.
- A visitor shown US dollars pays in US dollars only when there is a US dollar payment link (see Taking payment). Without one, the last step tells them payment is in Canadian dollars and gives the Canadian total.

### Running a sale

The settings are under `sale` in `docs/js/site.config.js`.

- A sale takes `percent` off every price, line by line, rounded down to the dollar, so a total is never more than the stated percentage would give.
- While it runs, the bar at the very top turns red with the sale message, and prices show the regular price struck through.
- **It ends by itself at `endsAt`.** The bar and the prices go back to normal with no rebuild. To extend a sale, change `endsAt` and `endsText`, then run `node build.mjs`. For no sale, set `percent` to 0.
- The sale message is in `_src/partials/notebar.html`.

## Taking payment

The site has no checkout of its own. An order is paid for in full when it is placed. At the last step of the configurator, **Pay here** opens a Stripe payment link with the total of the build filled in and the build code attached. `docs/js/pay.js` makes the address. The links are set under `pay` in `docs/js/site.config.js`.

Set the link up in Stripe like this:

1. Payment Links, New, and choose **Customers choose what to pay**. A link with a fixed price will not work: it charges its own price whatever the build costs.
2. Currency: Canadian dollars. Minimum: at or below the lowest price on the site (the Compact is $2,805 during the sale). Maximum: at or above the dearest build ($7,200 at regular prices). Stripe drops an amount outside the limits, and the customer then sees an empty amount box.
3. Collect the customer's address and telephone number, and decide how delivery and taxes are charged.
4. Paste the link into `pay.CAD`, run `node build.mjs`, and deploy.
5. Optional: a second link priced in US dollars, pasted into `pay.USD`. Without it, a visitor shown US dollars is told at the last step that payment is in Canadian dollars, and pays the Canadian total.

What the button opens:

```
https://buy.stripe.com/...?prefilled_amount=412200&client_reference_id=SAL-128-WAL-TAJ-BRZ-3D-1S-C_4122CAD
```

- `prefilled_amount` is the total in cents. The customer can still change it on Stripe's page, which is why the limits matter.
- `client_reference_id` is the build code, then the total and currency the site asked for. A payment of any other amount stands out against it.
- Stripe's documentation says the reference arrives with the `checkout.session.completed` event, by webhook or the API. On a test payment, check where your team can see it. If it is not on the Dashboard's payment page, set up a notification (a webhook to email or Slack).
- To see what a payment was for, open `configure.html?code=` followed by the reference, for example `configure.html?code=SAL-128-WAL-TAJ-BRZ-3D-1S-C_4122CAD`.

While `pay.CAD` and `pay.USD` are both empty, Pay here stays in its place but waits. The step tells the visitor to text or email their build, and says a payment link will be sent in reply.

## Links to a build

Any page can link straight to a build:

```
configure.html?size=standard&wood=walnut&stone=taj&metal=bronze&drawers=3
```

Names are the ids in `docs/js/catalog.js`. In a template, `{{href size=standard&wood=walnut}}` writes the link, `{{$ build:size=standard&wood=walnut}}` writes its price, and `{{spec size=standard&wood=walnut}}` writes a priced specification.

## Credits

Three.js (MIT), Phosphor Icons (MIT) and the Jost typeface (SIL Open Font License). See `LICENSES.md`.
