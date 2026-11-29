/* =========================================================
   Page-specific logic. Each page sets <body data-page="...">
   ========================================================= */
var Pages = {};

/* ======================= HOME ======================= */
Pages.home = function () {
  function renderTab(tab) {
    var list;
    if (tab === 'new') list = PRODUCTS.filter(function (p) { return p.isNew; });
    else if (tab === 'sale') list = PRODUCTS.filter(function (p) { return p.oldPrice; });
    else list = PRODUCTS.slice().sort(function (a, b) { return b.reviews - a.reviews; });
    $('#homeGrid').hide().html(list.slice(0, 8).map(function (p) { return productCard(p); }).join('')).fadeIn(300);
  }
  renderTab('best');
  $('#homeTabs button').on('click', function () {
    $(this).addClass('active').siblings().removeClass('active');
    renderTab($(this).data('tab'));
  });

  // Category tiles
  $('#homeCats').html(CATEGORIES.map(function (c) {
    var n = PRODUCTS.filter(function (p) { return p.category === c.id; }).length;
    return '<div class="col-4 col-md-2"><a class="cat-tile" href="shop.html?cat=' + c.id + '"><i class="bi ' + c.icon + '"></i><b>' + c.name + '</b><small>' + n + ' items</small></a></div>';
  }).join(''));

  // Reviews slider
  function slide(dir) {
    var $t = $('#reviewTrack'), w = $t.find('.review-card').outerWidth(true) + 16;
    $t.animate({ scrollLeft: $t.scrollLeft() + dir * w }, 400);
  }
  $('#nextReview').on('click', function () { slide(1); });
  $('#prevReview').on('click', function () { slide(-1); });
  setInterval(function () {
    var t = document.getElementById('reviewTrack');
    if (!t) return;
    if (t.scrollLeft + t.clientWidth >= t.scrollWidth - 5) $(t).animate({ scrollLeft: 0 }, 500); else slide(1);
  }, 5000);

  // Sale countdown — ends at midnight of the 3rd day (kept across reloads)
  var end = Store.get('saleEnd', 0);
  if (!end || end < Date.now()) { end = Date.now() + 3 * 86400000; Store.set('saleEnd', end); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function tick() {
    var d = Math.max(0, end - Date.now());
    $('#cdD').text(pad(Math.floor(d / 86400000)));
    $('#cdH').text(pad(Math.floor(d % 86400000 / 3600000)));
    $('#cdM').text(pad(Math.floor(d % 3600000 / 60000)));
    $('#cdS').text(pad(Math.floor(d % 60000 / 1000)));
  }
  tick(); setInterval(tick, 1000);
};

/* ======================= SHOP ======================= */
Pages.shop = function () {
  var PER_PAGE = 9;
  var state = {
    q: getParam('q') || '',
    cats: getParam('cat') ? [getParam('cat')] : [],
    gender: getParam('gender') || 'all',
    sale: getParam('sale') === '1',
    maxPrice: 250,
    minRating: 0,
    sort: getParam('sort') || 'featured',
    page: 1,
    view: 'grid'
  };

  // Build filter UI
  $('#fCats').html(CATEGORIES.map(function (c) {
    var n = PRODUCTS.filter(function (p) { return p.category === c.id; }).length;
    return '<label class="f-check"><input type="checkbox" value="' + c.id + '" ' + (state.cats.indexOf(c.id) > -1 ? 'checked' : '') + '> ' + c.name + ' <span>' + n + '</span></label>';
  }).join(''));
  $('input[name="fGender"][value="' + state.gender + '"]').prop('checked', true);
  $('#fSale').prop('checked', state.sale);
  $('#fSearch').val(state.q);
  $('#sortBy').val(state.sort);

  function filtered() {
    var q = state.q.toLowerCase();
    var list = PRODUCTS.filter(function (p) {
      if (q && (p.name + ' ' + p.category + ' ' + p.description).toLowerCase().indexOf(q) === -1) return false;
      if (state.cats.length && state.cats.indexOf(p.category) === -1) return false;
      if (state.gender !== 'all' && p.gender !== state.gender && p.gender !== 'unisex') return false;
      if (state.sale && !p.oldPrice) return false;
      if (p.price > state.maxPrice) return false;
      if (p.rating < state.minRating) return false;
      return true;
    });
    var s = {
      'price-asc': function (a, b) { return a.price - b.price; },
      'price-desc': function (a, b) { return b.price - a.price; },
      'rating': function (a, b) { return b.rating - a.rating; },
      'new': function (a, b) { return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0) || b.id - a.id; },
      'featured': function (a, b) { return b.reviews - a.reviews; }
    }[state.sort];
    return list.sort(s);
  }

  function chips() {
    var c = [];
    if (state.q) c.push(['q', '"' + esc(state.q) + '"']);
    state.cats.forEach(function (id) { c.push(['cat:' + id, CATEGORIES.find(function (x) { return x.id === id; }).name]); });
    if (state.gender !== 'all') c.push(['gender', state.gender.charAt(0).toUpperCase() + state.gender.slice(1)]);
    if (state.sale) c.push(['sale', 'On Sale']);
    if (state.maxPrice < 250) c.push(['price', 'Under $' + state.maxPrice]);
    if (state.minRating) c.push(['rating', state.minRating + '★ & up']);
    $('#activeChips').html(c.map(function (x) { return '<span class="chip">' + x[1] + ' <button data-chip="' + x[0] + '">×</button></span>'; }).join('') +
      (c.length ? '<button class="chip-clear" id="clearAll">Clear all</button>' : ''));
  }

  function render() {
    var list = filtered(), pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
    state.page = Math.min(state.page, pages);
    var slice = list.slice((state.page - 1) * PER_PAGE, state.page * PER_PAGE);
    $('#resultCount').html('Showing <b>' + (list.length ? (state.page - 1) * PER_PAGE + 1 : 0) + '–' + ((state.page - 1) * PER_PAGE + slice.length) + '</b> of <b>' + list.length + '</b> products');
    var col = state.view === 'list' ? 'col-12' : 'col-6 col-md-4';
    $('#shopGrid').toggleClass('list-view', state.view === 'list').html(
      slice.length ? slice.map(function (p) { return productCard(p, col); }).join('')
        : '<div class="col-12"><div class="empty-state"><i class="bi bi-search"></i><h6>No products match your filters</h6><p>Try removing a filter or searching for something else.</p><button class="btn btn-lime" id="clearAll2">Clear filters</button></div></div>');
    var pg = '';
    if (pages > 1) {
      pg += '<li class="page-item ' + (state.page === 1 ? 'disabled' : '') + '"><a class="page-link" href="#" data-p="' + (state.page - 1) + '">‹</a></li>';
      for (var i = 1; i <= pages; i++) pg += '<li class="page-item ' + (i === state.page ? 'active' : '') + '"><a class="page-link" href="#" data-p="' + i + '">' + i + '</a></li>';
      pg += '<li class="page-item ' + (state.page === pages ? 'disabled' : '') + '"><a class="page-link" href="#" data-p="' + (state.page + 1) + '">›</a></li>';
    }
    $('#pagination').html(pg);
    $('#priceVal').text('$' + state.maxPrice);
    chips();
  }

  function reset() {
    state.q = ''; state.cats = []; state.gender = 'all'; state.sale = false; state.maxPrice = 250; state.minRating = 0; state.page = 1;
    $('#fCats input').prop('checked', false); $('input[name="fGender"][value="all"]').prop('checked', true);
    $('#fSale').prop('checked', false); $('#fPrice').val(250); $('#fSearch').val(''); $('input[name="fRating"][value="0"]').prop('checked', true);
    render();
  }

  // Events
  $('#fCats').on('change', 'input', function () {
    state.cats = $('#fCats input:checked').map(function () { return this.value; }).get(); state.page = 1; render();
  });
  $('input[name="fGender"]').on('change', function () { state.gender = this.value; state.page = 1; render(); });
  $('input[name="fRating"]').on('change', function () { state.minRating = Number(this.value); state.page = 1; render(); });
  $('#fSale').on('change', function () { state.sale = this.checked; state.page = 1; render(); });
  $('#fPrice').on('input', function () { state.maxPrice = Number(this.value); state.page = 1; render(); });
  var timer;
  $('#fSearch').on('input', function () { var v = this.value; clearTimeout(timer); timer = setTimeout(function () { state.q = v.trim(); state.page = 1; render(); }, 250); });
  $('#sortBy').on('change', function () { state.sort = this.value; render(); });
  $('.view-toggle button').on('click', function () { $(this).addClass('active').siblings().removeClass('active'); state.view = $(this).data('view'); render(); });
  $('#pagination').on('click', 'a', function (e) {
    e.preventDefault(); var p = Number($(this).data('p')); if (!p) return;
    state.page = p; render(); $('html, body').animate({ scrollTop: $('#shopTop').offset().top - 90 }, 300);
  });
  $(document).on('click', '#clearAll, #clearAll2, #resetFilters', reset);
  $('#activeChips').on('click', 'button[data-chip]', function () {
    var k = $(this).data('chip');
    if (k === 'q') { state.q = ''; $('#fSearch').val(''); }
    else if (k.indexOf('cat:') === 0) { var id = k.slice(4); state.cats = state.cats.filter(function (c) { return c !== id; }); $('#fCats input[value="' + id + '"]').prop('checked', false); }
    else if (k === 'gender') { state.gender = 'all'; $('input[name="fGender"][value="all"]').prop('checked', true); }
    else if (k === 'sale') { state.sale = false; $('#fSale').prop('checked', false); }
    else if (k === 'price') { state.maxPrice = 250; $('#fPrice').val(250); }
    else if (k === 'rating') { state.minRating = 0; $('input[name="fRating"][value="0"]').prop('checked', true); }
    render();
  });

  // Page title
  var t = 'All Products';
  if (state.cats.length === 1) t = CATEGORIES.find(function (c) { return c.id === state.cats[0]; }).name;
  if (state.gender === 'men') t = "Men's Collection";
  if (state.gender === 'women') t = "Women's Collection";
  if (state.sale) t = 'Sale';
  if (state.q) t = 'Search results';
  $('#shopTitle, #crumbCurrent').text(t);

  render();
};

/* ======================= PRODUCT ======================= */
Pages.product = function () {
  var p = findProduct(getParam('id')) || PRODUCTS[0];
  document.title = p.name + ' | PeakMotion';
  var cat = CATEGORIES.find(function (c) { return c.id === p.category; });
  $('#crumbCat').attr('href', 'shop.html?cat=' + p.category).text(cat.name);
  $('#crumbName').text(p.name);

  // Gallery
  $('#mainImg').attr({ src: p.images[0], alt: p.name });
  $('#thumbs').html(p.images.map(function (src, i) {
    return '<button class="thumb ' + (i === 0 ? 'active' : '') + '" data-src="' + src + '"><img src="' + src + '" alt="' + esc(p.name) + ' view ' + (i + 1) + '"></button>';
  }).join(''));
  $('#thumbs').on('click', '.thumb', function () {
    $(this).addClass('active').siblings().removeClass('active');
    var src = $(this).data('src');
    $('#mainImg').fadeOut(120, function () { $(this).attr('src', src).fadeIn(160); });
  });
  // Zoom on hover (desktop)
  $('.main-img-wrap').on('mousemove', function (e) {
    var o = $(this).offset();
    $('#mainImg').css({ 'transform-origin': ((e.pageX - o.left) / $(this).width() * 100) + '% ' + ((e.pageY - o.top) / $(this).height() * 100) + '%', transform: 'scale(1.8)' });
  }).on('mouseleave', function () { $('#mainImg').css('transform', 'scale(1)'); });

  // Info
  $('#pCat').text(cat.name);
  $('#pName').text(p.name);
  $('#pRating').html(stars(p.rating) + ' <span>' + p.rating + ' · ' + p.reviews.toLocaleString() + ' reviews</span>');
  $('#pPrice').html(money(p.price) + (p.oldPrice ? ' <del>' + money(p.oldPrice) + '</del> <span class="save-badge">Save ' + discountPct(p) + '%</span>' : ''));
  $('#pDesc').text(p.description);
  $('#pOptions').html(optionPickers(p, 'p'));
  $('#pWish').attr('data-id', p.id).data('id', p.id).toggleClass('active', Wishlist.has(p.id))
    .find('i').attr('class', Wishlist.has(p.id) ? 'bi bi-heart-fill' : 'bi bi-heart');
  $('#pFeatures').html(p.features.map(function (f) { return '<li><i class="bi bi-check2-circle"></i> ' + esc(f) + '</li>'; }).join(''));
  $('#pSpecs').html(
    '<tr><th>Category</th><td>' + cat.name + '</td></tr>' +
    '<tr><th>For</th><td>' + p.gender.charAt(0).toUpperCase() + p.gender.slice(1) + '</td></tr>' +
    '<tr><th>Sizes</th><td>' + p.sizes.join(', ') + '</td></tr>' +
    '<tr><th>Colours</th><td>' + p.colors.map(function (c) { return '<span class="swatch-dot" style="background:' + c + '"></span>'; }).join(' ') + '</td></tr>' +
    '<tr><th>SKU</th><td>PM-' + String(p.id).padStart(4, '0') + '</td></tr>');
  var eta = new Date(Date.now() + 4 * 86400000).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
  $('#pEta').text(eta);

  function addSelected() {
    Cart.add(p.id, $('#pQty input').val(), $('#pSizes .active').data('val'), $('#pColors .active').data('val'));
  }
  $('#pAdd').on('click', addSelected);
  $('#pBuy').on('click', function () { addSelected(); window.location.href = 'checkout.html'; });

  // Sticky mobile bar
  $('#stickyName').text(p.name); $('#stickyPrice').text(money(p.price));
  $('#stickyAdd').on('click', addSelected);

  // Reviews (seed + user reviews stored locally)
  var seed = [
    { name: 'Ali R.', rating: 5, text: 'Outstanding quality — it genuinely helps me perform better.', date: '2 weeks ago' },
    { name: 'Sara K.', rating: 5, text: 'Exactly as pictured, fits perfectly and arrived fast.', date: '1 month ago' },
    { name: 'Hassan M.', rating: 4, text: 'Great value for money. Would buy again.', date: '2 months ago' }
  ];
  function renderReviews() {
    var mine = Store.get('reviews_' + p.id, []);
    var all = mine.concat(seed);
    $('#revCount').text(all.length);
    $('#reviewList').html(all.map(function (r) {
      return '<div class="review-item"><div class="d-flex justify-content-between"><b>' + esc(r.name) + ' <small class="verified"><i class="bi bi-patch-check-fill"></i> Verified</small></b><small class="text-muted-light">' + esc(r.date) + '</small></div>' +
        '<div class="rating">' + stars(r.rating) + '</div><p>' + esc(r.text) + '</p></div>';
    }).join(''));
  }
  renderReviews();
  $('#starInput').on('click', 'i', function () {
    var v = $(this).data('v'); $('#starInput').data('val', v);
    $('#starInput i').each(function () { $(this).attr('class', 'bi ' + ($(this).data('v') <= v ? 'bi-star-fill' : 'bi-star')); });
  });
  $('#reviewForm').on('submit', function (e) {
    e.preventDefault();
    var name = $('#revName').val().trim(), text = $('#revText').val().trim(), rating = $('#starInput').data('val') || 0;
    if (!name || !text || !rating) { $('#revMsg').text('Please add your name, a star rating and a review.').css('color', '#ff5a7a'); return; }
    var mine = Store.get('reviews_' + p.id, []);
    mine.unshift({ name: name, rating: rating, text: text, date: 'Just now' });
    Store.set('reviews_' + p.id, mine);
    this.reset(); $('#starInput').data('val', 0).find('i').attr('class', 'bi bi-star');
    $('#revMsg').text('Thanks for your review!').css('color', '#c8f53a');
    renderReviews();
  });

  // Related
  var rel = PRODUCTS.filter(function (x) { return x.id !== p.id && x.category === p.category; });
  rel = rel.concat(PRODUCTS.filter(function (x) { return x.id !== p.id && x.category !== p.category; })).slice(0, 4);
  $('#relatedGrid').html(rel.map(function (x) { return productCard(x, 'col-6 col-lg-3'); }).join(''));

  // Recently viewed
  var rv = Store.get('recent', []).filter(function (id) { return id !== p.id; });
  rv.unshift(p.id); Store.set('recent', rv.slice(0, 8));
};

/* ======================= CART ======================= */
Pages.cart = function () {
  function render() {
    var items = Cart.items();
    if (!items.length) {
      $('#cartWrap').html('<div class="empty-state big"><i class="bi bi-bag-x"></i><h4>Your cart is empty</h4><p>Looks like you have not added anything yet.</p><a href="shop.html" class="btn btn-lime">Continue Shopping</a></div>');
      return;
    }
    var rows = items.map(function (i) {
      var p = findProduct(i.id); if (!p) return '';
      return '<div class="cart-row">' +
        '<a href="product.html?id=' + p.id + '" class="cart-thumb"><img src="' + p.images[0] + '" alt="' + esc(p.name) + '"></a>' +
        '<div class="cart-info"><a href="product.html?id=' + p.id + '" class="fw-semibold">' + esc(p.name) + '</a>' +
          '<small>Size: ' + esc(i.size) + ' · Colour <span class="swatch-dot" style="background:' + i.color + '"></span></small>' +
          '<div class="mt-1"><button class="link-btn move-wish" data-id="' + p.id + '" data-key="' + i.key + '"><i class="bi bi-heart"></i> Save for later</button></div></div>' +
        '<div class="cart-price">' + money2(p.price) + '</div>' +
        '<div class="qty" data-key="' + i.key + '"><button class="qminus">−</button><input value="' + i.qty + '" readonly><button class="qplus">+</button></div>' +
        '<div class="cart-sub">' + money2(p.price * i.qty) + '</div>' +
        '<button class="remove-item" data-key="' + i.key + '" aria-label="Remove"><i class="bi bi-trash3"></i></button>' +
      '</div>';
    }).join('');
    var t = Cart.totals();
    var coupon = t.coupon ? '<div class="applied-coupon"><span><i class="bi bi-tag-fill"></i> <b>' + t.coupon + '</b> — ' + COUPONS[t.coupon].label + '</span><button class="link-btn" id="removeCoupon">Remove</button></div>' : '';
    $('#cartWrap').html(
      '<div class="row g-4"><div class="col-lg-8">' + freeShipBar(t.subtotal) +
        '<div class="cart-head d-none d-md-flex"><span>Product</span><span>Price</span><span>Quantity</span><span>Total</span><span></span></div>' + rows +
        '<div class="d-flex justify-content-between mt-3 flex-wrap gap-2"><a href="shop.html" class="btn btn-outline-light btn-pill"><i class="bi bi-arrow-left me-1"></i> Continue Shopping</a>' +
        '<button class="btn btn-outline-danger btn-pill" id="clearCart"><i class="bi bi-trash3 me-1"></i> Clear Cart</button></div></div>' +
      '<div class="col-lg-4"><div class="summary-box"><h5>Order Summary</h5>' +
        '<form id="couponForm" class="coupon-form"><input id="couponInput" placeholder="Coupon code" aria-label="Coupon code"><button>Apply</button></form><small id="couponMsg" class="d-block mb-2"></small>' + coupon +
        '<div class="sum-line"><span>Subtotal</span><span>' + money2(t.subtotal) + '</span></div>' +
        (t.discount ? '<div class="sum-line text-lime"><span>Discount</span><span>−' + money2(t.discount) + '</span></div>' : '') +
        '<div class="sum-line"><span>Shipping</span><span>' + (t.shipping ? money2(t.shipping) : 'FREE') + '</span></div>' +
        '<div class="sum-line"><span>Tax (5%)</span><span>' + money2(t.tax) + '</span></div>' +
        '<div class="sum-line total"><span>Total</span><span>' + money2(t.total) + '</span></div>' +
        '<a href="checkout.html" class="btn btn-lime w-100 mt-3">Proceed to Checkout <i class="bi bi-lock-fill ms-1"></i></a>' +
        '<p class="small text-muted-light text-center mt-3 mb-0">Try codes: <b>PEAK10</b>, <b>SAVE20</b>, <b>FREESHIP</b></p>' +
      '</div></div></div>');
  }
  render();
  $(document).on('cart:changed', render);
  $('#cartWrap').on('submit', '#couponForm', function (e) {
    e.preventDefault();
    var code = $('#couponInput').val().trim().toUpperCase();
    if (!COUPONS[code]) { $('#couponMsg').text('Invalid coupon code.').css('color', '#ff5a7a'); return; }
    if (COUPONS[code].min && Cart.subtotal() < COUPONS[code].min) { $('#couponMsg').text('This code needs a subtotal of $' + COUPONS[code].min + ' or more.').css('color', '#ff5a7a'); return; }
    Store.set('coupon', code); render(); showToast('Coupon <b>' + code + '</b> applied', 'bi-tag-fill');
  });
  $('#cartWrap').on('click', '#removeCoupon', function () { Store.set('coupon', null); render(); });
  $('#cartWrap').on('click', '#clearCart', function () { if (confirm('Remove all items from your cart?')) { Cart.clear(); render(); } });
  $('#cartWrap').on('click', '.move-wish', function () {
    if (!Wishlist.has($(this).data('id'))) Wishlist.toggle($(this).data('id'));
    Cart.remove($(this).data('key')); render();
  });
};

/* ======================= CHECKOUT ======================= */
Pages.checkout = function () {
  if (!Cart.items().length) {
    $('#checkoutWrap').html('<div class="empty-state big"><i class="bi bi-bag-x"></i><h4>Your cart is empty</h4><p>Add some products before checking out.</p><a href="shop.html" class="btn btn-lime">Go to Shop</a></div>');
    return;
  }
  var user = User.current();
  if (user) { $('#coEmail').val(user.email); $('#coFirst').val(user.name.split(' ')[0]); $('#coLast').val(user.name.split(' ').slice(1).join(' ')); }

  function summary() {
    var ship = $('input[name="shipMethod"]:checked').val();
    var t = Cart.totals(ship);
    $('#coItems').html(Cart.items().map(function (i) {
      var p = findProduct(i.id);
      return '<div class="co-item"><div class="co-thumb"><img src="' + p.images[0] + '" alt="' + esc(p.name) + '"><span>' + i.qty + '</span></div>' +
        '<div class="flex-grow-1"><b>' + esc(p.name) + '</b><small>' + esc(i.size) + '</small></div><b>' + money2(p.price * i.qty) + '</b></div>';
    }).join(''));
    $('#coTotals').html(
      '<div class="sum-line"><span>Subtotal</span><span>' + money2(t.subtotal) + '</span></div>' +
      (t.discount ? '<div class="sum-line text-lime"><span>Discount (' + t.coupon + ')</span><span>−' + money2(t.discount) + '</span></div>' : '') +
      '<div class="sum-line"><span>Shipping</span><span>' + (t.shipping ? money2(t.shipping) : 'FREE') + '</span></div>' +
      '<div class="sum-line"><span>Tax (5%)</span><span>' + money2(t.tax) + '</span></div>' +
      '<div class="sum-line total"><span>Total</span><span>' + money2(t.total) + '</span></div>');
    $('#placeTotal').text(money2(t.total));
    return t;
  }
  summary();
  $('input[name="shipMethod"]').on('change', summary);

  // Payment method panels
  $('input[name="payMethod"]').on('change', function () {
    $('.pay-panel').slideUp(150);
    $('#panel-' + this.value).slideDown(200);
    $('.pay-option').removeClass('active'); $(this).closest('.pay-option').addClass('active');
  });

  // Card input formatting
  $('#cardNum').on('input', function () { this.value = this.value.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim(); });
  $('#cardExp').on('input', function () { var v = this.value.replace(/\D/g, '').slice(0, 4); this.value = v.length > 2 ? v.slice(0, 2) + '/' + v.slice(2) : v; });
  $('#cardCvv').on('input', function () { this.value = this.value.replace(/\D/g, '').slice(0, 4); });
  $('#coZip').on('input', function () { this.value = this.value.replace(/[^\w\s-]/g, '').slice(0, 10); });

  // Validation helpers
  function req(id, test) {
    var $f = $('#' + id), ok = test ? test($f.val().trim()) : $f.val().trim() !== '';
    $f.toggleClass('is-invalid', !ok).toggleClass('is-valid', ok);
    return ok;
  }
  $('#checkoutForm').on('input change', '.form-control, .form-select', function () { if ($(this).hasClass('is-invalid')) $(this).removeClass('is-invalid'); });

  $('#checkoutForm').on('submit', function (e) {
    e.preventDefault();
    var ok = true;
    ok = req('coEmail', function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }) && ok;
    ok = req('coPhone', function (v) { return v.replace(/\D/g, '').length >= 10; }) && ok;
    ['coFirst', 'coLast', 'coAddress', 'coCity', 'coState'].forEach(function (id) { ok = req(id) && ok; });
    ok = req('coZip', function (v) { return v.length >= 4; }) && ok;
    ok = req('coCountry') && ok;
    var pay = $('input[name="payMethod"]:checked').val();
    if (pay === 'card') {
      ok = req('cardName') && ok;
      ok = req('cardNum', function (v) { return v.replace(/\s/g, '').length === 16; }) && ok;
      ok = req('cardExp', function (v) {
        var m = v.match(/^(\d{2})\/(\d{2})$/); if (!m) return false;
        var mm = +m[1], yy = 2000 + +m[2], now = new Date();
        return mm >= 1 && mm <= 12 && (yy > now.getFullYear() || (yy === now.getFullYear() && mm >= now.getMonth() + 1));
      }) && ok;
      ok = req('cardCvv', function (v) { return v.length >= 3; }) && ok;
    }
    if (pay === 'upi') ok = req('upiId', function (v) { return /^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(v); }) && ok;
    if (!$('#agree').is(':checked')) { $('#agree').addClass('is-invalid'); ok = false; } else { $('#agree').removeClass('is-invalid'); }

    if (!ok) {
      var $first = $('.is-invalid').first();
      $('html, body').animate({ scrollTop: $first.offset().top - 120 }, 300);
      showToast('Please check the highlighted fields', 'bi-exclamation-circle-fill');
      return;
    }

    // Place order (simulated)
    var $btn = $('#placeOrder').prop('disabled', true).html('<span class="spinner-border spinner-border-sm me-2"></span> Processing...');
    var ship = $('input[name="shipMethod"]:checked').val();
    var t = Cart.totals(ship);
    var order = {
      id: 'PM' + Date.now().toString().slice(-8),
      date: new Date().toISOString(),
      items: Cart.items(),
      totals: t,
      shipMethod: ship,
      payment: pay,
      email: $('#coEmail').val().trim(),
      address: {
        name: $('#coFirst').val().trim() + ' ' + $('#coLast').val().trim(),
        line: $('#coAddress').val().trim() + ($('#coApt').val().trim() ? ', ' + $('#coApt').val().trim() : ''),
        city: $('#coCity').val().trim(), state: $('#coState').val().trim(), zip: $('#coZip').val().trim(), country: $('#coCountry').val(),
        phone: $('#coPhone').val().trim()
      },
      status: 'Confirmed'
    };
    setTimeout(function () {
      var orders = Store.get('orders', []); orders.unshift(order); Store.set('orders', orders);
      Cart.clear();
      window.location.href = 'order-success.html?id=' + order.id;
    }, 1400);
  });
};

/* ======================= ORDER SUCCESS ======================= */
Pages.success = function () {
  var id = getParam('id');
  var order = Store.get('orders', []).find(function (o) { return o.id === id; });
  if (!order) {
    $('#successWrap').html('<div class="empty-state big"><i class="bi bi-receipt"></i><h4>Order not found</h4><a href="shop.html" class="btn btn-lime">Continue Shopping</a></div>');
    return;
  }
  var eta = new Date(new Date(order.date).getTime() + (order.shipMethod === 'express' ? 2 : 5) * 86400000)
    .toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });
  $('#oId').text('#' + order.id);
  $('#oEmail').text(order.email);
  $('#oEta').text(eta);
  $('#oAddress').html(esc(order.address.name) + '<br>' + esc(order.address.line) + '<br>' + esc(order.address.city) + ', ' + esc(order.address.state) + ' ' + esc(order.address.zip) + '<br>' + esc(order.address.country));
  $('#oPay').text({ card: 'Credit / Debit Card', upi: 'UPI', cod: 'Cash on Delivery' }[order.payment]);
  $('#oItems').html(order.items.map(function (i) {
    var p = findProduct(i.id);
    return '<div class="co-item"><div class="co-thumb"><img src="' + p.images[0] + '" alt="' + esc(p.name) + '"><span>' + i.qty + '</span></div><div class="flex-grow-1"><b>' + esc(p.name) + '</b><small>' + esc(i.size) + '</small></div><b>' + money2(p.price * i.qty) + '</b></div>';
  }).join(''));
  var t = order.totals;
  $('#oTotals').html('<div class="sum-line"><span>Subtotal</span><span>' + money2(t.subtotal) + '</span></div>' +
    (t.discount ? '<div class="sum-line text-lime"><span>Discount</span><span>−' + money2(t.discount) + '</span></div>' : '') +
    '<div class="sum-line"><span>Shipping</span><span>' + (t.shipping ? money2(t.shipping) : 'FREE') + '</span></div>' +
    '<div class="sum-line"><span>Tax</span><span>' + money2(t.tax) + '</span></div>' +
    '<div class="sum-line total"><span>Total paid</span><span>' + money2(t.total) + '</span></div>');
  $('#printOrder').on('click', function () { window.print(); });
};

/* ======================= WISHLIST ======================= */
Pages.wishlist = function () {
  function render() {
    var ids = Wishlist.items();
    if (!ids.length) {
      $('#wishGrid').html('<div class="col-12"><div class="empty-state big"><i class="bi bi-heart"></i><h4>Your wishlist is empty</h4><p>Tap the heart on any product to save it here.</p><a href="shop.html" class="btn btn-lime">Explore Products</a></div></div>');
      $('#wishActions').hide(); return;
    }
    $('#wishActions').show();
    $('#wishGrid').html(ids.map(function (id) {
      var p = findProduct(id); if (!p) return '';
      return productCard(p, 'col-6 col-md-4 col-xl-3');
    }).join(''));
    $('#wishGrid .product-body').each(function () {
      var id = $(this).find('.add-cart').data('id');
      $(this).append('<button class="btn btn-lime btn-sm w-100 mt-2 move-cart" data-id="' + id + '">Move to Cart</button>');
    });
  }
  render();
  $(document).on('click', '.wish-btn', function () { setTimeout(render, 50); });
  $('#wishGrid').on('click', '.move-cart', function () {
    var id = $(this).data('id'); Cart.add(id, 1); Wishlist.toggle(id); render();
  });
  $('#addAllWish').on('click', function () {
    Wishlist.items().forEach(function (id) { Cart.add(id, 1); });
  });
};

/* ======================= ACCOUNT (demo login) ======================= */
Pages.account = function () {
  function showDashboard() {
    var u = User.current();
    $('#authBox').hide(); $('#dashboard').show();
    $('#dashName').text(u.name); $('#dashEmail').text(u.email);
    var orders = Store.get('orders', []);
    $('#statOrders').text(orders.length);
    $('#statWish').text(Wishlist.items().length);
    $('#statSpent').text(money2(orders.reduce(function (s, o) { return s + o.totals.total; }, 0)));
    $('#ordersList').html(orders.length ? orders.map(function (o) {
      var n = o.items.reduce(function (s, i) { return s + i.qty; }, 0);
      return '<div class="order-row"><div><b>#' + o.id + '</b><small>' + new Date(o.date).toLocaleDateString() + ' · ' + n + ' item' + (n > 1 ? 's' : '') + '</small></div>' +
        '<span class="status">' + o.status + '</span><b>' + money2(o.totals.total) + '</b><a href="order-success.html?id=' + o.id + '" class="btn btn-sm btn-outline-light btn-pill">View</a></div>';
    }).join('') : '<p class="text-muted-light mb-0">No orders yet. <a href="shop.html" class="link-lime">Start shopping</a></p>');
  }
  if (User.current()) showDashboard();

  function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }

  $('#loginForm').on('submit', function (e) {
    e.preventDefault();
    var email = $('#loginEmail').val().trim(), pass = $('#loginPass').val();
    var accounts = Store.get('accounts', {});
    $('#loginEmail').toggleClass('is-invalid', !validEmail(email));
    $('#loginPass').toggleClass('is-invalid', pass.length < 6);
    if (!validEmail(email) || pass.length < 6) return;
    var acc = accounts[email.toLowerCase()];
    if (!acc || acc.pass !== btoa(pass)) { $('#loginMsg').text('Email or password is incorrect.').show(); return; }
    Store.set('user', { name: acc.name, email: email });
    renderHeader(); updateBadges(); showDashboard();
    showToast('Welcome back, <b>' + esc(acc.name) + '</b>!', 'bi-person-check-fill');
  });

  $('#registerForm').on('submit', function (e) {
    e.preventDefault();
    var name = $('#regName').val().trim(), email = $('#regEmail').val().trim(), pass = $('#regPass').val(), pass2 = $('#regPass2').val();
    $('#regName').toggleClass('is-invalid', name.length < 2);
    $('#regEmail').toggleClass('is-invalid', !validEmail(email));
    $('#regPass').toggleClass('is-invalid', pass.length < 6);
    $('#regPass2').toggleClass('is-invalid', pass !== pass2 || !pass2);
    if (name.length < 2 || !validEmail(email) || pass.length < 6 || pass !== pass2) return;
    var accounts = Store.get('accounts', {});
    if (accounts[email.toLowerCase()]) { $('#regMsg').text('An account with this email already exists. Please sign in.').show(); return; }
    accounts[email.toLowerCase()] = { name: name, pass: btoa(pass) };
    Store.set('accounts', accounts);
    Store.set('user', { name: name, email: email });
    renderHeader(); updateBadges(); showDashboard();
    showToast('Account created. Welcome, <b>' + esc(name) + '</b>!', 'bi-person-check-fill');
  });

  $('.toggle-pass').on('click', function () {
    var $i = $(this).siblings('input'); var show = $i.attr('type') === 'password';
    $i.attr('type', show ? 'text' : 'password'); $(this).find('i').attr('class', show ? 'bi bi-eye-slash' : 'bi bi-eye');
  });
  $('#logoutBtn').on('click', User.logout);
};
