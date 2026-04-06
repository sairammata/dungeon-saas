'use client';
import { useState } from 'react';
import styles from './generator.module.css';

export default function Generator() {
  const [loading, setLoading] = useState(false);
  const [dungeon, setDungeon] = useState(null);
  const [config, setConfig] = useState({
    width: 80,
    height: 40,
    rooms: 15,
    complexity: 0.5
  });

  const generate = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config)
      });
      const data = await response.json();
      setDungeon(data);
    } catch (error) {
      console.error('Generation failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const downloadAsTxt = () => {
    if (!dungeon) return;
    const blob = new Blob([dungeon.map], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dungeon.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadAsJson = () => {
    if (!dungeon) return;
    const blob = new Blob([JSON.stringify(dungeon, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dungeon.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className={styles.container}>
      <div className={styles.sidebar}>
        <h2>Dungeon Settings</h2>
        
        <div className={styles.field}>
          <label>Width</label>
          <input
            type="range"
            min="40"
            max="120"
            value={config.width}
            onChange={(e) => setConfig({...config, width: parseInt(e.target.value)})}
          />
          <span>{config.width}</span>
        </div>

        <div className={styles.field}>
          <label>Height</label>
          <input
            type="range"
            min="20"
            max="80"
            value={config.height}
            onChange={(e) => setConfig({...config, height: parseInt(e.target.value)})}
          />
          <span>{config.height}</span>
        </div>

        <div className={styles.field}>
          <label>Room Count</label>
          <input
            type="range"
            min="5"
            max="30"
            value={config.rooms}
            onChange={(e) => setConfig({...config, rooms: parseInt(e.target.value)})}
          />
          <span>{config.rooms}</span>
        </div>

        <div className={styles.field}>
          <label>Complexity</label>
          <input
            type="range"
            min="0"
            max="100"
            value={config.complexity * 100}
            onChange={(e) => setConfig({...config, complexity: parseInt(e.target.value) / 100})}
          />
          <span>{Math.round(config.complexity * 100)}%</span>
        </div>

        <button
          onClick={generate}
          disabled={loading}
          className={styles.generateBtn}
        >
          {loading ? 'Generating...' : '🎲 Generate Dungeon'}
        </button>

        {dungeon && (
          <div className={styles.exports}>
            <button onClick={downloadAsTxt}>Export as TXT</button>
            <button onClick={downloadAsJson}>Export as JSON</button>
          </div>
        )}
      </div>

      <div className={styles.main}>
        <div className={styles.header}>
          <h1>Dungeon Generator</h1>
          {dungeon && (
            <div className={styles.stats}>
              <span>🏰 {dungeon.stats?.rooms || 0} Rooms</span>
              <span>📊 {dungeon.stats?.coverage || 0}% Coverage</span>
              <span>⏱️ {dungeon.stats?.time || '0'}ms</span>
            </div>
          )}
        </div>

        <div className={styles.canvas}>
          {dungeon ? (
            <pre className={styles.map}>
              {dungeon.map.split('\n').map((line, i) => (
                <div key={i} className={styles.row}>
                  {line.split('').map((char, j) => (
                    <span
                      key={j}
                      className={
                        char === '#' ? styles.wall :
                        char === '.' ? styles.floor :
                        char === '+' ? styles.corridor :
                        char === 'O' ? styles.room :
                        styles.default
                      }
                    >
                      {char}
                    </span>
                  ))}
                </div>
              ))}
            </pre>
          ) : (
            <div className={styles.placeholder}>
              <span className={styles.placeholderIcon}>🏰</span>
              <p>Click &quot;Generate Dungeon&quot; to create your first dungeon</p>
            </div>
          )}
        </div>

        {dungeon && (
          <div className={styles.legend}>
            <span><span className={styles.wall}>#</span> Wall</span>
            <span><span className={styles.floor}>.</span> Floor</span>
            <span><span className={styles.corridor}>+</span> Corridor</span>
            <span><span className={styles.room}>O</span> Room</span>
          </div>
        )}
      </div>
    </div>
  );
}
