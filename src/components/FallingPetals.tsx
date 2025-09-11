// src/components/FallingPetals.tsx
'use client';

import { useEffect, useState } from 'react';
import { Leaf } from 'lucide-react';

// New component for dynamic leaf animation, now accepting color props
export const FallingPetals = ({ 
  count = 30,
  colorClass = 'text-red-500/90',
  shadowColor = '#ff1111'
}) => {
  const [petals, setPetals] = useState<any[]>([]);

  useEffect(() => {
    const generatePetals = () => {
      const newPetals = Array.from({ length: count }).map((_, i) => ({
        id: i,
        style: {
          left: `${Math.random() * 100}%`,
          top: `${-10 - (Math.random() * 20)}%`, // Start above the container
          transform: `rotate(${Math.random() * 360}deg) scale(${0.7 + Math.random() * 0.5})`,
          animationDuration: `${8 + Math.random() * 7}s`,
          animationDelay: `${Math.random() * 15}s`,
        },
      }));
      setPetals(newPetals);
    };

    generatePetals();
  }, [count]);

  return (
    <>
      {petals.map(petal => (
        <Leaf
          key={petal.id}
          className={`absolute animate-fall-and-fade-petal pointer-events-none ${colorClass}`}
          style={{ ...petal.style, filter: `drop-shadow(0 0 5px ${shadowColor})` }}
        />
      ))}
    </>
  );
};
