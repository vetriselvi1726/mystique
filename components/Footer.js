'use client';

import React from 'react';
import Link from 'next/link';

export default function Footer() {
  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    alert('Thank you for subscribing to Mystique Elite!');
    e.target.reset();
  };

  return (
    <footer className="main-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Link href="/" className="logo">
            <img src="/images/icons/logo.png" alt="Mystique Boutique" className="brand-logo footer-logo" />
          </Link>
          <p>Curating the finest in modern Indian luxury fashion. Elegance in every thread.</p>
          <div className="social-links">
            <a href="#" onClick={(e) => e.preventDefault()}><i className="fab fa-instagram"></i></a>
            <a href="#" onClick={(e) => e.preventDefault()}><i className="fab fa-facebook-f"></i></a>
            <a href="#" onClick={(e) => e.preventDefault()}><i className="fab fa-pinterest"></i></a>
          </div>
        </div>

        <div className="footer-links">
          <h3>Quick Links</h3>
          <ul>
            <li><Link href="/">Home</Link></li>
            <li><Link href="/about">About Us</Link></li>
            <li><Link href="/category">Collections</Link></li>
            <li><Link href="/contact">Contact</Link></li>
          </ul>
        </div>

        <div className="footer-links">
          <h3>Customer Support</h3>
          <ul>
            <li><a href="#" onClick={(e) => e.preventDefault()}>Shipping Policy</a></li>
            <li><a href="#" onClick={(e) => e.preventDefault()}>Return & Exchange</a></li>
            <li><Link href="/privacy">Privacy Policy</Link></li>
            <li><Link href="/faq">FAQ</Link></li>
          </ul>
        </div>

        <div className="footer-newsletter">
          <h3>Join the Elite</h3>
          <p>Subscribe to receive exclusive offers and styling tips.</p>
          <form className="newsletter-form" onSubmit={handleNewsletterSubmit}>
            <input type="email" placeholder="Your Email Address" required />
            <button type="submit"><i className="fas fa-paper-plane"></i></button>
          </form>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container">
          <p>&copy; 2026 Mystique Boutique. All Rights Reserved. Crafted with passion.</p>
        </div>
      </div>
    </footer>
  );
}
