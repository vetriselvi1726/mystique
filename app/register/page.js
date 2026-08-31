'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '../../components/AppContext';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const router = useRouter();
  const { user, setUser, triggerUpdate } = useApp();

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      router.push('/profile');
    }
  }, [user, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !phone || !password) {
      setError('Please fill in all fields.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'register', name, email, phone, password })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setUser(data.user);
        triggerUpdate();
        router.push('/profile');
      } else {
        setError(data.error || 'Registration failed.');
      }
    } catch (err) {
      console.error(err);
      setError('A network error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `
        .register-body-wrapper {
            background-color: var(--bg-cream);
            min-height: calc(100vh - 80px);
            width: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 80px 20px;
            box-sizing: border-box;
        }

        .register-modal {
            width: 100%;
            max-width: 500px; 
            background: white; 
            padding: 50px; 
            box-shadow: 0 40px 100px rgba(0,0,0,0.1); 
            border: 1px solid var(--border-color);
            box-sizing: border-box;
        }

        .register-modal label {
            font-weight: 600; 
            display: block; 
            margin-bottom: 8px;
            font-size: 0.85rem;
            color: var(--primary-green);
        }

        .register-modal .form-input {
            width: 100%;
            padding: 12px 15px;
            border: 1px solid var(--border-color);
            background: transparent;
            font-size: 0.9rem;
            box-sizing: border-box;
            margin-bottom: 20px;
        }

        .register-modal .form-input:focus {
            outline: none;
            border-color: var(--accent-gold);
        }

        @media (max-width: 576px) {
            .register-modal {
                padding: 30px 20px;
            }
        }
      `}} />

      <div className="register-body-wrapper">
        <div className="register-modal">
          <div className="text-center mb-40">
            <h2 style={{ fontSize: '2.5rem', fontFamily: 'var(--font-heading)', color: 'var(--primary-green)' }}>Join the Legacy</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Register to unlock exclusive royal treatment.</p>
          </div>

          {error && (
            <div 
              style={{ 
                background: '#fff5f5', 
                color: '#e53e3e', 
                border: '1px solid #fed7d7', 
                padding: '12px', 
                fontSize: '0.85rem', 
                textAlign: 'center', 
                marginBottom: '20px',
                fontWeight: '600'
              }}
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Full Name</label>
              <input 
                type="text" 
                className="form-input" 
                required 
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={loading}
              />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input 
                type="email" 
                className="form-input" 
                required 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
              />
            </div>
            <div className="form-group">
              <label>Mobile</label>
              <input 
                type="tel" 
                className="form-input" 
                required 
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                disabled={loading}
              />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input 
                type="password" 
                className="form-input" 
                required 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
              />
            </div>
            <button 
              type="submit" 
              disabled={loading}
              className="btn btn-primary w-100" 
              style={{ width: '100%', cursor: 'pointer', padding: '16px', borderRadius: '0' }}
            >
              {loading ? 'CREATING ACCOUNT...' : 'Create Account'}
            </button>
          </form>
          <p className="text-center mt-30" style={{ fontSize: '0.9rem' }}>
            Already a member?{' '}
            <Link href="/login" className="text-gold" style={{ color: 'var(--accent-gold)', fontWeight: '600', textDecoration: 'none' }}>
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}
