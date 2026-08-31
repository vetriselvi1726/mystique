class CartManager {
    constructor() {
        this.items = JSON.parse(localStorage.getItem('mystique_cart')) || [];
        this.wishlist = JSON.parse(localStorage.getItem('mystique_wishlist')) || [];
        this.updateCounters();
    }

    addItem(productId, quantity = 1) {
        const product = products.find(p => p.id === productId);
        if (!product) return;

        const existingItem = this.items.find(item => item.id === productId);
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            this.items.push({
                ...product,
                quantity: quantity
            });
        }

        this.save();
        this.updateCounters();
        const notificationText = quantity > 1 ? `${quantity} Added to Bag` : 'Added to Bag';
        this.showMiniCartNotification(product, notificationText);
    }

    addWishlist(productId) {
        const product = products.find(p => p.id === productId);
        if (!product) return;

        if (!this.wishlist.find(item => item.id === productId)) {
            this.wishlist.push(product);
            this.save();
            this.updateCounters();
            this.showMiniCartNotification(product, 'Added to Favorites');
        } else {
            this.showMiniCartNotification(product, 'Already in Favorites');
        }
    }

    removeWishlist(productId) {
        this.wishlist = this.wishlist.filter(item => item.id !== productId);
        this.save();
        this.updateCounters();
    }

    removeItem(productId) {
        this.items = this.items.filter(item => item.id !== productId);
        this.save();
        this.updateCounters();
    }

    updateQuantity(productId, delta) {
        const item = this.items.find(item => item.id === productId);
        if (item) {
            item.quantity += delta;
            if (item.quantity <= 0) {
                this.removeItem(productId);
            } else {
                this.save();
                this.updateCounters();
            }
        }
    }

    save() {
        localStorage.setItem('mystique_cart', JSON.stringify(this.items));
        localStorage.setItem('mystique_wishlist', JSON.stringify(this.wishlist));
    }

    updateCounters() {
        const cartCount = document.getElementById('cart-count');
        const wishlistCount = document.getElementById('wishlist-count');
        
        if (cartCount) {
            const totalItems = this.items.reduce((sum, item) => sum + item.quantity, 0);
            cartCount.textContent = totalItems;
        }
        if (wishlistCount) {
            wishlistCount.textContent = this.wishlist.length;
        }
    }

    showMiniCartNotification(product, title) {
        const existing = document.querySelector('.cart-toast');
        if (existing) existing.remove();

        const toast = document.createElement('div');
        toast.className = 'cart-toast animate-fade-up';
        toast.innerHTML = `
            <div class="toast-content">
                <img src="${product.image}" alt="${product.name}">
                <div>
                    <p>${title}</p>
                    <strong>${product.name}</strong>
                </div>
            </div>
        `;
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.classList.add('fade-out');
            setTimeout(() => toast.remove(), 500);
        }, 3000);
    }
}

// Initialize globally
window.cartManager = new CartManager();
