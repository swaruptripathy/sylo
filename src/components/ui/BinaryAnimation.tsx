"use client";

import React, { useState, useEffect } from 'react';

export default function BinaryAnimation() {
  const [mounted, setMounted] = useState(false);
  
  // Only render on client-side to avoid hydration errors
  useEffect(() => {
    setMounted(true);
  }, []);
  
  if (!mounted) return null;
  
  return (
    <div className="absolute inset-0 overflow-hidden opacity-10 dark:opacity-15 pointer-events-none">
      <div className="binary-animation absolute top-0 left-0 w-full h-full">
        {Array.from({ length: 10 }).map((_, i) => (
          <div 
            key={i}
            className="binary-column" 
            style={{ 
              left: `${i * 10}%`, 
              animationDelay: `${i * 0.3}s`,
              animationDuration: `${10 + Math.random() * 15}s`
            }}
          >
            {Array.from({ length: 20 }).map((_, j) => (
              <span 
                key={j} 
                className="inline-block text-blue-600 dark:text-blue-400"
                style={{ 
                  opacity: Math.random(), 
                  animationDelay: `${j * 0.1}s` 
                }}
              >
                {Math.round(Math.random())}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}