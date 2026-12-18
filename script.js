(function () {
  'use strict';

  const header = document.getElementById('site-header');
  const toggle = document.getElementById('menu-toggle');
  const nav = document.getElementById('site-nav');
  const cartTrigger = document.getElementById('cart-trigger');
  const cartOverlay = document.getElementById('cart-overlay');
  const cartClose = document.getElementById('cart-close');
  const cartItemsEl = document.getElementById('cart-items');
  const cartTotalEl = document.getElementById('cart-total');
  const cartCountEl = document.getElementById('cart-count');
  const cartNote = document.getElementById('cart-note');
  const checkoutBtn = document.getElementById('checkout-btn');

  const STORAGE_KEY = 'mascotas-cart';
  let cart = [];

  function syncHeader() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 40);
  }

  function openMenu() {
    if (!nav || !toggle) return;
    nav.classList.add('is-open');
    toggle.classList.add('is-open');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Cerrar menú');
    document.body.classList.add('nav-open');
  }

  function closeMenu() {
    if (!nav || !toggle) return;
    nav.classList.remove('is-open');
    toggle.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Abrir menú');
    document.body.classList.remove('nav-open');
  }

  if (toggle) {
    toggle.addEventListener('click', function () {
      if (nav && nav.classList.contains('is-open')) closeMenu();
      else openMenu();
    });
  }
  if (nav) {
    nav.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });
  }

  function loadCart() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(function (item) {
        return item && typeof item.id === 'string' && typeof item.name === 'string' &&
          typeof item.price === 'number' && typeof item.quantity === 'number' && item.quantity > 0;
      }).map(function (item) {
        return {
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: Math.floor(item.quantity),
          image: typeof item.image === 'string' ? item.image : ''
        };
      });
    } catch (e) {
      return [];
    }
  }

  function saveCart() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); } catch (e) { /* ignore */ }
  }

  function count() { return cart.reduce(function (sum, item) { return sum + item.quantity; }, 0); }
  function total() { return cart.reduce(function (sum, item) { return sum + item.price * item.quantity; }, 0); }
  function money(value) { return '$' + value.toFixed(2); }

  function renderCart() {
    if (cartCountEl) cartCountEl.textContent = String(count());
    if (cartTotalEl) cartTotalEl.textContent = money(total());
    if (checkoutBtn) checkoutBtn.disabled = cart.length === 0;
    if (!cartItemsEl) return;

    cartItemsEl.innerHTML = '';
    if (cart.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'cart-empty';
      empty.innerHTML = '<p class="cart-empty-title">Todavía no hay nada.</p><p>Elegí un snack y aparece acá.</p>';
      cartItemsEl.appendChild(empty);
      return;
    }

    cart.forEach(function (item) {
      const row = document.createElement('div');
      row.className = 'cart-item';

      const img = document.createElement('img');
      img.className = 'cart-item-img';
      img.src = item.image;
      img.alt = item.name;
      img.width = 72;
      img.height = 72;
      img.loading = 'lazy';
      img.decoding = 'async';

      const info = document.createElement('div');

      const name = document.createElement('p');
      name.className = 'cart-item-name';
      name.textContent = item.name;

      const price = document.createElement('p');
      price.className = 'cart-item-price';
      price.textContent = money(item.price) + ' c/u';

      const controls = document.createElement('div');
      controls.className = 'cart-item-controls';

      const minus = document.createElement('button');
      minus.type = 'button';
      minus.className = 'qty-btn';
      minus.dataset.action = 'decrease';
      minus.dataset.id = item.id;
      minus.setAttribute('aria-label', 'Quitar una unidad de ' + item.name);
      minus.textContent = '−';

      const qty = document.createElement('span');
      qty.className = 'qty-value';
      qty.textContent = String(item.quantity);

      const plus = document.createElement('button');
      plus.type = 'button';
      plus.className = 'qty-btn';
      plus.dataset.action = 'increase';
      plus.dataset.id = item.id;
      plus.setAttribute('aria-label', 'Agregar una unidad de ' + item.name);
      plus.textContent = '+';

      controls.appendChild(minus);
      controls.appendChild(qty);
      controls.appendChild(plus);

      const line = document.createElement('p');
      line.className = 'cart-item-line';
      line.textContent = money(item.price * item.quantity);

      info.appendChild(name);
      info.appendChild(price);
      info.appendChild(controls);
      info.appendChild(line);

      row.appendChild(img);
      row.appendChild(info);
      cartItemsEl.appendChild(row);
    });
  }

  function addToCart(product) {
    const existing = cart.find(function (item) { return item.id === product.id; });
    if (existing) existing.quantity += 1;
    else cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity: 1
    });
    saveCart();
    renderCart();
  }

  function changeQty(id, delta) {
    const item = cart.find(function (entry) { return entry.id === id; });
    if (!item) return;
    item.quantity += delta;
    if (item.quantity <= 0) cart = cart.filter(function (entry) { return entry.id !== id; });
    saveCart();
    renderCart();
  }

  function openCart() {
    if (!cartOverlay) return;
    cartOverlay.classList.add('is-open');
    cartOverlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('cart-open');
    if (cartTrigger) cartTrigger.setAttribute('aria-expanded', 'true');
    if (cartNote) { cartNote.textContent = ''; cartNote.className = 'cart-note'; }
    renderCart();
    if (cartClose) cartClose.focus();
  }

  function closeCart() {
    if (!cartOverlay) return;
    cartOverlay.classList.remove('is-open');
    cartOverlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('cart-open');
    if (cartTrigger) cartTrigger.setAttribute('aria-expanded', 'false');
  }

  if (cartTrigger) {
    cartTrigger.addEventListener('click', function () {
      if (cartOverlay && cartOverlay.classList.contains('is-open')) closeCart();
      else { closeMenu(); openCart(); }
    });
  }
  if (cartClose) cartClose.addEventListener('click', closeCart);
  if (cartOverlay) {
    cartOverlay.addEventListener('click', function (event) {
      if (event.target === cartOverlay) closeCart();
    });
  }
  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return;
    if (cartOverlay && cartOverlay.classList.contains('is-open')) {
      closeCart();
      if (cartTrigger) cartTrigger.focus();
    } else if (nav && nav.classList.contains('is-open')) {
      closeMenu();
      if (toggle) toggle.focus();
    }
  });

  if (cartItemsEl) {
    cartItemsEl.addEventListener('click', function (event) {
      const btn = event.target.closest('[data-action]');
      if (!btn) return;
      if (btn.dataset.action === 'increase') changeQty(btn.dataset.id, 1);
      if (btn.dataset.action === 'decrease') changeQty(btn.dataset.id, -1);
    });
  }

  document.querySelectorAll('.btn-add[data-id]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const product = {
        id: btn.dataset.id,
        name: btn.dataset.name,
        price: parseFloat(btn.dataset.price),
        image: btn.dataset.image
      };
      if (!product.id || !product.name || !Number.isFinite(product.price)) return;
      addToCart(product);

      const treat = btn.closest('.product-card').querySelector('.product-treat');
      if (treat) {
        treat.classList.remove('is-bouncing');
        void treat.offsetWidth;
        treat.classList.add('is-bouncing');
      }

      const original = btn.textContent;
      btn.classList.add('is-added');
      btn.textContent = 'Agregado';
      window.setTimeout(function () {
        btn.classList.remove('is-added');
        btn.textContent = original;
      }, 900);
    });
  });

  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', function () {
      if (cart.length === 0) return;
      const amount = money(total());
      cart = [];
      saveCart();
      renderCart();
      if (cartNote) {
        cartNote.textContent = 'Pedido registrado por ' + amount + '. Este demo no procesa pagos reales.';
        cartNote.className = 'cart-note is-success';
      }
    });
  }

  cart = loadCart();
  renderCart();
  syncHeader();
  window.addEventListener('scroll', syncHeader, { passive: true });
})();
