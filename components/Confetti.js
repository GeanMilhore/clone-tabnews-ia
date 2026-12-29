'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';

const ReactConfetti = dynamic(() => import('react-confetti'), { ssr: false });

export default function Confetti() {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [motionAllowed, setMotionAllowed] = useState(false);

  useEffect(() => {
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    setMotionAllowed(!motionPreference.matches);

    let resizeFrame = 0;
    const updateSize = () => {
      if (resizeFrame) return;

      resizeFrame = window.requestAnimationFrame(() => {
        resizeFrame = 0;
        setSize((currentSize) => {
          const width = window.innerWidth;
          const height = window.innerHeight;
          return currentSize.width === width && currentSize.height === height
            ? currentSize
            : { width, height };
        });
      });
    };
    const updateMotionPreference = (event) => setMotionAllowed(!event.matches);

    updateSize();
    window.addEventListener('resize', updateSize);
    motionPreference.addEventListener('change', updateMotionPreference);
    return () => {
      window.removeEventListener('resize', updateSize);
      motionPreference.removeEventListener('change', updateMotionPreference);
      if (resizeFrame) window.cancelAnimationFrame(resizeFrame);
    };
  }, []);

  if (!motionAllowed) return null;

  return (
    <ReactConfetti
      width={size.width}
      height={size.height}
      numberOfPieces={100}
      colors={['#111111', '#555555', '#999999', '#dddddd', '#ffffff']}
      recycle={false}
      run={size.width > 0}
      style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 2 }}
    />
  );
}
