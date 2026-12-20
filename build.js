#!/usr/bin/env node
/**
 * Build script for Crock & Craft Studio.
 *
 * Reads data/products.json and writes generated product-card HTML into
 * index.html (bestsellers) and shop.html (per-category sections),
 * between matching AUTO-START / AUTO-END marker comments.
 *
 * Run manually with: node build.js
 * Runs automatically in GitHub Actions on every push that touches
 * data/products.json (see .github/workflows/build-and-deploy.yml).
 */

const fs = require("fs");
const path = require("path");

const PRODUCTS_PATH = path.join(__dirname, "data", "products.json");
const INDEX_PATH = path.join(__dirname, "index.html");
const SHOP_PATH = path.join(__dirname, "shop.html");

function formatPrice(n) {
  return "₹" + Number(n).toLocaleString("en-IN");
}

function productCard(p, phIndex) {
  const img = p.image
    ? `<img class="product-img" src="${p.image}" alt="${p.name}">`
    : `<div class="product-img ph-${(phIndex % 4) + 1}"></div>`;
  return `      <article class="product-card">
        ${img}
        <h3>${p.name}</h3>
        <p class="price">${formatPrice(p.price)}</p>
        <a class="btn-outline" href="contact.html">Enquire to order</a>
      </article>`;
}

function replaceBlock(html, key, innerHtml) {
  const re = new RegExp(
    `(<!--\\s*AUTO-START:${key}\\s*-->)([\\s\\S]*?)(<!--\\s*AUTO-END:${key}\\s*-->)`
  );
  if (!re.test(html)) {
    console.warn(`  (no marker found for "${key}" — skipped)`);
    return html;
  }
  return html.replace(re, `$1\n${innerHtml}\n      $3`);
}

function main() {
  const products = JSON.parse(fs.readFileSync(PRODUCTS_PATH, "utf8"));

  // --- index.html: bestsellers ---
  let indexHtml = fs.readFileSync(INDEX_PATH, "utf8");
  const bestsellers = products.filter((p) => p.bestseller);
  const bestsellersHtml = bestsellers
    .map((p, i) => productCard(p, i))
    .join("\n\n");
  indexHtml = replaceBlock(indexHtml, "bestsellers", bestsellersHtml);
  fs.writeFileSync(INDEX_PATH, indexHtml);
  console.log(`index.html: wrote ${bestsellers.length} bestseller(s)`);

  // --- shop.html: one section per category ---
  let shopHtml = fs.readFileSync(SHOP_PATH, "utf8");
  const categories = [...new Set(products.map((p) => p.category))];
  for (const cat of categories) {
    const items = products.filter((p) => p.category === cat);
    const itemsHtml = items.map((p, i) => productCard(p, i)).join("\n\n");
    shopHtml = replaceBlock(shopHtml, cat, itemsHtml);
    console.log(`shop.html: wrote ${items.length} item(s) for "${cat}"`);
  }
  fs.writeFileSync(SHOP_PATH, shopHtml);

  console.log("Build complete.");
}

main();
