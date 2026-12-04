<?php
/* Orders list: order no + serial, photo, customer + address, phone with Chat/Call, amount + payment, date/time, status, actions. */
if (!$list): ?><p class="muted">No orders yet.</p><?php else:
$olBn = ['new' => 'নতুন', 'pending' => 'পেন্ডিং', 'confirmed' => 'কনফার্মড', 'processing' => 'প্রসেসিং', 'shipped' => 'শিপড', 'delivered' => 'ডেলিভারড', 'cancelled' => 'বাতিল', 'returned' => 'ফেরত'];
$olPay = ['pending' => 'বকেয়া', 'paid' => 'পরিশোধিত', 'failed' => 'ব্যর্থ', 'refunded' => 'রিফান্ড'];
$olIds = array_map(fn($o) => (int)$o['id'], $list); $olIn = implode(',', $olIds); $olFirst = [];
foreach (rows("SELECT oi.order_id, oi.image, (SELECT COUNT(*) FROM order_items x WHERE x.order_id=oi.order_id) n FROM order_items oi WHERE oi.id IN (SELECT MIN(id) FROM order_items WHERE order_id IN ($olIn) GROUP BY order_id)") as $r) $olFirst[(int)$r['order_id']] = $r;
$olBack = parse_url($_SERVER['REQUEST_URI'] ?? '', PHP_URL_QUERY); $olBack = (str_contains($_SERVER['REQUEST_URI'] ?? '', '/admin/orders') ? '/admin/orders' : '/admin') . ($olBack ? '?' . $olBack : '');
$olIc = [
  'eye' => '<svg viewBox="0 0 24 24"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  'truck' => '<svg viewBox="0 0 24 24"><path d="M2 6h11v10H2zM13 9h4.5l3.5 3.5V16h-8z"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/></svg>',
  'print' => '<svg viewBox="0 0 24 24"><path d="M6 9V3h12v6M6 18H4a1 1 0 0 1-1-1v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6a1 1 0 0 1-1 1h-2"/><path d="M6 14h12v7H6z"/></svg>',
  'pin' => '<svg viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  'wa' => '<svg viewBox="0 0 24 24"><path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1.2-1.4-2-1-1 .8a4 4 0 0 1-2.1-2.1l.8-1-1-2z"/></svg>',
  'call' => '<svg viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
  'cal' => '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/></svg>',
  'clock' => '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg>',
  'cash' => '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/></svg>',
];
$olTotal = isset($pg['total']) ? (int)$pg['total'] : count($list); $olStart = isset($pg['offset']) ? (int)$pg['offset'] : 0;
?>
<form method="post" action="<?= e(url('admin/orders/bulk')) ?>" id="olBulkForm" class="ol-bulk" hidden><?= csrf_field() ?><input type="hidden" name="back" value="<?= e($olBack) ?>">
  <b id="olN">0</b> টি সিলেক্টেড
  <select name="status" required><option value="">স্ট্যাটাস বদলান...</option><?php foreach (ORDER_STATUSES as $s): ?><option value="<?= $s ?>"><?= $olBn[$s] ?></option><?php endforeach ?></select>
  <button class="btn sm">Apply</button>
</form>
<div class="ol">
  <div class="ol-head"><label><input type="checkbox" id="olAll" aria-label="Select all"></label><span>Order</span><span></span><span>Customer</span><span>Phone</span><span>Amount</span><span>Date</span><span>Status</span><span></span></div>
<?php foreach ($list as $i => $o):
  $f = $olFirst[(int)$o['id']] ?? null; $more = $f ? (int)$f['n'] - 1 : 0;
  $wa = preg_replace('/\D/', '', $o['phone']); $wa = preg_replace('/^0/', '880', $wa);
  $t = strtotime($o['created_at']); $link = url('admin/orders/' . $o['id']); $pm = ['cod' => 'COD', 'bkash' => 'bKash', 'nagad' => 'Nagad', 'sslcommerz' => 'Card'][$o['payment_method']] ?? $o['payment_method'];
  $addr = implode(', ', array_filter([$o['address'], $o['area'], $o['district']])); ?>
  <div class="ol-row<?= $o['seen'] ? '' : ' new' ?>" data-href="<?= e($link) ?>">
    <label class="ol-ck"><input type="checkbox" name="ids[]" value="<?= (int)$o['id'] ?>" form="olBulkForm" class="olc"></label>
    <div class="ol-id"><a href="<?= e($link) ?>"><b><?= e($o['order_no']) ?></b></a><small>#<?= $olTotal - $olStart - $i ?></small></div>
    <div class="ol-img"><?php if ($f && $f['image']): ?><img src="<?= e(media($f['image'])) ?>" alt="" loading="lazy"><?php endif ?><?php if ($more > 0): ?><em>+<?= $more ?></em><?php endif ?></div>
    <div class="ol-cus"><b><?= e($o['name']) ?></b><span><?= $olIc['pin'] ?><?= e($addr) ?> (<?= $o['shipping_zone'] === 'inside' ? 'ঢাকার ভিতরে' : 'ঢাকার বাইরে' ?>)</span></div>
    <div class="ol-ph"><b><?= e($o['phone']) ?></b><div><a class="wa" href="https://wa.me/<?= e($wa) ?>" target="_blank" rel="noopener"><?= $olIc['wa'] ?>Chat</a><a class="call" href="tel:<?= e($o['phone']) ?>"><?= $olIc['call'] ?>Call</a></div></div>
    <div class="ol-amt"><b><?= money($o['total']) ?></b><span class="pay"><?= $olIc['cash'] ?><?= e($pm) ?></span>
      <form method="post" action="<?= e($link) ?>"><?= csrf_field() ?><input type="hidden" name="action" value="payment"><input type="hidden" name="back" value="<?= e($olBack) ?>">
        <select name="payment_status" class="ol-auto" aria-label="Payment"><?php foreach ($olPay as $k => $lbl): ?><option value="<?= $k ?>" <?= $o['payment_status'] === $k ? 'selected' : '' ?>><?= $lbl ?><?= $k === 'pending' ? ' (' . e($pm) . ')' : '' ?></option><?php endforeach ?></select></form></div>
    <div class="ol-date"><span><?= $olIc['cal'] ?><?= date('d M Y', $t) ?></span><span><?= $olIc['clock'] ?><?= date('h:i A', $t) ?></span></div>
    <div class="ol-st"><span class="badge s-<?= e($o['status']) ?>"><i class="dot"></i> <?= $olBn[$o['status']] ?? e($o['status']) ?></span>
      <form method="post" action="<?= e($link) ?>"><?= csrf_field() ?><input type="hidden" name="action" value="status"><input type="hidden" name="back" value="<?= e($olBack) ?>">
        <select name="status" class="ol-auto" aria-label="Status"><?php foreach (ORDER_STATUSES as $s): ?><option value="<?= $s ?>" <?= $o['status'] === $s ? 'selected' : '' ?>><?= $olBn[$s] ?></option><?php endforeach ?></select></form></div>
    <div class="ol-act"><a href="<?= e($link) ?>" title="View"><?= $olIc['eye'] ?></a>
      <form method="post" action="<?= e($link) ?>"><?= csrf_field() ?><input type="hidden" name="action" value="status"><input type="hidden" name="status" value="shipped"><input type="hidden" name="back" value="<?= e($olBack) ?>"><button class="ship" title="Mark as shipped"<?= in_array($o['status'], ['shipped', 'delivered', 'cancelled', 'returned'], true) ? ' disabled' : '' ?>><?= $olIc['truck'] ?></button></form>
      <a href="<?= e($link) ?>?print=1" title="Print invoice" target="_blank"><?= $olIc['print'] ?></a></div>
  </div>
<?php endforeach ?>
</div>
<?php endif ?>
