const STORAGE_KEY = 'quadstore_cart_v1';

const products = [
  {
    id: 'mavic3',
    name: 'DJI Mavic 3 Classic',
    price: 72000,
    image: 'https://images.pexels.com/photos/1304140/pexels-photo-1304140.jpeg?auto=compress&cs=tinysrgb&w=800',
    description: 'Потужний квадрокоптер з 4/3 CMOS камерою та часом польоту до 46 хвилин. Ідеальний для зйомки відео 5.1K.'
  },
  {
    id: 'mini3',
    name: 'DJI Mini 3 Pro',
    price: 38000,
    image: 'https://images.pexels.com/photos/3945682/pexels-photo-3945682.jpeg?auto=compress&cs=tinysrgb&w=800',
    description: 'Ультракомпактний дрон вагою до 249 г, підтримує вертикальну зйомку та політ до 34 хвилин.'
  },
  {
    id: 'air2s',
    name: 'DJI Air 2S',
    price: 52000,
    image: 'https://images.pexels.com/photos/12368120/pexels-photo-12368120.jpeg?auto=compress&cs=tinysrgb&w=800',
    description: 'Квадрокоптер із сенсором 1 дюйм, знімає 5.4K відео та має всебічні датчики виявлення перешкод.'
  },
  {
    id: 'autel',
    name: 'Autel EVO Lite+',
    price: 56000,
    image: 'https://images.pexels.com/photos/1320357/pexels-photo-1320357.jpeg?auto=compress&cs=tinysrgb&w=800',
    description: 'Яскравий дрон із змінною апертурою f/2.8–f/11 та політним часом до 40 хвилин.'
  }
];

function loadCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
}

function getCartCount(cart) {
  return cart.length;
}

function updateCartCounter() {
  const countSpan = document.getElementById('cartCount');
  if (!countSpan) return;
  const cart = loadCart();
  countSpan.textContent = getCartCount(cart);
}

function renderProducts() {
  const grid = document.getElementById('productsGrid');
  if (!grid) return;

  grid.innerHTML = '';
  products.forEach(product => {
    const card = document.createElement('article');
    card.className = 'product-card';

    const img = document.createElement('img');
    img.className = 'product-image';
    img.src = product.image;
    img.alt = product.name;

    const body = document.createElement('div');
    body.className = 'product-body';

    const name = document.createElement('div');
    name.className = 'product-name';
    name.textContent = product.name;

    const desc = document.createElement('div');
    desc.className = 'product-desc';
    desc.textContent = product.description;

    const footer = document.createElement('div');
    footer.className = 'product-footer';

    const price = document.createElement('div');
    price.className = 'product-price';
    price.textContent = product.price.toLocaleString('uk-UA') + ' грн';

    const addBtn = document.createElement('button');
    addBtn.className = 'btn-primary';
    addBtn.textContent = 'У корзину';
    addBtn.addEventListener('click', () => openQtyModal(product));

    footer.appendChild(price);
    footer.appendChild(addBtn);

    body.appendChild(name);
    body.appendChild(desc);
    body.appendChild(footer);

    card.appendChild(img);
    card.appendChild(body);
    grid.appendChild(card);
  });
}

let qtyModalProduct = null;

function openQtyModal(product) {
  qtyModalProduct = product;
  const modal = document.getElementById('qtyModal');
  const label = document.getElementById('qtyModalProduct');
  const input = document.getElementById('qtyInput');
  if (!modal || !label || !input) return;

  label.textContent = product.name + ' — ' + product.price.toLocaleString('uk-UA') + ' грн за одиницю';
  input.value = '1';

  modal.classList.add('visible');
  input.focus();
}

function closeQtyModal() {
  const modal = document.getElementById('qtyModal');
  if (modal) modal.classList.remove('visible');
  qtyModalProduct = null;
}

function openAddedModal(product, quantity) {
  const modal = document.getElementById('addedModal');
  const text = document.getElementById('addedModalText');
  if (!modal || !text) return;
  const sum = product.price * quantity;
  text.textContent =
    `${product.name} × ${quantity} шт. (на суму ${sum.toLocaleString('uk-UA')} грн) додано до корзини.`;
  modal.classList.add('visible');
}

function closeAddedModal() {
  const modal = document.getElementById('addedModal');
  if (modal) modal.classList.remove('visible');
}

function openEmptyCartModal(goToShopOnClose) {
  const modal = document.getElementById('emptyCartModal');
  const btn = document.getElementById('emptyCartCloseBtn');
  if (!modal || !btn) return;

  modal.classList.add('visible');

  const handler = () => {
    modal.classList.remove('visible');
    btn.removeEventListener('click', handler);
    if (goToShopOnClose) {
      window.location.href = 'index.html';
    }
  };
  btn.addEventListener('click', handler);
}

function handleQtyOk() {
  const input = document.getElementById('qtyInput');
  if (!qtyModalProduct || !input) return;
  const qty = Number(input.value);
  if (!Number.isFinite(qty) || qty <= 0) {
    input.focus();
    return;
  }

  let cart = loadCart();
  const existing = cart.find(item => item.id === qtyModalProduct.id);
  if (existing) {
    existing.quantity += qty;
  } else {
    cart.push({
      id: qtyModalProduct.id,
      name: qtyModalProduct.name,
      price: qtyModalProduct.price,
      image: qtyModalProduct.image,
      quantity: qty
    });
  }
  saveCart(cart);
  updateCartCounter();
  closeQtyModal();
  openAddedModal(qtyModalProduct, qty);
}

function initIndexPage() {
  if (!document.getElementById('productsGrid')) return;

  renderProducts();

  const qtyCancelBtn = document.getElementById('qtyCancelBtn');
  const qtyOkBtn = document.getElementById('qtyOkBtn');
  const addedBackBtn = document.getElementById('addedBackBtn');
  const addedGoCartBtn = document.getElementById('addedGoCartBtn');

  if (qtyCancelBtn) qtyCancelBtn.addEventListener('click', closeQtyModal);
  if (qtyOkBtn) qtyOkBtn.addEventListener('click', handleQtyOk);

  const qtyModal = document.getElementById('qtyModal');
  if (qtyModal) {
    qtyModal.addEventListener('click', e => {
      if (e.target === qtyModal) closeQtyModal();
    });
  }

  const addedModal = document.getElementById('addedModal');
  if (addedModal) {
    addedModal.addEventListener('click', e => {
      if (e.target === addedModal) closeAddedModal();
    });
  }

  if (addedBackBtn) {
    addedBackBtn.addEventListener('click', () => {
      closeAddedModal();
    });
  }

  if (addedGoCartBtn) {
    addedGoCartBtn.addEventListener('click', () => {
      closeAddedModal();
      window.location.href = 'cart.html';
    });
  }

  const qtyInput = document.getElementById('qtyInput');
  if (qtyInput) {
    qtyInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        handleQtyOk();
      }
    });
  }
}

function renderCart() {
  const cartSection = document.getElementById('cartContent');
  const actions = document.getElementById('cartActions');
  const totalSpan = document.getElementById('cartTotal');
  if (!cartSection) return;

  const cart = loadCart();
  updateCartCounter();

  if (!cart.length) {
    cartSection.innerHTML = '<p>Корзина порожня.</p>';
    if (actions) actions.style.display = 'none';
    const modal = document.getElementById('emptyCartModal');
    if (modal) {
      openEmptyCartModal(true);
    }
    return;
  }

  if (actions) actions.style.display = 'flex';

  const table = document.createElement('table');
  table.className = 'cart-table';

  const thead = document.createElement('thead');
  thead.innerHTML = `
    <tr>
      <th>Фото</th>
      <th>Товар</th>
      <th>Ціна, грн</th>
      <th>Кількість</th>
      <th>Сума, грн</th>
      <th></th>
    </tr>
  `;

  const tbody = document.createElement('tbody');
  let total = 0;

  cart.forEach(item => {
    const tr = document.createElement('tr');

    const tdImg = document.createElement('td');
    const img = document.createElement('img');
    img.src = item.image;
    img.alt = item.name;
    img.className = 'cart-thumb';
    tdImg.appendChild(img);

    const tdName = document.createElement('td');
    tdName.textContent = item.name;

    const tdPrice = document.createElement('td');
    tdPrice.textContent = item.price.toLocaleString('uk-UA');

    const tdQty = document.createElement('td');
    tdQty.textContent = item.quantity;

    const tdSum = document.createElement('td');
    const sum = item.price * item.quantity;
    total += sum;
    tdSum.textContent = sum.toLocaleString('uk-UA');

    const tdRemove = document.createElement('td');
    const btn = document.createElement('button');
    btn.className = 'cart-remove-btn';
    btn.textContent = 'Видалити';
    btn.addEventListener('click', () => {
      removeFromCart(item.id);
    });
    tdRemove.appendChild(btn);

    tr.appendChild(tdImg);
    tr.appendChild(tdName);
    tr.appendChild(tdPrice);
    tr.appendChild(tdQty);
    tr.appendChild(tdSum);
    tr.appendChild(tdRemove);

    tbody.appendChild(tr);
  });

  table.appendChild(thead);
  table.appendChild(tbody);

  cartSection.innerHTML = '';
  cartSection.appendChild(table);

  if (totalSpan) {
    totalSpan.textContent = total.toLocaleString('uk-UA');
  }
}

function removeFromCart(id) {
  let cart = loadCart();
  cart = cart.filter(item => item.id !== id);
  saveCart(cart);
  renderCart();
}

function initCartPage() {
  if (!document.getElementById('cartContent')) return;

  renderCart();

  const backBtn = document.getElementById('backToShopBtn');
  const payBtn = document.getElementById('payBtn');
  const paymentModal = document.getElementById('paymentModal');
  const paymentOkBtn = document.getElementById('paymentOkBtn');

  if (backBtn) {
    backBtn.addEventListener('click', () => {
      window.location.href = 'index.html';
    });
  }

  if (payBtn) {
    payBtn.addEventListener('click', () => {
      const cart = loadCart();
      if (!cart.length) {
        openEmptyCartModal(true);
        return;
      }
      if (paymentModal) {
        paymentModal.classList.add('visible');
      }
      saveCart([]);
      updateCartCounter();
    });
  }

  if (paymentModal && paymentOkBtn) {
    paymentOkBtn.addEventListener('click', () => {
      paymentModal.classList.remove('visible');
      window.location.href = 'index.html';
    });
    paymentModal.addEventListener('click', e => {
      if (e.target === paymentModal) {
        paymentModal.classList.remove('visible');
        window.location.href = 'index.html';
      }
    });
  }

  const emptyModal = document.getElementById('emptyCartModal');
  if (emptyModal) {
    emptyModal.addEventListener('click', e => {
      if (e.target === emptyModal) {
        emptyModal.classList.remove('visible');
        window.location.href = 'index.html';
      }
    });
  }
}

function initCartButton() {
  const cartBtn = document.getElementById('cartButton');
  if (!cartBtn) return;
  cartBtn.addEventListener('click', () => {
    const cart = loadCart();
    if (!cart.length) {
      const onCartPage = !!document.getElementById('cartContent');
      openEmptyCartModal(onCartPage);
    } else {
      window.location.href = 'cart.html';
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  updateCartCounter();
  initCartButton();
  initIndexPage();
  initCartPage();
});
