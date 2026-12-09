import {orders} from '../data/orders.js';
import {getProduct, loadProductsFetch} from '../data/products.js';
import {addToCart, calculateCartQuantity} from '../data/cart.js';
import {formatCurrency} from './utils/money.js';
import dayjs from 'https://unpkg.com/supersimpledev@8.5.0/dayjs/esm/index.js';

function updateCartQuantity() {
  document.querySelector('.js-cart-quantity').innerHTML = calculateCartQuantity();
}

function setupSearch() {
  const searchInput = document.querySelector('.js-search-bar');
  const searchButton = document.querySelector('.js-search-button');

  function handleSearch() {
    const search = searchInput.value.trim();
    if (search) {
      window.location.href = `amazon.html?search=${encodeURIComponent(search)}`;
    } else {
      window.location.href = 'amazon.html';
    }
  }

  searchButton.addEventListener('click', handleSearch);
  searchInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      handleSearch();
    }
  });
}

async function loadPage() {
  updateCartQuantity();
  setupSearch();

  await loadProductsFetch();

  let ordersHTML = '';

  if (orders.length === 0) {
    ordersHTML = `
      <div class="order-container" style="padding: 25px;">
        <div style="margin-bottom: 12px;">You haven't placed any orders yet.</div>
        <a href="amazon.html">
          <button class="button-primary" style="padding: 8px 16px;">
            Start shopping
          </button>
        </a>
      </div>
    `;
  } else {
    orders.forEach((order) => {
      const orderTimeString = dayjs(order.orderTime).format('MMMM D');

      ordersHTML += `
        <div class="order-container">
          <div class="order-header">
            <div class="order-header-left-section">
              <div class="order-date">
                <div class="order-header-label">Order Placed:</div>
                <div>${orderTimeString}</div>
              </div>
              <div class="order-total">
                <div class="order-header-label">Total:</div>
                <div>$${formatCurrency(order.totalCostCents)}</div>
              </div>
            </div>

            <div class="order-header-right-section">
              <div class="order-header-label">Order ID:</div>
              <div>${order.id}</div>
            </div>
          </div>

          <div class="order-details-grid">
            ${productsListHTML(order)}
          </div>
        </div>
      `;
    });
  }

  function productsListHTML(order) {
    let productsHTML = '';

    order.products.forEach((productDetails) => {
      const product = getProduct(productDetails.productId);
      if (!product) {
        return;
      }

      const deliveryTimeString = dayjs(productDetails.estimatedDeliveryTime).format('MMMM D');

      productsHTML += `
        <div class="product-image-container">
          <img src="${product.image}">
        </div>

        <div class="product-details">
          <div class="product-name">
            ${product.name}
          </div>
          <div class="product-delivery-date">
            Arriving on: ${deliveryTimeString}
          </div>
          <div class="product-quantity">
            Quantity: ${productDetails.quantity}
          </div>
          <button class="buy-again-button button-primary js-buy-again"
            data-product-id="${product.id}">
            <img class="buy-again-icon" src="images/icons/buy-again.png">
            <span class="buy-again-message">Buy it again</span>
          </button>
        </div>

        <div class="product-actions">
          <a href="tracking.html?orderId=${order.id}&productId=${product.id}">
            <button class="track-package-button button-secondary">
              Track package
            </button>
          </a>
        </div>
      `;
    });

    return productsHTML;
  }

  document.querySelector('.js-orders-grid').innerHTML = ordersHTML;

  document.querySelectorAll('.js-buy-again').forEach((button) => {
    button.addEventListener('click', () => {
      const productId = button.dataset.productId;
      addToCart(productId, 1);
      updateCartQuantity();

      button.innerHTML = '✓ Added';
      setTimeout(() => {
        button.innerHTML = `
          <img class="buy-again-icon" src="images/icons/buy-again.png">
          <span class="buy-again-message">Buy it again</span>
        `;
      }, 1500);
    });
  });
}

loadPage();
