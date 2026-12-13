/* =====================================================================
   Flowers Everywhere — Core engine (config, store, cart, UI, WhatsApp)
   Loaded on every storefront page (after data.js).
   ===================================================================== */
(function () {
  "use strict";

  /* ------------------------------------------------------------------ */
  /*  CONFIG                                                             */
  /* ------------------------------------------------------------------ */
  const CONFIG = {
    brand: "Flowers Everywhere",
    tagline: "Artificial Flowers & Home Décor",
    waNumber: "94705254433",              // digits only, intl format (070 525 4433)
    phoneDisplay: "+94 70 5254433",
    tiktok: "https://www.tiktok.com/@flowercenter.colombo",
    tiktokHandle: "@flowercenter.colombo",
    domain: "flowerseverywhere.lk",
    currency: "Rs.",
    freeShipThreshold: 15000,
    keys: {
      products: "fe_products_v1",
      categories: "fe_categories_v1",
      collections: "fe_collections_v1",
      cart: "fe_cart_v1",
      analytics: "fe_analytics_v1",
      admin: "fe_admin_v1",
      orderSeq: "fe_order_seq_v1",
    },
  };

  /* ------------------------------------------------------------------ */
  /*  UTIL                                                               */
  /* ------------------------------------------------------------------ */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const money = (n) => CONFIG.currency + " " + Number(n || 0).toLocaleString("en-LK");
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const slugify = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  function load(key, fallback) { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; } }
  function save(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {} }

  /* ------------------------------------------------------------------ */
  /*  IMAGE ENGINE — elegant generated SVG placeholders                 */
  /*  (Owner can replace with real photo URLs in Admin.)                */
  /* ------------------------------------------------------------------ */
  const PALETTES = {
    blush:      { bg1: "#F6E7E1", bg2: "#E7CFC6", b1: "#D98C7A", b2: "#EBABA0", leaf: "#A9B7A5", vase: "#EADbCF" },
    cream:      { bg1: "#F5EFE6", bg2: "#E8DFD3", b1: "#D8C09A", b2: "#EAD9BC", leaf: "#A9B7A5", vase: "#DFD3C2" },
    sage:       { bg1: "#E0E7DC", bg2: "#C6D2C0", b1: "#8FA382", b2: "#B7C6AC", leaf: "#6F8467", vase: "#D3DACB" },
    gold:       { bg1: "#F3E9D2", bg2: "#E4D2A8", b1: "#C9A24B", b2: "#E1C888", leaf: "#A9B7A5", vase: "#E5D4AE" },
    lavender:   { bg1: "#EAE3F0", bg2: "#D6CBE4", b1: "#9B84C0", b2: "#BEACD9", leaf: "#A9B7A5", vase: "#DED4E6" },
    terracotta: { bg1: "#F1DECF", bg2: "#E0BBA5", b1: "#C0764F", b2: "#D89C79", leaf: "#8FA382", vase: "#E6C7B2" },
  };
  function hashStr(s) { let h = 0; for (let i = 0; i < s.length; i++) { h = (h << 5) - h + s.charCodeAt(i); h |= 0; } return Math.abs(h); }
  function petalGroup(cx, cy, r, c1, c2, petals, rot) {
    let s = "";
    // outer ring of petals
    for (let i = 0; i < petals; i++) {
      const a = rot + (i * 2 * Math.PI) / petals;
      const px = cx + Math.cos(a) * r * 0.52;
      const py = cy + Math.sin(a) * r * 0.52;
      s += `<ellipse cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" rx="${(r*0.6).toFixed(1)}" ry="${(r*0.33).toFixed(1)}" fill="${c2}" transform="rotate(${(a*180/Math.PI).toFixed(1)} ${px.toFixed(1)} ${py.toFixed(1)})" opacity="0.9"/>`;
    }
    // inner ring, offset for a layered rose look
    for (let i = 0; i < petals; i++) {
      const a = rot + ((i + 0.5) * 2 * Math.PI) / petals;
      const px = cx + Math.cos(a) * r * 0.26;
      const py = cy + Math.sin(a) * r * 0.26;
      s += `<ellipse cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" rx="${(r*0.4).toFixed(1)}" ry="${(r*0.24).toFixed(1)}" fill="${c1}" transform="rotate(${(a*180/Math.PI).toFixed(1)} ${px.toFixed(1)} ${py.toFixed(1)})" opacity="0.97"/>`;
    }
    s += `<circle cx="${cx}" cy="${cy}" r="${(r*0.22).toFixed(1)}" fill="${c2}"/>`;
    s += `<circle cx="${cx}" cy="${cy}" r="${(r*0.1).toFixed(1)}" fill="rgba(60,40,30,0.12)"/>`;
    return s;
  }
  // Minimalist single-stem flower: light background, one bloom colour, soft
  // green stem — calm and consistent across the whole site.
  function genSVG(product, variant) {
    const pal = PALETTES[product.palette] || PALETTES.blush;
    const v = (variant || 0) % 3;
    const cx = 400, cy = 300 + v * 10, r = 120 - v * 10;
    const petals = 6;
    const rot = 0.3 * v;
    let blm = "";
    for (let i = 0; i < petals; i++) {
      const a = rot + (i * 2 * Math.PI) / petals;
      const px = cx + Math.cos(a) * r * 0.5;
      const py = cy + Math.sin(a) * r * 0.5;
      blm += `<ellipse cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" rx="${(r * 0.5).toFixed(1)}" ry="${(r * 0.27).toFixed(1)}" fill="${pal.b1}" transform="rotate(${(a * 180 / Math.PI).toFixed(1)} ${px.toFixed(1)} ${py.toFixed(1)})"/>`;
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" width="800" height="800" role="img" aria-label="${esc(product.alt || product.name || "Flower")}">
      <rect width="800" height="800" fill="${pal.bg1}"/>
      <line x1="400" y1="${cy + r * 0.35}" x2="400" y2="672" stroke="${pal.leaf}" stroke-width="7" stroke-linecap="round"/>
      <ellipse cx="356" cy="500" rx="48" ry="17" fill="${pal.leaf}" transform="rotate(-30 356 500)"/>
      <ellipse cx="444" cy="540" rx="44" ry="16" fill="${pal.leaf}" transform="rotate(30 444 540)"/>
      <g>${blm}</g>
      <circle cx="400" cy="${cy}" r="${(r * 0.26).toFixed(1)}" fill="#FBF7F0"/>
      <circle cx="400" cy="${cy}" r="${(r * 0.12).toFixed(1)}" fill="${pal.b2}"/>
    </svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg.replace(/\s{2,}/g, " "));
  }
  function stockImage(keyword, lock, w, h) {
    return "https://loremflickr.com/" + (w || 800) + "/" + (h || 800) + "/" + encodeURIComponent(keyword) + "?lock=" + (lock || 1);
  }
  function stockImgHTML(keyword, opts) {
    opts = opts || {};
    const w = opts.w || 800, h = opts.h || 800;
    const src = stockImage(keyword, opts.lock || 1, w, h);
    const fb = genSVG({ palette: opts.palette || "blush", id: opts.id || keyword, name: opts.name || keyword }, opts.variant || 0);
    const cls = opts.cls ? ' class="' + opts.cls + '"' : "";
    const alt = esc(opts.alt || opts.name || keyword);
    return '<img src="' + src + '"' + cls + ' alt="' + alt + '" loading="lazy" width="' + w + '" height="' + h +
      '" data-fb="' + fb + '" onerror="this.onerror=null;this.src=this.getAttribute(\'data-fb\')">';
  }
  function productImage(product, variant) {
    variant = variant || 0;
    if (product.images && product.images[variant]) return product.images[variant];
    if (product.images && product.images.length) return product.images[Math.min(variant, product.images.length - 1)];
    return genSVG(product, variant);
  }
  function productGallery(product) {
    if (product.images && product.images.length) return product.images.slice();
    const n = product.imageCount || 3;
    const arr = [];
    for (let i = 0; i < n; i++) arr.push(genSVG(product, i));
    return arr;
  }
  // Build a product <img> tag with an automatic fallback to the generated
  // graphic if the real photo fails to load.
  function imgHTML(product, variant, opts) {
    opts = opts || {}; variant = variant || 0;
    const real = productImage(product, variant);
    const fb = genSVG(product, variant);
    const alt = esc(opts.alt != null ? opts.alt : (product.alt || product.name || ""));
    const cls = opts.cls ? ' class="' + opts.cls + '"' : "";
    const dims = (opts.w ? ' width="' + opts.w + '"' : "") + (opts.h ? ' height="' + opts.h + '"' : "");
    const loading = opts.eager ? "" : ' loading="lazy"';
    const fbAttr = real === fb ? "" : ' data-fb="' + fb + '" onerror="this.onerror=null;this.src=this.getAttribute(\'data-fb\')"';
    return '<img src="' + real + '"' + cls + ' alt="' + alt + '"' + dims + loading + fbAttr + '>';
  }
  // Image tag for a direct photo URL (categories, collections, hero) with a
  // generated-graphic fallback if the photo fails to load.
  function webImgHTML(url, opts) {
    opts = opts || {};
    const w = opts.w || 800, h = opts.h || 800;
    const fb = genSVG({ palette: opts.palette || "blush", id: opts.id || "x", name: opts.name || "" }, opts.variant || 0);
    const cls = opts.cls ? ' class="' + opts.cls + '"' : "";
    const alt = esc(opts.alt || opts.name || "Flowers Everywhere");
    const load = opts.eager ? ' fetchpriority="high"' : ' loading="lazy"';
    return '<img src="' + url + '"' + cls + ' alt="' + alt + '" width="' + w + '" height="' + h + '"' + load +
      ' data-fb="' + fb + '" onerror="this.onerror=null;this.src=this.getAttribute(\'data-fb\')">';
  }

  /* ------------------------------------------------------------------ */
  /*  STORE — products & categories                                     */
  /* ------------------------------------------------------------------ */
  const Store = {
    getAllProducts() {
      const override = load(CONFIG.keys.products, null);
      return (override && Array.isArray(override) && override.length) ? override : (window.FE_DATA ? window.FE_DATA.products : []);
    },
    setAllProducts(list) { save(CONFIG.keys.products, list); document.dispatchEvent(new CustomEvent("fe:data")); },
    getProducts() { return this.getAllProducts().filter(p => !p.archived && p.status !== "draft"); },
    getCategories() {
      const override = load(CONFIG.keys.categories, null);
      return (override && override.length) ? override : (window.FE_DATA ? window.FE_DATA.categories : []);
    },
    setCategories(list) { save(CONFIG.keys.categories, list); },
    getCollections() {
      const override = load(CONFIG.keys.collections, null);
      return (override && override.length) ? override : (window.FE_DATA ? window.FE_DATA.collections : []);
    },
    categoryName(key) { const c = this.getCategories().find(c => c.key === key); return c ? c.name : key; },
    byId(id) { return this.getAllProducts().find(p => p.id === id); },
    bySlug(slug) { return this.getProducts().find(p => p.slug === slug); },
    related(product, n) {
      n = n || 4;
      return this.getProducts().filter(p => p.id !== product.id && p.category === product.category)
        .concat(this.getProducts().filter(p => p.id !== product.id && p.category !== product.category))
        .slice(0, n);
    },
    reset() { localStorage.removeItem(CONFIG.keys.products); localStorage.removeItem(CONFIG.keys.categories); document.dispatchEvent(new CustomEvent("fe:data")); },
  };

  /* ------------------------------------------------------------------ */
  /*  COLOUR SWATCHES                                                    */
  /* ------------------------------------------------------------------ */
  // Best-effort map of common colour names → a swatch hex, so the chips
  // show a little dot. Unknown names fall back to a soft multi-tone dot.
  const COLOR_HEX = {
    // Pinks (the big one for flowers)
    pink:"#F4A7B9", "light pink":"#F6C9D6", "pale pink":"#F3D3DC", "baby pink":"#F7C6D9",
    "hot pink":"#E84B8A", "dark pink":"#D6478E", "deep pink":"#D6478E", "bright pink":"#EE5AA0",
    "dusty pink":"#D9A6AE", "dusty rose":"#C48B8A", "rose pink":"#E58AA3", "blush pink":"#EAC4C4",
    "nude pink":"#E7C4B8", nude:"#E3C4B0", "rose gold":"#E0B0A0", watermelon:"#F25C78",
    blush:"#E7CFC6", rose:"#D98C9A", fuchsia:"#C74B8B", magenta:"#C2185B",
    coral:"#FF7F6B", "coral pink":"#F6897A", salmon:"#F09080",
    // Reds
    red:"#C0392B", "dark red":"#8E1F1B", "wine red":"#6E1E2B", wine:"#722F37",
    crimson:"#B02A37", scarlet:"#D0201A", cherry:"#B3122B", ruby:"#9B111E",
    burgundy:"#6E1E2B", maroon:"#7B2233", "brick red":"#9C4A3C", brick:"#9C4A3C",
    // Whites / creams
    white:"#FFFFFF", "snow white":"#FBFBF8", "milk white":"#F7F4EE", "off-white":"#F4F1E8",
    cream:"#F3EADB", ivory:"#F5F0E1", champagne:"#E9DCC3", pearl:"#EDE6DA",
    // Purples
    purple:"#8E44AD", violet:"#7A4FB0", lavender:"#C7B8EA", lilac:"#C8A2C8", mauve:"#B784A7",
    plum:"#7B4A6B", orchid:"#C56FC0", amethyst:"#9966CC", aubergine:"#4B2E43", eggplant:"#4B2E43",
    // Blues
    blue:"#3B7DD8", "light blue":"#A9D0F0", "royal blue":"#2F5FCB", navy:"#2C3E70",
    "sky blue":"#87BCE8", "baby blue":"#A9D0F0", "dusty blue":"#8FA6BC", "powder blue":"#B6CFE0",
    cornflower:"#6B8FD6", teal:"#2A9D8F", turquoise:"#40C0C0",
    // Greens (incl. foliage)
    green:"#4B7B5B", "light green":"#8FB98A", "dark green":"#2E4C39", "forest green":"#244F3B",
    forest:"#244F3B", "hunter green":"#35543F", sage:"#A9B7A5", mint:"#B9E4C9",
    olive:"#7C7A3A", emerald:"#2E8B57", moss:"#6A7C4E", fern:"#5B7A4B", eucalyptus:"#A6B8A0",
    // Yellows / oranges / golds
    yellow:"#F2C94C", lemon:"#F5E05A", mustard:"#D4A017", gold:"#C9A24B",
    orange:"#E67E22", "burnt orange":"#C4602A", tangerine:"#F28C28", peach:"#FFCBA4",
    apricot:"#F4B26B", terracotta:"#B0674B", rust:"#A5502E", amber:"#C68A2E", bronze:"#B08D57",
    // Neutrals / browns
    brown:"#8B5E3C", tan:"#D2B48C", taupe:"#B8A99A", beige:"#E4D5C3", khaki:"#B3A369",
    chocolate:"#5C4033", coffee:"#6F4E37", camel:"#C19A6B", mocha:"#7E6551", caramel:"#B3702A",
    // Greys / black
    black:"#2C2723", charcoal:"#3A3A3A", grey:"#9A9187", gray:"#9A9187",
    "light grey":"#C7C1B8", "dark grey":"#5A5550", silver:"#C8C8C8",
  };
  function colorHex(name) {
    const k = String(name || "").trim().toLowerCase();
    if (COLOR_HEX[k]) return COLOR_HEX[k];
    const parts = k.split(/\s+/);
    for (let i = parts.length - 1; i >= 0; i--) { if (COLOR_HEX[parts[i]]) return COLOR_HEX[parts[i]]; }
    return null;
  }
  // CSS background for a colour name: its hex, or a soft multi-tone dot when
  // the name isn't recognised.
  function colorBg(name) {
    const hex = colorHex(name);
    return hex ? hex : "conic-gradient(from 0deg,#e7cfc6,#a9b7a5,#c9a24b,#c8a2c8,#e7cfc6)";
  }
  function colorDot(name) {
    const hex = colorHex(name);
    const style = "background:" + colorBg(name) + (hex === "#FFFFFF" ? ";box-shadow:inset 0 0 0 1px var(--line)" : "");
    return '<span class="color-dot" style="' + style + '"></span>';
  }

  /* ------------------------------------------------------------------ */
  /*  CART                                                               */
  /* ------------------------------------------------------------------ */
  const Cart = {
    items: load(CONFIG.keys.cart, []),
    _persist() { save(CONFIG.keys.cart, this.items); document.dispatchEvent(new CustomEvent("fe:cart")); },
    count() { return this.items.reduce((s, i) => s + i.qty, 0); },
    // Each id + colour is its own line, so different colours of the same
    // product stay separate. qtyOf(id) = total for the product across colours;
    // qtyOf(id, colour) = just that colour.
    qtyOf(id, color) {
      return this.items
        .filter(i => i.id === id && (color === undefined || (i.color || "") === (color || "")))
        .reduce((s, i) => s + i.qty, 0);
    },
    add(id, qty, color) {
      qty = qty || 1; color = color || "";
      const line = this.items.find(i => i.id === id && (i.color || "") === color);
      if (line) line.qty += qty;
      else this.items.push({ id, qty, color });
      this._persist();
      Analytics.track("add_to_cart", id);
    },
    setQty(id, qty, color) {
      color = color || "";
      const line = this.items.find(i => i.id === id && (i.color || "") === color);
      if (!line) return;
      line.qty = qty;
      if (line.qty <= 0) this.remove(id, color); else this._persist();
    },
    remove(id, color) {
      this.items = (color === undefined)
        ? this.items.filter(i => i.id !== id)
        : this.items.filter(i => !(i.id === id && (i.color || "") === (color || "")));
      this._persist();
    },
    clear() { this.items = []; this._persist(); },
    lines() {
      return this.items.map(i => {
        const p = Store.byId(i.id);
        return p ? { product: p, qty: i.qty, total: p.price * i.qty, color: i.color || "" } : null;
      }).filter(Boolean);
    },
    subtotal() { return this.lines().reduce((s, l) => s + l.total, 0); },
  };

  /* ------------------------------------------------------------------ */
  /*  ANALYTICS (basic, local)                                          */
  /* ------------------------------------------------------------------ */
  const Analytics = {
    track(event, ref) {
      const a = load(CONFIG.keys.analytics, { views: {}, events: [], checkouts: 0 });
      if (event === "view" && ref) a.views[ref] = (a.views[ref] || 0) + 1;
      if (event === "checkout") a.checkouts = (a.checkouts || 0) + 1;
      a.events.push({ event, ref: ref || null, t: Date.now() });
      if (a.events.length > 500) a.events = a.events.slice(-500);
      save(CONFIG.keys.analytics, a);
    },
    get() { return load(CONFIG.keys.analytics, { views: {}, events: [], checkouts: 0 }); },
  };

  /* ------------------------------------------------------------------ */
  /*  WHATSAPP CHECKOUT                                                  */
  /* ------------------------------------------------------------------ */
  const DIV = "━━━━━━━━━━━━━━━━━━";
  const WhatsApp = {
    // Unique, backend-free order reference, e.g. FE-2026-000347
    nextOrderRef() {
      const seq = (load(CONFIG.keys.orderSeq, 0) || 0) + 1;
      save(CONFIG.keys.orderSeq, seq);
      return "FE-" + new Date().getFullYear() + "-" + String(seq).padStart(6, "0");
    },
    // Snapshot the cart into a plain order object (exactly what the invoice
    // shows and what we store).
    buildOrder(ref, customer) {
      const lines = Cart.lines();
      return {
        ref: ref,
        date: new Date().toISOString(),
        customer: customer || null,
        items: lines.map(l => {
          const p = l.product;
          // Thumbnail for the invoice — the chosen colour's photo if it has
          // one, else the product's main photo (real URLs only; skip the
          // generated placeholder so the invoice link stays small).
          let image = (p.images && p.images[0]) || "";
          if (l.color && Array.isArray(p.colors) && Array.isArray(p.colorImages)) {
            const ci = p.colors.findIndex(c => String(c).toLowerCase() === l.color.toLowerCase());
            if (ci >= 0 && p.colorImages[ci]) image = p.colorImages[ci];
          }
          return { name: p.name, id: p.id, color: l.color || "", image: image, qty: l.qty, unit: p.price, total: l.total };
        }),
        totalItems: lines.reduce((s, l) => s + l.qty, 0),
        grandTotal: Cart.subtotal(),
      };
    },
    orderMessage(ref, order, invoiceLink) {
      let msg = "🌸 Hello " + CONFIG.brand + "!\n\n";
      msg += "I'd like to place an order.\n\n";
      msg += "Order Reference: " + ref + "\n\n";
      if (order.customer) {
        msg += DIV + "\n\n";
        msg += "Delivery Details\n\n";
        msg += "Name:\n" + order.customer.name + "\n\n";
        msg += "Address:\n" + order.customer.address + "\n\n";
        msg += "Phone:\n" + order.customer.phone + "\n\n";
      }
      msg += DIV + "\n\n";
      msg += "Order Summary\n";
      order.items.forEach((it, i) => {
        msg += "\n" + (i + 1) + ".\n";
        msg += "Product:\n" + it.name + "\n\n";
        msg += "Product ID:\n" + it.id + "\n\n";
        if (it.color) msg += "Colour:\n" + it.color + "\n\n";
        msg += "Quantity:\n" + it.qty + "\n\n";
        msg += "Unit Price:\n" + money(it.unit) + "\n\n";
        msg += "Subtotal:\n" + money(it.total) + "\n\n";
        msg += DIV + "\n";
      });
      msg += "\nTotal Items:\n" + order.totalItems + "\n\n";
      msg += "Grand Total:\n" + money(order.grandTotal) + "\n\n";
      msg += "Please let me know whether these items are available and whether delivery or pickup is possible.\n\nThank you!";
      msg += "\n\n" + DIV + "\n\n📄 Printable invoice (tap to open, then Print / Save as PDF):\n" + invoiceLink;
      return msg;
    },
    // Short, URL-safe id for the invoice link (unambiguous alphabet).
    shortId() {
      const a = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
      let s = "";
      try {
        const arr = crypto.getRandomValues(new Uint8Array(8));
        for (let i = 0; i < 8; i++) s += a[arr[i] % a.length];
      } catch (e) {
        for (let i = 0; i < 8; i++) s += a[Math.floor(Math.random() * a.length)];
      }
      return s;
    },
    // Store the order in Supabase and return a SHORT, clickable invoice link
    // (…/invoice.html#Ab3xK9), or null if it couldn't be saved.
    async saveOrder(order) {
      try {
        if (!window.FE_SB) return null;
        const id = this.shortId();
        const { error } = await window.FE_SB.from("orders").insert({ id: id, data: order });
        if (error) return null;
        const origin = (typeof location !== "undefined" && location.origin) ? location.origin : ("https://" + CONFIG.domain);
        return origin + "/invoice.html#" + id;
      } catch (e) { return null; }
    },
    // Fallback: the whole order encoded in the link (no backend needed). Long,
    // but guarantees the invoice always works even if the DB save fails.
    invoiceUrlInline(order) {
      const b64 = btoa(unescape(encodeURIComponent(JSON.stringify(order))));
      const origin = (typeof location !== "undefined" && location.origin) ? location.origin : ("https://" + CONFIG.domain);
      return origin + "/invoice.html#" + b64;
    },
    checkout() {
      if (!Cart.count()) { UI.toast("Your cart is empty"); return; }
      // Collect the customer's delivery details first (name/address/phone) so
      // they land in the WhatsApp message + the printable invoice.
      UI.openCheckout();
    },
    // Runs after the details form is submitted. `win` is a tab already opened
    // inside the submit gesture (so the WhatsApp popup isn't blocked).
    submitOrder(customer, win) {
      if (!Cart.count()) { if (win) win.close(); UI.toast("Your cart is empty"); return; }
      const ref = this.nextOrderRef();
      Analytics.track("checkout");
      const order = this.buildOrder(ref, customer);
      const self = this;
      const timeout = new Promise(function (res) { setTimeout(function () { res(null); }, 6000); });
      Promise.race([this.saveOrder(order), timeout]).then(function (shortUrl) {
        const link = shortUrl || self.invoiceUrlInline(order);
        const wa = "https://wa.me/" + CONFIG.waNumber + "?text=" + encodeURIComponent(self.orderMessage(ref, order, link));
        if (win) { win.location.href = wa; } else { window.location.href = wa; }
      });
    },
    inquiry(product) {
      const msg = "Hello " + CONFIG.brand + ", I'm interested in this product:\n\n" +
        product.name + " (" + product.id + ")\n" + money(product.price) + "\n\nIs it available? Thank you!";
      return "https://wa.me/" + CONFIG.waNumber + "?text=" + encodeURIComponent(msg);
    },
  };

  /* ------------------------------------------------------------------ */
  /*  ICONS                                                              */
  /* ------------------------------------------------------------------ */
  const I = {
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>',
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M6 7h12l1 14H5L6 7z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.5 14.4c-.3-.15-1.7-.85-2-.95-.26-.1-.45-.15-.64.15s-.74.94-.9 1.13c-.17.2-.33.22-.62.08a8.2 8.2 0 0 1-2.4-1.48 9 9 0 0 1-1.66-2.07c-.17-.3 0-.46.13-.6.13-.14.29-.33.43-.5.14-.17.19-.29.29-.48.1-.2.05-.36-.02-.5-.08-.15-.64-1.54-.88-2.11-.23-.55-.47-.48-.64-.49h-.55c-.19 0-.5.07-.76.36-.26.29-1 .98-1 2.38s1.02 2.76 1.17 2.95c.14.2 2 3.05 4.85 4.28.68.29 1.2.47 1.62.6.68.22 1.3.19 1.79.11.55-.08 1.7-.69 1.93-1.36.24-.67.24-1.24.17-1.36-.07-.12-.26-.19-.55-.34zM12 2a10 10 0 0 0-8.6 15.06L2 22l5.05-1.32A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.18-1.14l-.3-.18-3 .78.8-2.92-.2-.31A8.2 8.2 0 1 1 12 20.2z"/></svg>',
    ig: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>',
    fb: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 9h3V5h-3c-2.2 0-4 1.8-4 4v2H7v4h3v6h4v-6h3l1-4h-4V9c0-.55.45-1 1-1z"/></svg>',
    tt: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16.5 3c.3 2.1 1.7 3.6 3.6 3.9v2.5c-1.2 0-2.4-.3-3.5-.9v5.8c0 3-2.2 5.4-5.3 5.4A5.1 5.1 0 0 1 6.1 14c0-3 2.5-5.3 5.6-4.9v2.6c-.4-.1-.8-.2-1.2-.2-1.4 0-2.5 1.1-2.5 2.5s1.1 2.5 2.5 2.5c1.4 0 2.5-1 2.5-2.7V3h3z"/></svg>',
    truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 6h11v9H3zM14 9h4l3 3v3h-7z"/><circle cx="7" cy="18" r="1.6"/><circle cx="17" cy="18" r="1.6"/></svg>',
    leaf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 20c8 2 16-4 16-16C10 4 2 10 4 20z"/><path d="M4 20C8 14 12 10 18 7"/></svg>',
    sparkle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 3l7 3v6c0 5-3.5 7.5-7 9-3.5-1.5-7-4-7-9V6z"/><path d="M9 12l2 2 4-4"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12l4 4L19 7"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="6" cy="12" r="2.4"/><circle cx="18" cy="6" r="2.4"/><circle cx="18" cy="18" r="2.4"/><path d="M8 11l8-4M8 13l8 4"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/></svg>',
    mark: '<svg viewBox="0 0 32 32" fill="none"><path d="M16 4c3 4 3 8 0 12-3-4-3-8 0-12z" fill="#C89B84"/><path d="M16 16c4-3 8-3 12 0-4 3-8 3-12 0z" fill="#A9B7A5"/><path d="M16 16c-4-3-8-3-12 0 4 3 8 3 12 0z" fill="#B08D57"/><path d="M16 16c3 4 3 8 0 12-3-4-3-8 0-12z" fill="#D98C7A"/><circle cx="16" cy="16" r="2.6" fill="#2C2723"/></svg>',
  };

  /* ------------------------------------------------------------------ */
  /*  UI                                                                 */
  /* ------------------------------------------------------------------ */
  const UI = {
    productCard(p) {
      const badges = [];
      if (p.stock === "out") {} // sold out handled by class
      if (p.isNew) badges.push('<span class="badge badge--new">New</span>');
      if (p.isBest) badges.push('<span class="badge badge--best">Best Seller</span>');
      if (p.isTrending) badges.push('<span class="badge badge--trend">Trending</span>');
      // Discount: oldPrice holds the original (pre-discount) price, so the
      // percentage is derived from it. The cart charges p.price (already the
      // discounted amount), so the money flow needs no special handling.
      const offPct = (p.oldPrice && p.oldPrice > p.price)
        ? Math.round((p.oldPrice - p.price) / p.oldPrice * 100) : 0;
      if (offPct > 0) badges.push('<span class="badge badge--discount">' + offPct + '% OFF</span>');
      const price = p.oldPrice
        ? `${money(p.price)}<span class="was">${money(p.oldPrice)}</span>`
        : money(p.price);
      const href = "product.html?id=" + encodeURIComponent(p.id);
      // Card image gallery — swipe sideways through all of the product's real
      // photos (main + colour-variant images). Single image when there's only
      // one (tap always opens the product).
      const galleryImgs = [];
      const pushReal = (u) => { if (u && /^https?:\/\//.test(u) && galleryImgs.indexOf(u) < 0) galleryImgs.push(u); };
      (p.images || []).forEach(pushReal);
      (p.colorImages || []).forEach(pushReal);
      const media = galleryImgs.length > 1
        ? `<div class="product-card__media pc-gallery" data-id="${p.id}">`
          + galleryImgs.map((u) => `<a class="pc-gallery__item" href="${href}" aria-label="${esc(p.name)}"><img src="${esc(u)}" alt="${esc(p.name)}" loading="lazy" width="800" height="800"></a>`).join("")
          + `</div>`
        : `<a class="product-card__media" href="${href}" aria-label="${esc(p.name)}">${imgHTML(p, 0, { w: 800, h: 800 })}</a>`;
      // Dot-only colour swatches. Each carries its colour's own photo (or the
      // main photo when none is set) so picking a colour swaps the card image.
      const mainImg = productImage(p, 0);
      // Sold-out colours are struck through and not selectable, so a shopper
      // can never add an unavailable colour to the cart. The card opens on
      // the first colour that IS available.
      const outSet = new Set(Array.isArray(p.colorsOut) ? p.colorsOut : []);
      const firstOk = (Array.isArray(p.colors) ? p.colors : []).find((c) => !outSet.has(c));
      const colorPicker = (Array.isArray(p.colors) && p.colors.length)
        ? `<div class="color-picker" data-color-group="${p.id}" aria-label="Choose colour">
            ${p.colors.map((c, i) => {
              const vimg = (p.colorImages && p.colorImages[i]) ? p.colorImages[i] : mainImg;
              const wRing = colorHex(c) === "#FFFFFF" ? " color-swatch--white" : "";
              const isOut = outSet.has(c);
              const on = firstOk ? (c === firstOk) : (i === 0);
              return `<button type="button" class="color-swatch${on ? " is-selected" : ""}${wRing}${isOut ? " color-swatch--out" : ""}" data-color-pick="${p.id}" data-color="${esc(c)}" data-img="${esc(vimg)}" style="background:${colorBg(c)}" title="${esc(c)}${isOut ? " — sold out" : ""}" aria-label="${esc(c)}${isOut ? " (sold out)" : ""}" aria-pressed="${on ? "true" : "false"}"${isOut ? " disabled" : ""}></button>`;
            }).join("")}
          </div>`
        : "";
      return `<article class="product-card reveal${p.stock === "out" ? " is-out" : ""}" data-id="${p.id}">
        ${media}
        <div class="product-card__badges">${badges.join("")}</div>
        <button class="product-card__fav" aria-label="Add to wishlist" title="Wishlist">${I.heart}</button>
        <div class="product-card__body">
          <span class="product-card__sku">${esc(p.id)}</span>
          <a href="${href}"><h3 class="product-card__name">${esc(p.name)}</h3></a>
          <div class="product-card__price">${price}</div>
          ${colorPicker}
          <div class="qty-stepper" role="group" aria-label="Quantity">
            <button type="button" class="qty-btn" data-qty-dec="${p.id}" aria-label="Decrease quantity">−</button>
            <span class="qty-val" data-qty-val="${p.id}">${Cart.qtyOf(p.id)}</span>
            <button type="button" class="qty-btn" data-qty-inc="${p.id}" aria-label="Add to cart">+</button>
          </div>
        </div>
      </article>`;
    },
    renderProducts(container, list) {
      if (!container) return;
      if (!list.length) { container.innerHTML = '<div class="empty-state"><h3>No products found</h3><p>Try adjusting your search or filters.</p></div>'; return; }
      container.innerHTML = list.map(p => this.productCard(p)).join("");
      // Re-arm the scroll-in reveal for the freshly injected cards.
      if (FE.UI && FE.UI.reveal) FE.UI.reveal();
    },

    mountHeader(active) {
      const cats = Store.getCategories();
      const catLinks = cats.slice(0, 6).map(c => `<a href="shop.html?category=${c.key}">${esc(c.name)}</a>`).join("");
      // Announce bar as a slow right-to-left marquee. The message is
      // repeated inside each sequence, and TWO identical sequences let the
      // track loop seamlessly (translateX -50% == one sequence width).
      const promo = "Free island-wide delivery on orders over " + money(CONFIG.freeShipThreshold) + " · Shop the new arrivals →";
      const promoSeq = new Array(4).fill('<span class="announce-msg">' + promo + '</span>').join("");
      const html = `
      <a class="announce" href="shop.html" aria-label="${esc(promo)}">
        <span class="announce-track">
          <span class="announce-seq">${promoSeq}</span>
          <span class="announce-seq" aria-hidden="true">${promoSeq}</span>
        </span>
      </a>`;
      const headerHtml = `
      <div class="site-header${active === "home" ? " home" : ""}" id="siteHeader">
        <div class="container nav">
          <div class="nav-start">
            <button class="icon-btn menu-toggle" id="openMenu" aria-label="Menu">${I.menu}</button>
            <nav class="nav-links" aria-label="Primary">
              <a href="index.html" ${active==="home"?'class="active"':''}>Home</a>
              <a href="shop.html" ${active==="shop"?'class="active"':''}>Shop All</a>
              <a href="shop.html?filter=new">New Arrivals</a>
              <a href="shop.html?filter=best">Best Sellers</a>
              <a href="projects.html" ${active==="projects"?'class="active"':''}>Projects</a>
              <a href="index.html#collections">Collections</a>
            </nav>
          </div>
          <a class="brand" href="index.html"><img class="brand__logo" src="assets/img/logo.png" alt="Flowers Everywhere"></a>
          <div class="nav-actions">
            <button class="icon-btn" id="openSearch" aria-label="Search">${I.search}</button>
            <button class="icon-btn" id="openCart" aria-label="Cart">${I.bag}<span class="cart-count" id="cartCount">0</span></button>
          </div>
        </div>
      </div>`;
      const mount = $("[data-fe-header]");
      if (mount) mount.innerHTML = html + headerHtml;

      // Mobile nav
      const mnav = document.createElement("div");
      mnav.className = "mobile-nav"; mnav.id = "mobileNav";
      const mLink = (href, label) =>
        `<a class="m-link" href="${href}">${esc(label)}<span class="m-arrow" aria-hidden="true">→</span></a>`;
      mnav.innerHTML = `
        <div class="mobile-nav__scrim" data-close-menu></div>
        <div class="mobile-nav__panel">
          <div class="mobile-nav__head">
            <button class="icon-btn" data-close-menu aria-label="Close">${I.close}</button>
            <span class="brand" style="flex:1;justify-content:center"><img class="brand__logo" src="assets/img/logo.png" alt="Flowers Everywhere"></span>
            <span style="width:42px"></span>
          </div>
          <nav class="m-links" aria-label="Mobile">
            ${mLink("index.html", "Home")}
            ${mLink("shop.html", "Shop All")}
            ${mLink("shop.html?filter=new", "New Arrivals")}
            ${mLink("shop.html?filter=best", "Best Sellers")}
            ${mLink("projects.html", "Projects")}
            ${cats.map((c) => mLink("shop.html?category=" + c.key, c.name)).join("")}
          </nav>
          <div class="mobile-nav__foot">
            <a class="m-social" href="${CONFIG.tiktok}" target="_blank" rel="noopener" aria-label="TikTok">${I.tt}</a>
            <a class="m-social" href="https://wa.me/${CONFIG.waNumber}" target="_blank" rel="noopener" aria-label="WhatsApp">${I.wa}</a>
          </div>
        </div>`;
      document.body.appendChild(mnav);

      // Search overlay
      const so = document.createElement("div");
      so.className = "search-overlay"; so.id = "searchOverlay";
      so.innerHTML = `
        <div class="search-box">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:16px">
            <span class="eyebrow">Search</span>
            <button class="icon-btn" data-close-search aria-label="Close">${I.close}</button>
          </div>
          <input type="search" id="searchInput" placeholder="Search flowers, vases, gifts…" autocomplete="off">
          <div class="search-hint">Try “roses”, “vase”, a product code or “bouquet”</div>
          <div class="search-results" id="searchResults"></div>
        </div>`;
      document.body.appendChild(so);

      this._wireHeader();
      this.updateCartCount();
    },

    _wireHeader() {
      const header = $("#siteHeader");
      const onScroll = () => header && header.classList.toggle("is-scrolled", window.scrollY > 8);
      window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

      const mnav = $("#mobileNav");
      $("#openMenu") && $("#openMenu").addEventListener("click", () => mnav.classList.add("open"));
      $$("[data-close-menu]").forEach(b => b.addEventListener("click", () => mnav.classList.remove("open")));

      const so = $("#searchOverlay"), si = $("#searchInput");
      $("#openSearch") && $("#openSearch").addEventListener("click", () => { so.classList.add("open"); setTimeout(() => si.focus(), 60); });
      $$("[data-close-search]").forEach(b => b.addEventListener("click", () => so.classList.remove("open")));
      document.addEventListener("keydown", e => { if (e.key === "Escape") { so.classList.remove("open"); mnav.classList.remove("open"); this.closeCart(); this.closeCheckout(); } });
      si && si.addEventListener("input", () => this._runSearch(si.value));

      $("#openCart") && $("#openCart").addEventListener("click", () => this.openCart());

      // event delegation for add-to-cart buttons anywhere
      document.addEventListener("click", (e) => {
        const add = e.target.closest("[data-add]");
        if (add) { e.preventDefault(); Cart.add(add.getAttribute("data-add"), 1); this.toast("Added to cart", true); this.openCart(); }
        // Colour swatch on a card — select it (drives what the +/- add) and
        // swap the card photo to that colour's image.
        const cpick = e.target.closest("[data-color-pick]");
        if (cpick) {
          e.preventDefault();
          const vimg = cpick.getAttribute("data-img");
          const group = cpick.closest("[data-color-group]");
          if (group) group.querySelectorAll(".color-swatch").forEach((ch) => {
            const on = ch === cpick;
            ch.classList.toggle("is-selected", on);
            ch.setAttribute("aria-pressed", on ? "true" : "false");
          });
          const card = cpick.closest(".product-card");
          const gallery = card && card.querySelector(".pc-gallery");
          if (gallery && vimg) {
            // Multi-image card: scroll the gallery to this colour's photo.
            const items = gallery.querySelectorAll(".pc-gallery__item");
            for (let k = 0; k < items.length; k++) {
              const im = items[k].querySelector("img");
              if (im && im.getAttribute("src") === vimg) { gallery.scrollTo({ left: items[k].offsetLeft, behavior: "smooth" }); break; }
            }
          } else {
            const media = card && card.querySelector(".product-card__media img");
            if (media && vimg) { media.src = vimg; }
          }
        }
        // Card quantity stepper (+/-) — adds/removes the cart line for the
        // card's currently-selected colour, so each colour is tracked apart.
        const inc = e.target.closest("[data-qty-inc]");
        if (inc) {
          e.preventDefault();
          const id = inc.getAttribute("data-qty-inc");
          const card = inc.closest(".product-card");
          const sel = card && card.querySelector(".color-swatch.is-selected");
          Cart.add(id, 1, sel ? sel.getAttribute("data-color") : "");
          this._syncQty(id);
        }
        const dec = e.target.closest("[data-qty-dec]");
        if (dec) {
          e.preventDefault();
          const id = dec.getAttribute("data-qty-dec");
          const card = dec.closest(".product-card");
          const sel = card && card.querySelector(".color-swatch.is-selected");
          const color = sel ? sel.getAttribute("data-color") : "";
          Cart.setQty(id, Cart.qtyOf(id, color) - 1, color);
          this._syncQty(id);
        }
        const fav = e.target.closest(".product-card__fav");
        if (fav) { e.preventDefault(); this.toast("Saved to wishlist ♥"); }
      });
    },

    /// Update every on-screen quantity readout for a product to match the
    /// cart (a product can appear in multiple grids/rows at once).
    _syncQty(id) {
      const v = String(Cart.qtyOf(id));
      $$(`[data-qty-val="${id}"]`).forEach((el) => { el.textContent = v; });
    },
    _syncAllQty() {
      $$("[data-qty-val]").forEach((el) => {
        el.textContent = String(Cart.qtyOf(el.getAttribute("data-qty-val")));
      });
    },

    _runSearch(q) {
      const box = $("#searchResults");
      q = (q || "").trim().toLowerCase();
      if (!q) { box.innerHTML = ""; return; }
      const res = Store.getProducts().filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        Store.categoryName(p.category).toLowerCase().includes(q) ||
        (p.color || "").toLowerCase().includes(q) ||
        String(p.price).includes(q)
      ).slice(0, 8);
      box.innerHTML = res.length ? res.map(p => `
        <a class="search-result" href="product.html?id=${p.id}">
          ${imgHTML(p, 0, { alt: p.name })}
          <div><div class="sr-name">${esc(p.name)}</div><div class="sr-meta">${esc(Store.categoryName(p.category))} · ${p.id}</div></div>
          <div class="sr-price">${money(p.price)}</div>
        </a>`).join("") : '<p class="search-hint">No matches. Try another term.</p>';
    },

    mountFooter() {
      const cats = Store.getCategories();
      const html = `
      <footer class="site-footer">
        <div class="container">
          <div class="footer-grid">
            <div class="footer-brand">
              <a class="brand" href="index.html"><img class="brand__logo" src="assets/img/logo.png" alt="Flowers Everywhere"></a>
              <p>Sri Lanka's premium destination for lifelike artificial flowers and decorative pieces — beautifully crafted to last, and easy to order over WhatsApp.</p>
              <div class="social-row">
                <a href="${CONFIG.tiktok}" target="_blank" rel="noopener" aria-label="TikTok">${I.tt}</a>
                <a href="https://wa.me/${CONFIG.waNumber}" target="_blank" rel="noopener" aria-label="WhatsApp">${I.wa}</a>
              </div>
            </div>
            <div class="footer-col">
              <h4>Shop</h4>
              ${cats.slice(0,6).map(c=>`<a href="shop.html?category=${c.key}">${esc(c.name)}</a>`).join("")}
              <a href="shop.html">View all →</a>
            </div>
            <div class="footer-col">
              <h4>Help</h4>
              <a href="https://wa.me/${CONFIG.waNumber}" target="_blank">WhatsApp Us</a>
              <a href="tel:+${CONFIG.waNumber}">${esc(CONFIG.phoneDisplay)}</a>
              <a href="shop.html">How to Order</a>
              <a href="index.html#why">Why Choose Us</a>
            </div>
            <div class="footer-col">
              <h4>Contact</h4>
              <a href="tel:+${CONFIG.waNumber}">${esc(CONFIG.phoneDisplay)}</a>
              <a href="https://wa.me/${CONFIG.waNumber}" target="_blank">Order via WhatsApp</a>
              <a href="https://${CONFIG.domain}">${CONFIG.domain}</a>
            </div>
          </div>
          <div class="footer-bottom">
            <span>© ${new Date().getFullYear()} ${CONFIG.brand}. All rights reserved.</span>
            <span class="footer-legal"><a href="terms.html">Terms &amp; Conditions</a> · <a href="privacy.html">Privacy Policy</a></span>
            <span>Handcrafted in Sri Lanka · Ordered on WhatsApp</span>
          </div>
        </div>
      </footer>`;
      const mount = $("[data-fe-footer]");
      if (mount) mount.innerHTML = html;
    },

    mountGlobals() {
      // Cart drawer
      const drawer = document.createElement("div");
      drawer.className = "drawer"; drawer.id = "cartDrawer";
      drawer.innerHTML = `
        <div class="drawer__scrim" data-close-cart></div>
        <div class="drawer__panel">
          <div class="drawer__head"><h3>Your Cart</h3><button class="icon-btn" data-close-cart aria-label="Close">${I.close}</button></div>
          <div class="drawer__body" id="cartBody"></div>
          <div class="drawer__foot" id="cartFoot"></div>
        </div>`;
      document.body.appendChild(drawer);
      $$("[data-close-cart]").forEach(b => b.addEventListener("click", () => this.closeCart()));

      // WhatsApp float
      const wa = document.createElement("div");
      wa.className = "wa-float";
      wa.innerHTML = `<a href="https://wa.me/${CONFIG.waNumber}" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">${I.wa}</a>`;
      document.body.appendChild(wa);

      // Toast wrap
      const tw = document.createElement("div"); tw.className = "toast-wrap"; tw.id = "toastWrap";
      document.body.appendChild(tw);

      // Checkout details modal — name / address / phone captured before the
      // WhatsApp handoff, and written into the message + the printable invoice.
      const saved = load("fe_customer_v1", {});
      const co = document.createElement("div");
      co.className = "checkout-modal"; co.id = "checkoutModal";
      co.innerHTML = `
        <div class="checkout-modal__scrim" data-close-checkout></div>
        <div class="checkout-modal__card">
          <div class="checkout-modal__head"><h3>Your delivery details</h3><button class="icon-btn" data-close-checkout aria-label="Close">${I.close}</button></div>
          <p class="muted" style="font-size:.85rem;margin-bottom:16px">We'll add these to your order so we can arrange delivery. You'll confirm everything on WhatsApp — no online payment.</p>
          <form id="checkoutForm" novalidate>
            <label class="co-field"><span>Full name</span><input id="co_name" type="text" autocomplete="name" required value="${esc(saved.name || "")}"></label>
            <label class="co-field"><span>Delivery address</span><textarea id="co_address" rows="3" autocomplete="street-address" required>${esc(saved.address || "")}</textarea></label>
            <label class="co-field"><span>Phone number</span><input id="co_phone" type="tel" autocomplete="tel" required value="${esc(saved.phone || "")}"></label>
            <button type="submit" class="btn btn--wa btn--block" style="margin-top:4px">${I.wa} Send order on WhatsApp</button>
          </form>`;
      document.body.appendChild(co);
      $$("[data-close-checkout]").forEach(b => b.addEventListener("click", () => this.closeCheckout()));
      const cform = $("#checkoutForm");
      if (cform) cform.addEventListener("submit", (e) => {
        e.preventDefault();
        const customer = {
          name: $("#co_name").value.trim(),
          address: $("#co_address").value.trim(),
          phone: $("#co_phone").value.trim(),
        };
        if (!customer.name || !customer.address || !customer.phone) { this.toast("Please fill in name, address and phone"); return; }
        save("fe_customer_v1", customer);
        // Reserve the tab inside this gesture so the WhatsApp popup isn't blocked.
        const win = window.open("", "_blank");
        this.closeCheckout();
        WhatsApp.submitOrder(customer, win);
      });

      document.addEventListener("fe:cart", () => { this.updateCartCount(); this.renderCart(); this._syncAllQty(); });
      this.renderCart();
    },

    openCart() { $("#cartDrawer").classList.add("open"); this.renderCart(); },
    closeCart() { const d = $("#cartDrawer"); if (d) d.classList.remove("open"); },
    openCheckout() { this.closeCart(); const m = $("#checkoutModal"); if (m) { m.classList.add("open"); const n = $("#co_name"); if (n) setTimeout(() => n.focus(), 80); } },
    closeCheckout() { const m = $("#checkoutModal"); if (m) m.classList.remove("open"); },
    updateCartCount() {
      const el = $("#cartCount"); if (!el) return;
      const n = Cart.count(); el.textContent = n; el.classList.toggle("show", n > 0);
    },
    renderCart() {
      const body = $("#cartBody"), foot = $("#cartFoot");
      if (!body) return;
      const lines = Cart.lines();
      if (!lines.length) {
        body.innerHTML = `<div class="cart-empty">${I.bag}<p>Your cart is empty</p><a class="btn btn--ghost btn--sm" href="shop.html" style="margin-top:14px">Start shopping</a></div>`;
        foot.innerHTML = ""; return;
      }
      body.innerHTML = lines.map(l => {
        // Show the chosen colour's photo in the cart line when it has one.
        let cimg = "";
        if (l.color && Array.isArray(l.product.colors) && Array.isArray(l.product.colorImages)) {
          const ci = l.product.colors.findIndex(c => String(c).toLowerCase() === l.color.toLowerCase());
          if (ci >= 0 && l.product.colorImages[ci]) cimg = l.product.colorImages[ci];
        }
        const thumb = cimg
          ? `<img src="${esc(cimg)}" alt="${esc(l.product.name)}">`
          : imgHTML(l.product, 0, { alt: l.product.name });
        return `
        <div class="cart-line" data-id="${l.product.id}">
          ${thumb}
          <div class="cart-line__info">
            <div class="cart-line__name">${esc(l.product.name)}</div>
            ${l.color ? `<div class="cart-line__variant">${colorDot(l.color)}Colour: ${esc(l.color)}</div>` : ""}
            <div class="cart-line__price">${money(l.product.price)}</div>
            <div class="cart-line__row">
              <div class="qty">
                <button data-dec="${l.product.id}" data-color="${esc(l.color)}" aria-label="Decrease">−</button>
                <span>${l.qty}</span>
                <button data-inc="${l.product.id}" data-color="${esc(l.color)}" aria-label="Increase">+</button>
              </div>
              <button class="cart-line__remove" data-remove="${l.product.id}" data-color="${esc(l.color)}">Remove</button>
            </div>
          </div>
        </div>`;
      }).join("");
      const sub = Cart.subtotal();
      foot.innerHTML = `
        <div class="summary-row"><span>Subtotal</span><span>${money(sub)}</span></div>
        <div class="summary-row"><span>Delivery</span><span>Confirmed on WhatsApp</span></div>
        <div class="summary-row total"><span>Total</span><span>${money(sub)}</span></div>
        <button class="btn btn--wa btn--block" id="waCheckout" style="margin-top:14px">${I.wa} Checkout on WhatsApp</button>
        <a class="btn btn--ghost btn--block" href="shop.html" style="margin-top:10px">Continue Shopping</a>
        <p class="search-hint" style="text-align:center;margin-top:12px">No online payment — you'll confirm your order in a WhatsApp chat.</p>`;
      body.querySelectorAll("[data-inc]").forEach(b => b.onclick = () => Cart.add(b.getAttribute("data-inc"), 1, b.getAttribute("data-color")));
      body.querySelectorAll("[data-dec]").forEach(b => { const id=b.getAttribute("data-dec"), color=b.getAttribute("data-color"); b.onclick = () => Cart.setQty(id, Cart.qtyOf(id, color) - 1, color); });
      body.querySelectorAll("[data-remove]").forEach(b => b.onclick = () => Cart.remove(b.getAttribute("data-remove"), b.getAttribute("data-color")));
      foot.querySelector("#waCheckout").onclick = () => WhatsApp.checkout();
    },

    toast(msg, ok) {
      const wrap = $("#toastWrap"); if (!wrap) return;
      const t = document.createElement("div"); t.className = "toast";
      t.innerHTML = (ok ? I.check : "") + "<span>" + esc(msg) + "</span>";
      wrap.appendChild(t);
      requestAnimationFrame(() => t.classList.add("show"));
      setTimeout(() => { t.classList.remove("show"); setTimeout(() => t.remove(), 500); }, 2600);
    },

    reveal() {
      // Only elements not yet revealed, so repeat calls (after product
      // grids re-render) don't re-observe already-shown ones.
      const els = $$(".reveal:not(.in)");
      if (!("IntersectionObserver" in window)) { els.forEach(e => e.classList.add("in")); return; }
      const io = new IntersectionObserver((entries) => {
        entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
      }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
      els.forEach(e => io.observe(e));
    },

    init(active) {
      this.mountHeader(active);
      this.mountFooter();
      this.mountGlobals();
      this.reveal();
    },
  };

  /* ------------------------------------------------------------------ */
  /*  BOOT — load the live Supabase catalogue into FE_DATA, THEN render. */
  /*  Page scripts call FE.boot(main) instead of listening for           */
  /*  DOMContentLoaded directly. If Supabase isn't wired in or the fetch */
  /*  fails, it falls straight through to the bundled data.js so the      */
  /*  page always renders (never blank).                                  */
  /* ------------------------------------------------------------------ */
  function boot(cb) {
    const start = function () {
      const loader = window.FE_SB_HELPERS && window.FE_SB_HELPERS.loadCatalogue;
      if (loader) { loader().then(function () { cb(); }, function () { cb(); }); }
      else { cb(); }
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
    else start();
  }

  /* ------------------------------------------------------------------ */
  /*  EXPORT                                                             */
  /* ------------------------------------------------------------------ */
  window.FE = {
    CONFIG, Store, Cart, WhatsApp, Analytics, UI, I, boot,
    money, esc, slugify, $, $$, load, save, colorDot, colorHex, colorBg,
    productImage, productGallery, imgHTML, webImgHTML, stockImage, stockImgHTML, genSVG, PALETTES,
  };
})();
