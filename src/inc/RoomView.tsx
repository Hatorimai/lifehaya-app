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
    scene.current = createScene(canvas.current, { transparent: true });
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
    <div style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'hidden', background: 'radial-gradient(120% 90% at 50% 35%, #e9f4fb 0%, #cfe6f2 55%, #b9d3e3 100%)', userSelect: 'none', WebkitUserSelect: 'none' }}>
      <canvas ref={canvas} style={{ width: '100%', height: '100%', display: 'block' }} />
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', boxShadow: 'inset 0 0 60px rgba(40,60,80,0.18)' }} />
      {label ? (
        <div style={{ position: 'absolute', left: '50%', bottom: 14, transform: 'translateX(-50%)', background: 'rgba(255,255,255,0.88)', color: '#3b2f25', borderRadius: 999, padding: '7px 16px', font: '800 13px system-ui, sans-serif', boxShadow: '0 4px 14px rgba(60,40,20,0.15)', backdropFilter: 'blur(6px)' }}>
          {label}
        </div>
      ) : null}
    </div>
  );
}
