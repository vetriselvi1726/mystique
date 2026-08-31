'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';

export default function AboutPage() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [activePanel, setActivePanel] = useState(0);
  const sectionRef = useRef(null);

  const slides = [
    {
      num: '01 / Our Roots',
      title: 'Where Every Thread Tells a Story',
      desc: 'Mystique Boutique was born from a passion for preserving the timeless artistry of Indian heritage. We believe that a saree is not just a garment, but a canvas of culture, and jewellery is more than an accessory—it is a piece of soul.',
      image: '/images/products/banarasi_blue_17_0.jpeg'
    },
    {
      num: '02 / Sourcing',
      title: 'Artisanal Masterpieces',
      desc: 'Our curation process is intimate. We travel directly to the heart of weaver clusters and remote artisanal villages to handpick textures, patterns, and designs that resonate with the modern woman who values tradition.',
      image: '/images/products/WhatsApp Image 2026-06-26 at 19.45.11.jpeg'
    },
    {
      num: '03 / Legacy',
      title: 'Timeless Silks & Gold',
      desc: 'From the intricate threads of Banarasi silk to the divine symmetry of Kanchipuram weaves, our selections showcase authentic materials crafted by hand to last generations as cherished heirlooms.',
      image: '/images/products/WhatsApp Image 2026-06-26 at 19.45.12.jpeg'
    },
    {
      num: '04 / Curation',
      title: 'Heritage Jewelry',
      desc: 'Each necklace, choker, and temple accent in our collection is selected to coordinate perfectly with our luxury silks, completing your look with absolute elegance and royal sophistication.',
      image: '/images/products/j.jpeg'
    }
  ];

  const panels = [
    {
      num: '01',
      title: 'The Heritage Salon',
      desc: 'Step into our flagship boutique designed to emulate the royal luxury of heritage palaces. A space where modern Indian fashion meets centuries of weaving tradition in a breathtaking architectural setting.',
      image: '/images/products/banarasi_softy_5_0.jpeg'
    },
    {
      num: '02',
      title: 'The Garden Pavilion',
      desc: 'Designed for immersive luxury shopping. Surrounded by traditional Indian architectural arches and lush flora, a sanctuary where elegance is curated, and styling consultations are hosted.',
      image: '/images/products/WhatsApp Image 2026-06-26 at 19.45.16.jpeg'
    }
  ];

  // Scroll-triggered slideshow (instead of auto transition)
  useEffect(() => {
    // 1. Mobile view: Auto transition slideshow
    let interval;
    if (window.innerWidth < 992) {
      interval = setInterval(() => {
        setActiveSlide(prev => (prev + 1) % slides.length);
      }, 5000);
    }

    // 2. Desktop view: Scroll-triggered scrub
    const handleScroll = () => {
      if (window.innerWidth >= 992) {
        if (!sectionRef.current) return;
        const rect = sectionRef.current.getBoundingClientRect();
        const top = rect.top;
        const height = rect.height;
        const viewportHeight = window.innerHeight;

        const totalScrollable = height - viewportHeight;
        const currentScroll = -top;

        if (currentScroll >= 0 && currentScroll <= totalScrollable) {
          const ratio = currentScroll / totalScrollable;
          const slideIndex = Math.min(3, Math.floor(ratio * 4));
          setActiveSlide(slideIndex);
        } else if (currentScroll < 0) {
          setActiveSlide(0);
        } else {
          setActiveSlide(3);
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (interval) clearInterval(interval);
    };
  }, [slides.length]);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `
        .about-hero {
            height: 100vh;
            background: linear-gradient(rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0.3)), url('/images/banners/about hero.png');
            background-size: cover;
            background-position: center;
            display: flex;
            align-items: flex-end;
            justify-content: flex-end;
            color: white;
            position: relative;
            padding-bottom: 80px;
            padding-right: 80px;
        }

        .back-home-btn:hover {
            color: var(--accent-gold) !important;
        }

        .wall-logo {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            opacity: 0.15;
            width: 500px;
            pointer-events: none;
        }

        .philosophy-grid {
            display: grid;
            grid-template-columns: 1.2fr 0.8fr;
            gap: 80px;
            align-items: center;
        }

        /* Accordion Spaces Section */
        .heritage-spaces-section {
            padding: 120px 0;
            background-color: var(--primary-green);
            color: white;
        }

        .spaces-header {
            margin-bottom: 60px;
        }

        .spaces-header h2 {
            font-size: 3.5rem;
            color: var(--accent-gold);
        }

        .accordion-spaces-container {
            display: flex;
            width: 100%;
            height: 600px;
            gap: 15px;
            margin-top: 20px;
        }

        .space-panel {
            position: relative;
            flex: 1;
            height: 100%;
            border-radius: 20px;
            overflow: hidden;
            cursor: pointer;
            transition: all 0.8s cubic-bezier(0.25, 1, 0.3, 1);
            display: flex;
            align-items: flex-end;
            padding: 40px;
        }

        .space-panel.active {
            flex: 3;
        }

        .panel-bg {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background-size: cover;
            background-position: center;
            transition: transform 1.2s cubic-bezier(0.25, 1, 0.3, 1);
        }

        .space-panel:hover .panel-bg {
            transform: scale(1.05);
        }

        .panel-overlay {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: linear-gradient(to top, rgba(0, 0, 0, 0.85) 0%, rgba(0, 0, 0, 0.3) 50%, rgba(0, 0, 0, 0.4) 100%);
            transition: opacity 0.8s ease;
        }

        .panel-content {
            position: relative;
            z-index: 2;
            color: white;
            max-width: 500px;
        }

        .panel-number {
            font-family: var(--font-heading);
            font-size: 1.5rem;
            color: var(--accent-gold);
            display: block;
            margin-bottom: 10px;
            font-weight: 600;
        }

        .panel-content h3 {
            font-family: var(--font-heading);
            font-size: 2.2rem;
            margin-bottom: 15px;
            white-space: nowrap;
            text-shadow: 0 2px 5px rgba(0, 0, 0, 0.3);
        }

        .panel-content p {
            font-family: var(--font-body);
            font-size: 1rem;
            line-height: 1.6;
            color: rgba(255, 255, 255, 0.85);
            margin-bottom: 25px;
            opacity: 0;
            transform: translateY(20px);
            transition: all 0.6s cubic-bezier(0.25, 1, 0.3, 1) 0.1s;
            height: 0;
            overflow: hidden;
        }

        .panel-content .btn {
            opacity: 0;
            transform: translateY(20px);
            transition: all 0.6s cubic-bezier(0.25, 1, 0.3, 1) 0.2s;
            pointer-events: none;
            padding: 10px 24px;
            font-size: 0.85rem;
            border-color: white;
            color: white;
        }

        .panel-content .btn:hover {
            background: white;
            color: var(--primary-green);
        }

        /* Active panel states */
        .space-panel.active .panel-content p {
            opacity: 1;
            transform: translateY(0);
            height: auto;
            margin-top: 10px;
        }

        .space-panel.active .panel-content .btn {
            opacity: 1;
            transform: translateY(0);
            pointer-events: auto;
        }

        @media (max-width: 992px) {
            .accordion-spaces-container {
                height: 500px;
            }

            .panel-content h3 {
                font-size: 1.8rem;
            }
        }

        @media (max-width: 768px) {
            .accordion-spaces-container {
                flex-direction: column;
                height: auto;
                gap: 20px;
            }

            .space-panel {
                height: 300px;
                flex: none;
                width: 100%;
            }

            .space-panel.active {
                flex: none;
            }

            .panel-content p {
                opacity: 1;
                transform: translateY(0);
                height: auto;
            }

            .panel-content .btn {
                opacity: 1;
                transform: translateY(0);
                pointer-events: auto;
            }
        }

        /* Heritage Scroll Slider Section */
        .heritage-slider-section {
            position: relative;
            width: 100%;
            height: 300vh; /* scrollable distance for 4 slides */
            background-color: var(--bg-cream);
            color: var(--text-primary);
            border-bottom: 1px solid var(--border-color);
        }

        .heritage-slider-container {
            display: grid;
            grid-template-columns: 1.15fr 0.85fr;
            width: 100%;
            height: 100vh;
            position: sticky;
            top: 0;
            max-width: var(--container-width);
            margin: 0 auto;
            padding: 80px 40px 0 40px;
            align-items: center;
            gap: 80px;
            box-sizing: border-box;
        }

        .slider-text-panel {
            position: relative;
            height: 400px;
            display: flex;
            align-items: center;
        }

        .slider-text-wrapper {
            position: relative;
            width: 100%;
            height: 100%;
        }

        .slide-text-item {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            opacity: 0;
            transform: translateY(40px);
            display: flex;
            flex-direction: column;
            justify-content: center;
            transition: opacity 0.8s ease-in-out, transform 0.8s ease-in-out;
        }

        .slide-text-item.active {
            opacity: 1;
            transform: translateY(0);
        }

        .slide-text-item h5 {
            font-size: 0.9rem;
            letter-spacing: 3px;
            margin-bottom: 20px;
            color: var(--accent-gold);
            font-family: var(--font-body);
            font-weight: 600;
        }

        .slide-text-item h2 {
            font-size: 3.2rem;
            color: var(--primary-green);
            margin-bottom: 25px;
            line-height: 1.2;
            font-family: var(--font-heading);
        }

        .slide-text-item p {
            font-size: 1.15rem;
            line-height: 1.9;
            color: var(--text-secondary);
            font-family: var(--font-body);
        }

        .slider-image-panel {
            position: relative;
            height: 550px;
            border-radius: 20px;
            overflow: hidden;
            box-shadow: 25px 25px 0 var(--accent-gold);
            border: 1px solid var(--border-color);
        }

        .slider-image-wrapper {
            position: relative;
            width: 100%;
            height: 100%;
        }

        .slide-image-item {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            opacity: 0;
            transform: scale(1.15);
            transition: opacity 0.8s ease-in-out, transform 0.8s ease-in-out;
        }

        .slide-image-item.active {
            opacity: 1;
            transform: scale(1);
        }

        .slide-image-item img {
            width: 100%;
            height: 100%;
            object-fit: cover;
        }

        @media (max-width: 992px) {
            .heritage-slider-section {
                height: auto;
                padding: 100px 0 60px 0;
            }

            .heritage-slider-container {
                grid-template-columns: 1fr;
                gap: 50px;
                padding: 40px 20px;
            }

            .slider-text-panel {
                height: auto;
                min-height: 320px;
            }

            .slider-image-panel {
                height: 400px;
                box-shadow: 15px 15px 0 var(--accent-gold);
            }

            .slide-text-item h2 {
                font-size: 2.2rem;
            }

            .slide-text-item p {
                font-size: 1.05rem;
            }
        }
      `}} />

      {/* Hero Section */}
      <section className="about-hero">
        <Link href="/" className="back-home-btn" style={{ position: 'absolute', top: '40px', left: '40px', color: 'white', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '2px', fontSize: '0.9rem', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '8px', zIndex: 10, transition: 'color 0.3s' }}>
          <i className="fas fa-chevron-left"></i> Return To Home
        </Link>
        <Link href="/" className="exit-btn" style={{ position: 'absolute', top: '40px', right: '40px', color: 'white', fontSize: '1.5rem', transition: '0.3s', zIndex: 10 }}>
          <i className="fas fa-times"></i>
        </Link>
        <div className="hero-text-right" style={{ textAlign: 'right' }}>
          <h1 style={{ color: 'white', fontSize: '5rem', lineHeight: 1.1, marginBottom: '10px' }}>welcome</h1>
          <p className="uppercase text-gold" style={{ letterSpacing: '5px', fontWeight: 600 }}>EST. 2024</p>
        </div>
      </section>

      {/* Heritage Scroll Slider Section */}
      <section ref={sectionRef} className="heritage-slider-section">
        <div className="heritage-slider-container">
          {/* Left: Text Slides */}
          <div className="slider-text-panel">
            <div className="slider-text-wrapper">
              {slides.map((slide, i) => (
                <div 
                  key={i} 
                  className={`slide-text-item ${i === activeSlide ? 'active' : ''}`}
                >
                  <h5>{slide.num}</h5>
                  <h2>{slide.title}</h2>
                  <p>{slide.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Image Slides */}
          <div className="slider-image-panel">
            <div className="slider-image-wrapper">
              {slides.map((slide, i) => (
                <div 
                  key={i} 
                  className={`slide-image-item ${i === activeSlide ? 'active' : ''}`}
                >
                  <img src={slide.image} alt={slide.title} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Heritage Spaces Section (Interactive Accordion) */}
      <section className="heritage-spaces-section">
        <div className="container">
          <div className="spaces-header">
            <h2 className="text-center">Visit Our Store</h2>
          </div>

          <div className="accordion-spaces-container">
            {panels.map((panel, i) => (
              <div 
                key={i} 
                className={`space-panel ${i === activePanel ? 'active' : ''}`}
                onMouseEnter={() => setActivePanel(i)}
              >
                <div 
                  className="panel-bg" 
                  style={{ backgroundImage: `url('${panel.image}')` }}
                ></div>
                <div className="panel-overlay"></div>
                <div className="panel-content">
                  <span className="panel-number">{panel.num}</span>
                  <h3>{panel.title}</h3>
                  <p>{panel.desc}</p>
                  <Link href="/category" className="btn btn-outline">
                    Explore space
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
