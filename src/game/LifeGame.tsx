'use dom';
// 今の Web 版のライフ早回しを、そのままアプリの中（webview）で動かす。
// まずは「初日から出せる」形。画面ごとにネイティブへ置き換えるのはこのあと。
import { useEffect, useRef } from 'react';
import './life/life.css';
import { MARKUP } from './markup';

export default function LifeGame(_: { dom?: import('expo/dom').DOMProps }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el || el.dataset.ready) return;
    el.dataset.ready = '1';
    const font = document.createElement('link');
    font.rel = 'stylesheet';
    font.href = 'https://fonts.googleapis.com/css2?family=Zen+Maru+Gothic:wght@500;700;900&display=swap';
    document.head.append(font);
    el.innerHTML = MARKUP;   // 固定の文だけ
    import('./life/main.js');
  }, []);
  return <div ref={root} style={{ width: '100%', height: '100dvh' }} />;
}
