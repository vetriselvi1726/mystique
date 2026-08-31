// Main script for Mystique Boutique

document.addEventListener('DOMContentLoaded', () => {
    initHeader();
    initScrollReveal();
    renderFeaturedProducts();
    initMobileMenu();
    initSearch();
});

// Reset transition overlay on pageshow (back button fix)
window.addEventListener('pageshow', (event) => {
    const overlay = document.querySelector('.page-transition');
    if (overlay) {
        overlay.classList.remove('active');
    }
});

// Header Logic: Sticky and Shrink
function initHeader() {
    const header = document.getElementById('header');
    if (header) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 100) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        });
    }
}

// Scroll Reveal using Intersection Observer
function initScrollReveal() {
    const revealElements = document.querySelectorAll('[data-reveal]');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                // Optional: stop observing after reveal
                // observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.15
    });

    revealElements.forEach(el => observer.observe(el));
}

// Render Featured Products on Homepage
function renderFeaturedProducts() {
    const container = document.getElementById('featured-products');
    if (!container) return;

    // Get 4 trending products
    const trending = products.filter(p => p.tags && p.tags.includes('Trending')).slice(0, 4);
    
    // If fewer than 4 trending, just take first 4
    const displayProducts = trending.length >= 4 ? trending : products.slice(0, 4);

    container.innerHTML = displayProducts.map(product => `
        <div class="product-card" data-reveal="up">
            <div class="product-image-container" onclick="window.location.href='product.html?id=${product.id}'" style="cursor:pointer;">
                ${(product.tags || []).map(tag => `<span class="badge badge-${tag.toLowerCase()}">${tag}</span>`).join('')}
                <img src="${product.image}" alt="${product.name}" class="main-image">
                <img src="${product.hoverImage}" alt="${product.name}" class="hover-image">
                <div class="product-actions" onclick="event.stopPropagation();">
                    <button onclick="addToWishlist('${product.id}')" title="Add to Wishlist"><i class="far fa-heart"></i></button>
                    <button onclick="quickView('${product.id}')" title="Quick View"><i class="fas fa-expand"></i></button>
                    <button onclick="addToCart('${product.id}')" title="Add to Cart"><i class="fas fa-shopping-bag"></i></button>
                </div>
            </div>
            <div class="product-info">
                <p class="product-category">${product.subcategory} | ${product.material}</p>
                <h3 class="product-name"><a href="product.html?id=${product.id}">${product.name}</a></h3>
                <p class="product-price">
                    ₹${product.price.toLocaleString()}
                    ${product.originalPrice ? `<span class="price-old">₹${product.originalPrice.toLocaleString()}</span>` : ''}
                </p>
            </div>
        </div>
    `).join('');

    // Re-init reveal because new elements were added
    initScrollReveal();
}

// Mobile Menu Toggle
function initMobileMenu() {
    const toggle = document.getElementById('mobile-menu-open');
    const nav = document.querySelector('.main-nav');
    
    if (toggle) {
        toggle.addEventListener('click', () => {
            nav.classList.toggle('active');
            toggle.classList.toggle('active');
        });
    }
}

// Search Functionality
function initSearch() {
    const input = document.getElementById('search-input');
    if (input) {
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
    }
}

function performSearch() {
    const input = document.getElementById('search-input');
    if (input && input.value.trim()) {
        window.location.href = `category.html?search=${encodeURIComponent(input.value.trim())}`;
    }
}

// Global UI Helpers
function addToCart(id) {
    if (window.cartManager) {
        window.cartManager.addItem(id);
    }
}

function addToWishlist(id) {
    if (window.cartManager) {
        window.cartManager.addWishlist(id);
    }
}

function quickView(id) {
    console.log('Quick view for:', id);
    // Open modal logic
}
