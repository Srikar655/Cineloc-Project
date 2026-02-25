import React from 'react';
import { Film } from 'lucide-react';

const LoadingScreen = () => {
  return (
    <div className="fixed inset-0 bg-dark-950 flex items-center justify-center z-50">
      <div className="text-center">
        <div className="relative mb-6">
          <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-primary-700 rounded-2xl flex items-center justify-center mx-auto shadow-glow animate-pulse">
            <Film className="w-10 h-10 text-white" />
          </div>
          <div className="absolute inset-0 w-20 h-20 mx-auto rounded-2xl border-2 border-primary-500/30 animate-ping" />
        </div>
        <h1 className="text-2xl font-bold font-display mb-2">
          <span className="text-white">CINE</span>
          <span className="gradient-text">LOC</span>
        </h1>
        <p className="text-gray-400 text-sm">Loading your experience...</p>
        <div className="mt-4 flex justify-center gap-1">
          {[0, 1, 2].map(i => (
            <div
              key={i}
              className="w-2 h-2 bg-primary-500 rounded-full animate-bounce"
              style={{ animationDelay: `${i * 0.15}s` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default LoadingScreen;
