'use client';
import { useState } from 'react';
import styles from './Pricing.module.css';

const PLANS = [
  {
    id: 'pro_monthly',
    name: 'Pro',
    price: 9,
    popular: true,
    features: [
      'Unlimited dungeon generations',
      'All room templates',
      'Video export (MP4)',
      'API access',
      'Priority support',
      'Custom themes'
    ]
  },
  {
    id: 'pro_yearly',
    name: 'Pro Yearly',
    price: 90,
    badge: 'Save 17%',
    features: [
      'Everything in Pro',
      '2 months free',
      'Priority support',
      'Early access to new features'
    ]
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 49,
    features: [
      'Everything in Pro',
      'Custom templates',
      'White-label option',
      'Team access (up to 10)',
      'Dedicated support',
      'SLA guarantee'
    ]
  }
];

export default function Pricing() {
  const [loading, setLoading] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('coinbase');

  const handleSubscribe = async (planId) => {
    if (loading) return;
    
    setLoading(planId);
    try {
      const response = await fetch('/api/create-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan: planId, type: 'subscription' })
      });
      
      const data = await response.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        alert('Failed to create checkout. Please try again.');
      }
    } catch (error) {
      console.error('Checkout error:', error);
      alert('Failed to start checkout. Please try again.');
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Simple, Transparent Pricing</h1>
      <p className={styles.subtitle}>Pay with Crypto or Card</p>
      
      <div className={styles.paymentMethods}>
        <span className={styles.cryptoBadge}>₿ Crypto Accepted</span>
        <span>BTC • ETH • USDC • USD</span>
      </div>
      
      <div className={styles.plans}>
        {PLANS.map((plan) => (
          <div 
            key={plan.id} 
            className={`${styles.plan} ${plan.popular ? styles.popular : ''}`}
          >
            {plan.popular && <span className={styles.badge}>Most Popular</span>}
            {plan.badge && <span className={styles.saveBadge}>{plan.badge}</span>}
            
            <h2 className={styles.planName}>{plan.name}</h2>
            <div className={styles.price}>
              <span className={styles.currency}>$</span>
              <span className={styles.amount}>{plan.price}</span>
              {plan.id.includes('monthly') && <span className={styles.period}>/month</span>}
              {!plan.id.includes('monthly') && plan.price > 9 && <span className={styles.period}>/year</span>}
            </div>
            
            <ul className={styles.features}>
              {plan.features.map((feature, i) => (
                <li key={i}>
                  <svg viewBox="0 0 24 24" className={styles.checkIcon}>
                    <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                  </svg>
                  {feature}
                </li>
              ))}
            </ul>
            
            <button
              onClick={() => handleSubscribe(plan.id)}
              disabled={loading === plan.id}
              className={`${styles.button} ${plan.popular ? styles.primaryButton : ''}`}
            >
              {loading === plan.id ? 'Loading...' : 'Pay with Crypto'}
            </button>
          </div>
        ))}
      </div>

      <div className={styles.cryptoInfo}>
        <h3>Why Pay with Crypto?</h3>
        <div className={styles.cryptoFeatures}>
          <div>
            <span>⚡</span>
            <h4>Instant</h4>
            <p>No bank delays, payments confirmed in minutes</p>
          </div>
          <div>
            <span>🔒</span>
            <h4>Private</h4>
            <p>No personal info required</p>
          </div>
          <div>
            <span>🌍</span>
            <h4>Global</h4>
            <p>Anyone can pay from anywhere</p>
          </div>
        </div>
      </div>

      <div className={styles.faq}>
        <h2>Frequently Asked Questions</h2>
        <div className={styles.faqGrid}>
          <div className={styles.faqItem}>
            <h3>Can I cancel anytime?</h3>
            <p>Yes, you can cancel your subscription at any time.</p>
          </div>
          <div className={styles.faqItem}>
            <h3>What crypto can I use?</h3>
            <p>We accept Bitcoin (BTC), Ethereum (ETH), USDC, and USD.</p>
          </div>
          <div className={styles.faqItem}>
            <h3>Is it secure?</h3>
            <p>Yes, payments are processed securely through Coinbase Commerce.</p>
          </div>
          <div className={styles.faqItem}>
            <h3>Do you offer refunds?</h3>
            <p>Yes, we offer a 7-day money-back guarantee.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
