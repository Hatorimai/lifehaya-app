'use dom';
// メイン画面の 3D：前の版の部屋（three.js）をそのまま使い、主人公が「1日の使い方」どおりに動く。
// 'use dom' なので webview の中で動く。props が変わるたびに部屋へ伝える。
import { useEffect, useRef, useState } from 'react';
import { createScene } from '../game/life/scene.js';

type Props = {
  age: number;
  tier: number;
  working: boolean;
  time: { sleep: number; study: number; side: number; exercise: number; play: number; family: number };
  dom?: import('expo/dom').DOMProps;
};

export default function RoomView({ age, tier, working, time }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<ReturnType<typeof createScene> | null>(null);
  const [label, setLabel] = useState<string | null>(null);

  useEffect(() => {
    if (!canvas.current || scene.current) return;
    scene.current = createScene(canvas.current);
    const id = setInterval(() => setLabel(scene.current?.activity() ?? null), 400);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const s = scene.current;
    if (!s) return;
    s.setAge(age);
    s.setLife({ working, tier, age, time, married: false, partner: false, kids: [], owned: false });
  }, [age, tier, working, time.sleep, time.study, time.side, time.play]);

  return (
    <div style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'hidden', background: '#cfe8f5', userSelect: 'none', WebkitUserSelect: 'none' }}>
      <canvas ref={canvas} style={{ width: '100%', height: '100%', display: 'block' }} />
      {label ? (
        <div style={{ position: 'absolute', left: '50%', bottom: 14, transform: 'translateX(-50%)', background: 'rgba(59,47,37,0.78)', color: '#fff', borderRadius: 999, padding: '6px 14px', font: '700 13px system-ui, sans-serif' }}>
          {label}
        </div>
      ) : null}
    </div>
  );
}
