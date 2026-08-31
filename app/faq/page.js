'use client';

import React, { useState } from 'react';
import Link from 'next/link';

export default function FAQPage() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [openIndex, setOpenIndex] = useState(null);

  const categories = [
    { id: 'all', label: 'All Questions' },
    { id: 'products', label: 'Products & Customization' },
    { id: 'shipping', label: 'Shipping & Delivery' },
    { id: 'orders', label: 'Orders & Payments' },
    { id: 'care', label: 'Care & Authenticity' }
  ];

  const faqs = [
    {
      category: 'shipping',
      question: 'Do you ship internationally?',
      answer: 'Currently, we do not ship internationally. We only deliver within India at this time, but we hope to start worldwide shipping in the near future.'
    },
    {
      category: 'shipping',
      question: 'What are your delivery times and shipping costs?',
      answer: 'We do not provide complimentary standard shipping across India. However, we do offer free standard shipping on all orders above ₹2,999. For orders under ₹2,999, standard shipping charges apply and are calculated at checkout.'
    },
    {
      category: 'shipping',
      question: 'What is the difference between standard and express delivery?',
      answer: 'Standard delivery usually takes 7 to 10 business days for delivery. For urgent orders, you can opt for Express delivery at checkout for an additional fee, which guarantees delivery within 3 to 5 business days to major cities across India.'
    },
    {
      category: 'shipping',
      question: 'What is your return and exchange policy?',
      answer: 'We accept returns and exchanges on standard unused products within 7 days of delivery. The product must remain in its original packaging with all tags, including the security tag, intact. Please note that custom-tailored blouses or custom-made sarees are non-returnable.'
    },
    {
      category: 'products',
      question: 'Are your products sourced directly from handcrafted weavers?',
      answer: 'Yes, all our sarees and textile products are sourced directly from skilled, traditional handcrafted weavers and artisan clusters across India. By bypassing middlemen, we help ensure fair wages and support the preservation of ancient weaving techniques.'
    },
    {
      category: 'products',
      question: 'How do handcrafted items differ from mass-produced ones?',
      answer: 'Each handcrafted saree or accessory is individually made by traditional weavers. Due to this manual process, minor variations in weave patterns, texture, and color may occur. These are not defects but beautiful, unique markers of authentic artisan craftsmanship.'
    },
    {
      category: 'orders',
      question: 'How do I place an order?',
      answer: 'To place an order, browse our collection, add selected sarees or jewellery to your bag, and click checkout. You will need to create a secure account or sign in to complete payment and place the order.'
    },
    {
      category: 'orders',
      question: 'What payment methods do you accept?',
      answer: 'We accept all major credit and debit cards (Visa, MasterCard, American Express), Net Banking, UPI, and major digital wallets. All transactions are securely processed through state-of-the-art encryption methods.'
    },
  ];

  const filteredFaqs = activeCategory === 'all'
    ? faqs
    : faqs.filter(faq => faq.category === activeCategory);

  const toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <main className="container section-padding" style={{ maxWidth: '900px', margin: '0 auto' }}>
      {/* Page Header */}
      <div className="section-header" style={{ textAlign: 'center', marginBottom: '50px' }}>
        <h2 style={{ fontFamily: 'var(--font-heading)', color: 'var(--primary-green)', fontSize: '2.5rem' }}>Frequently Asked Questions</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Find answers to common inquiries about our collections, customized tailoring, shipping, and boutique policies.</p>
      </div>

      {/* Category Tabs */}
      <div 
        style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          gap: '10px', 
          marginBottom: '40px', 
          flexWrap: 'wrap',
          borderBottom: '1px solid var(--border-color)',
          paddingBottom: '20px'
        }}
      >
        {categories.map(cat => (
          <button
            key={cat.id}
            onClick={() => {
              setActiveCategory(cat.id);
              setOpenIndex(null);
            }}
            className={`btn ${activeCategory === cat.id ? 'btn-gold' : 'btn-outline'}`}
            style={{ 
              padding: '8px 18px', 
              fontSize: '0.8rem', 
              textTransform: 'uppercase', 
              letterSpacing: '1px',
              cursor: 'pointer'
            }}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* FAQs Accordion */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        {filteredFaqs.map((faq, index) => {
          const isOpen = openIndex === index;
          return (
            <div 
              key={index}
              style={{
                border: '1px solid var(--border-color)',
                background: 'white',
                borderRadius: '8px',
                overflow: 'hidden',
                transition: 'all 0.3s ease'
              }}
            >
              {/* Question Header */}
              <button
                onClick={() => toggleFAQ(index)}
                style={{
                  width: '100%',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '20px 24px',
                  background: 'transparent',
                  border: 'none',
                  textAlign: 'left',
                  cursor: 'pointer',
                  outline: 'none'
                }}
              >
                <span 
                  style={{ 
                    fontFamily: 'var(--font-heading)', 
                    fontSize: '1.1rem', 
                    color: isOpen ? 'var(--accent-gold)' : 'var(--primary-green)',
                    fontWeight: '600',
                    transition: 'color 0.3s ease'
                  }}
                >
                  {faq.question}
                </span>
                <i 
                  className={`fas ${isOpen ? 'fa-minus' : 'fa-plus'}`}
                  style={{ 
                    color: isOpen ? 'var(--accent-gold)' : 'var(--text-secondary)',
                    fontSize: '0.9rem',
                    transition: 'transform 0.3s ease'
                  }}
                ></i>
              </button>

              {/* Answer Body */}
              <div
                style={{
                  maxHeight: isOpen ? '300px' : '0',
                  opacity: isOpen ? '1' : '0',
                  overflow: 'hidden',
                  transition: 'all 0.3s cubic-bezier(0.25, 1, 0.3, 1)',
                  padding: isOpen ? '0 24px 20px 24px' : '0 24px'
                }}
              >
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.7', margin: 0 }}>
                  {faq.answer}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Support CTA */}
      <div 
        className="glass" 
        style={{ 
          marginTop: '60px', 
          padding: '40px', 
          textAlign: 'center', 
          border: '1px solid var(--border-color)',
          borderRadius: '12px'
        }}
      >
        <h4 style={{ fontFamily: 'var(--font-heading)', color: 'var(--primary-green)', fontSize: '1.4rem', marginBottom: '10px' }}>Still Have Questions?</h4>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: '20px' }}>
          Our customer support concierge is ready to assist you. Get in touch with us anytime.
        </p>
        <Link href="/contact" className="btn btn-gold">
          Contact Concierge
        </Link>
      </div>
    </main>
  );
}
