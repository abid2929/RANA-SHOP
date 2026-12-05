(function () {
  const { esc, money } = RS;
  const root = document.getElementById('root');
  const EMAIL = 'admin@ranashop.com', PASS = 'admin123';
  const STATUSES = ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];
  const pillCls = { Pending: 'y', Confirmed: 'b', Shipped: 'b', Delivered: 'g', Cancelled: 'r' };
  const src = img => /^(data:|https?:)/.test(img) ? img : '../' + img;
  const authed = () => sessionStorage.getItem('rs_admin') === '1';

  function login(err) {
    root.innerHTML = `<div class="login"><form class="box" id="lf" style="padding:34px">
      <div class="logo" style="justify-content:center;margin-bottom:24px"><img class="mark-img" src="../img/logo-mark.png" alt=""><span style="font-size:1.3rem">RANA SHOP</span></div>
      <h1 style="font-family:var(--bf);font-size:1.2rem;font-weight:500;text-align:center;margin-bottom:20px">Admin login</h1>
      ${err ? `<p style="color:var(--sale);margin-bottom:12px;font-size:.9rem">${err}</p>` : ''}
      <label>Email<input name="email" type="email" required autocomplete="username"></label>
      <label>Password<input name="pass" type="password" required></label>
      <button class="btn block">Log in</button></form></div>`;
    document.getElementById('lf').onsubmit = e => {
      e.preventDefault(); const f = new FormData(e.target);
      if (f.get('email').trim().toLowerCase() === EMAIL && f.get('pass') === PASS) { sessionStorage.setItem('rs_admin', '1'); route(); }
      else login('Email or password is wrong.');
    };
  }
  function shell(active, title, body, action) {
    const pending = RS.orders().filter(o => o.status === 'Pending').length;
    root.innerHTML = `<div class="adm"><aside class="side">
      <a class="logo" href="#/"><img class="mark-img" src="../img/logo-mark.png" alt=""><span>RANA SHOP</span></a>
      <a href="#/" class="${active === 'dash' ? 'on' : ''}">Dashboard</a>
      <a href="#/orders" class="${active === 'orders' ? 'on' : ''}">Orders ${pending ? `<span class="pill y" style="margin-left:6px">${pending}</span>` : ''}</a>
      <a href="#/products" class="${active === 'products' ? 'on' : ''}">Products</a>
      <a href="#/new" class="${active === 'new' ? 'on' : ''}">+ Add product</a>
      <a href="#/settings" class="${active === 'settings' ? 'on' : ''}">Settings</a>
      <a href="../" target="_blank">View website ↗</a>
      <a href="#" id="logout">Log out</a></aside>
      <main class="adm-main"><h1>${title}${action || ''}</h1>${body}</main></div>`;
    document.getElementById('logout').onclick = e => { e.preventDefault(); sessionStorage.removeItem('rs_admin'); login(); };
  }
  function dash() {
    const os = RS.orders(), ps = RS.products();
    const sales = os.filter(o => o.status !== 'Cancelled').reduce((a, o) => a + o.total, 0);
    shell('dash', 'Dashboard', `<div class="stats">
      <div class="box"><small>Total sales</small><b>${money(sales)}</b></div>
      <div class="box"><small>Orders</small><b>${os.length}</b></div>
      <div class="box"><small>Pending orders</small><b>${os.filter(o => o.status === 'Pending').length}</b></div>
      <div class="box"><small>Products</small><b>${ps.length}</b></div></div>
      <div class="box"><h2>Latest orders</h2>${ordersTable(os.slice(0, 5))}</div>
      <div class="box" style="font-size:.88rem;color:var(--muted)">This is a demo. Products and orders you add are saved in this browser only.
        <a href="#" id="reset" style="color:var(--sale);margin-left:8px">Reset demo data</a></div>`);
    bindOrders();
    document.getElementById('reset').onclick = e => { e.preventDefault(); if (confirm('Reset all demo products and orders?')) { RS.reset(); route(); } };
  }
  const ST_BN = { Pending: 'পেন্ডিং', Confirmed: 'কনফার্মড', Shipped: 'শিপড', Delivered: 'ডেলিভারড', Cancelled: 'বাতিল' };
  const ST_IC = { Pending: '<i class="dot"></i>', Confirmed: '<i class="dot"></i>', Shipped: '<i class="dot"></i>', Delivered: '<i class="dot"></i>', Cancelled: '<i class="dot"></i>' };
  const IC = {
    eye: '<svg viewBox="0 0 24 24"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    truck: '<svg viewBox="0 0 24 24"><path d="M2 6h11v10H2zM13 9h4.5l3.5 3.5V16h-8z"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/></svg>',
    print: '<svg viewBox="0 0 24 24"><path d="M6 9V3h12v6M6 18H4a1 1 0 0 1-1-1v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6a1 1 0 0 1-1 1h-2"/><path d="M6 14h12v7H6z"/></svg>',
    pin: '<svg viewBox="0 0 24 24"><path d="M12 21s7-6.3 7-12a7 7 0 0 0-14 0c0 5.7 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>',
    wa: '<svg viewBox="0 0 24 24"><path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1.2-1.4-2-1-1 .8a4 4 0 0 1-2.1-2.1l.8-1-1-2z"/></svg>',
    call: '<svg viewBox="0 0 24 24"><path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z"/></svg>',
    cal: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
    clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    cash: '<svg viewBox="0 0 24 24"><rect x="2" y="6" width="20" height="12" rx="1.5"/><circle cx="12" cy="12" r="2.5"/></svg>',
  };
  const waNo = ph => String(ph || '').replace(/\D/g, '').replace(/^0/, '880');
  function ordersTable(os) {
    if (!os.length) return '<p style="color:var(--muted)">No orders yet. Place one from the website to see it here.</p>';
    const all = RS.orders(); const serial = o => all.length - all.findIndex(x => x.no === o.no);
    return `<div class="ol-bulk" id="olBulk" hidden><b id="olN">0</b> টি সিলেক্টেড <select id="olSt"><option value="">স্ট্যাটাস বদলান...</option>${STATUSES.map(s => `<option value="${s}">${ST_BN[s]}</option>`).join('')}</select><button type="button" class="btn sm danger" id="olDel">Delete</button></div>
    <div class="ol"><div class="ol-head"><label><input type="checkbox" id="olAll"></label><span>Order</span><span></span><span>Customer</span><span>Phone</span><span>Amount</span><span>Date</span><span>Status</span><span></span></div>
    ${os.map(o => { const it = (o.items || [])[0] || {}; const d = new Date(o.date); const more = (o.items || []).length - 1; const wa = waNo(o.phone); const paid = !!o.paid;
      return `<div class="ol-row orow ${o.status === 'Pending' && !o.seen ? 'new' : ''}" data-no="${o.no}">
      <label class="ol-ck"><input type="checkbox" class="olc" value="${o.no}"></label>
      <div class="ol-id"><b>${esc(o.no)}</b><small>#${serial(o)}</small></div>
      <div class="ol-img">${it.img ? `<img src="${src(it.img)}" alt="">` : ''}${more > 0 ? `<em>+${more}</em>` : ''}</div>
      <div class="ol-cus"><b>${esc(o.name)}</b><span>${IC.pin}${esc(o.address || '')}${o.zone ? ` (${o.zone === 'inside' ? 'ঢাকার ভিতরে' : 'ঢাকার বাইরে'})` : ''}</span></div>
      <div class="ol-ph"><b>${esc(o.phone)}</b><div><a class="wa" href="https://wa.me/${wa}" target="_blank" rel="noopener">${IC.wa}Chat</a><a class="call" href="tel:${esc(o.phone)}">${IC.call}Call</a></div></div>
      <div class="ol-amt"><b>${money(o.total)}</b><span class="pay">${IC.cash}${o.pay === 'Cash on Delivery' || !o.pay ? 'COD' : esc(o.pay)}</span>
        <select class="qp" data-no="${o.no}"><option value="0" ${paid ? '' : 'selected'}>বকেয়া (${o.pay === 'Cash on Delivery' || !o.pay ? 'COD' : esc(o.pay)})</option><option value="1" ${paid ? 'selected' : ''}>পরিশোধিত</option></select></div>
      <div class="ol-date"><span>${IC.cal}${d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</span><span>${IC.clock}${d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</span></div>
      <div class="ol-st"><span class="badge s-${o.status}">${ST_IC[o.status] || ''} ${ST_BN[o.status] || esc(o.status)}</span>
        <select class="qs" data-no="${o.no}">${STATUSES.map(s => `<option value="${s}" ${s === o.status ? 'selected' : ''}>${ST_BN[s]}</option>`).join('')}</select></div>
      <div class="ol-act"><a href="#/order/${o.no}" title="View">${IC.eye}</a><button type="button" class="ship" data-ship="${o.no}" title="Mark as shipped">${IC.truck}</button><a href="#/order/${o.no}/print" title="Print invoice">${IC.print}</a></div>
    </div>`; }).join('')}</div>`;
  }
  function bindOrders() {
    const save = (no, fn, msg) => { const os = RS.orders(); const o = os.find(x => x.no === no); if (!o) return; fn(o); RS.saveOrders(os); toast(msg(o)); route(); };
    root.querySelectorAll('.qs').forEach(sel => { sel.onclick = e => e.stopPropagation(); sel.onchange = () => save(sel.dataset.no, o => { o.status = sel.value; }, o => o.no + ': ' + ST_BN[o.status]); });
    root.querySelectorAll('.qp').forEach(sel => { sel.onclick = e => e.stopPropagation(); sel.onchange = () => save(sel.dataset.no, o => { o.paid = sel.value === '1'; }, o => o.no + ': ' + (o.paid ? 'পরিশোধিত' : 'বকেয়া')); });
    root.querySelectorAll('[data-ship]').forEach(b => b.onclick = e => { e.stopPropagation(); save(b.dataset.ship, o => { o.status = 'Shipped'; }, o => o.no + ': শিপড'); });
    root.querySelectorAll('.orow').forEach(r => r.onclick = e => { if (!e.target.closest('a,select,button,input,label')) location.hash = '#/order/' + r.dataset.no; });
    const bulk = document.getElementById('olBulk'); if (!bulk) return;
    const picked = () => [...root.querySelectorAll('.olc:checked')].map(c => c.value);
    const upd = () => { const n = picked().length; bulk.hidden = !n; document.getElementById('olN').textContent = n; };
    root.querySelectorAll('.olc').forEach(c => c.onchange = upd);
    document.getElementById('olAll').onchange = e => { root.querySelectorAll('.olc').forEach(c => { c.checked = e.target.checked; }); upd(); };
    document.getElementById('olSt').onchange = e => { const v = e.target.value; if (!v) return; const ns = picked(); const os = RS.orders(); os.forEach(o => { if (ns.includes(o.no)) o.status = v; }); RS.saveOrders(os); toast(ns.length + ' টি অর্ডার: ' + ST_BN[v]); route(); };
    document.getElementById('olDel').onclick = () => { const ns = picked(); if (!confirm('Delete ' + ns.length + ' order(s)?')) return; RS.saveOrders(RS.orders().filter(o => !ns.includes(o.no))); toast('Deleted'); route(); };
  }
  function orders() {
    shell('orders', 'Orders', `<div class="box">${ordersTable(RS.orders())}</div><p style="font-size:.85rem;color:var(--muted)">Tip: change the status right here, or tap an order to see everything.</p>`,
      `<button class="btn sm" id="xls">⬇ Download Excel</button>`);
    bindOrders();
    document.getElementById('xls').onclick = exportExcel;
  }
  function exportExcel() {
    const os = RS.orders();
    if (!os.length) { alert('No orders yet.'); return; }
    const rows = os.map(o => {
      const wa = String(o.phone || '').replace(/\D/g, '').replace(/^0/, '880');
      return { 'Order No': o.no, 'Date': new Date(o.date).toLocaleString(), 'Customer': o.name, 'Phone': o.phone, 'WhatsApp': wa ? '+' + wa : '', 'WhatsApp link': wa ? 'https://wa.me/' + wa : '',
        'Gmail': o.email || '', 'Address': o.address, 'Area': o.zone === 'inside' ? 'Inside Dhaka' : 'Outside Dhaka',
        'Items': o.items.map(i => `${i.name} (${[i.color, i.size].filter(Boolean).join('/')}) x${i.qty}`).join(', '),
        'Subtotal': o.sub, 'Delivery': o.ship, 'Total': o.total, 'Payment': o.pay, 'Status': o.status, 'Note': o.note || '' };
    });
    const name = 'rana-shop-orders-' + new Date().toISOString().slice(0, 10) + '.xlsx';
    if (window.XLSX) {
      const ws = XLSX.utils.json_to_sheet(rows);
      ws['!cols'] = Object.keys(rows[0]).map(k => ({ wch: Math.min(50, Math.max(k.length, ...rows.map(r => String(r[k]).length)) + 2) }));
      const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Orders'); XLSX.writeFile(wb, name);
    } else {
      const keys = Object.keys(rows[0]); const q = v => '"' + String(v).replace(/"/g, '""') + '"';
      const csv = '\ufeff' + [keys.map(q).join(','), ...rows.map(r => keys.map(k => q(r[k])).join(','))].join('\r\n');
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = name.replace('.xlsx', '.csv'); a.click();
    }
    toast('Excel downloaded');
  }
  function order(no, autoPrint) {
    const os = RS.orders(); const o = os.find(x => x.no === no);
    if (!o) return orders();
    const bd = String(o.phone || '').replace(/\D/g, '').replace(/^0/, '880');
    shell('orders', 'Order ' + o.no, `<div class="form2"><div class="box"><h2>Items</h2><table class="tbl">${o.items.map(i => `<tr><td><img src="${src(i.img)}" alt=""></td><td>${esc(i.name)}<br><small style="color:var(--muted)">${esc([i.color, i.size].filter(Boolean).join(' / '))}</small></td><td>× ${i.qty}</td><td>${money(i.price * i.qty)}</td></tr>`).join('')}</table>
      <div style="max-width:300px;margin:16px 0 0 auto"><div class="row"><span>Subtotal</span><span>${money(o.sub)}</span></div><div class="row"><span>Delivery</span><span>${money(o.ship)}</span></div><div class="row total"><span>Total</span><span>${money(o.total)}</span></div></div></div>
      <div><div class="box"><h2>Status</h2><select id="st">${STATUSES.map(s => `<option ${s === o.status ? 'selected' : ''}>${s}</option>`).join('')}</select><button class="btn block" id="saveSt" style="margin-top:12px">Update status</button></div>
      <div class="box"><h2>Customer</h2><p>${esc(o.name)}<br>${esc(o.phone)}<br>${o.email ? esc(o.email) + ' ✓<br>' : ''}${esc(o.address)}<br>${o.zone === 'inside' ? 'Inside Dhaka' : 'Outside Dhaka'}</p><p style="margin-top:10px"><b style="font-weight:500">Payment:</b> ${esc(o.pay)}</p>${o.note ? `<p><b style="font-weight:500">Note:</b> ${esc(o.note)}</p>` : ''}
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:16px"><a class="btn ghost sm" href="tel:${esc(o.phone)}">📞 Call</a><a class="btn ghost sm" target="_blank" href="https://wa.me/${bd}?text=${encodeURIComponent('Assalamu alaikum ' + o.name + ', your Rana Shop order ' + o.no + ' (' + money(o.total) + ') is ' + o.status + '.')}">WhatsApp</a></div></div>
      <div class="box"><button class="btn ghost block" id="printBtn">🖨 Print invoice</button><button class="btn danger block" id="delOrder" style="margin-top:8px">Delete order</button></div></div></div>`,
      `<a class="btn ghost sm" href="#/orders">← All orders</a>`);
    document.getElementById('saveSt').onclick = () => { o.status = document.getElementById('st').value; RS.saveOrders(os); toast('Status updated'); route(); };
    document.getElementById('printBtn').onclick = () => window.print();
    { const os2 = RS.orders(); const o2 = os2.find(x => x.no === no); if (o2 && !o2.seen) { o2.seen = true; RS.saveOrders(os2); } }
    if (autoPrint) setTimeout(() => { window.print(); history.replaceState(null, '', '#/order/' + no); }, 300);
    document.getElementById('delOrder').onclick = () => { if (confirm('Delete order ' + o.no + '?')) { RS.saveOrders(os.filter(x => x.no !== o.no)); toast('Order deleted'); location.hash = '#/orders'; } };
  }
  function products() {
    const ps = RS.products();
    shell('products', 'Products', `<div class="box" style="overflow-x:auto"><table class="tbl"><tr><th></th><th>Name</th><th class="hide-m">Category</th><th>Price</th><th class="hide-m">Status</th><th></th></tr>
      ${ps.map(p => `<tr><td><img src="${src(p.img)}" alt=""></td><td><a href="#/edit/${p.id}"><b style="font-weight:500">${esc(p.name)}</b></a>${p.featured ? ' <span class="pill">★ Featured</span>' : ''}${p.landing ? ' <span class="pill">Homepage</span>' : ''}</td>
      <td class="hide-m">${esc((RS.cat(p.cat) || {}).name || '')}</td><td>${p.sale ? `${money(p.sale)} <s style="color:var(--muted)">${money(p.price)}</s>` : money(p.price)}</td>
      <td class="hide-m"><span class="pill ${p.status === 'draft' ? '' : 'g'}">${p.status === 'draft' ? 'Draft' : 'Active'}</span></td>
      <td><div class="acts"><a class="btn ghost sm" href="#/edit/${p.id}">Edit</a><button class="btn danger sm" data-del="${p.id}">Delete</button></div></td></tr>`).join('')}</table></div>`,
      `<a class="btn sm" href="#/new">+ Add product</a>`);
    root.querySelectorAll('[data-del]').forEach(b => b.onclick = () => {
      if (!confirm('Delete this product?')) return;
      RS.saveProducts(RS.products().filter(p => p.id !== +b.dataset.del)); toast('Product deleted'); products();
    });
  }
  function form(id) {
    const ps = RS.products(); const p = id ? ps.find(x => x.id === +id) : null;
    if (id && !p) return products();
    const d = p || { name: '', desc: '', price: '', sale: null, cat: 'shirts', sizes: [], colors: [], featured: 1, status: 'active', img: '' };
    let img = d.img;
    shell(p ? 'products' : 'new', p ? 'Edit product' : 'Add product', `<form id="pf" class="form2"><div>
      <div class="box"><label>Product name *<input name="name" required value="${esc(d.name)}" placeholder="e.g. Oversized Cotton T-Shirt"></label>
        <label>Description<textarea name="desc" rows="3">${esc(d.desc)}</textarea></label>
        <label>Key features <small style="color:var(--muted)">(one per line, Bangla or English. Leave empty to use the default list)</small><textarea name="features" rows="4" placeholder="প্রিমিয়াম কোয়ালিটি ফ্যাব্রিক&#10;নরম ও আরামদায়ক">${esc((d.features || []).join('\n'))}</textarea></label>
        <label>Fabric details <small style="color:var(--muted)">(one per line as Name: value, e.g. Fabric: 100% Cotton)</small><textarea name="fabric" rows="4" placeholder="Fabric: 100% Cotton&#10;GSM: 180-220">${esc((d.fabric || []).map(r => r.join(': ')).join('\n'))}</textarea></label>
        <label>Customer reviews <small style="color:var(--muted)">(only real reviews, one per line as Name | review text. Empty = no review section)</small><textarea name="reviews" rows="3" placeholder="Rafiq, Dhaka | কাপড়ের কোয়ালিটি অসাধারণ!">${esc((d.reviews || []).map(r => r.join(' | ')).join('\n'))}</textarea></label></div>
      <div class="box"><h2>Photo</h2><label class="upl">Click to upload a photo (JPG / PNG)<input type="file" id="file" accept="image/*"></label><img id="prev" class="prev" ${img ? `src="${src(img)}"` : 'style="display:none"'} alt=""></div>
      <div class="box"><h2>Sizes & colours</h2>
        <label>Sizes (separate with commas)<input name="sizes" id="sizes" value="${esc(d.sizes.join(', '))}" placeholder="S, M, L, XL"></label>
        <div class="chips" style="margin:-6px 0 16px"><button type="button" data-z="S, M, L, XL, XXL">Shirt / T-shirt</button><button type="button" data-z="28, 30, 32, 34, 36">Pant</button><button type="button" data-z="39, 40, 41, 42, 43, 44">Shoe</button></div>
        <div style="font-size:.85rem;margin-bottom:6px">Sold out sizes <small style="color:var(--muted)">(tap to mark out of stock)</small></div><div class="chips" id="soChips" style="margin:0 0 16px"></div>
        <div style="font-size:.85rem;margin-bottom:8px">Colours</div><div id="cols"></div><button type="button" class="btn ghost sm" id="addCol">+ Add colour</button></div></div>
      <div><div class="box"><label>Status<select name="status"><option value="active">Active (visible on website)</option><option value="draft" ${d.status === 'draft' ? 'selected' : ''}>Draft (hidden)</option></select></label>
        <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" name="featured" style="width:auto;margin:0" ${d.featured ? 'checked' : ''}> Featured product</label>
        <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" name="landing" style="width:auto;margin:0" ${d.landing ? 'checked' : ''}> Show on homepage (landing page)</label>
        <button class="btn block">${p ? 'Save changes' : 'Add product'}</button>${p ? `<a class="btn ghost block" style="margin-top:8px" href="../#/p/${esc(p.slug)}" target="_blank">View on website</a>` : ''}</div>
      <div class="box"><h2>Price</h2><label>Regular price (৳) *<input name="price" type="number" min="1" required value="${esc(d.price)}"></label>
        <label>Sale price (৳) <small style="color:var(--muted)">(optional)</small><input name="sale" type="number" min="0" value="${esc(d.sale || '')}"></label></div>
      <div class="box"><h2>Category</h2><select name="cat">${RS.CATS.map(c => `<option value="${c.slug}" ${c.slug === d.cat ? 'selected' : ''}>${c.name}</option>`).join('')}</select></div></div></form>`);
    let soldOut = [...(d.soldOut || [])];
    const drawSo = () => { const sz = document.getElementById('sizes').value.split(',').map(s => s.trim()).filter(Boolean); soldOut = soldOut.filter(s => sz.includes(s));
      document.getElementById('soChips').innerHTML = sz.length ? sz.map(s => `<button type="button" class="${soldOut.includes(s) ? 'so' : ''}" data-so="${esc(s)}">${esc(s)}</button>`).join('') : '<small style="color:var(--muted)">Add sizes first</small>';
      root.querySelectorAll('[data-so]').forEach(b => b.onclick = () => { const s = b.dataset.so; soldOut = soldOut.includes(s) ? soldOut.filter(x => x !== s) : [...soldOut, s]; drawSo(); }); };
    document.getElementById('sizes').addEventListener('input', drawSo); drawSo();
    const cols = document.getElementById('cols');
    const addCol = (n = '', h = '#222222') => { const r = document.createElement('div'); r.className = 'color-row'; r.innerHTML = `<input class="cn" placeholder="Colour name" value="${esc(n)}"><input type="color" class="ch" value="${esc(h)}"><button type="button" class="btn ghost sm">✕</button>`; r.querySelector('button').onclick = () => r.remove(); cols.appendChild(r); };
    d.colors.forEach(c => addCol(c[0], c[1]));
    document.getElementById('addCol').onclick = () => addCol();
    root.querySelectorAll('[data-z]').forEach(b => b.onclick = () => { document.getElementById('sizes').value = b.dataset.z; drawSo(); });
    document.getElementById('file').onchange = e => {
      const f = e.target.files[0]; if (!f) return;
      const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => {
        const w = Math.min(700, im.width), h = Math.round(im.height * w / im.width); const c = document.createElement('canvas'); c.width = w; c.height = h;
        c.getContext('2d').drawImage(im, 0, 0, w, h); img = c.toDataURL('image/jpeg', 0.8); const pv = document.getElementById('prev'); pv.src = img; pv.style.display = 'block'; }; im.src = r.result; }; r.readAsDataURL(f);
    };
    document.getElementById('pf').onsubmit = e => {
      e.preventDefault(); const f = new FormData(e.target);
      if (!img) { alert('Please upload a photo.'); return; }
      const price = +f.get('price'), sale = +f.get('sale') || null;
      if (sale && sale >= price) { alert('Sale price must be lower than the regular price.'); return; }
      const list = RS.products(); const name = f.get('name').trim();
      let slug = RS.slugify(name), i = 2; while (list.some(x => x.slug === slug && (!p || x.id !== p.id))) slug = RS.slugify(name) + '-' + i++;
      const data = { name, slug, desc: f.get('desc').trim(), price, sale, cat: f.get('cat'), img,
        landing: f.get('landing') ? 1 : 0,
        reviews: f.get('reviews').split('\n').map(x => x.trim()).filter(Boolean).map(x => { const k = x.indexOf('|'); return k >= 0 ? [x.slice(0, k).trim(), x.slice(k + 1).trim()] : ['', x]; }),
        features: f.get('features').split('\n').map(x => x.trim()).filter(Boolean),
        fabric: f.get('fabric').split('\n').map(x => x.trim()).filter(Boolean).map(x => { const k = x.indexOf(':'); return k > 0 ? [x.slice(0, k).trim(), x.slice(k + 1).trim()] : ['', x]; }), status: f.get('status'), featured: f.get('featured') ? 1 : 0,
        sizes: f.get('sizes').split(',').map(s => s.trim()).filter(Boolean), soldOut, colors: [...cols.children].map(r => [r.querySelector('.cn').value.trim(), r.querySelector('.ch').value]).filter(c => c[0]) };
      if (data.landing) list.forEach(x => { x.landing = 0; });
      if (p) Object.assign(list.find(x => x.id === p.id), data);
      else list.unshift({ id: Math.max(0, ...list.map(x => x.id)) + 1, isNew: true, ...data });
      if (RS.saveProducts(list)) { toast(p ? 'Product saved' : 'Product added'); location.hash = '#/products'; }
    };
  }
  function settings() {
    const S = RS.settings(), subs = RS.subs();
    const F = [['phone', 'Phone (footer + contact page)'], ['whatsapp', 'WhatsApp number'], ['email', 'Email'], ['address', 'Address'], ['hours', 'Opening hours'],
      ['facebook', 'Facebook page link'], ['instagram', 'Instagram link'], ['tiktok', 'TikTok link'], ['youtube', 'YouTube link'], ['playStore', 'Google Play app link (empty = "Soon")'], ['appStore', 'App Store app link (empty = "Soon")']];
    shell('settings', 'Settings', `<form class="box" id="setForm"><p style="color:var(--muted);margin-bottom:14px">These show in the website footer, the Contact page and the order confirmation.</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px">${F.map(([k, l]) => `<label style="display:block"><span style="display:block;font-size:.85rem;margin-bottom:5px">${l}</span><input name="${k}" value="${esc(S[k] || '')}" style="width:100%"></label>`).join('')}</div>
      <button class="btn" style="margin-top:18px">Save settings</button></form>
      <div class="box" style="margin-top:20px"><h3 style="margin-bottom:10px">Newsletter subscribers (${subs.length})</h3>${subs.length ? `<table class="tbl"><tr><th>Email</th><th>Date</th></tr>${subs.map(x => `<tr><td>${esc(x.email)}</td><td>${new Date(x.date).toLocaleString('en-GB')}</td></tr>`).join('')}</table>` : '<p style="color:var(--muted)">No subscribers yet.</p>'}</div>`);
    document.getElementById('setForm').onsubmit = e => { e.preventDefault(); const f = new FormData(e.target), o = {}; F.forEach(([k]) => { o[k] = String(f.get(k) || '').trim(); }); RS.saveSettings(o); toast('Settings saved'); };
  }
  function toast(msg) { let t = document.getElementById('toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; document.body.appendChild(t); } t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2200); }
  function route() {
    if (!authed()) return login();
    const h = location.hash.replace(/^#\/?/, '').split('/');
    ({ '': dash, orders, order: () => order(h[1], h[2] === 'print'), products, new: () => form(), edit: () => form(h[1]), settings }[h[0]] || dash)();
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route); route();
})();
