'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from './AppContext';

export default function ChatWidget() {
  const { user } = useApp();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  // Initialize messages with welcome message
  useEffect(() => {
    // If messages are empty, add initial concierge message
    if (messages.length === 0) {
      const welcomeText = user 
        ? `Namaste ${user.name}! Welcome to the Mystique Boutique Concierge. I can help you track your recent orders, explain our shipping policies, or guide you through our handcrafted collections. How may I assist you today?`
        : `Namaste! Welcome to the Mystique Boutique Concierge. How may I assist you today? You can log in to check your order details directly.`;
      
      setMessages([
        { id: 'welcome', role: 'assistant', content: welcomeText }
      ]);
    }
  }, [user]);

  // Autoscroll
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping]);

  const handleSendMessage = async (textToSend) => {
    const text = (textToSend || inputValue).trim();
    if (!text) return;

    if (!textToSend) {
      setInputValue('');
    }

    // Append user message
    const userMsg = { id: 'msg-' + Date.now(), role: 'user', content: text };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);

    // Show typing indicator
    setIsTyping(true);

    try {
      // Send chat request to API route
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: updatedMessages.map(m => ({
            role: m.role,
            content: m.content
          }))
        })
      });

      if (!res.ok) {
        throw new Error('Chat service error');
      }

      const data = await res.json();
      
      setIsTyping(false);

      if (data.success) {
        setMessages(prev => [
          ...prev, 
          { 
            id: 'reply-' + Date.now(), 
            role: 'assistant', 
            content: data.reply,
            isHandoff: data.handoffTriggered,
            email: data.email,
            phone: data.phone
          }
        ]);
      } else {
        throw new Error(data.error || 'Failed to generate reply');
      }
    } catch (err) {
      setIsTyping(false);
      setMessages(prev => [
        ...prev,
        { 
          id: 'error-' + Date.now(), 
          role: 'assistant', 
          content: "I apologize, but I am experiencing connectivity issues. Please try again in a moment." 
        }
      ]);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSendMessage();
    }
  };

  const handleSuggestionClick = (suggestion) => {
    handleSendMessage(suggestion);
  };

  const suggestions = [
    "Track my orders",
    "Tell me about the handcrafted weavers",
    "What are standard and express delivery options?",
    "Connect me to agent"
  ];

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `
        /* Floating Chat Button */
        .chat-widget-button {
          position: fixed;
          bottom: 30px;
          right: 30px;
          width: 60px;
          height: 60px;
          border-radius: 50%;
          background-color: var(--primary-green, #1B2A1E);
          border: 1px solid var(--accent-gold, #C5A059);
          box-shadow: 0 10px 30px rgba(27, 42, 30, 0.3);
          color: var(--champagne-gold, #E6D5B8);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          z-index: 9999;
          transition: all 0.3s cubic-bezier(0.25, 1, 0.5, 1);
        }

        .chat-widget-button:hover {
          transform: scale(1.1) rotate(5deg);
          box-shadow: 0 15px 35px rgba(27, 42, 30, 0.4);
          background-color: var(--emerald-green, #064E3B);
        }

        .chat-widget-button i {
          font-size: 1.5rem;
        }

        /* Chat Widget Container */
        .chat-widget-container {
          position: fixed;
          bottom: 105px;
          right: 30px;
          width: 380px;
          height: 550px;
          max-width: calc(100vw - 60px);
          max-height: calc(100vh - 140px);
          background: var(--bg-white, #FAF9F6);
          border: 1px solid var(--border-color, #DED6C8);
          border-radius: 16px;
          box-shadow: 0 15px 50px rgba(0, 0, 0, 0.15);
          display: flex;
          flex-direction: column;
          overflow: hidden;
          z-index: 9999;
          animation: chatOpen 0.4s cubic-bezier(0.25, 1, 0.5, 1);
        }

        @keyframes chatOpen {
          from {
            opacity: 0;
            transform: translateY(30px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        /* Header */
        .chat-widget-header {
          background-color: var(--primary-green, #1B2A1E);
          border-bottom: 1px solid var(--border-color, #DED6C8);
          color: var(--bg-white, #FAF9F6);
          padding: 16px 20px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .chat-widget-header-title {
          font-family: var(--font-heading), serif;
          font-size: 1.15rem;
          font-weight: 600;
          color: var(--champagne-gold, #E6D5B8);
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .chat-widget-header-subtitle {
          font-size: 0.7rem;
          color: rgba(245, 241, 232, 0.6);
          display: block;
          margin-top: 2px;
          font-family: var(--font-body), sans-serif;
          letter-spacing: 0.5px;
        }

        .chat-widget-close {
          background: none;
          border: none;
          color: var(--champagne-gold, #E6D5B8);
          opacity: 0.8;
          cursor: pointer;
          font-size: 1.1rem;
          transition: opacity 0.2s;
          padding: 4px;
        }

        .chat-widget-close:hover {
          opacity: 1;
        }

        /* Message Area */
        .chat-widget-messages {
          flex: 1;
          padding: 20px;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 16px;
          background-color: #FAF9F6;
        }

        /* Message Bubbles */
        .chat-message-bubble {
          max-width: 82%;
          padding: 12px 16px;
          font-size: 0.88rem;
          line-height: 1.5;
          font-family: var(--font-body), sans-serif;
          box-shadow: 0 2px 8px rgba(0,0,0,0.02);
        }

        .chat-message-bubble.assistant {
          align-self: flex-start;
          background-color: #E6EDE4; /* very pale soft sage/green tint */
          color: var(--primary-green, #1B2A1E);
          border-radius: 14px 14px 14px 2px;
          border: 1px solid #D2E0CE;
        }

        .chat-message-bubble.user {
          align-self: flex-end;
          background-color: var(--accent-gold, #C5A059);
          color: white;
          border-radius: 14px 14px 2px 14px;
        }

        /* Suggestions Row */
        .chat-suggestions-container {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-bottom: 8px;
          padding: 0 4px;
        }

        .chat-suggestion-chip {
          background: none;
          border: 1px solid var(--accent-gold, #C5A059);
          color: var(--accent-gold, #C5A059);
          font-size: 0.75rem;
          padding: 6px 12px;
          border-radius: 20px;
          cursor: pointer;
          transition: all 0.2s ease;
          font-family: var(--font-body), sans-serif;
        }

        .chat-suggestion-chip:hover {
          background-color: var(--accent-gold, #C5A059);
          color: white;
        }

        /* Typing Indicator */
        .chat-typing-indicator {
          align-self: flex-start;
          background-color: #E6EDE4;
          border: 1px solid #D2E0CE;
          padding: 10px 16px;
          border-radius: 14px 14px 14px 2px;
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .chat-typing-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background-color: var(--primary-green, #1B2A1E);
          animation: typingBounce 1.4s infinite ease-in-out both;
          opacity: 0.6;
        }

        .chat-typing-dot:nth-child(1) { animation-delay: -0.32s; }
        .chat-typing-dot:nth-child(2) { animation-delay: -0.16s; }

        @keyframes typingBounce {
          0%, 80%, 100% { transform: scale(0); }
          40% { transform: scale(1.0); }
        }

        /* Footer */
        .chat-widget-footer {
          padding: 15px 20px;
          border-top: 1px solid var(--border-color, #DED6C8);
          background-color: #FAF9F6;
          display: flex;
          gap: 10px;
          align-items: center;
        }

        .chat-widget-input {
          flex: 1;
          border: 1px solid var(--border-color, #DED6C8);
          background-color: white;
          padding: 10px 14px;
          border-radius: 8px;
          font-size: 0.88rem;
          outline: none;
          color: var(--text-primary, #1A1A1A);
          transition: border-color 0.2s;
        }

        .chat-widget-input:focus {
          border-color: var(--accent-gold, #C5A059);
        }

        .chat-widget-send-btn {
          width: 38px;
          height: 38px;
          border-radius: 8px;
          background-color: var(--primary-green, #1B2A1E);
          color: var(--champagne-gold, #E6D5B8);
          border: none;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: background-color 0.2s;
        }

        .chat-widget-send-btn:hover {
          background-color: var(--emerald-green, #064E3B);
        }
      `}} />

      {/* Trigger Button */}
      <button 
        className="chat-widget-button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Open support chat"
      >
        <i className={isOpen ? "fas fa-minus" : "fas fa-comment-dots"}></i>
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="chat-widget-container">
          {/* Header */}
          <div className="chat-widget-header">
            <div>
              <div className="chat-widget-header-title">
                <i className="fas fa-crown text-gold"></i>
                <span>Mystique Concierge</span>
              </div>
              <span className="chat-widget-header-subtitle">Direct luxury shopping assistant</span>
            </div>
            <button 
              className="chat-widget-close"
              onClick={() => setIsOpen(false)}
              aria-label="Close chat"
            >
              <i className="fas fa-xmark"></i>
            </button>
          </div>

          {/* Messages Area */}
          <div className="chat-widget-messages">
            {messages.map((msg) => (
              <div key={msg.id} style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%' }}>
                <div 
                  className={`chat-message-bubble ${msg.role}`}
                  style={{ whiteSpace: 'pre-line' }}
                >
                  {msg.content}
                </div>
                {msg.role === 'assistant' && msg.isHandoff && (
                  <a
                    href={`https://wa.me/917358654802?text=${encodeURIComponent(`Hello Mystique Boutique, I would like to connect with a support agent.

My Details:
Email: ${msg.email}
Phone: ${msg.phone}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      alignSelf: 'flex-start',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      backgroundColor: '#25D366',
                      color: 'white',
                      padding: '10px 18px',
                      borderRadius: '8px',
                      fontSize: '0.85rem',
                      fontWeight: '600',
                      textDecoration: 'none',
                      marginTop: '4px',
                      marginBottom: '10px',
                      boxShadow: '0 4px 12px rgba(37, 211, 102, 0.2)',
                      fontFamily: 'var(--font-body), sans-serif',
                      transition: 'transform 0.2s',
                      cursor: 'pointer'
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.transform = 'translateY(-2px)';
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.transform = 'none';
                    }}
                  >
                    <i className="fab fa-whatsapp" style={{ fontSize: '1.1rem' }}></i>
                    Send Details via WhatsApp
                  </a>
                )}
              </div>
            ))}
            
            {/* Show Suggestion Chips if user has only received welcome message */}
            {messages.length === 1 && !isTyping && (
              <div className="chat-suggestions-container">
                {suggestions.map((s, idx) => (
                  <button 
                    key={idx}
                    className="chat-suggestion-chip"
                    onClick={() => handleSuggestionClick(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            {isTyping && (
              <div className="chat-typing-indicator">
                <div className="chat-typing-dot"></div>
                <div className="chat-typing-dot"></div>
                <div className="chat-typing-dot"></div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Footer Input */}
          <div className="chat-widget-footer">
            <input 
              type="text"
              className="chat-widget-input"
              placeholder="Ask a question..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyPress}
              disabled={isTyping}
            />
            <button 
              className="chat-widget-send-btn"
              onClick={() => handleSendMessage()}
              disabled={isTyping || !inputValue.trim()}
              aria-label="Send message"
            >
              <i className="fas fa-paper-plane"></i>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
