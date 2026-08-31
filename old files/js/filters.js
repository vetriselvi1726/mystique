// Filtering and Sorting logic for Category Page

document.addEventListener('DOMContentLoaded', () => {
    const urlParams = new URLSearchParams(window.location.search);
    const initialCategory = urlParams.get('type');
    const searchQuery = urlParams.get('search');
    const initialMaterial = urlParams.get('material');
    
    if (initialCategory) {
        document.getElementById('category-title').textContent = initialCategory.charAt(0).toUpperCase() + initialCategory.slice(1);
    }
    if (searchQuery) {
        document.getElementById('category-title').textContent = `Search: "${searchQuery}"`;
    }

    if (initialMaterial) {
        activeFilters.material.push(initialMaterial);
        const checkbox = document.querySelector(`.filter-list input[value="${initialMaterial}"]`);
        if (checkbox) {
            checkbox.checked = true;
        }
    }

    renderFilteredProducts(searchQuery);
    initFilterListeners(searchQuery);
});

let activeFilters = {
    category: [],
    material: [],
    color: [],
    maxPrice: 20000,
    sort: 'featured'
};

function initFilterListeners(searchQuery) {
    // Checkboxes
    document.querySelectorAll('.filter-list input').forEach(input => {
        input.addEventListener('change', (e) => {
            const val = e.target.value;
            if (e.target.checked) {
                activeFilters.material.push(val);
            } else {
                activeFilters.material = activeFilters.material.filter(m => m !== val);
            }
            renderFilteredProducts(searchQuery);
        });
    });

    // Price Slider
    const priceSlider = document.getElementById('price-range');
    const priceVal = document.getElementById('price-val');
    if (priceSlider) {
        priceSlider.addEventListener('input', (e) => {
            activeFilters.maxPrice = parseInt(e.target.value);
            priceVal.textContent = `₹${activeFilters.maxPrice.toLocaleString()}`;
            renderFilteredProducts(searchQuery);
        });
    }

    // Sort Dropdown
    const sortSelect = document.getElementById('sort-by');
    if (sortSelect) {
        sortSelect.addEventListener('change', (e) => {
            activeFilters.sort = e.target.value;
            renderFilteredProducts(searchQuery);
        });
    }
}

function renderFilteredProducts(searchQuery) {
    const container = document.getElementById('category-products');
    if (!container) return;

    const urlParams = new URLSearchParams(window.location.search);
    const initialCategory = urlParams.get('type');

    let filtered = products.filter(p => {
        // Category filter (Saree vs Jewellery)
        if (initialCategory) {
            const cat = initialCategory.toLowerCase() === 'saree' ? 'Sarees' : 'Jewellery';
            if (p.category !== cat) return false;
        }

        // Search filter
        if (searchQuery) {
            const q = searchQuery.toLowerCase();
            const matches = p.name.toLowerCase().includes(q) || 
                            p.subcategory.toLowerCase().includes(q) || 
                            p.material.toLowerCase().includes(q);
            if (!matches) return false;
        }

        // Price filter
        if (p.price > activeFilters.maxPrice) return false;
        
        // Material filter
        if (activeFilters.material.length > 0 && !activeFilters.material.includes(p.subcategory)) return false;
        
        return true;
    });

    // Sorting
    if (activeFilters.sort === 'price-low') {
        filtered.sort((a, b) => a.price - b.price);
    } else if (activeFilters.sort === 'price-high') {
        filtered.sort((a, b) => b.price - a.price);
    } else if (activeFilters.sort === 'newest') {
        filtered.sort((a, b) => b.id.localeCompare(a.id));
    }

    container.innerHTML = filtered.map(product => `
        <div class="product-card">
            <div class="product-image-container" onclick="window.location.href='product.html?id=${product.id}'" style="cursor:pointer;">
                <img src="${product.image}" alt="${product.name}" class="main-image">
                <img src="${product.hoverImage}" alt="${product.name}" class="hover-image">
                <div class="product-actions" onclick="event.stopPropagation();">
                    <button onclick="addToWishlist('${product.id}')"><i class="far fa-heart"></i></button>
                    <button onclick="addToCart('${product.id}')"><i class="fas fa-shopping-bag"></i></button>
                </div>
            </div>
            <div class="product-info">
                <p class="product-category">${product.subcategory}</p>
                <h3 class="product-name"><a href="product.html?id=${product.id}">${product.name}</a></h3>
                <p class="product-price">₹${product.price.toLocaleString()}</p>
            </div>
        </div>
    `).join('');

    document.getElementById('product-count').textContent = `${filtered.length} Products Found`;
}

// Global UI helpers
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
