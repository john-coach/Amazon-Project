import {addToCart, calculateCartQuantity} from '../data/cart.js';
import {products, loadProducts} from '../data/products.js';

function updateCartQuantity() {
  const cartQuantity = calculateCartQuantity();
  document.querySelector('.js-cart-quantity').innerHTML = cartQuantity;
}

updateCartQuantity();
loadProducts(renderProductsGrid);

function renderProductsGrid() {
  let productsHTML = '';

  const url = new URL(window.location.href);
  const search = url.searchParams.get('search');

  const searchInput = document.querySelector('.js-search-bar');
  if (searchInput && search) {
    searchInput.value = search;
  }

  let filteredProducts = products;

  if (search) {
    const lowerSearch = search.toLowerCase();
    filteredProducts = products.filter((product) => {
      const nameMatches = product.name.toLowerCase().includes(lowerSearch);
      const keywordMatches = product.keywords.some((keyword) =>
        keyword.toLowerCase().includes(lowerSearch)
      );
      return nameMatches || keywordMatches;
    });
  }

  if (filteredProducts.length === 0) {
    productsHTML = `
      <div style="padding: 30px; grid-column: 1 / -1; font-size: 18px;">
        No products matched your search.
      </div>
    `;
  } else {
    filteredProducts.forEach((product) => {
      productsHTML += `
        <div class="product-container">
          <div class="product-image-container">
            <img class="product-image"
              src="${product.image}">
          </div>

          <div class="product-name limit-text-to-2-lines">
            ${product.name}
          </div>

          <div class="product-rating-container">
            <img class="product-rating-stars"
              src="${product.getStarsUrl()}">
            <div class="product-rating-count link-primary">
              ${product.rating.count}
            </div>
          </div>

          <div class="product-price">
            ${product.getPrice()}
          </div>

          <div class="product-quantity-container">
            <select class="js-quantity-selector-${product.id}">
              <option selected value="1">1</option>
              <option value="2">2</option>
              <option value="3">3</option>
              <option value="4">4</option>
              <option value="5">5</option>
              <option value="6">6</option>
              <option value="7">7</option>
              <option value="8">8</option>
              <option value="9">9</option>
              <option value="10">10</option>
            </select>
          </div>

          ${product.extraInfoHTML()}

          <div class="product-spacer"></div>

          <div class="added-to-cart js-added-to-cart-${product.id}">
            <img src="images/icons/checkmark.png">
            Added
          </div>

          <button class="add-to-cart-button button-primary js-add-to-cart"
          data-product-id="${product.id}">
            Add to Cart
          </button>
        </div>
      `;
    });
  }

  document.querySelector('.js-products-grid').innerHTML = productsHTML;

  const addedMessageTimeouts = {};

  document.querySelectorAll('.js-add-to-cart')
    .forEach((button) => {
      button.addEventListener('click', () => {
        const productId = button.dataset.productId;
        const quantitySelector = document.querySelector(
          `.js-quantity-selector-${productId}`
        );
        const quantity = Number(quantitySelector.value) || 1;

        addToCart(productId, quantity);
        updateCartQuantity();

        const addedMessage = document.querySelector(
          `.js-added-to-cart-${productId}`
        );
        addedMessage.classList.add('added-to-cart-visible');

        const previousTimeoutId = addedMessageTimeouts[productId];
        if (previousTimeoutId) {
          clearTimeout(previousTimeoutId);
        }

        addedMessageTimeouts[productId] = setTimeout(() => {
          addedMessage.classList.remove('added-to-cart-visible');
        }, 2000);
      });
    });
}

function handleSearch() {
  const search = document.querySelector('.js-search-bar').value.trim();
  if (search) {
    window.location.href = `amazon.html?search=${encodeURIComponent(search)}`;
  } else {
    window.location.href = 'amazon.html';
  }
}

document.querySelector('.js-search-button')
  .addEventListener('click', handleSearch);

document.querySelector('.js-search-bar')
  .addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      handleSearch();
    }
  });