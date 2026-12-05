// Shared demo data layer. Everything is kept in this browser (localStorage).
window.RS = (function () {
  const CATS = [
    { slug: 'shirts', name: 'Shirts', img: 'img/photo-overshirt.webp' },
    { slug: 'pants', name: 'Pants', img: 'img/photo-pant.webp' },
    { slug: 't-shirts', name: 'T-Shirts', img: 'img/photo-tee.webp' },
    { slug: 'shoes', name: 'Shoes', img: 'img/x/p-sneaker-tt.webp' },
  ];
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { alert('Browser storage is full. Try a smaller photo.'); return false; } },
  };
  function products() {
    const saved = ls.get('rs_products', null);
    if (!saved) return window.SEED.map(p => ({ ...p }));
    // Dec 2026: add the new catalogue products once to lists saved before they existed
    if (!ls.get('rs_seed6', 0)) { const add = window.SEED.filter(x => x.added6 && !saved.some(y => y.id === x.id)); if (add.length) saved.unshift(...add.map(x => ({ ...x }))); ls.set('rs_seed6', 1); ls.set('rs_products', saved); }
    // v8.1: logo-free shoe photos replace two branded ones in saved lists
    saved.forEach(p => { const s = window.SEED.find(x => x.id === p.id); if (s && ((p.id === 13 && p.img === 'img/s13.webp') || (p.id === 47 && p.img === 'img/x/p-runner.webp'))) Object.assign(p, { img: s.img, name: s.name, slug: s.slug, desc: s.desc, colors: s.colors }); });
    // older saved lists pointed at drawings that were replaced by photos
    if (!saved.some(p => 'landing' in p)) { const l = window.SEED.find(x => x.landing); const t = l && saved.find(x => x.id === l.id); if (t) t.landing = 1; }
    return saved.filter(p => p.slug !== 'iridescent-high-top-sneaker' && !(/^img\/(s\d+\.webp|p\d+-0\.svg)$/.test(p.img) && p.img !== 'img/s13.webp' && !window.SEED.some(x => x.id === p.id))).map(p => { const s = window.SEED.find(x => x.id === p.id); return s && /^img\/(p\d+-0\.svg|s\d+\.webp)$/.test(p.img) && p.img !== s.img ? { ...p, img: s.img, name: s.name, slug: s.slug } : p; });
  }
  function saveProducts(list) { return ls.set('rs_products', list); }
  function slugify(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'item'; }
  function money(n) { return '৳' + Number(n).toLocaleString('en-US', { maximumFractionDigits: 0 }); }
  function esc(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  function now(p) { return p.sale && p.sale < p.price ? p.sale : p.price; }
  // Email verification codes are sent with EmailJS (free plan). Fill these 3 values from emailjs.com to turn on real emails.
  // Shop contact shown to customers after an order and in the email.
  const SHOP = { whatsapp: '01XXXXXXXXX',
    // Offer countdown on the homepage. Set a real end date/time, or '' to hide the timer.
    offerEnd: '2026-11-30T23:59:00+06:00' };
  // Footer / contact details. Defaults below; the demo admin (Settings page) can change them.
  const SET_DEF = { phone: '01XXXXXXXXX', whatsapp: '01XXXXXXXXX', email: 'hello@ranashop.com', address: 'Dhaka, Bangladesh', hours: 'Every day, 10am to 10pm',
    facebook: '', instagram: '', tiktok: '', youtube: '', playStore: '', appStore: '' };
  const settings = () => ({ ...SET_DEF, ...ls.get('rs_settings', {}) });
  const EMAILJS = { publicKey: '', serviceId: '', templateId: '' };
  return {
    SHOP, EMAILJS, CATS, ls, settings, saveSettings: s => ls.set('rs_settings', s), subs: () => ls.get('rs_subs', []), saveSubs: l => ls.set('rs_subs', l), products, saveProducts, slugify, money, esc, now,
    cat: s => CATS.find(c => c.slug === s),
    cart: () => ls.get('rs_cart', []), saveCart: c => ls.set('rs_cart', c),
    orders: () => ls.get('rs_orders', []), saveOrders: o => ls.set('rs_orders', o),
    reset() { ['rs_products', 'rs_cart', 'rs_orders'].forEach(k => localStorage.removeItem(k)); },
  };
})();
