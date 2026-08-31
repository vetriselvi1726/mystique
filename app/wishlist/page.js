'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useApp } from '../../components/AppContext';

export default function WishlistPage() {
  const { triggerUpdate } = useApp();
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadWishlist = () => {
    try {
      const wishlist = JSON.parse(localStorage.getItem('mystique_wishlist')) || [];
      setWishlistItems(wishlist);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWishlist();
  }, []);

  const removeFromWishlist = (productId) => {
    let wishlist = JSON.parse(localStorage.getItem('mystique_wishlist')) || [];
    wishlist = wishlist.filter(item => item.id !== productId);
    localStorage.setItem('mystique_wishlist', JSON.stringify(wishlist));
    setWishlistItems(wishlist);
    triggerUpdate();
  };

  const moveToCart = (product) => {
    if (product.stock <= 0) {
      alert("This item is currently sold out and cannot be added to the shopping bag.");
      return;
    }

    let cart = JSON.parse(localStorage.getItem('mystique_cart')) || [];
    const index = cart.findIndex(item => item.id === product.id);
    const currentQty = index > -1 ? (cart[index].quantity || 0) : 0;

    if (currentQty + 1 > product.stock) {
      alert(`Cannot add more of this item. Only ${product.stock} units are in stock.`);
      return;
    }

    if (index > -1) {
      cart[index].quantity = currentQty + 1;
    } else {
      cart.push({
        ...product,
        quantity: 1
      });
    }

    localStorage.setItem('mystique_cart', JSON.stringify(cart));
    
    // Remove from wishlist
    removeFromWishlist(product.id);
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-bg-white">
        <span className="text-xs uppercase tracking-widest text-accent-gold font-semibold animate-pulse">
          Loading your favorites...
        </span>
      </div>
    );
  }

  return (
    <main className="container section-padding">
      <div className="section-header">
        <h2>Your Curated Selection</h2>
        <p>Save your favorites for your special occasion.</p>
      </div>

      {wishlistItems.length === 0 ? (
        <div id="empty-wishlist" className="text-center" style={{ display: 'block', padding: '100px 0' }}>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', marginBottom: '30px' }}>
            Your wishlist is as empty as a summer dawn. Begin your selection.
          </p>
          <Link href="/category" className="btn btn-primary">
            Shop Collections
          </Link>
        </div>
      ) : (
        <div className="product-grid" id="wishlist-items">
          {wishlistItems.map((product) => (
            <div key={product.id} className="product-card">
              <div className="product-image-container">
                <img 
                  src={product.image.startsWith('http') || product.image.startsWith('/') ? product.image : `/${product.image}`} 
                  alt={product.name} 
                />
                <div className="product-actions">
                  <button 
                    onClick={() => moveToCart(product)} 
                    title="Move to Bag"
                    style={{ border: 'none', background: 'none', cursor: 'pointer' }}
                  >
                    <i className="fas fa-shopping-bag"></i>
                  </button>
                  <button 
                    onClick={() => removeFromWishlist(product.id)} 
                    title="Remove"
                    style={{ border: 'none', background: 'none', cursor: 'pointer' }}
                  >
                    <i className="fas fa-times"></i>
                  </button>
                </div>
              </div>
              <div className="product-info">
                <h3 className="product-name" style={{ fontFamily: 'var(--font-heading)', color: 'var(--primary-green)', fontSize: '1.2rem', marginTop: '15px' }}>
                  {product.name}
                </h3>
                <p className="product-price" style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: '1rem', marginTop: '5px' }}>
                  ₹{product.price.toLocaleString()}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
