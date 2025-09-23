// src/components/FallingGifts.tsx
'use client';

import { useEffect, useState } from 'react';
import { Gift } from 'lucide-react';

export const FallingGifts = ({ 
  count = 25,
  colorClass = 'text-yellow-400/80', // Golden yellow neon
  shadowColor = '#fbbf24' // A matching neon glow
}) => {
  const [gifts, setGifts] = useState<any[]>([]);

  useEffect(() => {
    const generateGifts = () => {
      const newGifts = Array.from({ length: count }).map((_, i) => ({
        id: i,
        style: {
          left: `${Math.random() * 100}%`,
          top: `${-10 - (Math.random() * 20)}%`, // Start above the container
          transform: `rotate(${Math.random() * 360}deg) scale(${0.6 + Math.random() * 0.4})`,
          animationDuration: `${10 + Math.random() * 8}s`,
          animationDelay: `${Math.random() * 18}s`,
        },
      }));
      setGifts(newGifts);
    };

    generateGifts();
  }, [count]);

  return (
    <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
      {gifts.map(gift => (
        <Gift
          key={gift.id}
          className={`absolute animate-fall-and-fade-gift pointer-events-none ${colorClass}`}
          style={{ ...gift.style, filter: `drop-shadow(0 0 6px ${shadowColor})` }}
        />
      ))}
    </div>
  );
};
