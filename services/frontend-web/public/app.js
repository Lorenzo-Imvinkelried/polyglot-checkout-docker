const API_BASE = '/api';

const state = {
  products: [],
  selectedProductId: null,
};

const productsListEl = document.getElementById('products-list');
const productsStatusEl = document.getElementById('products-status');
const reloadProductsBtn = document.getElementById('reload-products');
const selectedProductInput = document.getElementById('selected-product');
const productIdInput = document.getElementById('product-id');
const checkoutForm = document.getElementById('checkout-form');
const buyButton = document.getElementById('buy-button');
const checkoutResultEl = document.getElementById('checkout-result');
const cardNumberInput = document.getElementById('card-number');
const trackingForm = document.getElementById('tracking-form');
const trackingInput = document.getElementById('tracking-input');
const trackingResultEl = document.getElementById('tracking-result');

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function badgeClassFor(status) {
  const normalized = String(status || '').toUpperCase();
  if (['APPROVED', 'COMPLETED', 'IN_TRANSIT', 'SENT', 'OK'].includes(normalized)) {
    return 'badge-ok';
  }
  if (['DECLINED', 'FAILED', 'ERROR'].includes(normalized)) {
    return 'badge-error';
  }
  return 'badge-warn';
}

function selectProduct(productId) {
  const product = state.products.find((item) => item.id === productId);
  if (!product) return;

  state.selectedProductId = product.id;
  productIdInput.value = product.id;
  selectedProductInput.value = `${product.name} (${product.price.toFixed(2)} ${product.currency})`;
  renderProducts();
}

function renderProducts() {
  productsListEl.innerHTML = '';

  state.products.forEach((product) => {
    const card = document.createElement('article');
    card.className = `product-card${state.selectedProductId === product.id ? ' selected' : ''}`;

    const info = document.createElement('div');
    info.innerHTML = `
      <p class="product-title">${escapeHtml(product.name)}</p>
      <p class="product-desc">${escapeHtml(product.description)}</p>
      <span class="product-price">${Number(product.price).toFixed(2)} ${escapeHtml(product.currency)}</span>
    `;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = state.selectedProductId === product.id ? 'btn-primary' : 'btn-secondary';
    btn.textContent = state.selectedProductId === product.id ? 'Seleccionado' : 'Seleccionar';
    btn.addEventListener('click', () => selectProduct(product.id));

    card.appendChild(info);
    card.appendChild(btn);
    productsListEl.appendChild(card);
  });
}

async function loadProducts() {
  productsStatusEl.textContent = 'Cargando catálogo...';

  try {
    const response = await fetch(`${API_BASE}/store/products`, {
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    state.products = Array.isArray(data.products) ? data.products : [];

    if (state.products.length === 0) {
      productsStatusEl.textContent = 'No se encontraron productos en el catálogo.';
      return;
    }

    productsStatusEl.textContent = `${state.products.length} productos disponibles.`;
    if (!state.selectedProductId) {
      selectProduct(state.products[0].id);
    } else {
      renderProducts();
    }
  } catch (err) {
    productsStatusEl.textContent = `No se pudo cargar el catálogo desde ${API_BASE}/store/products (${err.message}).`;
    productsListEl.innerHTML = '';
  }
}

function renderCheckoutSuccess(data) {
  const payment = data.payment || {};
  const shipping = data.shipping || {};
  const notification = data.notification || {};
  const trackingCode = shipping.tracking_code || payment.tracking_code || '';

  checkoutResultEl.classList.remove('hidden');
  checkoutResultEl.innerHTML = `
    <div>
      <strong>Compra completada</strong>
      <span class="badge ${badgeClassFor(data.status)}">${escapeHtml(data.status || 'COMPLETED')}</span>
    </div>
    <ul class="result-list">
      <li><strong>Pedido:</strong> <code>${escapeHtml(data.order_id)}</code> — Total: ${escapeHtml(data.total_amount)} ${escapeHtml(data.currency || 'USD')}</li>
      <li>
        <strong>Pago:</strong>
        <span class="badge ${badgeClassFor(payment.status)}">${escapeHtml(payment.status || 'APPROVED')}</span>
        (ID #${escapeHtml(payment.id ?? 'N/A')} · tarjeta **** ${escapeHtml(payment.card_last4 ?? '----')})
      </li>
      <li>
        <strong>Envío:</strong>
        <span class="badge ${badgeClassFor(shipping.status)}">${escapeHtml(shipping.status || 'N/A')}</span>
        ${trackingCode ? ` · Tracking: <code>${escapeHtml(trackingCode)}</code>` : ''}
        ${shipping.message ? ` — ${escapeHtml(shipping.message)}` : ''}
      </li>
      <li>
        <strong>Notificación email:</strong>
        <span class="badge ${badgeClassFor(notification.status)}">${escapeHtml(notification.status || 'N/A')}</span>
        ${notification.message ? ` — ${escapeHtml(notification.message)}` : ''}
      </li>
    </ul>
  `;

  if (trackingCode) {
    const actions = document.createElement('div');
    actions.className = 'result-actions';

    const trackBtn = document.createElement('button');
    trackBtn.type = 'button';
    trackBtn.className = 'btn-secondary';
    trackBtn.textContent = `Verificar envío ${trackingCode} en vivo`;
    trackBtn.addEventListener('click', () => {
      trackingInput.value = trackingCode;
      lookupShipment(trackingCode);
    });

    actions.appendChild(trackBtn);
    checkoutResultEl.appendChild(actions);
  }
}

function renderCheckoutError(statusCode, data) {
  const message =
    data?.payment_error?.error ||
    data?.error ||
    `La compra falló con código HTTP ${statusCode}`;
  const payment = data?.payment_error?.payment;

  checkoutResultEl.classList.remove('hidden');
  checkoutResultEl.innerHTML = `
    <div>
      <strong>Compra no completada</strong>
      <span class="badge badge-error">HTTP ${escapeHtml(statusCode)}</span>
    </div>
    <ul class="result-list">
      <li>${escapeHtml(message)}</li>
      ${data?.order_id ? `<li><strong>Pedido:</strong> <code>${escapeHtml(data.order_id)}</code></li>` : ''}
      ${payment ? `<li><strong>Estado del pago:</strong> <span class="badge badge-error">${escapeHtml(payment.status)}</span> (ID #${escapeHtml(payment.id)})</li>` : ''}
    </ul>
  `;
}

async function handleCheckoutSubmit(event) {
  event.preventDefault();

  if (!productIdInput.value) {
    renderCheckoutError(400, { error: 'Seleccioná un producto antes de comprar.' });
    return;
  }

  buyButton.disabled = true;
  buyButton.textContent = 'Procesando compra...';

  const payload = {
    product_id: productIdInput.value,
    quantity: Number(document.getElementById('quantity').value || 1),
    customer_email: document.getElementById('customer-email').value.trim(),
    card_number: cardNumberInput.value.trim(),
  };

  try {
    const response = await fetch(`${API_BASE}/store/checkout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json().catch(() => ({}));

    if (response.ok) {
      renderCheckoutSuccess(data);
    } else {
      renderCheckoutError(response.status, data);
    }
  } catch (err) {
    renderCheckoutError(0, {
      error: `Error de red al llamar a ${API_BASE}/store/checkout: ${err.message}`,
    });
  } finally {
    buyButton.disabled = false;
    buyButton.textContent = 'Comprar ahora';
  }
}

async function lookupShipment(lookupValue) {
  const trimmed = lookupValue.trim();
  if (!trimmed) return;

  trackingResultEl.classList.remove('hidden');
  trackingResultEl.textContent = 'Consultando envío...';

  try {
    const response = await fetch(`${API_BASE}/shipping/shipments/${encodeURIComponent(trimmed)}`, {
      headers: { Accept: 'application/json' },
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      trackingResultEl.innerHTML = `
        <span class="badge badge-error">HTTP ${escapeHtml(response.status)}</span>
        <p>${escapeHtml(data.error || 'No se encontró el envío solicitado.')}</p>
      `;
      return;
    }

    trackingResultEl.innerHTML = `
      <div>
        <strong>Envío #${escapeHtml(data.id)}</strong>
        <span class="badge ${badgeClassFor(data.status)}">${escapeHtml(data.status)}</span>
      </div>
      <ul class="result-list">
        <li><strong>Código de seguimiento:</strong> <code>${escapeHtml(data.tracking_code)}</code></li>
        <li><strong>Pedido:</strong> <code>${escapeHtml(data.order_id)}</code> (Pago #${escapeHtml(data.payment_id || 'N/A')})</li>
        <li><strong>Producto:</strong> ${escapeHtml(data.product_name || 'N/A')} (x${escapeHtml(data.quantity)})</li>
        <li><strong>Cliente:</strong> ${escapeHtml(data.customer_email)}</li>
        <li><strong>Creado:</strong> ${escapeHtml(data.created_at)}</li>
      </ul>
    `;
  } catch (err) {
    trackingResultEl.innerHTML = `
      <span class="badge badge-error">Error de conexión</span>
      <p>No se pudo consultar ${escapeHtml(`${API_BASE}/shipping/shipments/${trimmed}`)}: ${escapeHtml(err.message)}</p>
    `;
  }
}

reloadProductsBtn.addEventListener('click', loadProducts);
checkoutForm.addEventListener('submit', handleCheckoutSubmit);

trackingForm.addEventListener('submit', (event) => {
  event.preventDefault();
  lookupShipment(trackingInput.value);
});

document.querySelectorAll('[data-card]').forEach((button) => {
  button.addEventListener('click', () => {
    cardNumberInput.value = button.getAttribute('data-card') || '';
  });
});

loadProducts();
