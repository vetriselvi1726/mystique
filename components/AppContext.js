'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';

const AppContext = createContext();

export function AppProvider({ children }) {
  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [user, setUser] = useState(null);
  const [loadingUser, setLoadingUser] = useState(true);

  const updateCounters = () => {
    try {
      const cart = JSON.parse(localStorage.getItem('mystique_cart')) || [];
      const wishlist = JSON.parse(localStorage.getItem('mystique_wishlist')) || [];
      const cartTotal = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
      setCartCount(cartTotal);
      setWishlistCount(wishlist.length);
    } catch (e) {
      console.error("Failed to read storage values:", e);
    }
  };

  useEffect(() => {
    updateCounters();

    window.addEventListener('storage', updateCounters);
    window.addEventListener('cart-updated', updateCounters);

    const checkUser = async () => {
      try {
        const res = await fetch('/api/auth');
        const data = await res.json();
        if (data.user) {
          setUser(data.user);
        }
      } catch (err) {
        console.error('Failed to fetch user session:', err);
      } finally {
        setLoadingUser(false);
      }
    };
    checkUser();

    return () => {
      window.removeEventListener('storage', updateCounters);
      window.removeEventListener('cart-updated', updateCounters);
    };
  }, []);

  const pathname = usePathname();

  useEffect(() => {
    const initScrollReveal = () => {
      const revealElements = document.querySelectorAll('[data-reveal]');
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.1 });
      
      revealElements.forEach(el => observer.observe(el));
    };

    // Run slightly delayed to ensure Next.js routing page layout mounts fully
    const timer = setTimeout(initScrollReveal, 150);
    return () => clearTimeout(timer);
  }, [pathname]);

  const triggerUpdate = () => {
    updateCounters();
    window.dispatchEvent(new Event('cart-updated'));
  };

  const logout = async () => {
    try {
      await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'logout' })
      });
      setUser(null);
      window.location.reload();
    } catch (e) {
      console.error('Logout error:', e);
    }
  };

  return (
    <AppContext.Provider value={{ cartCount, wishlistCount, user, setUser, loadingUser, logout, triggerUpdate }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
