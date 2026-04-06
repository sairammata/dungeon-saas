'use client';
import { useState } from 'react';
import Link from 'next/link';
import styles from './index.module.css';

export default function Home() {
  const [preview, setPreview] = useState(null);

  const generatePreview = async () => {
    const res = await fetch('/api/generate', { method: 'POST' });
    const data = await res.json();
    setPreview(data.map.split('\n').slice(0, 20).join('\n'));
  };

  return (
    <div className={styles.container}>
      <nav className={styles.nav}>
        <div className={styles.logo}>🏰 Dungeon Generator</div>
        <div className={styles.links}>
          <Link href="/generator">Generator</Link>
          <Link href="/pricing">Pricing</Link>
          <Link href="/api/auth/signin" className={styles.login}>Sign In</Link>
        </div>
      </nav>

      <main className={styles.main}>
        <section className={styles.hero}>
          <h1>
            Generate Procedural Dungeons<br/>
            <span className={styles.accent}>In Seconds</span>
          </h1>
          <p>
            Create stunning, unique dungeon layouts for your games.
            Powered by advanced algorithms.
          </p>
          <div className={styles.ctas}>
            <Link href="/generator" className={styles.primary}>
              Try Free
            </Link>
            <Link href="/pricing" className={styles.secondary}>
              View Pricing
            </Link>
          </div>
        </section>

        <section className={styles.preview}>
          <h2>Live Preview</h2>
          <div className={styles.canvas}>
            {preview ? (
              <pre>{preview}</pre>
            ) : (
              <p>Click below to generate a preview</p>
            )}
          </div>
          <button onClick={generatePreview} className={styles.generate}>
            🎲 Generate Preview
          </button>
        </section>

        <section className={styles.features}>
          <div className={styles.feature}>
            <span>🎲</span>
            <h3>Unlimited</h3>
            <p>Generate as many dungeons as you need</p>
          </div>
          <div className={styles.feature}>
            <span>📹</span>
            <h3>Video Export</h3>
            <p>Export your dungeons as animated videos</p>
          </div>
          <div className={styles.feature}>
            <span>🔌</span>
            <h3>API Access</h3>
            <p>Integrate into your own applications</p>
          </div>
          <div className={styles.feature}>
            <span>🎨</span>
            <h3>Custom Themes</h3>
            <p>Fantasy, sci-fi, horror, and more</p>
          </div>
        </section>

        <section className={styles.pricing}>
          <h2>Simple Pricing</h2>
          <div className={styles.plans}>
            <div className={styles.plan}>
              <h3>Free</h3>
              <div className={styles.price}>$0<span>/mo</span></div>
              <ul>
                <li>5 generations/day</li>
                <li>PNG export</li>
              </ul>
              <Link href="/signup">Get Started</Link>
            </div>
            <div className={`${styles.plan} ${styles.highlight}`}>
              <span className={styles.badge}>Popular</span>
              <h3>Pro</h3>
              <div className={styles.price}>$9<span>/mo</span></div>
              <ul>
                <li>Unlimited generations</li>
                <li>Video export</li>
                <li>API access</li>
              </ul>
              <Link href="/pricing" className={styles.planBtn}>Subscribe</Link>
            </div>
            <div className={styles.plan}>
              <h3>Enterprise</h3>
              <div className={styles.price}>$49<span>/mo</span></div>
              <ul>
                <li>Everything in Pro</li>
                <li>Team access</li>
                <li>White-label</li>
              </ul>
              <Link href="/pricing">Contact</Link>
            </div>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <p>© 2024 Dungeon Generator</p>
      </footer>
    </div>
  );
}
