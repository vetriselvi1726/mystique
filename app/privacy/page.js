'use client';

import React from 'react';
import Link from 'next/link';

export default function PrivacyPolicyPage() {
  const sections = [
    {
      title: '1. Information We Collect',
      content: [
        'To facilitate your luxury shopping journey, we collect certain personal identification information that you voluntarily provide to us when registering, placing an order, or interacting with our digital concierge.',
        'This information includes, but is not limited to: your name, billing and shipping addresses, email address, telephone numbers, payment processing details, and measurements for custom styling commissions.'
      ]
    },
    {
      title: '2. How We Use Your Information',
      content: [
        'We process your personal information to fulfill our luxury service obligations to you. This includes executing orders, processing secure payments, arranging insured shipments, and custom-tailoring blouses.',
        'We also utilize your information to customize your experience in our Heritage Salon, communicate with you regarding order statuses, respond to restock notification requests, and, with your consent, send curated newsletters.'
      ]
    },
    {
      title: '3. Data Storage & Third-Party Sharing',
      content: [
        'Your security is paramount. We partner with reliable payment processors and cloud storage platforms (including Supabase, running inside secure PostgreSQL database networks) to ensure your credentials, profile data, and purchase history are kept fully encrypted.',
        'We do not sell, rent, or trade your personal data. We only share essential details with third-party logistics partners (such as courier networks for delivery) and technology services required to operate this storefront.'
      ]
    },
    {
      title: '4. Cookies & Personalization',
      content: [
        'We utilize cookies to remember your bag selections, active sign-in sessions, and boutique preferences. This allows you to navigate the collection seamlessly without losing your progress.',
        'You can manage or disable cookies through your browser settings, though doing so might affect certain personalized features of this online store.'
      ]
    },
    {
      title: '5. Your Rights & Contacts',
      content: [
        'You retain full control over your data. You may review, modify, or request the deletion of your account and personal details at any time by visiting your profile page or reaching out directly.',
        'For privacy concerns or query inquiries, please contact our privacy compliance department at compliance@mystique.com or write to our support concierge at support@mystique.com.'
      ]
    }
  ];

  return (
    <main className="container section-padding" style={{ maxWidth: '800px', margin: '0 auto' }}>
      {/* Page Header */}
      <div className="section-header" style={{ textAlign: 'center', marginBottom: '50px' }}>
        <h2 style={{ fontFamily: 'var(--font-heading)', color: 'var(--primary-green)', fontSize: '2.5rem' }}>Privacy Policy</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Last updated: June 30, 2026</p>
      </div>

      {/* Intro Text */}
      <div style={{ marginBottom: '40px', lineHeight: '1.8', color: 'var(--text-primary)', fontSize: '1.05rem' }}>
        <p>
          At Mystique Boutique, we curate elegance not just in our threads, but in how we care for your personal details. This Privacy Policy details how we collect, store, utilize, and protect your information when you interact with our online store and digital concierge services.
        </p>
      </div>

      {/* Sections list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '35px', marginBottom: '50px' }}>
        {sections.map((sec, idx) => (
          <div key={idx} style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '30px' }}>
            <h3 
              style={{ 
                fontFamily: 'var(--font-heading)', 
                color: 'var(--primary-green)', 
                fontSize: '1.4rem', 
                marginBottom: '15px',
                fontWeight: '600'
              }}
            >
              {sec.title}
            </h3>
            {sec.content.map((p, pIdx) => (
              <p 
                key={pIdx} 
                style={{ 
                  color: 'var(--text-secondary)', 
                  fontSize: '0.98rem', 
                  lineHeight: '1.8', 
                  marginBottom: pIdx === sec.content.length - 1 ? 0 : '15px' 
                }}
              >
                {p}
              </p>
            ))}
          </div>
        ))}
      </div>

      {/* Summary note */}
      <div 
        className="glass" 
        style={{ 
          padding: '30px', 
          border: '1px solid var(--border-color)', 
          borderRadius: '8px', 
          textAlign: 'center',
          color: 'var(--text-secondary)',
          fontSize: '0.9rem'
        }}
      >
        <p style={{ margin: 0 }}>
          By continuing to explore and purchase from Mystique Boutique, you agree to the practices outlined in this policy. If you have questions, please reach out to us at <Link href="/contact" style={{ color: 'var(--accent-gold)', textDecoration: 'underline', fontWeight: 600 }}>our contact page</Link>.
        </p>
      </div>
    </main>
  );
}
