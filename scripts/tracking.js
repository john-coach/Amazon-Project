import {getOrder} from '../data/orders.js';
import {getProduct, loadProductsFetch} from '../data/products.js';
import {calculateCartQuantity} from '../data/cart.js';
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

  const url = new URL(window.location.href);
  const orderId = url.searchParams.get('orderId');
  const productId = url.searchParams.get('productId');

  const order = getOrder(orderId);
  const product = getProduct(productId);

  let productDetails;
  if (order) {
    order.products.forEach((details) => {
      if (details.productId === productId) {
        productDetails = details;
      }
    });
  }

  const container = document.querySelector('.js-order-tracking');

  if (!order || !product || !productDetails) {
    container.innerHTML = `
      <a class="back-to-orders-link link-primary" href="orders.html">
        View all orders
      </a>
      <div class="delivery-date">
        Order not found.
      </div>
    `;
    return;
  }

  const today = dayjs();
  const orderTime = dayjs(order.orderTime);
  const deliveryTime = dayjs(productDetails.estimatedDeliveryTime);
  const totalDuration = deliveryTime.diff(orderTime);
  const elapsed = today.diff(orderTime);
  const rawPercent = totalDuration > 0 ? (elapsed / totalDuration) * 100 : 100;
  const percentProgress = Math.max(5, Math.min(100, rawPercent));

  const deliveredMessage = today.isBefore(deliveryTime)
    ? 'Arriving on'
    : 'Delivered on';

  const trackingHTML = `
    <a class="back-to-orders-link link-primary" href="orders.html">
      View all orders
    </a>

    <div class="delivery-date">
      ${deliveredMessage} ${deliveryTime.format('dddd, MMMM D')}
    </div>

    <div class="product-info">
      ${product.name}
    </div>

    <div class="product-info">
      Quantity: ${productDetails.quantity}
    </div>

    <img class="product-image" src="${product.image}">

    <div class="progress-labels-container">
      <div class="progress-label ${percentProgress < 50 ? 'current-status' : ''}">
        Preparing
      </div>
      <div class="progress-label ${percentProgress >= 50 && percentProgress < 100 ? 'current-status' : ''}">
        Shipped
      </div>
      <div class="progress-label ${percentProgress >= 100 ? 'current-status' : ''}">
        Delivered
      </div>
    </div>

    <div class="progress-bar-container">
      <div class="progress-bar" style="width: ${percentProgress}%;"></div>
    </div>
  `;

  container.innerHTML = trackingHTML;
}

loadPage();
