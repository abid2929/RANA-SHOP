(function () {
  const { esc, money, now } = RS;
  const app = document.getElementById('app');
  document.getElementById('yr').textContent = new Date().getFullYear();

  function toast(msg) { const t = document.getElementById('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2200); }
  function updateCount() { document.getElementById('cartCount').textContent = RS.cart().reduce((a, l) => a + l.qty, 0); }
  function priceHtml(p) { return p.sale && p.sale < p.price ? `<div class="price"><span class="now red">${money(p.sale)}</span><s>${money(p.price)}</s></div>` : `<div class="price"><span class="now">${money(p.price)}</span></div>`; }
  const wish = () => RS.ls.get('rs_wish', []);
  function card(p) {
    const off = p.sale && p.sale < p.price ? Math.round((1 - p.sale / p.price) * 100) : 0;
    const cat = (RS.cat(p.cat) || {}).name || '';
    const liked = wish().includes(p.id);
    const cols = p.colors || [];
    return `<a class="card" href="#/p/${esc(p.slug)}"><div class="ph"><img src="${esc(p.img)}" alt="${esc(p.name)}" loading="lazy">
      ${off ? `<span class="tag">-${off}%</span>` : p.isNew ? '<span class="tag new">New</span>' : ''}
      <button type="button" class="heart ${liked ? 'on' : ''}" data-wish="${p.id}" aria-label="Wishlist"><svg viewBox="0 0 24 24"><path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/></svg></button>
      <button type="button" class="qadd" data-add="${p.id}">+ Add to cart</button></div>
      <div class="ci"><small class="ccat">${esc(cat)}</small><h3>${esc(p.name)}</h3>
      <div class="cprice">${off ? `<b class="red">${money(p.sale)}</b><s>${money(p.price)}</s><em>Save ${money(p.price - p.sale)}</em>` : `<b>${money(p.price)}</b>`}</div>
      <div class="dots">${cols.slice(0, 4).map(c => `<i style="background:${esc(c[1])}" title="${esc(c[0])}"></i>`).join('')}${cols.length ? `<span>${cols.length} colour${cols.length > 1 ? 's' : ''}</span>` : ''}</div></div></a>`;
  }
  document.addEventListener('click', e => {
    const h = e.target.closest('[data-wish]'), q = e.target.closest('[data-add]');
    if (!h && !q) return;
    e.preventDefault(); e.stopPropagation();
    if (h) { const id = +h.dataset.wish; let w = wish(); const on = !w.includes(id); w = on ? [...w, id] : w.filter(x => x !== id); RS.ls.set('rs_wish', w); h.classList.toggle('on', on); toast(on ? 'Saved to wishlist' : 'Removed from wishlist'); wishCount(); }
    if (q) { const p = RS.products().find(x => x.id === +q.dataset.add); if (!p) return; const color = ((p.colors || [])[0] || [''])[0], size = (p.sizes || []).find(s => !(p.soldOut || []).includes(s)) || '';
      if (p.sizes && p.sizes.length && !size) { toast('Out of stock'); return; }
      const cart = RS.cart(); const key = p.id + '|' + color + '|' + size; const l = cart.find(x => x.key === key); if (l) l.qty++; else cart.push({ key, id: p.id, color, size, qty: 1 });
      RS.saveCart(cart); updateCount(); toast('Added: ' + p.name + (size ? ' (' + size + ')' : '')); }
  });
  const visible = () => RS.products().filter(p => p.status !== 'draft');

  function landing() {
    const ps = visible();
    if (!ps.length) return collection();
    const pickCat = slug => ps.find(x => x.cat === slug && x.landing) || ps.find(x => x.cat === slug && x.featured) || ps.find(x => x.cat === slug);
    let tiles = ps.filter(x => x.landing);
    ['shirts', 'pants', 't-shirts'].forEach(c => { const x = pickCat(c); if (x && !tiles.includes(x)) tiles.push(x); });
    const jacket = ps.find(x => /overshirt|jacket/i.test(x.slug)); if (jacket && !tiles.includes(jacket)) tiles.push(jacket);
    ps.forEach(x => { if (tiles.length < 4 && !tiles.includes(x)) tiles.push(x); });
    tiles = tiles.slice(0, 4);
    const rest = ps.filter(x => !tiles.includes(x)); const crops = (rest.length >= 4 ? rest : ps).slice(0, 4).map(x => [x, 'center 25%']);
    const reviews = ps.flatMap(p => (p.reviews || []).filter(r => r[1]).map(r => [r[0], r[1], p.name]));
    const end = RS.SHOP.offerEnd ? new Date(RS.SHOP.offerEnd) : null;
    const showTimer = end && end > new Date();
    const charts = RS.CATS.filter(c => SIZE_CHART[c.slug] && ps.some(p => p.cat === c.slug));
    const quality = ['Print and colour stay sharp after 60 washes', 'Premium, comfortable fabric', 'Strong stitching and lasting finish', 'Stylish, modern fit', 'Pay on delivery, 7-day size exchange'];
    const pick = {}; // key "id|size" -> qty
    const heroP = [['img/x/hero-leather.webp', 'shirts'], ['img/x/hero-street.webp', 'pants'], ['img/x/hero-tee.webp', 't-shirts'], ['img/x/hero-blazer.webp', 'shirts']].map(([img, c]) => ({ img, name: (RS.cat(c) || {}).name || 'Rana Shop', slug: null, cat: c }));
    const newIn = ps.slice(0, 10); const best = [...ps].sort((a, b) => (b.featured || 0) - (a.featured || 0) || (b.price - now(b)) - (a.price - now(a))).slice(0, 10);
    const CATIMG = { pants: 'img/x/cat-pants.webp', 't-shirts': 'img/x/cat-tees.webp' }; const catImg = c => CATIMG[c.slug] || (ps.find(x => x.cat === c.slug && x.landing) || ps.find(x => x.cat === c.slug) || {}).img || c.img;
    const minP = c => { const l = ps.filter(x => x.cat === c.slug); return l.length ? Math.min(...l.map(now)) : 0; };
    const arrow = '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
    const feats = [[ICO.cash, 'Cash on Delivery', 'Pay at your door'], [ICO.van, 'Nationwide delivery', 'Dhaka 1-2 days, outside 2-4 days'], [ICO.ret, '7-day size exchange', 'Easy swap if the size is wrong'], [ICO.q, 'Premium quality', 'Hand-picked fabric and stitching']];
    app.innerHTML = `<div class="kl nx">
    <section class="x-hero">
      <div class="x-hero-imgs">${heroP.map((p, i) => `<a href="#/c/${esc(p.cat)}" class="x-hi${i}"><img src="${esc(p.img)}" alt="${esc(p.name)} - Rana Shop" ${i ? '' : 'fetchpriority="high"'} decoding="async"></a>`).join('')}</div>
      <div class="x-hero-shade"></div>
      <div class="x-hero-txt">
        <span class="x-kicker">NEW SEASON · 2027 COLLECTION</span>
        <h1><span>RANA</span><span>SHOP</span></h1>
        <p>Everyday menswear, made sharp. Shirts, pants, tees and shoes. Pay when you receive.</p>
        <div class="x-cta"><a class="nx-btn light" href="#order" data-go>Order now ${arrow}</a><a class="nx-btn line" href="#/shop">Shop collection</a></div>
      </div>
      <div class="x-hero-foot"><span>Cash on Delivery</span><span>7-day exchange</span><span>Nationwide delivery</span></div>
    </section>
    <div class="nx-marq" aria-hidden="true"><div>${Array(2).fill('<span>SHIRTS</span><i>✦</i><span>PANTS</span><i>✦</i><span>T-SHIRTS</span><i>✦</i><span>SHOES</span><i>✦</i><span>Cash on Delivery</span><i>✦</i><span>7-day size exchange</span><i>✦</i>').join('')}</div></div>
    <section class="nx-sec"><div class="nx-head wrap"><div><small>SHOP BY CATEGORY</small><h2>What are you looking for?</h2></div><a href="#/shop">View all ${arrow}</a></div>
      <div class="nx-cats x-full">${RS.CATS.map(c => `<a class="nx-rv" href="#/c/${c.slug}"><img src="${esc(catImg(c))}" alt="${esc(c.name)}" loading="lazy"><span><b>${esc(c.name)}</b>${minP(c) ? `<small>${money(minP(c))} onwards</small>` : ''}</span><i>${arrow}</i></a>`).join('')}</div></section>
    <section class="nx-sec wrap"><div class="nx-head"><div><small>NEW ARRIVALS</small><h2>This week’s picks</h2></div><a href="#/shop">View all ${arrow}</a></div>
      <div class="grid nx-grid">${newIn.map(card).join('')}</div></section>
    <section class="nx-sec x-edits x-full">${[['pants', 'THE DENIM EDIT', 'Jeans and pants for every day', '#/c/pants'], ['t-shirts', 'STREET ESSENTIALS', 'Tees and polos, new drop', '#/c/t-shirts']].map(([c, t, d, h]) => { const x = ps.filter(q => q.cat === c); const im = c === 'pants' ? 'img/x/edit-denim.webp' : 'img/x/edit-street.webp'; return `<a class="x-edit nx-rv" href="${h}"><img src="${esc(im)}" alt="${t}" loading="lazy"><span><small>${x.length} styles</small><b>${t}</b><em>${d}</em><i>Shop now ${arrow}</i></span></a>`; }).join('')}</section>
    <section class="nx-sec wrap"><div class="x-best-h nx-head"><div><small>BEST SELLERS</small><h2>Most loved right now</h2></div><div class="x-arrows"><button type="button" data-rail="-1" aria-label="Previous">${arrow}</button><button type="button" data-rail="1" aria-label="Next">${arrow}</button></div></div>
      <div class="x-rail" id="xRail">${best.map(card).join('')}</div></section>
    <section class="nx-sec"><div class="x-offer x-full nx-rv"><img src="img/x/hero-leather.webp" alt="" loading="lazy"><div class="x-offer-txt"><small>MEMBERS OF THE CITY</small><h2>Free delivery in Dhaka<br>on orders over ৳3,000</h2>${showTimer ? `<div class="kl-timer nx-timer"><div><b id="tD">0</b>Days</div><div><b id="tH">0</b>Hours</div><div><b id="tM">0</b>Mins</div><div><b id="tS">0</b>Secs</div></div>` : ''}<a class="nx-btn light" href="#/shop">Shop the collection ${arrow}</a></div></div></section>
    <section class="nx-sec wrap"><div class="x-serv">${feats.map(f => `<div class="nx-rv">${f[0]}<span><b>${f[1]}</b><small>${f[2]}</small></span></div>`).join('')}</div></section>
    <section class="nx-sec wrap x-std"><div class="x-std-img nx-rv"><img src="img/x/q-blazer.webp" alt="" loading="lazy" data-zoom="img/x/q-blazer.webp"></div>
      <div class="x-std-txt"><small>THE RANA STANDARD</small><h2>Made to be worn,<br>washed and worn again.</h2>
        <ol>${[['Fabric first', 'Every fabric is hand-picked and tested for feel, weight and colour before it reaches you.'], ['Built to last', 'Reinforced stitching and clean finishing, so prints and seams hold up wash after wash.'], ['Fit you can trust', 'Measured size charts and a 7-day size exchange if it does not fit just right.']].map(([t, d], i) => `<li class="nx-rv"><em>0${i + 1}</em><b>${t}</b><span>${d}</span></li>`).join('')}</ol>
        <a class="nx-btn" href="#/shop">Explore the collection ${arrow}</a></div></section>
    <section class="nx-sec x-look"><div class="wrap nx-head"><div><small>#RANASTYLE</small><h2>Styled by Rana</h2></div><a href="#/shop">Shop the looks ${arrow}</a></div>
      <div class="x-look-grid x-full">${['img/x/hero-street.webp', 'img/x/edit-street.webp', 'img/x/cat-tees.webp', 'img/x/hero-blazer.webp', 'img/x/cat-pants.webp'].map((im, i) => `<a href="#/shop" class="nx-rv"><img src="${im}" alt="Rana Shop look ${i + 1}" loading="lazy"><span>Shop the look</span></a>`).join('')}</div></section>
    ${reviews.length ? `<section class="nx-sec wrap"><div class="nx-head"><div><small>REVIEWS</small><h2>What customers say</h2></div></div><div class="kl-revs nx-revs">${reviews.map(r => `<div class="nx-rv"><div class="stars">★★★★★</div><p>“${esc(r[1])}”</p><div class="who"><span>${esc((r[0] || 'C')[0])}</span><b>${esc(r[0] || 'Customer')}</b><small>${esc(r[2])}</small></div></div>`).join('')}</div></section>` : ''}
    ${charts.length ? `<section class="nx-sec wrap kl-chart nx-chart"><details class="x-size"><summary><span><small>SIZE GUIDE</small><b>Find your size</b></span><i>+</i></summary><p class="muted">All measurements in inches</p>
      <div class="kl-tabs">${charts.map((c, i) => `<button type="button" class="${i ? '' : 'on'}" data-tab="${c.slug}">${c.name}</button>`).join('')}</div>
      <div class="nx-tblw">${charts.map((c, i) => `<table class="kl-tbl" data-t="${c.slug}" ${i ? 'hidden' : ''}>${SIZE_CHART[c.slug].map((r, k) => `<tr>${r.map(v => k ? `<td>${v}</td>` : `<th>${v}</th>`).join('')}</tr>`).join('')}</table>`).join('')}</div></details></section>` : ''}
    <section class="kl-sec nx-order" id="order"><div class="wrap"><div class="nx-head"><div><small>QUICK ORDER</small><h2>Order in a few taps</h2></div></div><p class="kl-how">Tap a photo or a size to add it. Order as many pieces as you like, then fill in your details.</p>
      <form class="kl-form" id="klForm" novalidate>
        <div class="kl-prods">${ps.map(p => { const so = p.soldOut || []; return `<div class="kl-pc" data-id="${p.id}"><div class="im"><img src="${esc(p.img)}" alt="${esc(p.name)}" loading="lazy">${p.sale && p.sale < p.price ? `<em>-${Math.round((1 - p.sale / p.price) * 100)}%</em>` : ''}<span class="ok">✓ Selected</span></div>
          <div class="kl-tx"><small class="kl-cat">${esc((RS.cat(p.cat) || {}).name || '')}</small><b>${esc(p.name)}</b><div class="pr"><span class="${p.sale && p.sale < p.price ? 'sl' : ''}">${money(now(p))}</span>${p.sale && p.sale < p.price ? `<s>${money(p.price)}</s>` : ''}</div></div>
          <div class="sz">${(p.sizes && p.sizes.length ? p.sizes : ['Free']).map(s => so.includes(s) ? `<button type="button" disabled>${esc(s)}</button>` : `<button type="button" data-s="${esc(s)}">${esc(s)}</button>`).join('')}</div></div>`; }).join('')}</div>
        <div class="kl-bill">
          <div class="kl-in"><label>Your name <i>*</i><input name="name" placeholder="Your full name"></label>
            <label>Full address <i>*</i><input name="address" placeholder="House, road, area, district"></label>
            <label>Mobile number <i>*</i><input name="phone" inputmode="tel" placeholder="01XXXXXXXXX"></label>
            <label>Note (optional)<input name="note" placeholder="Anything we should know?"></label></div>
          <div class="kl-sum"><h3>YOUR ORDER</h3><div id="klLines"></div>
            <div class="row"><span>Subtotal</span><span id="klSub">৳0</span></div>
            <div class="row ship"><span>Shipment</span><span><label><input type="radio" name="zone" value="inside" checked> Inside Dhaka: ৳70</label><label><input type="radio" name="zone" value="outside"> Outside Dhaka: ৳130</label></span></div>
            <div class="row tot"><span>Total</span><b id="klTot">৳0</b></div>
            <div class="kl-cod">পণ্য হাতে পেয়ে টাকা দিন (Cash on Delivery)</div>
            <p class="kl-err" id="klErr"></p>
            <button class="kl-btn block">Confirm order · অর্ডার কনফার্ম</button></div>
        </div>
      </form></div></section>
    </div>
    <div class="kl-lb" id="klLb" hidden><img alt=""><button type="button" aria-label="Close">×</button></div>`;
    // reveal sections and product cards as they scroll into view (one time)
    const rvEls = app.querySelectorAll('.nx-rv, .kl-pc');
    if ('IntersectionObserver' in window) { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
      rvEls.forEach(el => { el.classList.add('rv-in'); io.observe(el); }); }
    // zoom lightbox
    const lb = document.getElementById('klLb');
    app.querySelectorAll('[data-zoom]').forEach(el => el.onclick = () => { lb.querySelector('img').src = el.dataset.zoom; lb.hidden = false; });
    lb.onclick = () => { lb.hidden = true; };
    app.querySelectorAll('[data-rail]').forEach(b => b.onclick = () => { const r = document.getElementById('xRail'); r.scrollBy({ left: +b.dataset.rail * r.clientWidth * 0.8, behavior: 'smooth' }); });
    app.querySelectorAll('[data-go]').forEach(a => a.onclick = e => { e.preventDefault(); document.getElementById('order').scrollIntoView({ behavior: 'smooth' }); });
    app.querySelectorAll('.kl-tabs button').forEach(b => b.onclick = () => { app.querySelectorAll('.kl-tabs button').forEach(x => x.classList.toggle('on', x === b)); app.querySelectorAll('.kl-tbl').forEach(t => t.hidden = t.dataset.t !== b.dataset.tab); });
    if (showTimer) { const tick = () => { let s = Math.max(0, Math.floor((end - new Date()) / 1000)); const el = id => document.getElementById(id); if (!el('tS')) return clearInterval(tm);
      el('tD').textContent = Math.floor(s / 86400); s %= 86400; el('tH').textContent = String(Math.floor(s / 3600)).padStart(2, '0'); s %= 3600; el('tM').textContent = String(Math.floor(s / 60)).padStart(2, '0'); el('tS').textContent = String(s % 60).padStart(2, '0'); };
      const tm = setInterval(tick, 1000); tick(); }
    const form = document.getElementById('klForm');
    const zone = () => form.querySelector('input[name=zone]:checked').value;
    const draw = () => {
      const ls = Object.entries(pick).map(([k, q]) => { const [id, size] = k.split('|'); const p = ps.find(x => x.id === +id); return { k, p, size, q }; }).filter(l => l.p);
      const sub = ls.reduce((a, l) => a + now(l.p) * l.q, 0); const ship = !ls.length ? 0 : zone() === 'inside' ? (sub >= 3000 ? 0 : 70) : 130;
      document.getElementById('klLines').innerHTML = ls.length ? ls.map(l => `<div class="ln"><img src="${esc(l.p.img)}" alt=""><span>${esc(l.p.name)}${l.size !== 'Free' ? ' - ' + esc(l.size) : ''}</span><div class="q"><button type="button" data-k="${l.k}" data-d="-1">−</button>${l.q}<button type="button" data-k="${l.k}" data-d="1">+</button></div><b>${money(now(l.p) * l.q)}</b></div>`).join('') : '<p class="muted">Select a size from the products above</p>';
      document.getElementById('klSub').textContent = money(sub); document.getElementById('klTot').textContent = money(sub + ship);
      app.querySelectorAll('.kl-pc').forEach(c => { let any = false; c.querySelectorAll('.sz button[data-s]').forEach(b => { const on = !!pick[c.dataset.id + '|' + b.dataset.s]; b.classList.toggle('on', on); any = any || on; }); c.classList.toggle('on', any); });
      app.querySelectorAll('#klLines [data-k]').forEach(b => b.onclick = () => { const k = b.dataset.k; pick[k] = (pick[k] || 0) + +b.dataset.d; if (pick[k] <= 0) delete pick[k]; draw(); });
      return { ls, sub, ship, total: sub + ship };
    };
    // tapping the photo or name picks the first available size (tap again to remove)
    app.querySelectorAll('.kl-pc').forEach(c => c.onclick = e => { if (e.target.closest('.sz')) return;
      const keys = Object.keys(pick).filter(k => k.startsWith(c.dataset.id + '|'));
      if (keys.length) keys.forEach(k => delete pick[k]); else { const b = c.querySelector('.sz button[data-s]'); if (b) pick[c.dataset.id + '|' + b.dataset.s] = 1; else toast('This product is out of stock'); }
      draw(); if (!keys.length) toast('Added to your order. Change the size if needed'); });
    app.querySelectorAll('.kl-pc .sz button[data-s]').forEach(b => b.onclick = () => { const k = b.closest('.kl-pc').dataset.id + '|' + b.dataset.s; if (pick[k]) delete pick[k]; else pick[k] = 1; draw(); });
    form.querySelectorAll('input[name=zone]').forEach(r => r.onchange = draw);
    draw();
    form.onsubmit = e => {
      e.preventDefault(); const f = new FormData(form); const v = k => String(f.get(k) || '').trim(); const t = draw(); const err = document.getElementById('klErr');
      const bad = !t.ls.length ? ['', 'Please select a size for at least one product'] : !v('name') ? ['name', 'Enter your name'] : !v('address') ? ['address', 'Enter your full address'] : !/^(\+?88)?01[3-9]\d{8}$/.test(v('phone').replace(/[\s-]/g, '')) ? ['phone', 'Enter a valid mobile number (01XXXXXXXXX)'] : null;
      if (bad) { err.textContent = bad[1]; if (bad[0]) form.querySelector(`[name=${bad[0]}]`).focus(); else app.querySelector('.kl-prods').scrollIntoView({ behavior: 'smooth' }); return; }
      err.textContent = ''; const orders = RS.orders(); const no = 'RS' + (1001 + orders.length);
      orders.unshift({ no, date: new Date().toISOString(), name: v('name'), email: '', phone: v('phone'), address: v('address'), zone: zone(), note: v('note'), pay: 'Cash on Delivery', status: 'Pending',
        items: t.ls.map(l => ({ name: l.p.name, img: l.p.img, color: ((l.p.colors || [])[0] || [''])[0], size: l.size === 'Free' ? '' : l.size, qty: l.q, price: now(l.p) })), sub: t.sub, ship: t.ship, total: t.total });
      RS.saveOrders(orders); sendOrderMail(orders[0]); location.hash = '#/done/' + no;
    };
  }
  function collection() {
    const ps = visible();
    const by = s => ps.find(p => p.slug === s);
    const pick = (...s) => s.map(by).filter(Boolean);
    const must = ps.filter(p => p.featured).slice(0, 6);
    const tile = (p, lbl) => p ? `<a class="htile" href="#/p/${esc(p.slug)}"><img src="${esc(p.img)}" alt="${esc(p.name)}" loading="lazy"><span>${esc(lbl || p.name)}<em>${RS.money(p.sale && p.sale < p.price ? p.sale : p.price)}</em></span></a>` : '';
    const heroImgs = pick('zip-front-denim-shirt', 'embroidered-cuff-panjabi', 'tie-dye-overshirt').map(p => p.img);
    const denim = pick('baggy-black-wash-jeans', 'light-blue-cargo-jeans', 'washed-graphic-tee');
    const black = pick('black-zip-polo', 'charcoal-wide-leg-trouser');
    app.innerHTML = `
    <section class="h-hero">${heroImgs.map(s => `<div style="background-image:url('${s}')"></div>`).join('')}
      <div class="h-hero-txt"><small>Rana Shop</small><h1>NEW SEASON '27</h1><p>Clean cuts, rich fabrics, made for everyday Dhaka.</p><div><a class="btn light" href="#/shop">Shop now</a><a class="btn outline" href="#/c/shirts">Shirts</a></div></div></section>
    <div class="h-strip"><span>Cash on Delivery all over Bangladesh</span><span>Free delivery inside Dhaka over ৳3,000</span><span>7-day easy exchange</span></div>
    <section class="h-must"><h2 class="h-title">MUST HAVES</h2><div class="h-row">${must.map(p => tile(p)).join('')}</div></section>
    ${denim.length >= 2 ? `<section class="h-banner dark"><div class="hb-imgs">${denim.map(p => `<a href="#/p/${esc(p.slug)}" style="background-image:url('${p.img}')"></a>`).join('')}</div>
      <div class="hb-txt right"><h2>DENIM<br><small>DESTINATION</small></h2><a class="btn light" href="#/c/pants">Shop pants</a></div></section>` : ''}
    <section class="h-cats">${RS.CATS.map(c => `<a href="#/c/${c.slug}" style="background-image:url('${c.img}')"><span>${c.name.toUpperCase()}</span></a>`).join('')}</section>
    ${black.length ? `<section class="h-banner black"><div class="hb-txt"><div class="mono"><img src="img/logo-mark.png" alt=""><span>RANA <b>|</b> BLACK</span></div><p>Redefining everyday luxury.</p><a class="btn light" href="#/c/t-shirts">Explore</a></div>
      <div class="hb-imgs two">${black.map(p => `<a href="#/p/${esc(p.slug)}" style="background-image:url('${p.img}')"></a>`).join('')}</div></section>` : ''}
    <section class="h-new"><div class="wrap"><div class="sec-head"><h2>New arrivals</h2><a href="#/shop">Shop all</a></div><div class="grid">${ps.slice(0, 8).map(card).join('')}</div></div></section>
    <section class="h-feats"><div class="wrap">
      <div><svg viewBox="0 0 24 24"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="17.5" r="1.5"/><circle cx="17" cy="17.5" r="1.5"/></svg><b>FREE SHIPPING</b><small>Inside Dhaka on orders over ৳3,000</small></div>
      <div><svg viewBox="0 0 24 24"><path d="M4 13a8 8 0 0 1 16 0v4a2 2 0 0 1-2 2h-1v-6h3M4 13v4a2 2 0 0 0 2 2h1v-6H4"/></svg><b>SUPPORT 24/7</b><small>Message us on WhatsApp any time</small></div>
      <div><svg viewBox="0 0 24 24"><path d="M4 9h13l-3-3M20 15H7l3 3"/></svg><b>EASY EXCHANGE</b><small>Change size within 7 days</small></div>
      <div><svg viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="10" rx="1"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg><b>100% SECURE PAYMENT</b><small>COD, bKash, Nagad and cards</small></div></div></section>
    <section class="h-express"><div><h2>Same-Day Delivery in Dhaka</h2><p>Order before 2 PM and get it today inside Dhaka city.</p><a class="btn outline" href="#/shop">Shop now</a></div></section>
    <section class="h-news"><h3>Subscribe to our newsletter</h3><p>New arrivals and offers, straight to your inbox.</p>
      <form id="newsF"><input type="email" required placeholder="Your email address"><button class="btn">Subscribe</button></form>
      <div class="social"><a href="#" aria-label="Facebook">f</a><a href="#" aria-label="Instagram">◎</a><a href="#" aria-label="TikTok">♪</a><a href="#" aria-label="YouTube">▶</a></div></section>`;
    document.getElementById('newsF').onsubmit = e => { e.preventDefault(); const l = RS.ls.get('rs_news', []); l.push(e.target[0].value); RS.ls.set('rs_news', l); e.target.reset(); toast('Thanks for subscribing!'); };
  }
  function listing(slug, q, saleOnly) {
    const c = slug ? RS.cat(slug) : null;
    const ql = (q || '').toLowerCase().trim();
    const ps = visible().filter(p => (!slug || p.cat === slug) && (!saleOnly || (p.sale && p.sale < p.price)) && (!ql || (p.name + ' ' + p.cat + ' ' + (p.desc || '')).toLowerCase().includes(ql)));
    app.innerHTML = `<div class="page-head"><div class="wrap"><h1>${c ? c.name : saleOnly ? 'Sale' : ql ? 'Search: ' + esc(q) : 'All products'}</h1><p>${ps.length} products</p></div></div>
      <div class="wrap"><div class="filters"><a href="#/shop" class="${!slug ? 'on' : ''}">All</a>${RS.CATS.map(x => `<a href="#/c/${x.slug}" class="${x.slug === slug ? 'on' : ''}">${x.name}</a>`).join('')}</div>
      ${ps.length ? `<div class="grid" style="margin-bottom:80px">${ps.map(card).join('')}</div>` : '<p class="empty">No products here yet.</p>'}</div>`;
  }
  const SIZE_CHART = {
    shirts: [['Size', 'Chest (in)', 'Length (in)', 'Sleeve (in)'], ['S', '38', '28', '24'], ['M', '40', '29', '24.5'], ['L', '42', '30', '25'], ['XL', '44', '31', '25.5'], ['XXL', '46', '32', '26']],
    't-shirts': [['Size', 'Chest (in)', 'Length (in)'], ['S', '40', '27'], ['M', '42', '28'], ['L', '44', '29'], ['XL', '46', '30'], ['XXL', '48', '31']],
    pants: [['Size', 'Waist (in)', 'Hip (in)', 'Length (in)'], ['28', '28', '38', '40'], ['30', '30', '40', '40.5'], ['32', '32', '42', '41'], ['34', '34', '44', '41.5'], ['36', '36', '46', '42']],
    shoes: [['Size (EU)', 'UK', 'Foot length (cm)'], ['40', '6', '25.5'], ['41', '7', '26'], ['42', '8', '26.5'], ['43', '9', '27.5'], ['44', '10', '28']],
  };
  const INFO = {
    shirts: { feats: ['Premium quality fabric', 'Comfortable and breathable', 'Colour stays fast', 'Strong stitching', 'Regular fit', 'Works for office and casual'], fabric: [['Fabric', '100% Cotton'], ['GSM', '140-160'], ['Fabric type', 'Woven'], ['Fit type', 'Regular fit']] },
    pants: { feats: ['Premium quality fabric', 'Durable and long-lasting', 'Colour stays fast', 'Strong stitching', 'Comfortable fit', 'Good for every season'], fabric: [['Fabric', '98% Cotton, 2% Spandex'], ['Weight', '12 oz'], ['Fabric type', 'Denim / Twill'], ['Fit type', 'Relaxed fit']] },
    't-shirts': { feats: ['Premium quality fabric', 'Soft, comfortable and breathable', 'Print lasts 60+ washes', 'Strong stitching', 'Oversized / regular fit', 'Stylish, modern look'], fabric: [['Fabric', '100% Cotton'], ['GSM', '180-220'], ['Fabric type', 'Single jersey'], ['Fit type', 'Oversized fit']] },
    shoes: { feats: ['Premium leather', 'Soft, comfortable sole', 'Lightweight', 'Strong stitching', 'Non-slip grip', 'Goes with every outfit'], fabric: [['Upper', 'PU Leather'], ['Sole', 'Rubber'], ['Lining', 'Soft mesh'], ['Closure', 'Lace-up']] },
  };
  const ICO = {
    q: '<svg viewBox="0 0 24 24"><path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z"/></svg>',
    ok: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.8"/></svg>',
    van: '<svg viewBox="0 0 24 24"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17" cy="17.5" r="1.6"/></svg>',
    bike: '<svg viewBox="0 0 24 24"><circle cx="6" cy="16" r="3"/><circle cx="18" cy="16" r="3"/><path d="M6 16l4-7h5l3 7M10 9l-1-3H7M15 9l1-3h2"/></svg>',
    cash: '<svg viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="11" rx="1.5"/><circle cx="12" cy="12.5" r="2.5"/></svg>',
    ret: '<svg viewBox="0 0 24 24"><path d="M4 9h13l-3-3M20 15H7l3 3"/></svg>',
    lock: '<svg viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="10" rx="1.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>',
    user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
    phone: '<svg viewBox="0 0 24 24"><rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/></svg>',
    mail: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="M3.5 6l8.5 7 8.5-7"/></svg>',
    pin: '<svg viewBox="0 0 24 24"><path d="M12 21s7-6.3 7-12a7 7 0 0 0-14 0c0 5.7 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>',
    tag: '<svg viewBox="0 0 24 24"><path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8" r="1.4"/></svg>',
  };
  function product(slug, isHome) {
    const p = visible().find(x => x.slug === slug);
    if (!p) { app.innerHTML = '<div class="wrap empty"><h1>Product not found</h1><p><a class="btn" href="#/shop">Back to shop</a></p></div>'; return; }
    const c = RS.cat(p.cat);
    const info = INFO[p.cat] || INFO.shirts;
    const feats = (p.features && p.features.length) ? p.features : info.feats;
    const fabric = (p.fabric && p.fabric.length) ? p.fabric : info.fabric;
    const imgs = [p.img, ...(p.images || [])].filter(Boolean);
    const so = p.soldOut || []; let size = (p.sizes || []).find(s => !so.includes(s)) || '', color = ((p.colors || [])[0] || [''])[0], cur = 0, zone = 'inside';
    let rv = RS.ls.get('rs_recent', []).filter(id => id !== p.id); rv.unshift(p.id); RS.ls.set('rs_recent', rv.slice(0, 10));
    const related = visible().filter(x => x.cat === p.cat && x.id !== p.id).slice(0, 4);
    const chart = SIZE_CHART[p.cat];
    const off = p.sale && p.sale < p.price ? Math.round((1 - p.sale / p.price) * 100) : 0;
    const price = now(p);
    const noStock = p.sizes && p.sizes.length && !size;
    // close-up detail shots: real extra photos first, then zoomed crops of the main photo
    const crops = ['50% 30%', '30% 70%', '70% 55%', '50% 90%'];
    const details = imgs.length >= 4 ? imgs.slice(0, 4).map(s => [s, 'cover', 'center']) : [...imgs.slice(1).map(s => [s, 'cover', 'center']), ...crops.map(pos => [p.img, '230%', pos])].slice(0, 4);
    const reviews = (p.reviews || []).filter(r => r[1]);
    const others = isHome ? visible().filter(x => x.id !== p.id) : [];
    app.innerHTML = `${isHome ? '' : `<div class="crumbbar"><div class="wrap crumbs"><a href="#/">Home</a> › <a href="#/c/${p.cat}">${c ? c.name : ''}</a> › <span>${esc(p.name)}</span></div></div>`}
    <div class="wrap lp ${isHome ? 'lp-home' : ''}">
      <div class="lp-l">
        <div class="lp-gal ${imgs.length > 1 ? 'has-th' : ''}">${p.isNew || isHome ? '<span class="lp-badge">New arrival</span>' : ''}<div class="main-img zoom" id="zoomBox"><img id="mainImg" src="${esc(imgs[0])}" alt="${esc(p.name)}">
          ${imgs.length > 1 ? '<button type="button" class="arw l" data-d="-1">‹</button><button type="button" class="arw r" data-d="1">›</button>' : ''}${off ? `<span class="lp-off">-${off}%</span>` : ''}</div>
          ${imgs.length > 1 ? `<div class="lp-thumbs">${imgs.map((s, i) => `<button type="button" class="${i ? '' : 'on'}" data-i="${i}"><img src="${esc(s)}" alt=""></button>`).join('')}</div>` : ''}</div>
        <div class="lp-trust"><div>${ICO.q}<p><b>Premium Quality</b>100% checked quality</p></div><div>${ICO.ok}<p><b>Soft & Comfortable</b>All-day comfort</p></div><div>${ICO.tag}<p><b>Perfect Stitching</b>Strong and durable</p></div></div>
        <div class="lp-block"><h3 class="lp-h">Description</h3><p class="lp-desc">${esc(p.desc)}</p></div>
        <div class="lp-block lp-two">
          <div><h3 class="lp-h">Key features</h3><ul class="lp-feats">${feats.map(f => `<li>${ICO.ok}${esc(f)}</li>`).join('')}</ul></div>
          <div><h3 class="lp-h">${p.cat === 'shoes' ? 'Material' : 'Fabric'} details</h3><ul class="lp-fab">${fabric.map(r => `<li>${ICO.tag}${r[0] ? `<span>${esc(r[0])}:</span> ` : ''}<b>${esc(r[1])}</b></li>`).join('')}</ul></div>
        </div>
        ${p.colors && p.colors.length ? `<div class="lp-block"><h3 class="lp-h">Available colours</h3><div class="lp-avail">${p.colors.map(x => `<div><img src="${esc(p.img)}" alt=""><span><i style="background:${esc(x[1])}"></i>${esc(x[0])}</span></div>`).join('')}</div></div>` : ''}
        ${imgs.length > 1 ? '' : '<!--'}<div class="lp-block"><h3 class="lp-h">Take a closer look</h3>
          <div class="lp-why">${details.map(d => `<div style="background-image:url('${esc(d[0])}');background-size:${d[1]};background-position:${d[2]}"></div>`).join('')}</div></div>${imgs.length > 1 ? '' : '-->'}
        ${chart ? `<div class="lp-block" id="sizeChartBox"><h3 class="lp-h">Size chart</h3><table class="chart lp-chart">${chart.map((r, i) => `<tr>${r.map(v => i ? `<td>${v}</td>` : `<th>${v}</th>`).join('')}</tr>`).join('')}</table></div>` : ''}
        ${reviews.length ? `<div class="lp-block"><h3 class="lp-h">Customers say</h3><div class="lp-revs">${reviews.map(r => `<div><span class="st">★★★★★</span><p>${esc(r[1])}</p><b>– ${esc(r[0] || 'Customer')}</b></div>`).join('')}</div></div>` : ''}
        <div class="lp-block"><h3 class="lp-h">Delivery information</h3>
          <div class="lp-deliv"><div>${ICO.bike}<p><b>Inside Dhaka</b>Delivery charge: ৳70<br>Time: 1-2 days</p></div><div>${ICO.van}<p><b>Outside Dhaka</b>Delivery charge: ৳130<br>Time: 2-4 days</p></div></div>
          <div class="lp-cod">${ICO.cash} Cash on Delivery all over Bangladesh, pay when you receive</div></div>
      </div>
      <div class="lp-r">
        <div class="lp-head"><span class="lp-new">${p.isNew ? 'New arrival' : esc(c ? c.name : '')}</span><h1>${esc(p.name)}</h1>
          <div class="lp-price"><b>${money(price)}</b>${off ? `<s>${money(p.price)}</s><em>${off}% OFF</em>` : ''}</div>
          <ul class="lp-pts">${feats.slice(0, 4).map(f => `<li>${ICO.q}${esc(f)}</li>`).join('')}</ul></div>
        <form class="lp-order" id="orderForm" novalidate>
          <h2>Place your order</h2>
          ${p.colors && p.colors.length ? `<div class="lp-step"><h4>1. Choose colour <span id="cName">${esc(color)}</span></h4><div class="lp-colors">${p.colors.map((x, i) => `<button type="button" class="${i ? '' : 'on'}" data-c="${esc(x[0])}"><i style="background:${esc(x[1])}"></i><img src="${esc(p.img)}" alt=""><span>${esc(x[0])}</span></button>`).join('')}</div></div>` : ''}
          ${p.sizes && p.sizes.length ? `<div class="lp-step"><h4>2. Choose size ${chart ? '<a href="#" id="chartLink">Size chart</a>' : ''}</h4><div class="lp-sizes">${p.sizes.map(s => so.includes(s) ? `<button type="button" class="out" disabled title="Out of stock">${esc(s)}</button>` : `<button type="button" class="${s === size ? 'on' : ''}" data-s="${esc(s)}">${esc(s)}</button>`).join('')}</div></div>` : ''}
          <div class="lp-step lp-row"><h4>3. Quantity</h4><div class="qty"><button type="button" data-q="-1">−</button><input id="qty" value="1" inputmode="numeric"><button type="button" data-q="1">+</button></div></div>
          <div class="lp-step"><h4>4. Delivery area</h4><div class="lp-zone">
            <label class="on"><input type="radio" name="zone" value="inside" checked><span>Inside Dhaka</span><b>৳70</b></label>
            <label><input type="radio" name="zone" value="outside"><span>Outside Dhaka</span><b>৳130</b></label></div></div>
          <div class="lp-step"><h4>5. Your details</h4>
            <label class="lp-in">${ICO.user}<input name="name" required placeholder="Enter your name"></label>
            <label class="lp-in">${ICO.phone}<input name="phone" required inputmode="tel" placeholder="Mobile number (01XXXXXXXXX)"></label>
            <label class="lp-in ta">${ICO.pin}<textarea name="address" rows="2" required placeholder="Full address (house, road, area, district)"></textarea></label></div>
          <div class="lp-step"><h4>6. Extra note <small>(optional)</small></h4><textarea class="lp-note" name="note" rows="2" placeholder="Anything we should know..."></textarea></div>
          <div class="lp-sum" id="lpSum"></div>
          <p class="lp-err" id="lpErr"></p>
          <button class="lp-btn" id="confirmBtn" ${noStock ? 'disabled' : ''}>${noStock ? 'Sold out' : 'Confirm order · অর্ডার কনফার্ম'}</button>
          <p class="lp-safe">${ICO.lock} Your details are safe · Pay when you receive</p>
          <button type="button" class="lp-cart" id="addBtn" ${noStock ? 'disabled' : ''}>Or add to cart</button>
        </form>
      </div>
    </div>
    <section class="lp-why-band"><h2>Why shop with Rana Shop?</h2><div class="wrap">
      <div>${ICO.q}<p><b>Premium quality</b>100% checked products</p></div>
      <div>${ICO.cash}<p><b>Cash on Delivery</b>Pay when you receive</p></div>
      <div>${ICO.ret}<p><b>Easy exchange</b>Size exchange within 7 days</p></div>
      <div>${ICO.van}<p><b>Fast delivery</b>All over Bangladesh</p></div></div></section>
    ${isHome && others.length ? `<section class="sec lp-more"><div class="wrap"><div class="sec-head"><h2>More products</h2><a href="#/collection">View all collections</a></div><div class="grid">${others.map(card).join('')}</div></div></section>` : ''}
    ${!isHome && related.length ? `<section class="sec"><div class="wrap"><div class="sec-head"><h2>You may also like</h2><a href="#/c/${p.cat}">View all</a></div><div class="grid">${related.map(card).join('')}</div></div></section>` : ''}
    <div class="stickybar" id="sticky"><div class="wrap sb-in"><img src="${esc(p.img)}" alt=""><div class="sb-t"><b>${esc(p.name)}</b><span>${money(price)}</span></div><button class="btn lp-gold" id="sbGo">Order now</button></div></div>`;
    const zb = document.getElementById('zoomBox'), zi = document.getElementById('mainImg');
    zb.onmousemove = e => { if (e.target.closest('.arw')) return; const r = zb.getBoundingClientRect(); zi.style.transformOrigin = ((e.clientX - r.left) / r.width * 100) + '% ' + ((e.clientY - r.top) / r.height * 100) + '%'; zb.classList.add('on'); };
    zb.onmouseleave = () => zb.classList.remove('on');
    zb.onclick = e => { if (!e.target.closest('.arw')) zb.classList.toggle('tap'); };
    const show = i => { cur = (i + imgs.length) % imgs.length; zi.src = imgs[cur]; app.querySelectorAll('.lp-thumbs button').forEach((b, k) => b.classList.toggle('on', k === cur)); };
    app.querySelectorAll('.lp-thumbs button').forEach(b => b.onclick = () => show(+b.dataset.i));
    app.querySelectorAll('.arw').forEach(b => b.onclick = e => { e.stopPropagation(); show(cur + +b.dataset.d); });
    app.querySelectorAll('.lp-colors button').forEach(b => b.onclick = () => { app.querySelectorAll('.lp-colors button').forEach(x => x.classList.remove('on')); b.classList.add('on'); color = b.dataset.c; document.getElementById('cName').textContent = color; });
    app.querySelectorAll('.lp-sizes button[data-s]').forEach(b => b.onclick = () => { size = b.dataset.s; app.querySelectorAll('.lp-sizes button').forEach(x => x.classList.toggle('on', x === b)); });
    const cl = document.getElementById('chartLink'); if (cl) cl.onclick = e => { e.preventDefault(); document.getElementById('sizeChartBox').scrollIntoView({ behavior: 'smooth', block: 'center' }); };
    const q = document.getElementById('qty'); const qn = () => Math.max(1, Math.min(20, parseInt(q.value) || 1));
    const draw = () => {
      const n = qn(), sub = price * n, ship = zone === 'inside' ? (sub >= 3000 ? 0 : 70) : 130;
      document.getElementById('lpSum').innerHTML = `<h4>Order summary</h4><div><span>Price</span><span>${money(price)}</span></div><div><span>Quantity</span><span>${n}</span></div>
        <div><span>Subtotal</span><b>${money(sub)}</b></div><div><span>Delivery charge</span><span>${ship ? money(ship) : 'Free'}</span></div><div class="tot"><span>Total</span><b>${money(sub + ship)}</b></div>`;
      return { sub, ship, total: sub + ship, n };
    };
    app.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { q.value = Math.max(1, Math.min(20, qn() + +b.dataset.q)); draw(); });
    q.oninput = draw;
    app.querySelectorAll('.lp-zone input').forEach(r => r.onchange = () => { zone = r.value; app.querySelectorAll('.lp-zone label').forEach(l => l.classList.toggle('on', l.contains(r))); draw(); });
    draw();
    document.getElementById('addBtn').onclick = () => {
      if (noStock) return;
      const cart = RS.cart(); const key = p.id + '|' + color + '|' + size; const line = cart.find(l => l.key === key);
      if (line) line.qty += qn(); else cart.push({ key, id: p.id, color, size, qty: qn() });
      RS.saveCart(cart); updateCount(); toast('Added to cart' + (size ? ' (' + size + ')' : ''));
    };
    const form = document.getElementById('orderForm'), err = document.getElementById('lpErr');
    form.onsubmit = e => {
      e.preventDefault(); if (noStock) return;
      const f = new FormData(form); const v = k => String(f.get(k) || '').trim();
      const bad = !v('name') ? 'Enter your name' : !/^(\+?88)?01[3-9]\d{8}$/.test(v('phone').replace(/[\s-]/g, '')) ? 'Enter a valid mobile number (01XXXXXXXXX)' : !v('address') ? 'Enter your full address' : '';
      if (bad) { err.textContent = bad; const el = form.querySelector(`[name="${bad.includes('Name') ? 'name' : bad.includes('Mobile') ? 'phone' : 'address'}"]`); el.focus(); return; }
      err.textContent = '';
      const t = draw(); const orders = RS.orders(); const no = 'RS' + (1001 + orders.length);
      orders.unshift({ no, date: new Date().toISOString(), name: v('name'), email: '', phone: v('phone'), address: v('address'), zone, note: v('note'), pay: 'Cash on Delivery', status: 'Pending',
        items: [{ name: p.name, img: p.img, color, size, qty: t.n, price }], sub: t.sub, ship: t.ship, total: t.total });
      RS.saveOrders(orders); sendOrderMail(orders[0]); location.hash = '#/done/' + no;
    };
    document.getElementById('sbGo').onclick = () => form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    const sticky = document.getElementById('sticky');
    const io = new IntersectionObserver(([en]) => sticky.classList.toggle('show', !en.isIntersecting && window.scrollY > 300));
    io.observe(form);
  }
  function lines() {
    const ps = RS.products();
    return RS.cart().map(l => ({ ...l, p: ps.find(x => x.id === l.id) })).filter(l => l.p);
  }
  function totals(ls, zone) {
    const sub = ls.reduce((a, l) => a + now(l.p) * l.qty, 0);
    const ship = !ls.length ? 0 : zone === 'inside' ? (sub >= 3000 ? 0 : 70) : 130;
    return { sub, ship, total: sub + ship };
  }
  function cart() {
    const ls = lines();
    if (!ls.length) { const sug = visible().filter(p => p.featured).slice(0, 5); app.innerHTML = `<div class="x-ph"><div class="wrap"><div class="crumbs"><a href="#/">Home</a> / <span>Bag</span></div><h1>Your bag</h1><p>Your bag is empty.</p></div></div><div class="wrap x-pgb"><div class="x-empty"><svg viewBox="0 0 24 24"><path d="M6.3 7h11.4a1 1 0 0 1 1 1.1l-1.1 11a1 1 0 0 1-1 .9H7.4a1 1 0 0 1-1-.9L5.3 8.1A1 1 0 0 1 6.3 7z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></svg><h2>Nothing in your bag yet</h2><p>Start with this week's most loved pieces.</p><a class="nx-btn" href="#/shop">Shop new in</a></div>${sug.length ? `<div class="nx-head x-sugh"><div><small>YOU MAY LIKE</small><h2>Most loved right now</h2></div></div><div class="grid nx-grid">${sug.map(card).join('')}</div>` : ''}</div>`; return; }
    const t = totals(ls, 'inside');
    app.innerHTML = `<div class="page-head"><div class="wrap"><h1>Your cart</h1></div></div><div class="wrap" style="padding:30px 24px 80px">
      <table class="cart-tbl">${ls.map((l, i) => `<tr><td><img src="${esc(l.p.img)}" alt=""></td><td><b style="font-weight:500">${esc(l.p.name)}</b><br><small style="color:var(--muted)">${esc([l.color, l.size].filter(Boolean).join(' / '))}</small></td>
        <td><div class="qty"><button data-i="${i}" data-d="-1">−</button><input value="${l.qty}" readonly><button data-i="${i}" data-d="1">+</button></div></td><td class="hide-m">${money(now(l.p))}</td><td><b style="font-weight:500">${money(now(l.p) * l.qty)}</b></td><td><a href="#" data-rm="${i}" style="color:var(--muted)">✕</a></td></tr>`).join('')}</table>
      <div style="max-width:380px;margin-left:auto" class="summary"><div class="row"><span>Subtotal</span><b>${money(t.sub)}</b></div><p style="font-size:.85rem;color:var(--muted);margin:8px 0 18px">Delivery is added at checkout.</p><a class="btn block" href="#/checkout">Checkout</a></div></div>`;
    const c = RS.cart();
    app.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { const l = c[b.dataset.i]; l.qty = Math.max(1, l.qty + +b.dataset.d); RS.saveCart(c); updateCount(); cart(); });
    app.querySelectorAll('[data-rm]').forEach(b => b.onclick = e => { e.preventDefault(); c.splice(+b.dataset.rm, 1); RS.saveCart(c); updateCount(); cart(); });
  }
  function checkout() {
    const ls = lines();
    if (!ls.length) { location.hash = '#/cart'; return; }
    app.innerHTML = `<div class="page-head"><div class="wrap"><h1>Checkout</h1></div></div>
    <form class="wrap co" id="coForm"><div>
      <label>Full name *<input name="name" required></label>
      <label>Mobile number *<input name="phone" required pattern="(\\+?88)?01[3-9][0-9]{8}" placeholder="01XXXXXXXXX"></label>
      <label>Full address *<textarea name="address" rows="2" required placeholder="House, road, area"></textarea></label>
      <label>Delivery area<select name="zone" id="zone"><option value="inside">Inside Dhaka (৳70, free over ৳3,000)</option><option value="outside">Outside Dhaka (৳130)</option></select></label>
      <label>Note (optional)<input name="note"></label>
      <div class="opt-label">Payment</div><div class="pay">
        <label><input type="radio" name="pay" value="Cash on Delivery" checked> Cash on Delivery</label>
        <label><input type="radio" name="pay" value="bKash"> bKash</label>
        <label><input type="radio" name="pay" value="Nagad"> Nagad</label>
        <label><input type="radio" name="pay" value="Card"> Visa / Mastercard</label></div></div>
      <div><div class="summary" id="sum"></div></div></form>`;
    const zone = document.getElementById('zone');
    const draw = () => { const t = totals(ls, zone.value); document.getElementById('sum').innerHTML = `<h3 style="font-family:var(--hf);font-size:1.6rem;margin-bottom:14px">Order summary</h3>
      ${ls.map(l => `<div class="row"><span>${esc(l.p.name)} × ${l.qty}<br><small style="color:var(--muted)">${esc([l.color, l.size].filter(Boolean).join(' / '))}</small></span><span>${money(now(l.p) * l.qty)}</span></div>`).join('')}
      <div class="row" style="border-top:1px solid var(--line);margin-top:8px;padding-top:12px"><span>Subtotal</span><span>${money(t.sub)}</span></div><div class="row"><span>Delivery</span><span>${t.ship ? money(t.ship) : 'Free'}</span></div>
      <div class="row total"><span>Total</span><span>${money(t.total)}</span></div><button class="btn block" style="margin-top:18px">Place order</button>`; };
    zone.onchange = draw; draw();
    document.getElementById('coForm').onsubmit = e => {
      e.preventDefault(); const f = new FormData(e.target); const t = totals(ls, f.get('zone'));
      const sentTo = '';
      const orders = RS.orders(); const no = 'RS' + (1001 + orders.length);
      orders.unshift({ no, date: new Date().toISOString(), name: f.get('name'), email: sentTo, phone: f.get('phone'), address: f.get('address'), zone: f.get('zone'), note: f.get('note'), pay: f.get('pay'), status: 'Pending',
        items: ls.map(l => ({ name: l.p.name, img: l.p.img, color: l.color, size: l.size, qty: l.qty, price: now(l.p) })), ...t });
      RS.saveOrders(orders); RS.saveCart([]); updateCount(); sendOrderMail(orders[0]); location.hash = '#/done/' + no;
    };
  }
  function sendOrderMail(o) {
    const cfg = RS.EMAILJS;
    if (!o.email || !(cfg.publicKey && cfg.serviceId && cfg.templateId && window.emailjs)) return;
    const items = o.items.map(i => `${i.name} (${[i.color, i.size].filter(Boolean).join(' / ')}) x ${i.qty} = ${money(i.price * i.qty)}`).join('\n');
    emailjs.send(cfg.serviceId, cfg.templateId, { to_email: o.email, name: o.name, order_no: o.no, items, total: money(o.total), payment: o.pay, address: o.address, whatsapp: RS.SHOP.whatsapp },
      { publicKey: cfg.publicKey }).catch(() => {});
  }
  function done(no) {
    const o = RS.orders().find(x => x.no === no) || {};
    const wa = waNum(RS.settings().whatsapp);
    const mailOn = RS.EMAILJS.publicKey && RS.EMAILJS.serviceId && RS.EMAILJS.templateId;
    app.innerHTML = `<div class="wrap done"><img src="img/logo-mark.png" alt="" style="width:72px;margin:0 auto 22px;border-radius:50%"><h1>Thank you!</h1>
      <p style="color:var(--muted);margin-bottom:6px">Your order has been placed.</p>
      <p style="font-size:1.4rem;margin-bottom:6px">Order number: <b>${esc(no)}</b></p>
      ${o.email && mailOn ? `<p style="color:var(--muted);margin-bottom:6px">We sent the details to <b>${esc(o.email)}</b>.</p>` : ''}
      <p style="color:var(--muted);margin-bottom:28px">For any question, message us on WhatsApp: <b>${esc(RS.settings().whatsapp)}</b></p>
      <a class="btn" target="_blank" href="https://wa.me/${wa}?text=${encodeURIComponent('Hi, my order number is ' + no)}">WhatsApp us</a> <a class="btn ghost" href="#/shop">Continue shopping</a></div>`;
  }
  // per-page title, description and Product schema for search engines / link previews
  const BASE = 'https://abid2929.github.io/RANA-SHOP/';
  function seo(h) {
    const set = (sel, attr, v) => { const el = document.querySelector(sel); if (el) el.setAttribute(attr, v); };
    let title = 'Rana Shop | Premium Menswear in Bangladesh: Shirts, Pants, T-Shirts, Shoes', desc = '', img = BASE + 'img/og.jpg', ld = null;
    if (h[0] === 'p') { const p = visible().find(x => x.slug === h[1]); if (p) { const c = RS.cat(p.cat);
      title = `${p.name} | ${c ? c.name : ''} | Rana Shop`; desc = `${p.name}: ${p.desc} Price ${money(now(p))}. Cash on Delivery all over Bangladesh.`; if (!/^data:/.test(p.img)) img = BASE + p.img;
      ld = { '@context': 'https://schema.org', '@type': 'Product', name: p.name, description: p.desc, image: img, sku: 'RS-' + p.id, brand: { '@type': 'Brand', name: 'Rana Shop' }, category: c ? c.name : '',
        offers: { '@type': 'Offer', priceCurrency: 'BDT', price: now(p), availability: (p.sizes || []).some(s => !(p.soldOut || []).includes(s)) || !(p.sizes || []).length ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock', url: BASE + '#/p/' + p.slug, seller: { '@type': 'Organization', name: 'Rana Shop' } } }; } }
    else if (h[0] === 'c') { const c = RS.cat(h[1]); if (c) { title = `Men's ${c.name} in Bangladesh | Rana Shop`; desc = `Shop men's ${c.name.toLowerCase()} at Rana Shop. Premium quality, Cash on Delivery all over Bangladesh.`; } }
    else if (h[0] === 'shop' || h[0] === 'collection') { title = 'All Products | Rana Shop'; }
    else if (h[0] === 'cart' || h[0] === 'checkout' || h[0] === 'done') { title = (h[0] === 'cart' ? 'Cart' : h[0] === 'checkout' ? 'Checkout' : 'Order placed') + ' | Rana Shop'; }
    if (h[0] === 'info' && PAGES[h[1]]) title = PAGES[h[1]][0] + ' | Rana Shop'; else if (h[0] === 'wishlist') title = 'Wishlist | Rana Shop';
    document.title = title;
    if (desc) { set('meta[name="description"]', 'content', desc); set('meta[property="og:description"]', 'content', desc); }
    set('meta[property="og:title"]', 'content', title); set('meta[property="og:image"]', 'content', img); set('meta[property="og:url"]', 'content', BASE + location.hash);
    set('link[rel="canonical"]', 'href', BASE + (h[0] === 'p' || h[0] === 'c' ? location.hash : ''));
    let tag = document.getElementById('ldPage'); if (tag) tag.remove();
    if (ld) { tag = document.createElement('script'); tag.type = 'application/ld+json'; tag.id = 'ldPage'; tag.textContent = JSON.stringify(ld); document.head.appendChild(tag); }
  }
  // ---------- v8.1: footer contact/social/app badges (from admin Settings), newsletter, wishlist, info pages ----------
  const SOC = {
    facebook: '<svg viewBox="0 0 24 24"><path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" class="st"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".6"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24"><path d="M16.6 3c.4 2.3 1.9 3.8 4.1 4v3.1c-1.5 0-2.9-.4-4.1-1.2v6.3c0 3.3-2.6 5.8-5.8 5.8S5 18.4 5 15.2s2.6-5.8 5.8-5.8c.3 0 .6 0 .9.1v3.2c-.3-.1-.6-.2-.9-.2-1.5 0-2.7 1.2-2.7 2.7s1.2 2.7 2.7 2.7 2.7-1.2 2.7-2.7V3z"/></svg>',
    youtube: '<svg viewBox="0 0 24 24"><path d="M21.6 7.2a2.6 2.6 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.6 2.6 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.6 2.6 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.6 2.6 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15V9l5.2 3z"/></svg>',
  };
  const APPLE = '<svg viewBox="0 0 24 24"><path d="M16.4 12.7c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.1-2.8.9-3.5.9-.7 0-1.9-.8-3-.8-1.6 0-3 .9-3.8 2.3-1.6 2.8-.4 7 1.2 9.3.8 1.1 1.7 2.4 2.9 2.3 1.2 0 1.6-.7 3-.7s1.8.7 3 .7c1.3 0 2.1-1.1 2.8-2.3.9-1.3 1.3-2.6 1.3-2.6s-2.5-1-2.5-3.8zM14.2 5.8c.6-.8 1.1-1.8 1-2.8-.9 0-2 .6-2.7 1.4-.6.7-1.1 1.7-1 2.7 1 .1 2-.5 2.7-1.3z"/></svg>';
  const PLAY = '<svg viewBox="0 0 24 24" class="st"><path d="M5.5 3.6v16.8c0 .4.4.6.7.4l14.5-8.4c.3-.2.3-.6 0-.8L6.2 3.2c-.3-.2-.7 0-.7.4zM5.8 3.4l9.6 9.6M5.8 20.6l9.6-9.6"/></svg>';
  const waNum = n => String(n || '').replace(/\D/g, '').replace(/^0/, '880');
  function footerFill() {
    const S = RS.settings();
    const soc = Object.keys(SOC).map(k => `<a href="${esc(S[k] || '#/info/contact')}" ${S[k] ? 'target="_blank" rel="noopener"' : ''} aria-label="${k}" title="${k[0].toUpperCase() + k.slice(1)}">${SOC[k]}</a>`).join('');
    const badge = (url, ico, l1, l2) => `<a class="x-app" href="${esc(url || '#')}" ${url ? 'target="_blank" rel="noopener"' : 'data-soon="1"'}>${ico}<span><small>${l1}</small><b>${l2}</b></span>${url ? '' : '<em>Soon</em>'}</a>`;
    const el = id => document.getElementById(id);
    if (el('xSoc')) el('xSoc').innerHTML = soc;
    if (el('xApps')) el('xApps').innerHTML = badge(S.appStore, APPLE, 'Download on the', 'App Store') + badge(S.playStore, PLAY, 'Get it on', 'Google Play');
    if (el('xContact')) el('xContact').innerHTML = `<a href="tel:${esc(S.phone)}">${ICO.phone}<span><small>Call us</small>${esc(S.phone)}</span></a>
      <a href="https://wa.me/${waNum(S.whatsapp)}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24"><path d="M4 20l1.3-3.9A8 8 0 1 1 8 19z"/><path d="M9 9.5c.3 2.3 2.2 4.3 4.6 4.8l1-1.1 1.9.8"/></svg><span><small>WhatsApp</small>${esc(S.whatsapp)}</span></a>
      <a href="mailto:${esc(S.email)}">${ICO.mail}<span><small>Email</small>${esc(S.email)}</span></a>
      <a href="#/info/contact">${ICO.pin}<span><small>${esc(S.hours)}</small>${esc(S.address)}</span></a>`;
    document.querySelectorAll('[data-soon]').forEach(a => a.onclick = e => { e.preventDefault(); toast('Our app is coming soon'); });
    const f = el('xNews'); if (f && !f._on) { f._on = 1; f.onsubmit = e => { e.preventDefault(); const v = f.e.value.trim(), m = el('xNewsMsg');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { m.textContent = 'Please enter a valid email address.'; m.className = 'x-news-m bad'; f.e.focus(); return; }
      const l = RS.subs(); if (!l.some(x => x.email === v.toLowerCase())) { l.unshift({ email: v.toLowerCase(), date: new Date().toISOString() }); RS.saveSubs(l); }
      f.reset(); m.textContent = 'Thank you. You are on the list.'; m.className = 'x-news-m ok'; }; }
  }
  function wishCount() { const n = wish().filter(id => visible().some(p => p.id === id)).length, b = document.getElementById('wishCount'); if (b) { b.textContent = n; b.hidden = !n; } }
  function wishlist() {
    const ps = wish().map(id => visible().find(p => p.id === id)).filter(Boolean);
    app.innerHTML = `<div class="x-ph"><div class="wrap"><div class="crumbs"><a href="#/">Home</a> / <span>Wishlist</span></div><h1>Wishlist</h1><p>${ps.length ? ps.length + ' saved item' + (ps.length > 1 ? 's' : '') : 'Tap the heart on any product to save it here.'}</p></div></div>
      <div class="wrap x-pgb">${ps.length ? `<div class="grid nx-grid">${ps.map(card).join('')}</div>` : `<div class="x-empty">${'<svg viewBox="0 0 24 24"><path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/></svg>'}<h2>Nothing saved yet</h2><p>Save the pieces you love and come back to them any time.</p><a class="nx-btn" href="#/shop">Explore new in</a></div>`}</div>`;
  }
  const PAGES = {
    about: ['About Rana Shop', 'Menswear made for everyday life.', () => `<p class="x-lead">Rana Shop is a Dhaka menswear label for shirts, pants, t-shirts and shoes that look sharp, feel easy and last.</p>
      <p>We keep the collection small on purpose. Every piece is chosen for its fabric, cut and finishing, then checked by hand before it ships. No noise, no gimmicks: just well-made clothes at honest prices.</p>
      <div class="x-cols3"><div><b>01</b><h3>Fabric first</h3><p>Breathable cottons, rigid denim and soft leathers picked for the Bangladeshi climate.</p></div><div><b>02</b><h3>Honest pricing</h3><p>Fair prices with no fake mark-ups. What you see is what you pay.</p></div><div><b>03</b><h3>Easy service</h3><p>Cash on Delivery nationwide and a 7-day size exchange on every order.</p></div></div>`],
    contact: ['Contact us', 'We usually reply within an hour during opening times.', () => { const S = RS.settings(); return `<div class="x-cards">
      <a href="tel:${esc(S.phone)}">${ICO.phone}<small>Call us</small><b>${esc(S.phone)}</b><span>${esc(S.hours)}</span></a>
      <a href="https://wa.me/${waNum(S.whatsapp)}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24"><path d="M4 20l1.3-3.9A8 8 0 1 1 8 19z"/></svg><small>WhatsApp</small><b>${esc(S.whatsapp)}</b><span>Fastest way to reach us</span></a>
      <a href="mailto:${esc(S.email)}">${ICO.mail}<small>Email</small><b>${esc(S.email)}</b><span>For orders and partnerships</span></a>
      <div>${ICO.pin}<small>Address</small><b>${esc(S.address)}</b><span>Online store, delivery nationwide</span></div></div>`; }],
    delivery: ['Delivery', 'Fast delivery across Bangladesh.', () => `<table class="x-tbl"><tr><th>Area</th><th>Charge</th><th>Time</th></tr><tr><td>Inside Dhaka</td><td>৳70 · free over ৳3,000</td><td>1 to 2 days</td></tr><tr><td>Outside Dhaka</td><td>৳130</td><td>2 to 4 days</td></tr></table>
      <h3>How it works</h3><p>After you order, our team calls to confirm. Your parcel is then handed to a trusted courier partner and delivered to your door. You pay in cash when it arrives. No advance payment is needed.</p>
      <h3>Check before you pay</h3><p>You can check the product in front of the delivery person before paying.</p>`],
    returns: ['Returns & exchange', '7-day size exchange on every order.', () => `<p class="x-lead">If the size is not right, we will swap it. Simple as that.</p>
      <h3>Size exchange</h3><p>Contact us within 7 days of delivery. The item must be unworn, unwashed and have its tags. We send the new size and collect the old one; you only pay the delivery charge.</p>
      <h3>Wrong or damaged item</h3><p>If we sent the wrong item or it arrived damaged, tell us within 48 hours with a photo. We replace it free of charge.</p>
      <h3>Not eligible</h3><p>Items that were worn, washed, altered or are on final sale cannot be exchanged.</p>`],
    refund: ['Refund policy', 'How refunds work at Rana Shop.', () => `<p>If an item is out of stock after you order, or we cannot replace a wrong or damaged item, we refund you in full.</p>
      <h3>How you get your money</h3><p>Refunds are sent by bKash or Nagad within 3 to 7 working days after we receive the item back.</p>
      <h3>Delivery charges</h3><p>Delivery charges are refunded only when the mistake was ours.</p>`],
    privacy: ['Privacy policy', 'Your details stay private.', () => `<p>We collect only what we need to deliver your order: your name, mobile number and address, and your email if you join our list.</p>
      <h3>How we use it</h3><p>To confirm and deliver your order, to contact you about it, and, if you subscribed, to send occasional news and offers.</p>
      <h3>Sharing</h3><p>We share your name, number and address only with the courier that delivers your parcel. We never sell your data.</p>
      <h3>Your choice</h3><p>Ask us at any time to see or delete your details, or unsubscribe from emails.</p>`],
    terms: ['Terms of service', 'The simple rules of shopping with us.', () => `<h3>Orders</h3><p>An order is confirmed after our team calls you. We may cancel an order if a product is out of stock or the details cannot be confirmed.</p>
      <h3>Prices</h3><p>All prices are in Bangladeshi Taka (৳) and include VAT where it applies. Delivery charges are shown before you confirm.</p>
      <h3>Products</h3><p>We show colours as accurately as we can, but screens differ slightly.</p>
      <h3>Exchanges and refunds</h3><p>See our <a href="#/info/returns">Returns &amp; exchange</a> and <a href="#/info/refund">Refund policy</a> pages.</p>`],
    faq: ['FAQ', 'Answers to the questions we hear most.', () => `<div class="x-faq">${[['Do I need to pay in advance?', 'No. Every order is Cash on Delivery: you pay when the parcel reaches you.'], ['How long does delivery take?', 'Inside Dhaka 1 to 2 days, outside Dhaka 2 to 4 days.'], ['How much is delivery?', 'Inside Dhaka ৳70 (free over ৳3,000) and outside Dhaka ৳130.'], ['What if the size does not fit?', 'Contact us within 7 days and we will exchange it for another size.'], ['How do I find my size?', 'Each product page has a size chart, and our <a href="#/info/size">size guide</a> covers every category.'], ['Can I order several products at once?', 'Yes. Add them to your bag, or use the quick order form on the homepage.'], ['How do I track my order?', 'Use <a href="#/info/track">Track your order</a> with your order number, or message us on WhatsApp.']].map(([q, a]) => `<details><summary>${q}<i>+</i></summary><p>${a}</p></details>`).join('')}</div>`],
    size: ['Size guide', 'All measurements in inches unless noted.', () => RS.CATS.filter(c => SIZE_CHART[c.slug]).map(c => `<h3>${c.name}</h3><div class="nx-tblw"><table class="x-tbl">${SIZE_CHART[c.slug].map((r, k) => `<tr>${r.map(v => k ? `<td>${v}</td>` : `<th>${v}</th>`).join('')}</tr>`).join('')}</table></div>`).join('') + '<p class="x-note">Between two sizes? Pick the larger one for a relaxed fit. You can always swap within 7 days.</p>'],
    track: ['Track your order', 'Enter the order number from your confirmation.', () => `<form class="x-track" id="xTrack"><input name="no" placeholder="Order number, e.g. RS1001" required><input name="ph" inputmode="tel" placeholder="Mobile number used for the order" required><button class="nx-btn">Track order</button></form><div id="xTrackOut"></div>`],
  };
  function info(k) {
    const pg = PAGES[k] || PAGES.about;
    app.innerHTML = `<div class="x-ph"><div class="wrap"><div class="crumbs"><a href="#/">Home</a> / <span>${pg[0]}</span></div><h1>${pg[0]}</h1><p>${pg[1]}</p></div></div>
      <div class="wrap x-pgb x-info"><nav class="x-side">${Object.keys(PAGES).map(x => `<a href="#/info/${x}" class="${x === k ? 'on' : ''}">${PAGES[x][0]}</a>`).join('')}</nav><article class="x-art">${pg[2]()}</article></div>`;
    const tf = document.getElementById('xTrack');
    if (tf) tf.onsubmit = e => { e.preventDefault(); const no = tf.no.value.trim().toUpperCase(), ph = tf.ph.value.replace(/\D/g, '').slice(-10);
      const o = RS.orders().find(x => x.no.toUpperCase() === no && String(x.phone).replace(/\D/g, '').slice(-10) === ph), out = document.getElementById('xTrackOut');
      if (!o) { out.innerHTML = `<p class="x-note bad">We could not find that order. Check the number, or message us on WhatsApp.</p>`; return; }
      const steps = ['Pending', 'Confirmed', 'Shipped', 'Delivered'], at = o.status === 'Cancelled' ? -1 : Math.max(0, steps.indexOf(o.status));
      out.innerHTML = `<div class="x-trk"><div class="x-trk-h"><b>Order ${esc(o.no)}</b><span>${new Date(o.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })} · ${money(o.total)}</span></div>
        ${at < 0 ? '<p class="x-note bad">This order was cancelled.</p>' : `<ol>${steps.map((s, i) => `<li class="${i <= at ? 'on' : ''}"><i></i>${s === 'Pending' ? 'Order placed' : s}</li>`).join('')}</ol>`}
        <ul>${(o.items || []).map(l => `<li><img src="${esc(l.img)}" alt=""><span>${esc(l.name)}<small>${esc([l.color, l.size].filter(Boolean).join(' / '))} × ${l.qty}</small></span></li>`).join('')}</ul></div>`; };
  }
  function route() {
    const h = location.hash.replace(/^#\/?/, '').split('/');
    document.querySelector('.nav').classList.remove('open');
    document.querySelectorAll('.nav a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === location.hash));
    ({ '': landing, collection: () => listing(), search: () => listing(null, decodeURIComponent(h[1] || '')), sale: () => listing(null, '', true), shop: () => listing(), c: () => listing(h[1]), p: () => product(h[1]), cart, checkout, done: () => done(h[1]), wishlist, info: () => info(h[1]) }[h[0]] || landing)();
    seo(h); window.scrollTo(0, 0); updateCount(); wishCount();
  }
  window.addEventListener('hashchange', route); footerFill(); route();
})();
