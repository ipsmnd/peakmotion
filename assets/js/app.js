/* =========================================================
   PeakMotion Store — shared logic (jQuery + vanilla JS)
   Cart, wishlist, user and orders are saved in localStorage.
   ========================================================= */

/* ---------------- STORAGE HELPERS ---------------- */
var Store = {
  get: function (key, fallback) {
    try { var v = localStorage.getItem('pm_' + key); return v ? JSON.parse(v) : fallback; }
    catch (e) { return fallback; }
  },
  set: function (key, value) {
    try { localStorage.setItem('pm_' + key, JSON.stringify(value)); } catch (e) {}
  }
};

/* ---------------- GENERAL HELPERS ---------------- */
function money(n) { return '$' + Number(n).toFixed(2).replace(/\.00$/, ''); }
function money2(n) { return '$' + Number(n).toFixed(2); }
function getParam(name) { return new URLSearchParams(window.location.search).get(name); }
function findProduct(id) { return PRODUCTS.find(function (p) { return p.id === Number(id); }); }
function esc(s) { return $('<div>').text(s == null ? '' : s).html(); }
function discountPct(p) { return p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0; }
function stars(r) {
  var h = '';
  for (var i = 1; i <= 5; i++) {
    h += '<i class="bi ' + (r >= i ? 'bi-star-fill' : (r >= i - 0.5 ? 'bi-star-half' : 'bi-star')) + '"></i>';
  }
  return h;
}

/* Placeholder image if a photo fails to load */
function placeholderImg(label) {
  var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600">' +
    '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a0d17"/><stop offset="1" stop-color="#3a3b44"/></linearGradient></defs>' +
    '<rect width="600" height="600" fill="url(#g)"/>' +
    '<path d="M240 330 L280 260 L320 330 Z M300 330 L330 280 L360 330 Z" fill="#c8f53a"/>' +
    '<text x="300" y="390" font-family="Arial" font-size="24" fill="#ffffff" text-anchor="middle">' + (label || 'PeakMotion') + '</text></svg>';
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
document.addEventListener('error', function (e) {
  var el = e.target;
  if (el.tagName === 'IMG' && !el.dataset.fallback) {
    el.dataset.fallback = '1';
    el.src = placeholderImg((el.alt || '').replace(/[<>&"]/g, '').slice(0, 28));
  }
}, true);

/* Images that already failed before this script loaded */
function fixBrokenImages() {
  document.querySelectorAll('img').forEach(function (el) {
    if (el.complete && el.naturalWidth === 0 && !el.dataset.fallback && el.getAttribute('src')) {
      el.dataset.fallback = '1';
      el.src = placeholderImg((el.alt || '').replace(/[<>&"]/g, '').slice(0, 28));
    }
  });
}

/* ---------------- CART ---------------- */
var Cart = {
  items: function () { return Store.get('cart', []); },
  save: function (items) { Store.set('cart', items); updateBadges(); renderMiniCart(); },
  key: function (id, size, color) { return id + '|' + size + '|' + color; },
  add: function (id, qty, size, color) {
    var p = findProduct(id); if (!p) return;
    size = size || p.sizes[0]; color = color || p.colors[0]; qty = Math.max(1, parseInt(qty, 10) || 1);
    var items = this.items(), k = this.key(id, size, color);
    var found = items.find(function (i) { return i.key === k; });
    if (found) { found.qty = Math.min(10, found.qty + qty); }
    else { items.push({ key: k, id: p.id, size: size, color: color, qty: Math.min(10, qty) }); }
    this.save(items);
    showToast('<b>' + esc(p.name) + '</b> added to cart', 'bi-bag-check-fill', true);
  },
  setQty: function (k, qty) {
    var items = this.items();
    items.forEach(function (i) { if (i.key === k) i.qty = Math.max(1, Math.min(10, qty)); });
    this.save(items);
  },
  remove: function (k) { this.save(this.items().filter(function (i) { return i.key !== k; })); },
  clear: function () { this.save([]); Store.set('coupon', null); },
  count: function () { return this.items().reduce(function (s, i) { return s + i.qty; }, 0); },
  subtotal: function () {
    return this.items().reduce(function (s, i) { var p = findProduct(i.id); return s + (p ? p.price * i.qty : 0); }, 0);
  },
  /* Totals incl. coupon, shipping and tax */
  totals: function (shippingMethod) {
    var sub = this.subtotal(), code = Store.get('coupon', null), c = code ? COUPONS[code] : null, discount = 0, freeShipCoupon = false;
    if (c) {
      if (c.type === 'percent') discount = sub * c.value / 100;
      if (c.type === 'flat' && sub >= (c.min || 0)) discount = c.value;
      if (c.type === 'ship') freeShipCoupon = true;
    }
    var shipping = 0;
    if (sub > 0) {
      if (shippingMethod === 'express') shipping = 14.99;
      else shipping = (sub >= SHIPPING_FREE_OVER || freeShipCoupon) ? 0 : 7.99;
    }
    var taxable = Math.max(0, sub - discount);
    var tax = taxable * TAX_RATE;
    return { subtotal: sub, discount: discount, shipping: shipping, tax: tax, total: taxable + shipping + tax, coupon: code };
  }
};
var SHIPPING_FREE_OVER = 75;
var TAX_RATE = 0.05;

/* ---------------- WISHLIST ---------------- */
var Wishlist = {
  items: function () { return Store.get('wishlist', []); },
  has: function (id) { return this.items().indexOf(Number(id)) > -1; },
  toggle: function (id) {
    id = Number(id);
    var w = this.items(), p = findProduct(id);
    if (this.has(id)) { w = w.filter(function (x) { return x !== id; }); showToast('Removed from wishlist', 'bi-heart'); }
    else { w.push(id); showToast('<b>' + esc(p.name) + '</b> saved to wishlist', 'bi-heart-fill'); }
    Store.set('wishlist', w); updateBadges();
    $('.wish-btn[data-id="' + id + '"]').toggleClass('active', this.has(id))
      .find('i').attr('class', this.has(id) ? 'bi bi-heart-fill' : 'bi bi-heart');
    return this.has(id);
  }
};

/* ---------------- USER (demo only, not real security) ---------------- */
var User = {
  current: function () { return Store.get('user', null); },
  logout: function () { Store.set('user', null); window.location.href = 'index.html'; }
};

/* ---------------- TOAST ---------------- */
function showToast(html, icon, withCartLink) {
  var id = 't' + Date.now();
  var link = withCartLink ? '<a href="cart.html" class="toast-link">View cart</a>' : '';
  var $t = $('<div class="toast pm-toast" id="' + id + '" role="alert"><div class="toast-body d-flex align-items-center gap-2">' +
    '<i class="bi ' + (icon || 'bi-check-circle-fill') + '"></i><span class="flex-grow-1">' + html + '</span>' + link + '</div></div>');
  $('#toastStack').append($t);
  var t = new bootstrap.Toast($t[0], { delay: 2600 });
  t.show();
  $t.on('hidden.bs.toast', function () { $t.remove(); });
}

/* ---------------- PRODUCT CARD TEMPLATE ---------------- */
function productCard(p, colClass) {
  var badge = p.badge ? '<span class="tag tag-' + (p.badge === 'New' ? 'red' : p.badge === 'Sale' ? 'white' : 'lime') + '">' + p.badge + '</span>' : '';
  var off = discountPct(p) ? '<span class="off">-' + discountPct(p) + '%</span>' : '';
  var w = Wishlist.has(p.id);
  return '<div class="' + (colClass || 'col-6 col-md-4 col-xl-3') + '">' +
    '<div class="product-card">' + badge +
      '<button class="wish-btn ' + (w ? 'active' : '') + '" data-id="' + p.id + '" aria-label="Wishlist"><i class="bi ' + (w ? 'bi-heart-fill' : 'bi-heart') + '"></i></button>' +
      '<a href="product.html?id=' + p.id + '" class="product-img">' +
        '<img src="' + p.images[0] + '" alt="' + esc(p.name) + '" loading="lazy">' +
        (p.images[1] ? '<img class="img-hover" src="' + p.images[1] + '" alt="' + esc(p.name) + '" loading="lazy">' : '') +
      '</a>' +
      '<div class="card-actions">' +
        '<button class="btn-quick" data-id="' + p.id + '"><i class="bi bi-eye"></i> Quick view</button>' +
      '</div>' +
      '<div class="product-body">' +
        '<small class="cat-name">' + p.category + '</small>' +
        '<h6><a href="product.html?id=' + p.id + '">' + esc(p.name) + '</a></h6>' +
        '<div class="rating">' + stars(p.rating) + ' <span>' + p.rating + ' (' + (p.reviews >= 1000 ? (p.reviews / 1000).toFixed(1) + 'k' : p.reviews) + ')</span></div>' +
        '<div class="d-flex justify-content-between align-items-center">' +
          '<div class="price">' + money(p.price) + (p.oldPrice ? ' <del>' + money(p.oldPrice) + '</del>' : '') + off + '</div>' +
          '<button class="add-cart" data-id="' + p.id + '" aria-label="Add to cart"><i class="bi bi-bag-plus"></i></button>' +
        '</div>' +
      '</div>' +
    '</div></div>';
}

/* ---------------- HEADER / FOOTER ---------------- */
function renderHeader() {
  var page = $('body').data('page');
  var user = User.current();
  var link = function (href, label, key) {
    return '<li class="nav-item"><a class="nav-link ' + (page === key ? 'active' : '') + '" href="' + href + '">' + label + '</a></li>';
  };
  var html =
  '<div class="announce">Free shipping on orders over $' + SHIPPING_FREE_OVER + ' &nbsp;•&nbsp; Use code <b>PEAK10</b> for 10% off your first order</div>' +
  '<nav class="navbar navbar-expand-lg navbar-dark pm-nav" id="mainNav"><div class="container">' +
    '<a class="navbar-brand pm-logo" href="index.html"><span class="logo-mark"><i class="bi bi-triangle-fill"></i><i class="bi bi-triangle-fill"></i></span>PeakMotion<sup>®</sup></a>' +
    '<div class="d-flex align-items-center gap-3 order-lg-3 nav-icons">' +
      '<a href="#" class="d-lg-none" id="mSearchBtn" aria-label="Search"><i class="bi bi-search"></i></a>' +
      '<a href="account.html" aria-label="Account" title="' + (user ? 'Hi, ' + esc(user.name) : 'Sign in') + '"><i class="bi ' + (user ? 'bi-person-check' : 'bi-person') + '"></i></a>' +
      '<a href="wishlist.html" class="position-relative" aria-label="Wishlist"><i class="bi bi-heart"></i><span class="count-badge" id="wishCount">0</span></a>' +
      '<a href="#" class="position-relative" data-bs-toggle="offcanvas" data-bs-target="#miniCart" aria-label="Cart"><i class="bi bi-cart3"></i><span class="count-badge red" id="cartCount">0</span></a>' +
      '<button class="navbar-toggler border-0 p-0" type="button" data-bs-toggle="collapse" data-bs-target="#navMenu" aria-label="Menu"><span class="navbar-toggler-icon"></span></button>' +
    '</div>' +
    '<div class="collapse navbar-collapse order-lg-2" id="navMenu">' +
      '<ul class="navbar-nav mx-auto gap-lg-2">' +
        link('index.html', 'Home', 'home') +
        '<li class="nav-item dropdown"><a class="nav-link dropdown-toggle ' + (page === 'shop' ? 'active' : '') + '" href="shop.html" data-bs-toggle="dropdown">Shop</a>' +
          '<ul class="dropdown-menu dropdown-menu-dark"><li><a class="dropdown-item" href="shop.html">All Products</a></li>' +
          CATEGORIES.map(function (c) { return '<li><a class="dropdown-item" href="shop.html?cat=' + c.id + '">' + c.name + '</a></li>'; }).join('') +
          '</ul></li>' +
        link('shop.html?gender=men', 'Men', 'men') +
        link('shop.html?gender=women', 'Women', 'women') +
        '<li class="nav-item"><a class="nav-link text-lime" href="shop.html?sale=1">Sale</a></li>' +
      '</ul>' +
      '<form class="nav-search d-none d-lg-flex" action="shop.html" method="get">' +
        '<input type="search" name="q" placeholder="Search products..." aria-label="Search"><button type="submit"><i class="bi bi-search"></i></button>' +
      '</form>' +
    '</div>' +
  '</div>' +
  '<div class="m-search container" id="mSearch"><form action="shop.html" method="get"><input type="search" name="q" class="form-control" placeholder="Search products..."></form></div>' +
  '</nav>';
  $('#site-header').html(html);
}

function renderFooter() {
  var html =
  '<section class="trust-bar"><div class="container"><div class="row g-3 text-center text-md-start">' +
    '<div class="col-6 col-md-3"><i class="bi bi-truck"></i><div><b>Free Shipping</b><small>On orders over $' + SHIPPING_FREE_OVER + '</small></div></div>' +
    '<div class="col-6 col-md-3"><i class="bi bi-arrow-repeat"></i><div><b>30-Day Returns</b><small>Hassle-free exchanges</small></div></div>' +
    '<div class="col-6 col-md-3"><i class="bi bi-shield-lock"></i><div><b>Secure Payment</b><small>100% protected checkout</small></div></div>' +
    '<div class="col-6 col-md-3"><i class="bi bi-headset"></i><div><b>24/7 Support</b><small>We are here to help</small></div></div>' +
  '</div></div></section>' +
  '<footer class="footer"><div class="container"><div class="row g-4">' +
    '<div class="col-lg-3 col-md-6"><a class="pm-logo mb-2 d-inline-flex" href="index.html"><span class="logo-mark"><i class="bi bi-triangle-fill"></i><i class="bi bi-triangle-fill"></i></span>PeakMotion<sup>®</sup></a>' +
      '<p class="small mb-1">Sports • Fitness • Wellness</p><p class="small text-muted-light">Premium gear, expert wellness, and a community that keeps you moving forward.</p>' +
      '<div class="social"><a href="#" aria-label="Instagram"><i class="bi bi-instagram"></i></a><a href="#" aria-label="YouTube"><i class="bi bi-youtube"></i></a><a href="#" aria-label="TikTok"><i class="bi bi-tiktok"></i></a><a href="#" aria-label="Facebook"><i class="bi bi-facebook"></i></a></div></div>' +
    '<div class="col-lg-2 col-6"><h6>Shop</h6><ul><li><a href="shop.html">All Products</a></li><li><a href="shop.html?gender=men">Men</a></li><li><a href="shop.html?gender=women">Women</a></li><li><a href="shop.html?cat=accessories">Accessories</a></li><li><a href="shop.html?sort=new">New Arrivals</a></li></ul></div>' +
    '<div class="col-lg-2 col-6"><h6>Support</h6><ul><li><a href="#">Help Center</a></li><li><a href="#">Returns &amp; Exchanges</a></li><li><a href="#">Shipping Info</a></li><li><a href="account.html">Track Order</a></li><li><a href="#">Contact Us</a></li></ul></div>' +
    '<div class="col-lg-2 col-6"><h6>Company</h6><ul><li><a href="#">About Us</a></li><li><a href="#">Our Mission</a></li><li><a href="#">Community</a></li><li><a href="#">Careers</a></li><li><a href="#">Blog</a></li></ul></div>' +
    '<div class="col-lg-3 col-md-6"><h6>Stay in the Loop</h6><p class="small text-muted-light">Get exclusive deals, new drops, and wellness tips.</p>' +
      '<form class="newsletter" novalidate><input type="email" placeholder="Enter your email" aria-label="Email"><button type="submit" aria-label="Subscribe"><i class="bi bi-arrow-right"></i></button></form><small class="news-msg d-block mt-2"></small>' +
      '<div class="pay-icons mt-3"><i class="bi bi-credit-card-2-front"></i><i class="bi bi-paypal"></i><i class="bi bi-apple"></i><i class="bi bi-google"></i><i class="bi bi-wallet2"></i></div></div>' +
  '</div><div class="footer-bottom"><span>© ' + new Date().getFullYear() + ' PeakMotion. All Rights Reserved.</span><a href="#">Privacy Policy</a><a href="#">Terms of Service</a></div></div></footer>' +

  /* Mini cart offcanvas */
  '<div class="offcanvas offcanvas-end pm-offcanvas" tabindex="-1" id="miniCart"><div class="offcanvas-header"><h5 class="offcanvas-title"><i class="bi bi-bag me-2"></i>Your Cart</h5><button type="button" class="btn-close btn-close-white" data-bs-dismiss="offcanvas"></button></div>' +
  '<div class="offcanvas-body d-flex flex-column" id="miniCartBody"></div></div>' +

  /* Quick view modal */
  '<div class="modal fade" id="quickView" tabindex="-1"><div class="modal-dialog modal-dialog-centered modal-lg"><div class="modal-content pm-modal"><button type="button" class="btn-close btn-close-white qv-close" data-bs-dismiss="modal"></button><div class="modal-body p-0" id="quickViewBody"></div></div></div></div>' +

  '<div class="toast-container position-fixed bottom-0 end-0 p-3" id="toastStack"></div>' +
  '<button id="backTop" aria-label="Back to top"><i class="bi bi-arrow-up"></i></button>';
  $('#site-footer').html(html);
}

function updateBadges() {
  var c = Cart.count(), w = Wishlist.items().length;
  $('#cartCount').text(c).toggle(c > 0);
  $('#wishCount').text(w).toggle(w > 0);
  var $b = $('#cartCount'); $b.removeClass('bump'); if ($b[0]) { void $b[0].offsetWidth; } $b.addClass('bump');
}

/* ---------------- MINI CART ---------------- */
function freeShipBar(sub) {
  var left = SHIPPING_FREE_OVER - sub, pct = Math.min(100, sub / SHIPPING_FREE_OVER * 100);
  return '<div class="ship-progress"><p>' + (left > 0 ? 'Add <b>' + money2(left) + '</b> more for <b>free shipping</b>' : '<i class="bi bi-check-circle-fill text-lime"></i> You have unlocked <b>free shipping</b>!') +
    '</p><div class="progress"><div class="progress-bar" style="width:' + pct + '%"></div></div></div>';
}

function renderMiniCart() {
  var $b = $('#miniCartBody'); if (!$b.length) return;
  var items = Cart.items();
  if (!items.length) {
    $b.html('<div class="empty-state my-auto"><i class="bi bi-bag-x"></i><h6>Your cart is empty</h6><p>Find something you love.</p><a href="shop.html" class="btn btn-lime">Start Shopping</a></div>');
    return;
  }
  var rows = items.map(function (i) {
    var p = findProduct(i.id); if (!p) return '';
    return '<div class="mini-item"><img src="' + p.images[0] + '" alt="' + esc(p.name) + '">' +
      '<div class="flex-grow-1"><a href="product.html?id=' + p.id + '">' + esc(p.name) + '</a>' +
      '<small>Size: ' + esc(i.size) + ' <span class="swatch-dot" style="background:' + i.color + '"></span></small>' +
      '<div class="d-flex justify-content-between align-items-center mt-1">' +
        '<div class="qty qty-sm" data-key="' + i.key + '"><button class="qminus">−</button><input value="' + i.qty + '" readonly><button class="qplus">+</button></div>' +
        '<b>' + money2(p.price * i.qty) + '</b></div></div>' +
      '<button class="remove-item" data-key="' + i.key + '" aria-label="Remove"><i class="bi bi-x-lg"></i></button></div>';
  }).join('');
  var sub = Cart.subtotal();
  $b.html(freeShipBar(sub) + '<div class="mini-list flex-grow-1">' + rows + '</div>' +
    '<div class="mini-foot"><div class="d-flex justify-content-between mb-3"><span>Subtotal</span><b>' + money2(sub) + '</b></div>' +
    '<a href="cart.html" class="btn btn-outline-light btn-pill w-100 mb-2">View Cart</a>' +
    '<a href="checkout.html" class="btn btn-lime w-100">Checkout <i class="bi bi-lock-fill ms-1"></i></a></div>');
}

/* ---------------- QUICK VIEW ---------------- */
function openQuickView(id) {
  var p = findProduct(id); if (!p) return;
  var html = '<div class="row g-0">' +
    '<div class="col-md-6"><img class="qv-img" src="' + p.images[0] + '" alt="' + esc(p.name) + '"></div>' +
    '<div class="col-md-6 p-4"><small class="cat-name">' + p.category + '</small><h4 class="fw-bold">' + esc(p.name) + '</h4>' +
    '<div class="rating mb-2">' + stars(p.rating) + ' <span>' + p.rating + ' (' + p.reviews + ' reviews)</span></div>' +
    '<div class="price fs-3 mb-3">' + money(p.price) + (p.oldPrice ? ' <del>' + money(p.oldPrice) + '</del>' : '') + '</div>' +
    '<p class="text-muted-light small">' + esc(p.description) + '</p>' +
    optionPickers(p, 'qv') +
    '<div class="d-flex gap-2 mt-3"><div class="qty" id="qvQty"><button class="qminus">−</button><input value="1" readonly><button class="qplus">+</button></div>' +
    '<button class="btn btn-lime flex-grow-1" id="qvAdd" data-id="' + p.id + '"><i class="bi bi-bag-plus me-1"></i> Add to Cart</button></div>' +
    '<a href="product.html?id=' + p.id + '" class="d-inline-block mt-3 small link-lime">View full details <i class="bi bi-arrow-right"></i></a></div></div>';
  $('#quickViewBody').html(html);
  bootstrap.Modal.getOrCreateInstance(document.getElementById('quickView')).show();
}

/* Colour + size pickers (used on quick view and product page) */
function optionPickers(p, prefix) {
  return '<div class="mb-3"><label class="opt-label">Colour</label><div class="swatches" id="' + prefix + 'Colors">' +
    p.colors.map(function (c, i) { return '<button class="swatch ' + (i === 0 ? 'active' : '') + '" data-val="' + c + '" style="background:' + c + '" aria-label="Colour ' + c + '"></button>'; }).join('') +
    '</div></div>' +
    '<div><label class="opt-label">Size</label><div class="sizes" id="' + prefix + 'Sizes">' +
    p.sizes.map(function (s, i) { return '<button class="size-btn ' + (i === 0 ? 'active' : '') + '" data-val="' + s + '">' + s + '</button>'; }).join('') +
    '</div></div>';
}

/* ---------------- GLOBAL EVENTS ---------------- */
function bindGlobalEvents() {
  var $doc = $(document);

  $doc.on('click', '.add-cart', function (e) { e.preventDefault(); Cart.add($(this).data('id'), 1); });
  $doc.on('click', '.wish-btn', function (e) { e.preventDefault(); Wishlist.toggle($(this).data('id')); });
  $doc.on('click', '.btn-quick', function (e) { e.preventDefault(); openQuickView($(this).data('id')); });

  // Swatch & size selection
  $doc.on('click', '.swatch, .size-btn', function () { $(this).addClass('active').siblings().removeClass('active'); });

  // Quantity steppers (generic)
  $doc.on('click', '.qty .qplus, .qty .qminus', function () {
    var $q = $(this).closest('.qty'), $in = $q.find('input');
    var v = parseInt($in.val(), 10) + ($(this).hasClass('qplus') ? 1 : -1);
    v = Math.max(1, Math.min(10, v)); $in.val(v);
    if ($q.data('key')) { Cart.setQty($q.data('key'), v); $doc.trigger('cart:changed'); }
  });
  $doc.on('click', '.remove-item', function () { Cart.remove($(this).data('key')); $doc.trigger('cart:changed'); });

  // Quick view add
  $doc.on('click', '#qvAdd', function () {
    Cart.add($(this).data('id'), $('#qvQty input').val(), $('#qvSizes .active').data('val'), $('#qvColors .active').data('val'));
    bootstrap.Modal.getInstance(document.getElementById('quickView')).hide();
  });

  // Newsletter
  $doc.on('submit', '.newsletter', function (e) {
    e.preventDefault();
    var $in = $(this).find('input'), ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($in.val().trim());
    var $msg = $(this).siblings('.news-msg');
    $msg.text(ok ? 'Thanks! You are subscribed.' : 'Please enter a valid email address.').css('color', ok ? '#c8f53a' : '#ff5a7a');
    if (ok) $in.val('');
  });

  // Mobile search toggle
  $doc.on('click', '#mSearchBtn', function (e) { e.preventDefault(); $('#mSearch').slideToggle(200).find('input').trigger('focus'); });

  // Scroll: sticky navbar & back-to-top
  $(window).on('scroll', function () {
    var top = $(this).scrollTop();
    $('#mainNav').toggleClass('scrolled', top > 40);
    top > 500 ? $('#backTop').fadeIn() : $('#backTop').fadeOut();
    revealOnScroll();
  });
  $doc.on('click', '#backTop', function () { $('html, body').animate({ scrollTop: 0 }, 500); });
}

/* Vanilla JS scroll reveal */
function revealOnScroll() {
  var h = window.innerHeight;
  document.querySelectorAll('.reveal:not(.show)').forEach(function (el) {
    if (el.getBoundingClientRect().top < h - 60) el.classList.add('show');
  });
}

/* ---------------- INIT ---------------- */
$(function () {
  renderHeader();
  renderFooter();
  updateBadges();
  renderMiniCart();
  bindGlobalEvents();

  var page = $('body').data('page');
  if (window.Pages && Pages[page]) Pages[page]();
  // Men/Women nav highlight on shop
  if (page === 'shop') {
    var g = getParam('gender');
    if (g) { $('#mainNav .nav-link').removeClass('active'); $('#mainNav .nav-link[href="shop.html?gender=' + g + '"]').addClass('active'); }
  }
  setTimeout(revealOnScroll, 50);
  fixBrokenImages();
  $(window).on('load', fixBrokenImages);
});
