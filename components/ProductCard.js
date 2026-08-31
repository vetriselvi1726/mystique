'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from './AppContext';

export default function ProductCard({ product }) {
  const { triggerUpdate } = useApp();
  const router = useRouter();
  const [hovered, setHovered] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);

  useEffect(() => {
    const checkWishlist = () => {
      const wishlist = JSON.parse(localStorage.getItem('mystique_wishlist')) || [];
      setIsWishlisted(wishlist.some(item => item.id === product.id));
    };
    checkWishlist();
  }, [product.id]);

  const addToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();

    const isBangle = (product.subcategory || '').toLowerCase().includes('bangle') ||
                    (product.category || '').toLowerCase().includes('bangle');

    if (isBangle) {
      router.push(`/product/${product.id}`);
      return;
    }

    let cart = JSON.parse(localStorage.getItem('mystique_cart')) || [];
    const index = cart.findIndex(item => item.id === product.id);

    if (index > -1) {
      cart[index].quantity = (cart[index].quantity || 1) + 1;
    } else {
      cart.push({ ...product, quantity: 1 });
    }

    localStorage.setItem('mystique_cart', JSON.stringify(cart));
    triggerUpdate();
  };

  const toggleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();

    let wishlist = JSON.parse(localStorage.getItem('mystique_wishlist')) || [];
    const index = wishlist.findIndex(item => item.id === product.id);

    if (index > -1) {
      wishlist.splice(index, 1);
      setIsWishlisted(false);
    } else {
      wishlist.push(product);
      setIsWishlisted(true);
    }

    localStorage.setItem('mystique_wishlist', JSON.stringify(wishlist));
    triggerUpdate();
  };

  const displayImage = hovered && product.hoverImage ? product.hoverImage : product.image;
  const imageSrc = displayImage.startsWith('http') || displayImage.startsWith('/') ? displayImage : `/${displayImage}`;

  return (
    <div className="product-card">
      <div 
        className="product-image-container" 
        onClick={() => router.push(`/product/${product.id}`)}
        style={{ cursor: 'pointer' }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <img src={imageSrc} alt={product.name} />
        <div className="product-actions" onClick={(e) => e.stopPropagation()}>
          <button onClick={toggleWishlist}>
            <i className={`${isWishlisted ? 'fas fa-heart text-[#e02424]' : 'far fa-heart'}`}></i>
          </button>
          <button onClick={addToCart}>
            <i className="fas fa-shopping-bag"></i>
          </button>
        </div>
      </div>
      <div className="product-info">
        <p className="product-category">{product.subcategory || product.material}</p>
        <h3 className="product-name">
          <a href={`/product/${product.id}`} onClick={(e) => { e.preventDefault(); router.push(`/product/${product.id}`); }}>
            {product.name}
          </a>
        </h3>
        <p className="product-price">₹{product.price.toLocaleString()}</p>
      </div>
    </div>
  );
}
