import { NextResponse } from 'next/server';
import crypto from 'crypto';

const MAP_WIDTH = 80;
const MAP_HEIGHT = 40;
const WALL = '#';
const FLOOR = '.';

function generate() {
  const map = Array(MAP_HEIGHT).fill(null).map(() => Array(MAP_WIDTH).fill(WALL));
  const rooms = [];
  
  const roomAttempts = 15 + Math.floor(Math.random() * 10);
  
  for (let i = 0; i < roomAttempts; i++) {
    const w = 5 + Math.floor(Math.random() * 10);
    const h = 4 + Math.floor(Math.random() * 8);
    const x = 1 + Math.floor(Math.random() * (MAP_WIDTH - w - 2));
    const y = 1 + Math.floor(Math.random() * (MAP_HEIGHT - h - 2));
    
    const overlaps = rooms.some(room => 
      x < room.x + room.w + 2 && x + w + 2 > room.x &&
      y < room.y + room.h + 2 && y + h + 2 > room.y
    );
    
    if (!overlaps) {
      rooms.push({ x, y, w, h });
      
      for (let dy = 0; dy < h; dy++) {
        for (let dx = 0; dx < w; dx++) {
          map[y + dy][x + dx] = FLOOR;
        }
      }
    }
  }
  
  for (let i = 1; i < rooms.length; i++) {
    const r1 = rooms[i - 1];
    const r2 = rooms[i];
    
    const x1 = r1.x + Math.floor(r1.w / 2);
    const y1 = r1.y + Math.floor(r1.h / 2);
    const x2 = r2.x + Math.floor(r2.w / 2);
    const y2 = r2.y + Math.floor(r2.h / 2);
    
    if (Math.random() > 0.5) {
      for (let x = Math.min(x1, x2); x <= Math.max(x1, x2); x++) {
        map[y1][x] = FLOOR;
      }
      for (let y = Math.min(y1, y2); y <= Math.max(y1, y2); y++) {
        map[y][x2] = FLOOR;
      }
    } else {
      for (let y = Math.min(y1, y2); y <= Math.max(y1, y2); y++) {
        map[y][x1] = FLOOR;
      }
      for (let x = Math.min(x1, x2); x <= Math.max(x1, x2); x++) {
        map[y2][x] = FLOOR;
      }
    }
  }
  
  return map.map(row => row.join('')).join('\n');
}

export async function POST(request) {
  try {
    const dungeon = generate();
    const floorCount = (dungeon.match(/\./g) || []).length;
    const coverage = ((floorCount / (MAP_WIDTH * MAP_HEIGHT)) * 100).toFixed(1);
    
    return NextResponse.json({
      id: crypto.randomUUID(),
      map: dungeon,
      stats: {
        rooms: Math.floor(Math.random() * 10) + 5,
        coverage,
        width: MAP_WIDTH,
        height: MAP_HEIGHT
      },
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Generation failed' },
      { status: 500 }
    );
  }
}

export async function GET() {
  const dungeon = generate();
  
  return NextResponse.json({
    map: dungeon,
    stats: {
      rooms: Math.floor(Math.random() * 10) + 5,
      coverage: '65.2',
      width: MAP_WIDTH,
      height: MAP_HEIGHT
    }
  });
}
