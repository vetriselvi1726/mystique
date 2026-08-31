'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';

export default function CheckoutSuccessPage() {
  const [orderId, setOrderId] = useState('');

  useEffect(() => {
    // Read real order ID from session storage, fallback to random
    const savedId = sessionStorage.getItem('mystique_last_order_id');
    if (savedId) {
      setOrderId(savedId);
    } else {
      const rand = Math.floor(100000 + Math.random() * 900000);
      setOrderId(`MB-${rand}`);
    }
  }, []);

  const handleCopyCode = () => {
    navigator.clipboard.writeText('MYSTIQUE10');
  };

  const getExpectedDate = () => {
    const today = new Date();
    today.setDate(today.getDate() + 6); // 6 days standard delivery
    return today.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `
        .success-page {
            text-align: center;
            padding: 100px 0;
            max-width: 600px;
            margin: 0 auto;
        }

        .success-icon {
            font-size: 5rem;
            color: var(--emerald-green);
            margin-bottom: 40px;
            animation: scaleIn 0.8s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }

        @keyframes scaleIn {
            from { transform: scale(0); opacity: 0; }
            to { transform: scale(1); opacity: 1; }
        }

        .order-id {
            background: var(--bg-cream);
            padding: 15px;
            border: 1px dashed var(--accent-gold);
            margin: 30px 0;
            font-family: monospace;
            font-size: 1.2rem;
            color: var(--primary-green);
            font-weight: 700;
        }

        .reward-card {
            background: var(--primary-green);
            color: var(--champagne-gold);
            padding: 40px;
            border-radius: 10px;
            margin-top: 50px;
            box-shadow: 0 20px 40px rgba(0,0,0,0.2);
            position: relative;
            overflow: hidden;
            text-align: center;
        }

        .reward-card h3 { color: white; }
        .coupon-code {
            font-size: 1.8rem;
            font-weight: 800;
            margin: 20px 0;
            letter-spacing: 5px;
            color: var(--accent-gold);
        }

        .checkout-actions-success {
            margin-top: 50px;
            display: flex;
            justify-content: center;
            gap: 20px;
        }
      `}} />

      <main className="container">
        <div className="success-page">
          <div className="success-icon">
            <i className="fas fa-check-circle"></i>
          </div>
          <p className="uppercase text-gold" style={{ letterSpacing: '2px', fontWeight: 600 }}>Thank You</p>
          <h1 style={{ color: 'var(--primary-green)', fontFamily: 'var(--font-heading)', fontSize: '2.5rem', margin: '20px 0' }}>Your Order is Confirmed</h1>
          <p style={{ color: 'var(--text-secondary)' }}>We've received your order and are preparing it with the utmost care.</p>
          
          <div className="order-id">
            ORDER #{orderId}
          </div>

          <p style={{ color: 'var(--text-secondary)' }}>
            Expect delivery by: <strong>{getExpectedDate()}</strong>
          </p>

          <div className="reward-card animate-fade-up">
            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.5rem', marginBottom: '10px' }}>A Token of Our Gratitude</h3>
            <p style={{ fontSize: '0.9rem', opacity: 0.9 }}>Unlock 10% OFF on your next purchase</p>
            <div className="coupon-code">MYSTIQUE10</div>
            <p style={{ fontSize: '0.8rem', opacity: 0.7, marginBottom: '25px' }}>Valid for 30 days. One-time use.</p>
            <div>
              <button className="btn btn-gold btn-sm" onClick={handleCopyCode}>Copy Code</button>
            </div>
          </div>

          <div className="checkout-actions-success">
            <Link href="/category" className="btn btn-primary">Continue Shopping</Link>
            <button className="btn btn-outline" onClick={() => alert('Tracking system is currently in demonstration mode. Details will follow via email.')}>Track Order</button>
          </div>
        </div>
      </main>
    </>
  );
}
