'use client';

import React, { Suspense, useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useApp } from '../../components/AppContext';

function LoginContent() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, setUser, triggerUpdate } = useApp();

  const redirectUrl = searchParams.get('redirect') || '/';

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      router.push(redirectUrl);
    }
  }, [user, redirectUrl, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'login', email, password })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setUser(data.user);
        triggerUpdate();
        router.push(redirectUrl);
      } else {
        setError(data.error || 'Invalid credentials.');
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
      <style dangerouslySetInnerHTML={{
        __html: `
        .login-body-wrapper {
            background-image: url('https://images.unsplash.com/photo-1621112904887-419379ce6824?auto=format&fit=crop&q=80&w=1920'); 
            background-size: cover; 
            background-position: center;
            min-height: calc(100vh - 80px);
            width: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
            box-sizing: border-box;
        }

        .login-modal {
            background: rgba(0, 0, 0, 0.6); 
            backdrop-filter: blur(5px);
            width: 100%;
            min-height: calc(100vh - 80px);
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 80px 20px;
            box-sizing: border-box;
        }

        .login-container {
            width: 100%;
            max-width: 450px; 
            background: beige; 
            padding: 60px; 
            box-shadow: 0 40px 100px rgba(0,0,0,0.3);
        }

        .login-container label {
            font-weight: 600; 
            display: block; 
            margin-bottom: 8px;
            font-size: 0.85rem;
            color: var(--primary-green);
        }

        .login-container .form-input {
            width: 100%;
            padding: 12px 15px;
            border: 1px solid var(--border-color);
            background: transparent;
            font-size: 0.9rem;
            box-sizing: border-box;
        }

        .login-container .form-input:focus {
            outline: none;
            border-color: var(--accent-gold);
        }

        @media (max-width: 576px) {
            .login-container {
                padding: 40px 20px;
            }
        }
      `}} />

      <div className="login-body-wrapper">
        <div className="login-modal">
          <div className="login-container">
            <div className="text-center" style={{ marginBottom: '20px' }}>
              <Link href="/" className="logo" style={{ justifyContent: 'center', marginBottom: '30px', display: 'flex' }}>
                <img src="/images/icons/logo.png" alt="Logo" style={{ height: '100px', width: 'auto' }} />
              </Link>
              <h2 style={{ fontSize: '2.2rem', marginBottom: '10px', fontFamily: 'var(--font-heading)', color: 'var(--primary-green)' }}>Welcome Back</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Enter your details to access your account.</p>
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
              <div className="form-group" style={{ marginBottom: '25px' }}>
                <label>Mobile Number or Email</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Phone or Email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                />
              </div>
              <div className="form-group" style={{ marginBottom: '25px' }}>
                <label>Password</label>
                <input
                  type="password"
                  className="form-input"
                  placeholder="••••••••"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                />
              </div>

              <div className="summary-row mb-30" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', fontSize: '0.85rem' }}>
                <label style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: 'normal' }}>
                  <input type="checkbox" style={{ accentColor: 'var(--primary-green)' }} /> Remember Me
                </label>
                <a href="#" onClick={(e) => { e.preventDefault(); alert('Demo Mode: Password recovery is simulated.'); }} style={{ color: 'var(--accent-gold)', fontWeight: '600', textDecoration: 'none' }}>
                  Forgot Password?
                </a>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary w-100"
                style={{ width: '100%', borderRadius: '0', padding: '18px', cursor: 'pointer' }}
              >
                {loading ? 'SIGNING IN...' : 'SIGN IN'}
              </button>
            </form>

            <div className="text-center mt-30" style={{ fontSize: '0.9rem' }}>
              <p>
                New to Mystique?{' '}
                <Link href="/register" style={{ color: 'var(--accent-gold)', fontWeight: '600', textDecoration: 'none' }}>
                  Create Account
                </Link>
              </p>
            </div>

            <div className="text-center mt-30 pt-30" style={{ borderTop: '1px solid #eee' }}>
              <p style={{ fontSize: '0.75rem', color: '#999' }}>
                Or continue as{' '}
                <Link href="/" style={{ textDecoration: 'underline', color: 'var(--primary-green)', fontWeight: '600' }}>
                  Guest
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#FDFBF7] flex items-center justify-center">
        <span className="text-xs uppercase tracking-widest text-accent-gold font-semibold animate-pulse">
          Loading Login...
        </span>
      </div>
    }>
      <LoginContent />
    </Suspense>
  );
}
