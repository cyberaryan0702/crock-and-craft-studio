# Crock & Craft Studio — Website

A storefront-style site (`index.html`, `shop.html`, `about.html`, `contact.html`, `style.css`) with
**automated product management**: products live in one data file, and both the homepage and shop
page are generated from it automatically.

## How the automation works

1. **`data/products.json`** is the single source of truth — every product's name, price, category,
   bestseller flag, and (optional) image path lives here.
2. **`build.js`** is a small Node script that reads that file and writes the matching product cards
   into `index.html` (bestsellers section) and `shop.html` (one section per category), between
   `<!-- AUTO-START:... -->` / `<!-- AUTO-END:... -->` marker comments. It's safe to run repeatedly —
   it replaces only what's between the markers.
3. **`.github/workflows/build-and-deploy.yml`** runs `build.js` automatically, in GitHub's own
   servers, every time you push a change to `data/products.json`. It commits the regenerated
   `index.html` and `shop.html` back to the repo — which GitHub Pages then publishes automatically.

**End result:** to add, remove, or reprice a product, you only ever touch `data/products.json`.
Everything else — regenerating the pages, publishing the live site — happens on its own.

## Day-to-day: adding a product

**Option A — edit the JSON directly.** Open `data/products.json` in VS Code, add a new object to the
array (copy an existing one as a template), save, commit, and push. Within a minute or two, GitHub
Actions rebuilds the pages and the live site updates.

**Option B — use the local form.** Open `admin-helper.html` with Live Server, fill in the product
details, and it downloads an updated `products.json` for you. Move it into `data/`, replacing the
old one, then commit and push as usual. (This page is a local tool only — don't link to it from your
live site.)

## First-time setup
1. Install [Node.js](https://nodejs.org) if you don't have it (needed only to run `build.js` locally;
   GitHub Actions already has it).
2. Open this folder in VS Code, install the Live Server extension, and preview with it as before.
3. Initialize a Git repo (Source Control → Initialize Repository), commit, and Publish Branch to GitHub.
4. In your GitHub repo: Settings → Pages → set Source to your main branch and root folder.
5. In your GitHub repo: Settings → Actions → General → under "Workflow permissions," choose
   **"Read and write permissions"** — this lets the automation commit the rebuilt pages back for you.

From then on: edit `data/products.json`, push, and everything else is automatic.

## Note on the cart
This is a static site (HTML/CSS/JS only) — there's no real shopping cart or checkout. "Enquire to
order" buttons link to the Contact page instead. Real online payments would need a platform like
Shopify, WooCommerce, or a payment link service (Razorpay, Stripe) layered on top.
