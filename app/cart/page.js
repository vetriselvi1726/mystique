'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '../../components/AppContext';

export default function CartPage() {
  const { triggerUpdate } = useApp();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // Promo code state
  const [promoCode, setPromoCode] = useState('');
  const [discount, setDiscount] = useState(0);

  useEffect(() => {
    const loadCart = () => {
      try {
        const cart = JSON.parse(localStorage.getItem('mystique_cart')) || [];
        setCartItems(cart);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    loadCart();
  }, []);

  const updateQuantity = (id, selectedSize, delta) => {
    let limitReached = false;
    const updated = cartItems.map(item => {
      if (item.id === id && item.selectedSize === selectedSize) {
        const newQty = (item.quantity || 1) + delta;
        const maxStock = item.stock !== undefined ? item.stock : 10;
        if (newQty > maxStock) {
          limitReached = true;
          return { ...item, quantity: maxStock };
        }
        return { ...item, quantity: Math.max(1, newQty) };
      }
      return item;
    });

    if (limitReached) {
      alert("Cannot exceed the available stock units for this product.");
    }

    setCartItems(updated);
    localStorage.setItem('mystique_cart', JSON.stringify(updated));
    triggerUpdate();
  };

  const removeItem = (id, selectedSize) => {
    const updated = cartItems.filter(item => !(item.id === id && item.selectedSize === selectedSize));
    setCartItems(updated);
    localStorage.setItem('mystique_cart', JSON.stringify(updated));
    triggerUpdate();
  };

  const handleApplyPromo = () => {
    if (promoCode.trim().toUpperCase() === 'MYSTIQUE10' || promoCode.trim().toUpperCase() === 'CODE10') {
      setDiscount(0.10); // 10% OFF
      alert('Promo code applied successfully! 10% discount has been applied to subtotal.');
    } else {
      alert('Invalid promo code.');
    }
  };

  const getSubtotal = () => {
    return cartItems.reduce((sum, item) => sum + (item.price * (item.quantity || 1)), 0);
  };

  const subtotal = getSubtotal();
  const discountedSubtotal = subtotal * (1 - discount);
  const shipping = subtotal > 2999 ? 0 : 150;
  const taxes = discountedSubtotal * 0.12; // 12% GST as in cart.html
  const grandTotal = discountedSubtotal + shipping + taxes;

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(price);
  };

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center bg-bg-white">
        <span className="text-xs uppercase tracking-widest text-accent-gold font-semibold animate-pulse">
          Opening your bag...
        </span>
      </div>
    );
  }

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `
        .cart-page {
            display: grid;
            grid-template-columns: 1fr 400px;
            gap: 60px;
            padding: 80px 0;
        }

        .cart-items-list {
            display: flex;
            flex-direction: column;
            gap: 30px;
        }

        .cart-item {
            display: flex;
            gap: 25px;
            padding: 20px;
            background: white;
            border: 1px solid var(--border-color);
            transition: var(--transition-fast);
        }

        .cart-item:hover {
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.05);
        }

        .cart-item-img {
            width: 120px;
            height: 160px;
            object-fit: cover;
        }

        .cart-item-info {
            flex: 1;
        }

        .cart-item-header {
            display: flex;
            justify-content: space-between;
            margin-bottom: 10px;
        }

        .cart-item-header h3 {
            font-size: 1.4rem;
        }

        .item-meta {
            font-size: 0.9rem;
            color: var(--text-secondary);
            margin-bottom: 15px;
        }

        .qty-controls {
            display: flex;
            align-items: center;
            gap: 15px;
            margin-top: 20px;
        }

        .qty-btn {
            width: 30px;
            height: 30px;
            border: 1px solid var(--border-color);
            background: white;
            cursor: pointer;
        }

        .remove-btn {
            color: #A52A2A;
            font-size: 0.8rem;
            text-transform: uppercase;
            letter-spacing: 1px;
            background: none;
            border: none;
            cursor: pointer;
            padding-left: 20px;
        }

        .order-summary {
            background: var(--bg-white);
            padding: 40px;
            border: 1px solid var(--border-color);
            position: sticky;
            top: 120px;
            height: fit-content;
        }

        .order-summary h2 {
            font-size: 1.8rem;
            margin-bottom: 30px;
            padding-bottom: 15px;
            border-bottom: 2px solid var(--primary-green);
        }

        .summary-row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 15px;
            font-size: 1rem;
        }

        .summary-row.total {
            margin-top: 25px;
            padding-top: 25px;
            border-top: 1px solid var(--border-color);
            font-weight: 700;
            font-size: 1.4rem;
            color: var(--primary-green);
        }

        .coupon-section {
            margin-top: 30px;
        }

        .coupon-box {
            display: flex;
            gap: 10px;
            margin-bottom: 15px;
        }

        .empty-cart {
            text-align: center;
            padding: 100px 0;
        }

        .empty-cart i {
            font-size: 4rem;
            color: var(--champagne-gold);
            margin-bottom: 30px;
        }

        @media (max-width: 992px) {
            .cart-page {
                grid-template-columns: 1fr;
                gap: 40px;
            }
        }
      `}} />

      <main className="container">
        <div id="cart-content-root">
          {cartItems.length === 0 ? (
            <div className="empty-cart">
              <i className="fas fa-shopping-bag"></i>
              <h2>Your bag is empty</h2>
              <p>Discover our latest royal collections and fill it with elegance.</p>
              <Link href="/category" className="btn btn-primary mt-30">
                Shop Collections
              </Link>
            </div>
          ) : (
            <div className="cart-page">
              {/* Left Column: Cart Items List */}
              <div className="cart-items-list">
                <h2 className="mb-30" style={{ color: 'var(--primary-green)', fontFamily: 'var(--font-heading)', fontWeight: 600 }}>
                  Bag ({cartItems.length} items)
                </h2>
                
                {cartItems.map((item) => (
                  <div key={item.id + (item.selectedSize ? '-' + item.selectedSize : '')} className="cart-item">
                    <img 
                      src={item.image.startsWith('http') || item.image.startsWith('/') ? item.image : `/${item.image}`} 
                      alt={item.name} 
                      className="cart-item-img"
                    />
                    <div className="cart-item-info">
                      <div className="cart-item-header">
                        <h3 style={{ color: 'var(--primary-green)', fontFamily: 'var(--font-heading)', fontWeight: 600 }}>{item.name}</h3>
                        <strong>{formatPrice(item.price * (item.quantity || 1))}</strong>
                      </div>
                      <p className="item-meta">
                        {item.subcategory || item.material} | {item.material}
                        {item.selectedSize && ` | Size: ${item.selectedSize}`}
                      </p>
                      <div className="qty-controls">
                        <button className="qty-btn" onClick={() => updateQuantity(item.id, item.selectedSize, -1)}>-</button>
                        <span>{item.quantity || 1}</span>
                        <button className="qty-btn" onClick={() => updateQuantity(item.id, item.selectedSize, 1)}>+</button>
                        <button className="remove-btn" onClick={() => removeItem(item.id, item.selectedSize)}>Remove</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Right Column: Order Summary */}
              <div className="order-summary">
                <marquee 
                  style={{
                    background: 'var(--primary-green, #1b4d3e)',
                    color: 'var(--accent-gold, #c5a880)',
                    padding: '8px 15px',
                    fontSize: '0.8rem',
                    fontWeight: '600',
                    letterSpacing: '1.5px',
                    textTransform: 'uppercase',
                    border: '1px solid var(--primary-green, #1b4d3e)',
                    borderRadius: '6px',
                    marginBottom: '20px',
                    display: 'block'
                  }} 
                  behavior="scroll" 
                  direction="left"
                >
                  ✨ Free delivery above ₹2,999 across India! ✨
                </marquee>
                <h2>Summary</h2>
                <div className="summary-row">
                  <span>Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="summary-row" style={{ color: '#064E3B', fontWeight: 600 }}>
                    <span>Promo Discount (10% Off)</span>
                    <span>-{formatPrice(subtotal * discount)}</span>
                  </div>
                )}
                <div className="summary-row">
                  <span>Shipping</span>
                  <span>{shipping === 0 ? 'FREE' : formatPrice(shipping)}</span>
                </div>
                <div className="summary-row">
                  <span>Estimated GST (12%)</span>
                  <span>{formatPrice(taxes)}</span>
                </div>
                
                <div className="coupon-section">
                  <p className="mb-10" style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Have a Promo Code?</p>
                  <div className="coupon-box">
                    <input 
                      type="text" 
                      className="form-input" 
                      placeholder="MYSTIQUE10" 
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                      style={{ padding: '10px', border: '1px solid var(--border-color)', fontSize: '0.85rem', width: '100%', background: 'transparent' }}
                    />
                    <button className="btn btn-gold btn-sm" onClick={handleApplyPromo}>Apply</button>
                  </div>
                </div>

                <div className="summary-row total">
                  <span>Grand Total</span>
                  <span>{formatPrice(grandTotal)}</span>
                </div>
                
                <button 
                  onClick={() => router.push('/checkout')} 
                  className="btn btn-primary mt-30 w-100" 
                  style={{ width: '100%', textAlign: 'center', cursor: 'pointer' }}
                >
                  Proceed to Checkout
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
