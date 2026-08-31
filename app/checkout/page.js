'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '../../components/AppContext';

export default function CheckoutPage() {
  const { triggerUpdate, user, loadingUser } = useApp();
  const router = useRouter();

  // Form states
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pincode, setPincode] = useState('');
  const [delivery, setDelivery] = useState('standard');
  const [payment, setPayment] = useState('card');
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Load cart data
  useEffect(() => {
    try {
      const cart = JSON.parse(localStorage.getItem('mystique_cart')) || [];
      if (cart.length === 0) {
        router.push('/cart');
      } else {
        setCartItems(cart);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [router]);

  // Enforce signed-in user
  useEffect(() => {
    if (!loadingUser && !user) {
      router.push('/login?redirect=/checkout');
    }
  }, [user, loadingUser, router]);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(price);
  };

  const getSubtotal = () => {
    return cartItems.reduce((sum, item) => sum + (item.price * (item.quantity || 1)), 0);
  };

  const subtotal = getSubtotal();
  const gst = Math.round(subtotal * 0.12); // 12% GST as standard throughout checkout
  const shipping = delivery === 'express' ? 250 : (subtotal > 2999 ? 0 : 150); // Free shipping above 2999 as in announcement bar
  const grandTotal = subtotal + gst + shipping;

  const handleNext = async () => {
    if (step === 1 && (!name || !email || !phone)) {
      alert('Please fill in all customer details.');
      return;
    }
    if (step === 2 && (!address || !city || !state || !pincode)) {
      alert('Please fill in your shipping address.');
      return;
    }
    if (step === 4 && payment === 'card' && (!cardName || !cardNumber || !cardExpiry || !cardCvv)) {
      alert('Please fill in your card details.');
      return;
    }

    if (step < 5) {
      setStep(step + 1);
    } else {
      // Place Order via secure database API
      setPlacingOrder(true);
      setErrorMsg('');

      try {
        const res = await fetch('/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            items: cartItems.map(item => ({
              id: item.id,
              name: item.selectedSize ? `${item.name} (Size ${item.selectedSize})` : item.name,
              price: item.price,
              quantity: item.quantity || 1
            })),
            customer: {
              name,
              email,
              phone,
              address,
              city,
              state,
              pincode,
              delivery,
              payment
            }
          })
        });

        const data = await res.json();
        if (res.ok && data.success) {
          // Save Last Order ID in Session Storage to display on success page
          sessionStorage.setItem('mystique_last_order_id', data.orderId);
          
          localStorage.removeItem('mystique_cart');
          triggerUpdate();
          router.push('/checkout/success');
        } else {
          setErrorMsg(data.error || 'Failed to place order. Some items may have run out of stock.');
          alert(data.error || 'Failed to place order. Some items may have run out of stock.');
        }
      } catch (err) {
        console.error(err);
        setErrorMsg('A network error occurred. Please try again.');
        alert('A network error occurred. Please try again.');
      } finally {
        setPlacingOrder(false);
      }
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  if (loading || loadingUser || !user) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center bg-bg-white">
        <span className="text-xs uppercase tracking-widest text-accent-gold font-semibold animate-pulse">
          Setting up secure checkout...
        </span>
      </div>
    );
  }

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `
        .checkout-container {
            max-width: 900px;
            margin: 60px auto;
            padding: 40px;
            background: white;
            border: 1px solid var(--border-color);
        }

        .checkout-steps {
            display: flex;
            justify-content: space-between;
            margin-bottom: 50px;
            position: relative;
        }

        .checkout-steps::before {
            content: '';
            position: absolute;
            top: 15px;
            left: 0;
            width: 100%;
            height: 2px;
            background: #eee;
            z-index: 1;
        }

        .step-item {
            position: relative;
            z-index: 2;
            text-align: center;
            background: white;
            padding: 0 10px;
        }

        .step-number {
            width: 30px;
            height: 30px;
            background: #eee;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto 10px;
            font-size: 0.8rem;
            font-weight: 700;
        }

        .step-item.active .step-number {
            background: var(--primary-green);
            color: white;
            font-weight: bold;
        }

        .step-item.completed .step-number {
            background: var(--emerald-green);
            color: white;
        }

        .step-label {
            font-size: 0.75rem;
            text-transform: uppercase;
            letter-spacing: 1px;
            color: var(--text-secondary);
        }

        .step-content {
            display: none;
        }

        .step-content.active {
            display: block;
            animation: fadeIn 0.5s ease;
        }

        .checkout-actions {
            margin-top: 50px;
            display: flex;
            justify-content: space-between;
        }

        .form-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 20px;
        }

        .payment-options {
            display: flex;
            flex-direction: column;
            gap: 15px;
        }

        .payment-option {
            padding: 20px;
            border: 1px solid var(--border-color);
            display: flex;
            align-items: center;
            gap: 15px;
            cursor: pointer;
            transition: var(--transition-fast);
        }

        .payment-option:hover, .payment-option.active {
            border-color: var(--accent-gold);
            background: var(--bg-cream);
        }

        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
        }

        .order-summary-box {
            background: #f9f9f9; 
            padding: 20px; 
            margin-top: 20px; 
            border: 1px dashed var(--accent-gold);
            font-size: 0.9rem;
        }

        .order-summary-box h4 {
            font-family: var(--font-heading);
            color: var(--primary-green);
            margin-bottom: 15px;
            font-size: 1.1rem;
            border-bottom: 1px solid #ddd;
            padding-bottom: 5px;
        }

        .order-summary-box p {
            margin-bottom: 8px;
            color: var(--text-secondary);
        }

        .order-summary-box ul {
            list-style: none;
            padding: 0;
            margin: 15px 0;
            border-bottom: 1px solid #ddd;
            padding-bottom: 10px;
        }

        .order-summary-box li {
            display: flex;
            justify-content: space-between;
            margin-bottom: 8px;
            font-size: 0.85rem;
        }

        .summary-totals {
            margin-top: 10px;
            display: flex;
            flex-direction: column;
            gap: 6px;
        }

        .summary-totals div {
            display: flex;
            justify-content: space-between;
            font-size: 0.85rem;
        }

        .summary-totals .grand-total {
            font-weight: 700;
            font-size: 1.1rem;
            color: var(--primary-green);
            border-top: 1px solid #ddd;
            padding-top: 10px;
            margin-top: 5px;
        }

        @media (max-width: 768px) {
            .checkout-container {
                padding: 20px;
                margin: 30px auto;
            }
            .checkout-steps {
                margin-bottom: 30px;
            }
            .step-label {
                font-size: 0.65rem;
            }
            .form-grid {
                grid-template-columns: 1fr;
            }
        }
      `}} />

      <main className="container">
        <div className="checkout-container">
          {/* Step Indicators */}
          <div className="checkout-steps">
            {[
              { num: 1, label: 'Customer' },
              { num: 2, label: 'Address' },
              { num: 3, label: 'Delivery' },
              { num: 4, label: 'Payment' },
              { num: 5, label: 'Review' }
            ].map((s) => (
              <div 
                key={s.num} 
                className={`step-item ${step > s.num ? 'completed' : ''} ${step === s.num ? 'active' : ''}`}
                id={`step-${s.num}-indicator`}
              >
                <div className="step-number">{s.num}</div>
                <div className="step-label">{s.label}</div>
              </div>
            ))}
          </div>

          <form id="checkout-form">
            {/* Step 1: Customer Information */}
            <div className={`step-content ${step === 1 ? 'active' : ''}`} id="step-1">
              <h2 className="mb-30" style={{ color: 'var(--primary-green)', fontFamily: 'var(--font-heading)' }}>Customer Information</h2>
              <div className="form-group" style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary-green)' }}>Full Name</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="Your Name" 
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={{ width: '100%', padding: '12px', border: '1px solid var(--border-color)', background: 'transparent' }}
                />
              </div>
              <div className="form-grid">
                <div className="form-group" style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary-green)' }}>Email Address</label>
                  <input 
                    type="email" 
                    className="form-input" 
                    placeholder="email@example.com" 
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    style={{ width: '100%', padding: '12px', border: '1px solid var(--border-color)', background: 'transparent' }}
                  />
                </div>
                <div className="form-group" style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary-green)' }}>Mobile Number</label>
                  <input 
                    type="tel" 
                    className="form-input" 
                    placeholder="+91 XXX XXX XXXX" 
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    style={{ width: '100%', padding: '12px', border: '1px solid var(--border-color)', background: 'transparent' }}
                  />
                </div>
              </div>
            </div>

            {/* Step 2: Shipping Address */}
            <div className={`step-content ${step === 2 ? 'active' : ''}`} id="step-2">
              <h2 className="mb-30" style={{ color: 'var(--primary-green)', fontFamily: 'var(--font-heading)' }}>Shipping Address</h2>
              <div className="form-group" style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary-green)' }}>Flat / House No. / Street</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="B-12, Green Avenue" 
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  style={{ width: '100%', padding: '12px', border: '1px solid var(--border-color)', background: 'transparent' }}
                />
              </div>
              <div className="form-grid">
                <div className="form-group" style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary-green)' }}>City</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="e.g. Chennai" 
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    style={{ width: '100%', padding: '12px', border: '1px solid var(--border-color)', background: 'transparent' }}
                  />
                </div>
                <div className="form-group" style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary-green)' }}>State</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="Tamil Nadu" 
                    required
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    style={{ width: '100%', padding: '12px', border: '1px solid var(--border-color)', background: 'transparent' }}
                  />
                </div>
                <div className="form-group" style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary-green)' }}>Pincode</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="600001" 
                    required
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    style={{ width: '100%', padding: '12px', border: '1px solid var(--border-color)', background: 'transparent' }}
                  />
                </div>
                <div className="form-group" style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary-green)' }}>Country</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    value="India" 
                    readOnly
                    style={{ width: '100%', padding: '12px', border: '1px solid var(--border-color)', background: '#eee', color: '#666', cursor: 'not-allowed' }}
                  />
                </div>
              </div>
            </div>

            {/* Step 3: Delivery Method */}
            <div className={`step-content ${step === 3 ? 'active' : ''}`} id="step-3">
              <h2 className="mb-30" style={{ color: 'var(--primary-green)', fontFamily: 'var(--font-heading)' }}>Delivery Method</h2>
              <div className="payment-options">
                <label className={`payment-option ${delivery === 'standard' ? 'active' : ''}`}>
                  <input 
                    type="radio" 
                    name="delivery" 
                    checked={delivery === 'standard'}
                    onChange={() => setDelivery('standard')}
                    style={{ cursor: 'pointer' }}
                  />
                  <div>
                    <strong>Standard Delivery (Free)</strong>
                    <p style={{ fontSize: '0.8rem', color: '#666', margin: '4px 0 0 0' }}>Delivery within 5-7 working days.</p>
                  </div>
                </label>
                <label className={`payment-option ${delivery === 'express' ? 'active' : ''}`}>
                  <input 
                    type="radio" 
                    name="delivery" 
                    checked={delivery === 'express'}
                    onChange={() => setDelivery('express')}
                    style={{ cursor: 'pointer' }}
                  />
                  <div>
                    <strong>Express Delivery (₹250)</strong>
                    <p style={{ fontSize: '0.8rem', color: '#666', margin: '4px 0 0 0' }}>Delivery within 48 hours.</p>
                  </div>
                </label>
              </div>
            </div>

            {/* Step 4: Payment */}
            <div className={`step-content ${step === 4 ? 'active' : ''}`} id="step-4">
              <h2 className="mb-30" style={{ color: 'var(--primary-green)', fontFamily: 'var(--font-heading)' }}>Payment Method</h2>
              <div className="payment-options" style={{ marginBottom: '25px' }}>
                <label className={`payment-option ${payment === 'upi' ? 'active' : ''}`} onClick={() => setPayment('upi')}>
                  <input 
                    type="radio" 
                    name="payment" 
                    checked={payment === 'upi'}
                    onChange={() => setPayment('upi')}
                    style={{ cursor: 'pointer' }}
                  />
                  <i className="fab fa-google-pay" style={{ fontSize: '2rem' }}></i>
                  <strong>UPI / Google Pay / PhonePe</strong>
                </label>
                <label className={`payment-option ${payment === 'card' ? 'active' : ''}`} onClick={() => setPayment('card')}>
                  <input 
                    type="radio" 
                    name="payment" 
                    checked={payment === 'card'}
                    onChange={() => setPayment('card')}
                    style={{ cursor: 'pointer' }}
                  />
                  <i className="far fa-credit-card" style={{ fontSize: '1.2rem' }}></i>
                  <strong>Credit / Debit Card</strong>
                </label>
                <label className={`payment-option ${payment === 'cod' ? 'active' : ''}`} onClick={() => setPayment('cod')}>
                  <input 
                    type="radio" 
                    name="payment" 
                    checked={payment === 'cod'}
                    onChange={() => setPayment('cod')}
                    style={{ cursor: 'pointer' }}
                  />
                  <i className="fas fa-hand-holding-usd" style={{ fontSize: '1.2rem' }}></i>
                  <strong>Cash on Delivery (COD)</strong>
                </label>
              </div>

              {payment === 'card' && (
                <div id="card-details" style={{ marginTop: '30px', padding: '25px', border: '1px solid var(--border-color)', background: '#FAF9F6' }}>
                  <div className="form-group" style={{ marginBottom: '20px' }}>
                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary-green)' }}>Cardholder Name</label>
                    <input 
                      type="text" 
                      className="form-input" 
                      placeholder="Name on Card"
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                      style={{ width: '100%', padding: '12px', border: '1px solid var(--border-color)', background: 'transparent' }}
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: '20px' }}>
                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary-green)' }}>Card Number</label>
                    <input 
                      type="text" 
                      className="form-input" 
                      placeholder="XXXX XXXX XXXX XXXX"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      style={{ width: '100%', padding: '12px', border: '1px solid var(--border-color)', background: 'transparent' }}
                    />
                  </div>
                  <div className="form-grid">
                    <input 
                      type="text" 
                      className="form-input" 
                      placeholder="MM/YY"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      style={{ width: '100%', padding: '12px', border: '1px solid var(--border-color)', background: 'transparent' }}
                    />
                    <input 
                      type="password" 
                      className="form-input" 
                      placeholder="CVV"
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value)}
                      style={{ width: '100%', padding: '12px', border: '1px solid var(--border-color)', background: 'transparent' }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Step 5: Review */}
            <div className={`step-content ${step === 5 ? 'active' : ''}`} id="step-5">
              <h2 className="mb-30" style={{ color: 'var(--primary-green)', fontFamily: 'var(--font-heading)' }}>Final Review</h2>
              <p style={{ color: 'var(--text-secondary)' }}>Review your order details and place the order.</p>
              
              {errorMsg && (
                <div style={{ background: '#fff5f5', color: '#e53e3e', border: '1px solid #fed7d7', padding: '15px', borderRadius: '6px', fontSize: '0.85rem', marginBottom: '20px', fontWeight: '600' }}>
                  {errorMsg}
                </div>
              )}
              
              <div className="order-summary-box">
                <h4>Order Information</h4>
                <p><strong>Deliver To:</strong> {name}</p>
                <p><strong>Address:</strong> {address}, {city}, {state} - {pincode}</p>
                <p><strong>Contact Mobile:</strong> {phone}</p>
                <p><strong>Payment Option:</strong> <span className="uppercase">{payment}</span></p>

                <ul>
                  {cartItems.map((item) => (
                    <li key={item.id + (item.selectedSize ? '-' + item.selectedSize : '')}>
                      <span>
                        {item.name}
                        {item.selectedSize && <span style={{ color: 'var(--accent-gold)', marginLeft: '10px', fontSize: '0.8rem' }}>(Size: {item.selectedSize})</span>}
                        <strong> x {item.quantity || 1}</strong>
                      </span>
                      <span>{formatPrice(item.price * (item.quantity || 1))}</span>
                    </li>
                  ))}
                </ul>

                <div className="summary-totals">
                  <div>
                    <span>Subtotal</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  <div>
                    <span>Shipping Fee</span>
                    <span>{shipping === 0 ? 'FREE' : formatPrice(shipping)}</span>
                  </div>
                  <div>
                    <span>GST (12%)</span>
                    <span>{formatPrice(gst)}</span>
                  </div>
                  <div className="grand-total">
                    <span>Grand Total</span>
                    <span>{formatPrice(grandTotal)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="checkout-actions">
              <button 
                type="button" 
                className="btn btn-outline" 
                onClick={handleBack} 
                style={{ visibility: step === 1 ? 'hidden' : 'visible' }}
                disabled={placingOrder}
              >
                Back
              </button>
              <button 
                type="button" 
                className="btn btn-primary" 
                onClick={handleNext}
                disabled={placingOrder}
              >
                {placingOrder ? 'Placing Order...' : (step === 5 ? 'Place Order' : 'Next Step')}
              </button>
            </div>
          </form>
        </div>
      </main>
    </>
  );
}
