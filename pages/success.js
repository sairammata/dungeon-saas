'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import styles from './success.module.css';

export default function SuccessPage() {
  const [status, setStatus] = useState('processing');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const plan = params.get('plan');
    const provider = params.get('provider');

    if (plan && provider === 'paypal') {
      setStatus('success');
    } else {
      setStatus('unknown');
    }
  }, []);

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        {status === 'processing' && (
          <>
            <div className={styles.spinner}></div>
            <h1>Processing Payment...</h1>
            <p>Please wait while we confirm your subscription.</p>
          </>
        )}

        {status === 'success' && (
          <>
            <div className={styles.icon}>🎉</div>
            <h1>Welcome to Dungeon Generator!</h1>
            <p>Your subscription is now active. Start creating dungeons!</p>
            <div className={styles.actions}>
              <Link href="/generator" className={styles.primaryBtn}>
                Start Generating
              </Link>
              <Link href="/dashboard" className={styles.secondaryBtn}>
                View Dashboard
              </Link>
            </div>
          </>
        )}

        {status === 'unknown' && (
          <>
            <div className={styles.icon}>❓</div>
            <h1>Status Unknown</h1>
            <p>We couldn&apos;t verify your payment status.</p>
            <p className={styles.help}>
              Please check your PayPal account or contact support.
            </p>
            <Link href="/pricing" className={styles.secondaryBtn}>
              Back to Pricing
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
