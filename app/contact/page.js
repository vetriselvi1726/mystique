'use client';

import React, { useState } from 'react';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState({ loading: false, success: null, message: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setStatus({ loading: false, success: false, message: 'Please fill in all fields.' });
      return;
    }

    setStatus({ loading: true, success: null, message: '' });

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setStatus({ 
          loading: false, 
          success: true, 
          message: 'Thank you! Your inquiry has been sent successfully.' 
        });
        setName('');
        setEmail('');
        setMessage('');
      } else {
        setStatus({ 
          loading: false, 
          success: false, 
          message: data.error || 'Failed to send inquiry. Please try again.' 
        });
      }
    } catch (err) {
      console.error(err);
      setStatus({ 
        loading: false, 
        success: false, 
        message: 'A network error occurred. Please try again.' 
      });
    }
  };

  return (
    <main className="container section-padding">
      {/* Header */}
      <div className="section-header">
        <h2>Contact Us</h2>
        <p>We are here to assist your luxury journey. Experience the boutique in person or reach out digitally.</p>
      </div>

      {/* Status Alert */}
      {status.message && (
        <div 
          style={{
            maxWidth: '600px',
            margin: '0 auto 30px',
            padding: '15px',
            borderRadius: '6px',
            textAlign: 'center',
            fontSize: '0.85rem',
            border: status.success ? '1px solid #b2f5ea' : '1px solid #fed7d7',
            background: status.success ? '#e6fffa' : '#fff5f5',
            color: status.success ? '#14b8a6' : '#e53e3e',
            fontWeight: '600'
          }}
        >
          {status.message}
        </div>
      )}

      {/* Grid 2 Column Content */}
      <div className="grid-2">
        <div data-reveal="left">
          <div 
            className="map-container"
            style={{ borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--border-color)', boxShadow: '0 10px 30px rgba(0,0,0,0.05)' }}
          >
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3894.635116172953!2d80.13525528195316!3d12.540314492587239!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a53aba90711eae7%3A0x88639786f75e5200!2sBoss%20Bhaskaran%20Nursery!5e0!3m2!1sen!2sin!4v1782744793890!5m2!1sen!2sin"
              width="600" 
              height="450" 
              style={{ border: 0, width: '100%', height: '400px', display: 'block' }}
              allowFullScreen="" 
              loading="lazy" 
              referrerPolicy="strict-origin-when-cross-origin"
            ></iframe>
          </div>
        </div>

        <div data-reveal="right">
          <form 
            onSubmit={handleSubmit}
            className="glass" 
            style={{ padding: '40px', border: '1px solid var(--border-color)' }}
          >
            <div style={{ marginBottom: '20px' }}>
              <input 
                type="text" 
                name="name" 
                placeholder="Name" 
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={status.loading}
                style={{ width: '100%', padding: '15px', border: '1px solid var(--border-color)', background: 'transparent' }}
              />
            </div>
            <div style={{ marginBottom: '20px' }}>
              <input 
                type="email" 
                name="email" 
                placeholder="Email" 
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={status.loading}
                style={{ width: '100%', padding: '15px', border: '1px solid var(--border-color)', background: 'transparent' }}
              />
            </div>
            <div style={{ marginBottom: '20px' }}>
              <textarea 
                name="message" 
                placeholder="How can we help you?" 
                required 
                rows="5"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                disabled={status.loading}
                style={{ width: '100%', padding: '15px', border: '1px solid var(--border-color)', background: 'transparent', resize: 'none' }}
              ></textarea>
            </div>
            <button type="submit" disabled={status.loading} className="btn btn-primary w-100">
              {status.loading ? 'Sending Inquiry...' : 'Send Inquiry'}
            </button>
          </form>
        </div>
      </div>

      {/* Boutique Contact Details Section */}
      <div className="mt-60" data-reveal="fade">
        <div 
          className="glass"
          style={{ padding: '45px 30px', border: '1px solid var(--border-color)', borderRadius: '16px', boxShadow: '0 15px 45px rgba(0,0,0,0.03)' }}
        >
          <h3
            style={{ fontFamily: 'var(--font-heading)', color: 'var(--primary-green)', textAlign: 'center', marginBottom: '40px', fontSize: '2rem', letterSpacing: '1px' }}
          >
            The Boutique
          </h3>
          <div
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '40px', textAlign: 'center' }}
          >
            {/* Detail 1: Address */}
            <div style={{ padding: '10px' }}>
              <div
                style={{ width: '50px', height: '50px', background: 'var(--primary-green)', color: 'white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyCenter: 'center', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', fontSize: '1.25rem', boxShadow: '0 5px 15px rgba(27,42,30,0.2)' }}
              >
                <i className="fas fa-map-marker-alt"></i>
              </div>
              <h4
                style={{ fontFamily: 'var(--font-heading)', color: 'var(--primary-green)', marginBottom: '10px', fontSize: '1.2rem', letterSpacing: '0.5px' }}
              >
                Address
              </h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.6' }}>
                No. 10B, ECR Road, Vengabakkam,<br />Tamil Nadu – 603102
              </p>
            </div>
            {/* Detail 2: Hours */}
            <div style={{ padding: '10px' }}>
              <div
                style={{ width: '50px', height: '50px', background: 'var(--primary-green)', color: 'white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyCenter: 'center', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', fontSize: '1.25rem', boxShadow: '0 5px 15px rgba(27,42,30,0.2)' }}
              >
                <i className="far fa-clock"></i>
              </div>
              <h4
                style={{ fontFamily: 'var(--font-heading)', color: 'var(--primary-green)', marginBottom: '10px', fontSize: '1.2rem', letterSpacing: '0.5px' }}
              >
                Hours
              </h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.6' }}>
                Everyday:<br />6:30 AM – 9:00 PM
              </p>
            </div>
            {/* Detail 3: Email */}
            <div style={{ padding: '10px' }}>
              <div
                style={{ width: '50px', height: '50px', background: 'var(--primary-green)', color: 'white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyCenter: 'center', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', fontSize: '1.25rem', boxShadow: '0 5px 15px rgba(27,42,30,0.2)' }}
              >
                <i className="far fa-envelope"></i>
              </div>
              <h4
                style={{ fontFamily: 'var(--font-heading)', color: 'var(--primary-green)', marginBottom: '10px', fontSize: '1.2rem', letterSpacing: '0.5px' }}
              >
                Email
              </h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.6' }}>
                <a 
                  href="mailto:support@mystique.com"
                  style={{ color: 'var(--text-main)', textDecoration: 'none', borderBottom: '1px solid var(--primary-green)', paddingBottom: '2px', transition: 'color 0.3s' }}
                >
                  support@mystique.com
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
