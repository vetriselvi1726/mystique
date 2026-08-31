'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import ProductCard from '../components/ProductCard';

export default function HomeClient({ initialProducts }) {
  const [activeSlide, setActiveSlide] = useState(0);
  const router = useRouter();

  const slides = [
    {
      image: '/images/banners/hero-model.png',
      title: 'A Reflection \nof Her Grace',
      tag: 'Collection 2024',
      desc: 'Inspired by tradition and refined for today, our collections embody sophistication in every detail. Discover sarees and jewellery that become part of your story.',
      primaryBtn: 'Shop Sarees',
      primaryLink: '/category?type=saree',
      secBtn: 'Shop Jewellery',
      secLink: '/category?type=jewellery'
    },
    {
      image: '/images/products/banarasi_blue_17_0.jpeg',
      title: 'Heritage Woven \nin Pure Silk',
      tag: 'The Royal Loom',
      desc: 'Meticulously handcrafted by master weavers. Intricate zari borders and rich motifs that capture the soul of Indian luxury heritage.',
      primaryBtn: 'Explore Silk',
      primaryLink: '/category?type=saree&material=Silk',
      secBtn: 'View All',
      secLink: '/category'
    },
    {
      image: '/images/products/j.jpeg',
      title: 'Divine Accents \nof Grandeur',
      tag: 'Temple Collection',
      desc: 'Ornate antique gold necklaces, bangles, and waistbands carrying traditional South Indian craftsmanship from medieval temple motifs.',
      primaryBtn: 'Browse Jewellery',
      primaryLink: '/category?type=jewellery',
      secBtn: 'View New Arrivals',
      secLink: '/category?search=New'
    }
  ];

  // Auto slide effect
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveSlide(prev => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [slides.length]);

  return (
    <div>
      {/* Hero Section */}
      <section className="hero-slider" id="hero">
        {slides.map((slide, index) => (
          <div 
            key={index} 
            className={`hero-slide ${index === activeSlide ? 'active' : ''}`}
            style={{ 
              opacity: index === activeSlide ? 1 : 0,
              visibility: index === activeSlide ? 'visible' : 'hidden',
              transition: 'opacity 1s ease-in-out, visibility 1s ease-in-out',
              position: index === activeSlide ? 'relative' : 'absolute',
              inset: 0,
              width: '100%',
              height: '100%'
            }}
          >
            <div 
              className="hero-image ken-burns" 
              style={{ backgroundImage: `url('${slide.image}')` }}
            ></div>
            <div className="hero-overlay"></div>
            <div className="container hero-content">
              <h5 className="animate-fade-up" style={{ animationDelay: '0.2s' }}>{slide.tag}</h5>
              <h1 className="animate-fade-up" style={{ animationDelay: '0.4s', whitespace: 'pre-line' }}>{slide.title}</h1>
              <p className="animate-fade-up" style={{ animationDelay: '0.6s' }}>{slide.desc}</p>
              <div className="hero-actions animate-fade-up" style={{ animationDelay: '0.8s' }}>
                <Link href={slide.primaryLink} className="btn btn-primary">
                  {slide.primaryBtn}
                </Link>
                <Link href={slide.secLink} className="btn btn-outline" style={{ color: 'white', borderColor: 'white' }}>
                  {slide.secBtn}
                </Link>
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* Featured Collections */}
      <section className="featured-collections section-padding">
        <div className="container">
          <div className="section-header" style={{ marginBottom: '80px' }}>
            <p className="uppercase text-gold">Curation</p>
            <h2>Exquisite Collections</h2>
          </div>
          <div className="collection-grid">
            <div 
              className="collection-item"
              onClick={() => router.push('/category?type=saree')}
            >
              <img src="/images/products/banarasi_blue_17_0.jpeg" alt="Sarees" />
              <div className="collection-overlay">
                <h3>Royal Sarees</h3>
                <span className="btn-link">Explore</span>
              </div>
            </div>
            <div 
              className="collection-item"
              onClick={() => router.push('/category?type=jewellery')}
            >
              <img src="/images/products/j.jpeg" alt="Jewellery" />
              <div className="collection-overlay">
                <h3>Heritage Jewellery</h3>
                <span className="btn-link">Explore</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Products Section */}
      <section className="trending-products section-padding">
        <div className="container">
          <div className="section-header" style={{ marginBottom: '80px' }}>
            <p className="uppercase text-gold">Latest</p>
            <h2>Trending Now</h2>
          </div>
          <div className="product-grid">
            {initialProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          <div className="text-center mt-60">
            <Link href="/category" className="btn btn-outline">
              View All Products
            </Link>
          </div>
        </div>
      </section>

      {/* Luxury Story */}
      <section className="brand-story section-padding glass">
        <div className="container grid-2">
          <div className="story-image">
            <img 
              src="https://images.unsplash.com/photo-1621112904887-419379ce6824?auto=format&fit=crop&q=80&w=800" 
              alt="Craftsmanship" 
            />
          </div>
          <div className="story-content">
            <p className="uppercase text-gold">Legacy</p>
            <h2>Where Tradition Meets Modernity</h2>
            <p>
              At Mystique Boutique, we believe every weave tells a story. Our collection is a tribute to the artisans who have kept the flame of Indian craftsmanship alive for generations.
            </p>
            <p>
              From the intricate threads of Banarasi silk to the divine symmetry of Temple jewellery, we bring you pieces that are more than just fashion—they are heirlooms.
            </p>
            <Link href="/about" className="btn btn-primary mt-30">
              Our Journey
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
