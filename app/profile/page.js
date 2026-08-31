'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '../../components/AppContext';

export default function ProfilePage() {
  const { user, logout } = useApp();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      router.push('/login?redirect=/profile');
    } else {
      setLoading(false);
    }
  }, [user, router]);

  // Fetch user-specific orders
  useEffect(() => {
    if (!user) return;

    const fetchOrders = async () => {
      try {
        const res = await fetch('/api/orders');
        if (res.ok) {
          const data = await res.json();
          setOrders(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        console.error('Failed to fetch orders:', err);
      } finally {
        setOrdersLoading(false);
      }
    };

    fetchOrders();
  }, [user]);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(price);
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading || !user) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-bg-white">
        <span className="text-xs uppercase tracking-widest text-accent-gold font-semibold animate-pulse">
          Accessing your profile...
        </span>
      </div>
    );
  }

  return (
    <main className="container section-padding" style={{ maxWidth: '900px', margin: '0 auto' }}>
      {/* Welcome Header */}
      <div style={{ marginBottom: '40px' }}>
        <h2 style={{ fontFamily: 'var(--font-heading)', color: 'var(--primary-green)', fontSize: '2.5rem', marginBottom: '15px' }}>
          Welcome, {user.name || 'Royal Member'}
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', lineHeight: '1.8' }}>
          <strong>Email:</strong> {user.email}
        </p>
      </div>

      {/* Quick Actions */}
      <div style={{ display: 'flex', gap: '15px', marginBottom: '50px', flexWrap: 'wrap' }}>
        <Link href="/wishlist" className="btn btn-outline" style={{ padding: '12px 25px', fontSize: '0.85rem' }}>
          <i className="far fa-heart" style={{ marginRight: '8px' }}></i> Wishlist
        </Link>
        <Link href="/category" className="btn btn-outline" style={{ padding: '12px 25px', fontSize: '0.85rem' }}>
          <i className="fas fa-shopping-bag" style={{ marginRight: '8px' }}></i> Shop Now
        </Link>
        <button
          onClick={logout}
          className="btn"
          style={{ padding: '12px 25px', fontSize: '0.85rem', background: 'transparent', border: '1px solid #A52A2A', color: '#A52A2A', cursor: 'pointer' }}
        >
          <i className="fas fa-sign-out-alt" style={{ marginRight: '8px' }}></i> Logout
        </button>
      </div>

      {/* Recent Orders Section */}
      <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '40px' }}>
        <h3 style={{ fontFamily: 'var(--font-heading)', color: 'var(--primary-green)', fontSize: '1.8rem', marginBottom: '25px' }}>
          Recent Orders
        </h3>

        {ordersLoading ? (
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            <span className="animate-pulse">Loading your orders...</span>
          </p>
        ) : orders.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '50px 0' }}>
            <i className="fas fa-box-open" style={{ fontSize: '2.5rem', color: 'var(--accent-gold)', marginBottom: '15px', display: 'block' }}></i>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', marginBottom: '20px' }}>
              You haven&apos;t placed any orders yet. Start your journey today.
            </p>
            <Link href="/category" className="btn btn-gold">
              Shop Now
            </Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {orders.map((order) => (
              <div
                key={order.orderId}
                style={{
                  border: '1px solid var(--border-color)',
                  background: 'white',
                  padding: '25px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
                }}
              >
                {/* Order header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', flexWrap: 'wrap', gap: '10px' }}>
                  <div>
                    <span style={{ fontFamily: 'var(--font-heading)', fontSize: '1.1rem', color: 'var(--primary-green)', fontWeight: 600 }}>
                      Order #{order.orderId}
                    </span>
                    <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                      {formatDate(order.createdAt)}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <span
                      style={{
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '1px',
                        padding: '5px 12px',
                        borderRadius: '2px',
                        background: order.status === 'delivered' ? '#e6f4ea' : order.status === 'shipped' ? '#fff8e1' : '#f0f0f0',
                        color: order.status === 'delivered' ? '#2f855a' : order.status === 'shipped' ? '#b8860b' : 'var(--primary-green)'
                      }}
                    >
                      {order.status}
                    </span>
                    <span style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--primary-green)' }}>
                      {formatPrice(order.subtotal)}
                    </span>
                  </div>
                </div>

                {/* Order items */}
                <div style={{ borderTop: '1px solid #f2ece2', paddingTop: '12px' }}>
                  {order.items.map((item, idx) => (
                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                      <span>{item.name} × {item.quantity}</span>
                      <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{formatPrice(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
