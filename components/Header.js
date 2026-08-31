'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useApp } from './AppContext';

export default function Header() {
  const { cartCount, wishlistCount, user, logout } = useApp();
  const [isScrolled, setIsScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/category?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };  // 1. Simplified Centered Header for Login / Register
  if (pathname === '/login' || pathname === '/register') {
    return (
      <header className="main-header" style={{ position: 'sticky', top: 0, zIndex: 1000 }}>
        <div className="container header-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', height: '80px', padding: '0 40px' }}>
          <button 
            onClick={() => router.back()} 
            className="back-home-btn"
            style={{ border: 'none', background: 'none', color: 'white', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '2px', fontSize: '0.9rem', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '8px', cursor: 'pointer', transition: 'color 0.3s' }}
          >
            <i className="fas fa-chevron-left"></i> Back
          </button>
        </div>
      </header>
    );
  }

  // 2. Simplified Checkout Header
  if (pathname === '/checkout' || pathname === '/checkout/success') {
    return (
      <header className="main-header" style={{ position: 'sticky', top: 0, zIndex: 1000 }}>
        <div className="container header-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', height: '80px', padding: '0 40px' }}>
          <button 
            onClick={() => router.back()} 
            className="back-home-btn"
            style={{ border: 'none', background: 'none', color: 'white', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '2px', fontSize: '0.9rem', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '8px', cursor: 'pointer', transition: 'color 0.3s' }}
          >
            <i className="fas fa-chevron-left"></i> Back
          </button>
        </div>
      </header>
    );
  }
  // 3. Simplified Cart Header
  if (pathname === '/cart') {
    return (
      <header className="main-header" id="header">
        <div className="container header-container">
          <div className="header-left" style={{ display: 'flex', alignItems: 'center', gap: '25px' }}>
            <Link 
              href="/" 
              className="back-home-btn"
              style={{ color: 'white', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '2px', fontSize: '0.9rem', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '8px', transition: 'color 0.3s' }}
            >
              <i className="fas fa-chevron-left"></i>Back
            </Link>
            <Link href="/" className="logo">
              <img src="/images/icons/logo.png" alt="Mystique Boutique" className="brand-logo" />
            </Link>
          </div>
          <div className="header-right">
            <p className="uppercase font-body" style={{ fontSize: '0.8rem', letterSpacing: '2px', color: 'white', margin: 0 }}>
              Shopping Bag
            </p>
          </div>
        </div>
      </header>
    );
  }



  // 4. Default Storefront Header
  return (
    <>
      {/* Announcement Bar */}
      <div className="announcement-bar">
        <div className="container">
          <div className="announcement-content">
            <span><i className="fas fa-truck"></i> Free Shipping Above ₹2999</span>
            <span><i className="fas fa-shield-alt"></i> Secure Payments</span>
            <span><i className="fas fa-headset"></i> Support: support@mystique.com</span>
          </div>
        </div>
      </div>

      <header className={`main-header ${isScrolled ? 'scrolled' : ''}`} id="header">
        <div className="container header-container">
          {/* Left: Logo */}
          <div className="header-left">
            <Link href="/" className="logo">
              <img src="/images/icons/logo.png" alt="Mystique Boutique Logo" className="brand-logo" />
            </Link>
          </div>

          {/* Center: Navigation */}
          <div className="header-center">
            <nav className="main-nav">
              <ul className="nav-links">
                <li><Link href="/">Home</Link></li>
                <li className="has-mega">
                  <Link href="/category?type=saree">Sarees</Link>
                  <div className="mega-menu">
                    <div className="container mega-container">
                      <div className="mega-column">
                        <h3>By Fabric</h3>
                        <ul>
                          <li><Link href="/category?type=saree&material=Silk">Pure Silk</Link></li>
                          <li><Link href="/category?type=saree&material=Cotton">Pure Cotton</Link></li>
                          <li><Link href="/category?type=saree&material=Banarasi">Banarasi</Link></li>
                          <li><Link href="/category?type=saree&material=Linen">Linen</Link></li>
                          <li><Link href="/category?type=saree&material=Tussar">Tussar Silk</Link></li>
                        </ul>
                      </div>
                      <div className="mega-column">
                        <h3>Special Weaves</h3>
                        <ul>
                          <li><Link href="/category?type=saree&material=Mangalagiri Silk">Mangalagiri Silk</Link></li>
                          <li><Link href="/category?type=saree&material=Mangalagiri Cotton">Mangalagiri Cotton</Link></li>
                          <li><Link href="/category?type=saree&material=Kalamkari Silk">Kalamkari Silk</Link></li>
                          <li><Link href="/category?type=saree&material=Kalamkari Cotton">Kalamkari Cotton</Link></li>
                          <li><Link href="/category?type=saree&material=Tissue">Tissue Saree</Link></li>
                          <li><Link href="/category?type=saree&material=Kota">Kota Doria</Link></li>
                        </ul>
                      </div>
                      <div className="mega-column">
                        <div className="mega-promo">
                          <img src="/images/products/banarasi_blue_17_0.jpeg" alt="Royal Collection" />
                          <div>
                            <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.1rem', marginBottom: '10px', color: 'var(--primary-green)' }}>The Royal Loom</h4>
                            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '15px', lineHeight: '1.4' }}>Explore handcrafted luxury sarees curated from traditional weavers across India.</p>
                            <Link href="/category?type=saree" className="btn btn-outline" style={{ padding: '8px 16px', fontSize: '0.75rem' }}>View All</Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
                <li className="has-mega">
                  <Link href="/category?type=jewellery">Jewellery</Link>
                  <div className="mega-menu">
                    <div className="container mega-container">
                      <div className="mega-column">
                        <h3>By Style</h3>
                        <ul>
                          <li><Link href="/category?type=jewellery&material=Antique">Antique Jewellery</Link></li>
                          <li><Link href="/category?type=jewellery&material=Temple">Temple Collection</Link></li>
                        </ul>
                      </div>
                      <div className="mega-column">
                        <h3>By Category</h3>
                        <ul>
                          <li><Link href="/category?type=jewellery&material=Necklace">Necklaces</Link></li>
                          <li><Link href="/category?type=jewellery&material=Bangles">Bangles & Cuffs</Link></li>
                        </ul>
                      </div>
                      <div className="mega-column">
                        <div className="mega-promo">
                          <img src="/images/products/j.jpeg" alt="Royal Jewels" />
                          <div>
                            <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.1rem', marginBottom: '10px', color: 'var(--primary-green)' }}>Heritage Jewels</h4>
                            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '15px', lineHeight: '1.4' }}>Finest handcrafted designs of gold, antique pearls, and temple accents.</p>
                            <Link href="/category?type=jewellery" className="btn btn-outline" style={{ padding: '8px 16px', fontSize: '0.75rem' }}>View All</Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
                <li><Link href="/about">Our Story</Link></li>
                <li><Link href="/contact">Contact</Link></li>
              </ul>
            </nav>
          </div>

          {/* Right: Search & Icons */}
          <div className="header-right">
            <form onSubmit={handleSearchSubmit} className="search-container">
              <input 
                type="text" 
                id="search-input" 
                placeholder="Search..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <i className="fas fa-search" onClick={handleSearchSubmit}></i>
            </form>
            
            <Link href="/wishlist" className="header-icon">
              <i className="far fa-heart"></i>
              <span className="count" id="wishlist-count">{wishlistCount}</span>
            </Link>
            
            <Link href="/cart" className="header-icon">
              <i className="fas fa-shopping-bag"></i>
              <span className="count" id="cart-count">{cartCount}</span>
            </Link>

            {user ? (
              <div className="flex items-center gap-3 ml-2 group relative">
                <Link href="/profile" className="header-icon flex items-center gap-1">
                  <i className="far fa-user text-accent-gold"></i>
                  <span className="text-[10px] uppercase tracking-wider font-semibold max-w-[80px] truncate hidden md:inline text-white">
                    {user.name.split(' ')[0]}
                  </span>
                </Link>
                <div className="absolute right-0 top-full pt-2 hidden group-hover:block z-50">
                  <div className="bg-primary-green border border-border-color shadow-lg py-2 rounded min-w-[150px]">
                    {user.role === 'admin' && (
                      <Link href="/admin" className="block px-4 py-2 text-xs text-white hover:bg-deep-olive hover:text-accent-gold transition-colors font-semibold">
                        Admin Panel
                      </Link>
                    )}
                    <Link href="/profile" className="block px-4 py-2 text-xs text-white hover:bg-deep-olive hover:text-accent-gold transition-colors font-semibold">
                      My Profile
                    </Link>
                    <button 
                      onClick={logout} 
                      className="w-full text-left block px-4 py-2 text-xs text-white hover:bg-deep-olive hover:text-accent-gold transition-colors font-semibold border-t border-white/5"
                    >
                      Logout
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <Link href="/login" className="header-icon ml-1"><i className="far fa-user"></i></Link>
            )}
          </div>
        </div>
      </header>
    </>
  );
}
