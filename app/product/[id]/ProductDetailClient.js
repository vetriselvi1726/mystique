'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';

import { useApp } from '../../../components/AppContext';
import ProductCard from '../../../components/ProductCard';



export default function ProductDetailClient({ product, relatedProducts }) {
  const { triggerUpdate } = useApp();
  const [activeImage, setActiveImage] = useState(product.image);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [restockEmail, setRestockEmail] = useState('');
  const [restockSubmitted, setRestockSubmitted] = useState(false);

  // Bangles size states
  const [selectedSize, setSelectedSize] = useState('');
  const [showSizeWarning, setShowSizeWarning] = useState(false);



  const isBangle = (product.subcategory || '').toLowerCase().includes('bangle') ||
                   (product.category || '').toLowerCase().includes('bangle');

  // Sync wishlist state
  useEffect(() => {
    const checkWishlist = () => {
      const wishlist = JSON.parse(localStorage.getItem('mystique_wishlist')) || [];
      setIsWishlisted(wishlist.some(item => item.id === product.id));
    };
    checkWishlist();
  }, [product.id]);

  const toggleWishlist = () => {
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

  const addToCart = () => {
    if (isBangle && !selectedSize) {
      setShowSizeWarning(true);
      return;
    }
    setShowSizeWarning(false);

    let cart = JSON.parse(localStorage.getItem('mystique_cart')) || [];
    const index = cart.findIndex(item => item.id === product.id && item.selectedSize === selectedSize);
    const currentQtyInCart = index > -1 ? (cart[index].quantity || 0) : 0;
    const totalNewQty = currentQtyInCart + Number(quantity);

    if (totalNewQty > product.stock) {
      alert(`Cannot add to bag. You already have ${currentQtyInCart} in your bag, and only ${product.stock} units are in stock.`);
      return;
    }

    if (index > -1) {
      cart[index].quantity = totalNewQty;
    } else {
      cart.push({
        ...product,
        quantity: Number(quantity),
        selectedSize: isBangle ? selectedSize : undefined
      });
    }

    localStorage.setItem('mystique_cart', JSON.stringify(cart));
    triggerUpdate();

    setToastMsg(`${product.name}${selectedSize ? ` (Size ${selectedSize})` : ''} has been added to your bag.`);
    setTimeout(() => setToastMsg(''), 4000);
  };

  const handleRestockSubmit = async (e) => {
    e.preventDefault();
    if (!restockEmail) return;

    try {
      const res = await fetch('/api/products/restock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          productName: product.name,
          email: restockEmail
        })
      });
      if (res.ok) {
        setRestockSubmitted(true);
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to submit notification request.');
      }
    } catch (err) {
      console.error(err);
      alert('A network error occurred.');
    }
  };

  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalf = rating % 1 >= 0.5;

    for (let i = 1; i <= 5; i++) {
      if (i <= fullStars) {
        stars.push(<i key={i} className="fas fa-star text-accent-gold mr-1"></i>);
      } else if (i === fullStars + 1 && hasHalf) {
        stars.push(<i key={i} className="fas fa-star-half-alt text-accent-gold mr-1"></i>);
      } else {
        stars.push(<i key={i} className="far fa-star text-accent-gold mr-1"></i>);
      }
    }
    return stars;
  };

  // Determine stock text and classes to replicate exactly
  const renderStock = () => {
    const stock = product.stock !== undefined ? product.stock : 10;
    if (stock <= 0) {
      return (
        <div className="stock-status stock-alert">
          <i className="fas fa-exclamation-circle mr-2"></i> Sold Out
        </div>
      );
    }
    if (stock <= 3) {
      return (
        <div className="stock-status stock-alert">
          <i className="fas fa-exclamation-circle mr-2"></i> Only {stock} left in stock - order soon!
        </div>
      );
    } else if (stock <= 5) {
      return (
        <div className="stock-status stock-low">
          <i className="fas fa-info-circle mr-2"></i> Low stock: only {stock} left
        </div>
      );
    } else {
      return (
        <div className="stock-status stock-in">
          <i className="fas fa-check-circle mr-2"></i> In Stock ({stock} available)
        </div>
      );
    }
  };

  const imagesList = product.images && product.images.length > 0 ? product.images : [product.image];

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `
        .product-page {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 80px;
            padding: 80px 0;
            align-items: flex-start;
        }

        .product-gallery {
            display: flex;
            gap: 20px;
        }

        .thumbnail-list {
            display: flex;
            flex-direction: column;
            gap: 15px;
            width: 100px;
        }

        .thumb {
            width: 80px;
            height: 100px;
            object-fit: cover;
            cursor: pointer;
            border: 1px solid transparent;
            transition: var(--transition-fast);
        }

        .thumb.active {
            border-color: var(--accent-gold);
        }

        .main-image-display {
            flex: 1;
            height: 700px;
            overflow: hidden;
            position: relative;
        }

        .main-image-display img {
            width: 100%;
            height: 100%;
            object-fit: cover;
        }

        .product-details h4 {
            font-family: var(--font-body);
            text-transform: uppercase;
            letter-spacing: 2px;
            font-size: 0.9rem;
            color: var(--accent-gold);
            margin-bottom: 15px;
        }

        .product-details h1 {
            font-size: 3.5rem;
            margin-bottom: 20px;
        }

        .price-tag {
            font-size: 2rem;
            font-weight: 700;
            margin-bottom: 30px;
            display: flex;
            align-items: center;
            gap: 15px;
        }

        .desc-text {
            color: var(--text-secondary);
            font-size: 1.1rem;
            margin-bottom: 40px;
            line-height: 1.8;
        }

        .meta-info {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 20px;
            margin-bottom: 40px;
            padding: 30px 0;
            border-top: 1px solid var(--border-color);
            border-bottom: 1px solid var(--border-color);
        }

        .meta-item strong {
            display: block;
            text-transform: uppercase;
            font-size: 0.75rem;
            color: var(--text-secondary);
            margin-bottom: 5px;
        }

        .product-actions-btn {
            display: flex;
            gap: 20px;
        }

        .product-actions-btn .btn {
            flex: 1;
        }

        .suggested-section {
            padding: 80px 0;
            border-top: 1px solid var(--border-color);
        }

        /* Premium Quantity Selector Styling */
        .quantity-selector {
            display: flex;
            align-items: center;
            gap: 20px;
            margin-bottom: 35px;
        }

        .quantity-label {
            font-family: var(--font-body);
            font-size: 0.85rem;
            text-transform: uppercase;
            letter-spacing: 1.5px;
            font-weight: 600;
            color: var(--text-primary);
        }

        .qty-input-wrapper {
            display: flex;
            align-items: center;
            border: 1px solid var(--border-color);
            background: rgba(255, 255, 255, 0.5);
            border-radius: 4px;
            overflow: hidden;
            transition: border-color 0.3s ease;
        }

        .qty-input-wrapper:hover {
            border-color: var(--accent-gold);
        }

        .qty-btn {
            width: 45px;
            height: 45px;
            border: none;
            background: transparent;
            font-size: 1.2rem;
            color: var(--text-primary);
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: var(--transition-fast);
        }

        .qty-btn:hover {
            background: var(--champagne-gold);
            color: var(--primary-green);
        }

        .qty-input {
            width: 50px;
            height: 45px;
            text-align: center;
            border: none;
            background: transparent;
            font-family: var(--font-body);
            font-size: 1rem;
            font-weight: 600;
            color: var(--primary-green);
            -moz-appearance: textfield;
        }

        .qty-input::-webkit-outer-spin-button,
        .qty-input::-webkit-inner-spin-button {
            -webkit-appearance: none;
            margin: 0;
        }

        /* Product Rating Styles */
        .product-rating {
            display: flex;
            align-items: center;
            gap: 10px;
            margin-bottom: 20px;
        }

        .rating-stars {
            color: var(--accent-gold);
            font-size: 0.95rem;
            display: flex;
            gap: 3px;
        }

        .rating-count {
            font-size: 0.85rem;
            color: var(--text-secondary);
            font-family: var(--font-body);
        }

        /* Stock Status Styles */
        .stock-status {
            margin-bottom: 25px;
            font-family: var(--font-body);
            font-size: 0.9rem;
            font-weight: 600;
            display: flex;
            align-items: center;
            gap: 8px;
        }

        .stock-alert {
            color: #A52A2A;
        }

        .stock-low {
            color: var(--accent-gold);
        }

        .stock-in {
            color: var(--emerald-green);
        }

        @media (max-width: 992px) {
            .product-page {
                grid-template-columns: 1fr;
                gap: 40px;
                padding: 40px 0;
            }
            
            .main-image-display {
                height: 500px;
            }

            .product-details h1 {
                font-size: 2.8rem;
            }
        }

        @media (max-width: 768px) {
            .product-gallery {
                flex-direction: column-reverse;
                gap: 15px;
            }

            .thumbnail-list {
                flex-direction: row;
                width: 100%;
                justify-content: center;
            }

            .thumb {
                width: 60px;
                height: 80px;
            }

            .main-image-display {
                height: 400px;
            }

            .product-details h1 {
                font-size: 2.2rem;
            }

            .price-tag {
                font-size: 1.6rem;
                margin-bottom: 20px;
            }
        }
      `}} />

      <main className="container">
        {/* Back Button below navbar */}
        <div style={{ paddingTop: '20px', paddingBottom: '10px' }}>
          <Link href="/category" className="back-link" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: 'var(--primary-green)', fontWeight: '600', textDecoration: 'none', textTransform: 'uppercase', letterSpacing: '1.5px', fontSize: '0.85rem' }}>
            <i className="fas fa-chevron-left"></i> Back
          </Link>
        </div>

        {/* Replicated HTML structure & classes for Product Details */}
        <div className="product-page">
          
          {/* Left Side: Product Gallery */}
          <div className="product-gallery">
            {imagesList.length > 1 && (
              <div className="thumbnail-list">
                {imagesList.map((img, i) => (
                  <img 
                    key={i}
                    src={img.startsWith('http') || img.startsWith('/') ? img : `/${img}`} 
                    className={`thumb ${activeImage === img ? 'active' : ''}`} 
                    alt={`Thumb ${i + 1}`}
                    onClick={() => setActiveImage(img)}
                  />
                ))}
              </div>
            )}
            <div className="main-image-display">
              <img 
                src={activeImage.startsWith('http') || activeImage.startsWith('/') ? activeImage : `/${activeImage}`} 
                id="main-disp" 
                alt={product.name} 
              />
            </div>
          </div>

          {/* Right Side: Product Details */}
          <div className="product-details">
            <h4>{product.subcategory} | {product.material}</h4>
            <h1>{product.name}</h1>

            <div className="product-rating">
              <div className="rating-stars inline-flex">{renderStars(product.rating || 5.0)}</div>
              <span className="rating-count">({product.reviews || 0} customer reviews)</span>
            </div>

            <div className="price-tag">
              ₹{product.price.toLocaleString()}
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="price-old" style={{ textDecoration: 'line-through', color: 'var(--text-secondary)', fontSize: '1.2rem', marginLeft: '10px' }}>
                  ₹{product.originalPrice.toLocaleString()}
                </span>
              )}
            </div>

            {renderStock()}

            <p className="desc-text">
              {product.description || 'A masterpiece of traditional Indian weaving, this piece embodies the regal spirit of the heritage. Crafted with precision and an eye for timeless elegance, it is designed for those who appreciate the finer things in life.'}
            </p>

            {product.stock > 0 && isBangle && (
              <div className="size-selector-section" style={{ marginBottom: '30px' }}>
                <span className="size-label" style={{
                  display: 'block',
                  fontFamily: 'var(--font-body)',
                  fontSize: '0.85rem',
                  textTransform: 'uppercase',
                  letterSpacing: '1.5px',
                  fontWeight: '600',
                  color: 'var(--text-primary)',
                  marginBottom: '12px'
                }}>
                  Select Size (Bangles) <span style={{ color: '#e53e3e' }}>*</span>
                </span>
                <div className="size-buttons" style={{ display: 'flex', gap: '15px' }}>
                  {['2.4', '2.6', '2.8'].map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => {
                        setSelectedSize(size);
                        setShowSizeWarning(false);
                      }}
                      style={{
                        padding: '12px 24px',
                        border: selectedSize === size 
                          ? '2px solid var(--accent-gold)' 
                          : '1px solid var(--border-color)',
                        backgroundColor: selectedSize === size 
                          ? 'var(--champagne-gold, #fbf7f0)' 
                          : 'transparent',
                        color: selectedSize === size 
                          ? 'var(--primary-green)' 
                          : 'var(--text-primary)',
                        fontFamily: 'var(--font-body)',
                        fontSize: '0.9rem',
                        fontWeight: '600',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        boxShadow: selectedSize === size 
                          ? '0 4px 10px rgba(197, 160, 89, 0.15)' 
                          : 'none'
                      }}
                    >
                      {size}
                    </button>
                  ))}
                </div>
                {showSizeWarning && (
                  <p style={{ color: '#e53e3e', fontSize: '0.85rem', marginTop: '8px', fontWeight: '500' }}>
                    <i className="fas fa-exclamation-triangle mr-1"></i> Please choose a size before adding to bag.
                  </p>
                )}
              </div>
            )}

            {product.stock > 0 && (
              <div className="quantity-selector">
                <span className="quantity-label">Quantity</span>
                <div className="qty-input-wrapper">
                  <button className="qty-btn" onClick={() => setQuantity(prev => Math.max(1, prev - 1))}>-</button>
                  <input type="number" id="prod-qty" className="qty-input" value={quantity} readOnly />
                  <button className="qty-btn" onClick={() => setQuantity(prev => Math.min(product.stock, prev + 1))}>+</button>
                </div>
              </div>
            )}

            <div className="meta-info">
              <div className="meta-item">
                <strong>Colour</strong>
                <span>{product.colorDetails || product.color || 'Multi'}</span>
              </div>
              {product.category !== 'Jewellery' && (
                <div className="meta-item">
                  <strong>Fabric</strong>
                  <span>{product.material}</span>
                </div>
              )}
              <div className="meta-item">
                <strong>Care Instructions</strong>
                <span>{product.careInstruction || 'Dry clean only.'}</span>
              </div>
              <div className="meta-item">
                <strong>Shipping</strong>
                <span>Ships in 3-5 business days. International shipping available.</span>
              </div>
            </div>

            <div className="product-actions-btn">
              {product.stock > 0 ? (
                <button className="btn btn-primary" onClick={addToCart}>ADD TO BAG</button>
              ) : (
                <button className="btn btn-primary opacity-50 cursor-not-allowed" style={{ cursor: 'not-allowed' }} disabled>SOLD OUT</button>
              )}
              <button className="btn btn-outline" onClick={toggleWishlist}>
                <i className={`${isWishlisted ? 'fas fa-heart text-[#e02424]' : 'far fa-heart'} mr-2`}></i> WISHLIST
              </button>
            </div>



            {product.stock <= 0 && (
              <div style={{ marginTop: '30px', padding: '20px', border: '1px solid var(--accent-gold)', borderRadius: '6px', background: '#FDFBF7' }}>
                <h4 style={{ fontFamily: 'var(--font-heading)', color: 'var(--primary-green)', fontSize: '1.1rem', marginBottom: '8px' }}>Request Restock Notification</h4>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '15px' }}>
                  This exquisite luxury piece is currently sold out. Leave your email and we'll notify you as soon as it becomes available again.
                </p>
                {restockSubmitted ? (
                  <p style={{ color: 'var(--emerald-green)', fontWeight: 'bold', fontSize: '0.85rem' }}>
                    Thank you! We will notify you at this email address when restocked.
                  </p>
                ) : (
                  <form onSubmit={handleRestockSubmit} style={{ display: 'flex', gap: '10px' }}>
                    <input 
                      type="email" 
                      required 
                      placeholder="email@example.com"
                      value={restockEmail}
                      onChange={(e) => setRestockEmail(e.target.value)}
                      style={{ flex: 1, padding: '12px', border: '1px solid var(--border-color)', fontSize: '0.85rem', background: 'transparent', outline: 'none', color: '#1A1A1A' }}
                    />
                    <button 
                      type="submit" 
                      className="btn btn-gold"
                      style={{ padding: '0 20px', fontSize: '0.8rem', fontWeight: 600, letterSpacing: '1px', textTransform: 'uppercase', cursor: 'pointer' }}
                    >
                      Notify Me
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Suggested / Complete the look recommendations */}
        {relatedProducts.length > 0 && (
          <section className="suggested-section">
            <h2 className="text-center mb-60 font-heading" style={{ fontSize: '2.5rem', color: 'var(--primary-green)', fontWeight: 600 }}>Complete the Look</h2>
            <div className="product-grid">
              {relatedProducts.map(p => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}


        {toastMsg && (
          <div style={{
            position: 'fixed',
            bottom: '30px',
            right: '30px',
            backgroundColor: 'var(--primary-green)',
            color: 'white',
            padding: '16px 24px',
            borderRadius: '8px',
            boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
            zIndex: 1000,
            fontFamily: 'var(--font-body)',
            fontSize: '0.9rem',
            fontWeight: '500',
            borderLeft: '4px solid var(--accent-gold)',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            animation: 'slideIn 0.3s ease-out'
          }}>
            <i className="fas fa-check-circle" style={{ color: 'var(--accent-gold)' }}></i>
            {toastMsg}
          </div>
        )}
      </main>
    </>
  );
}
