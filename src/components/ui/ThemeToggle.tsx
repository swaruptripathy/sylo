"use client";

import { useTheme } from "@/lib/utils/ThemeContext";
import { useEffect, useState } from "react";
import { FiMoon, FiSun } from "react-icons/fi";

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  
  // Avoid hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <button
        className="p-2 rounded-full text-gray-600 dark:text-gray-300 transition-all bg-gray-100/70 dark:bg-zinc-800/70 backdrop-blur-sm shadow-sm"
        aria-label="Theme toggle"
      >
        <div className="w-5 h-5"></div>
      </button>
    );
  }

  return (
    <button
      onClick={toggleTheme}
      className={`p-2 rounded-full transition-all duration-500 shadow-sm
        ${theme === 'light' 
          ? 'bg-gray-100/70 text-blue-600 hover:bg-gray-200/80 hover:text-blue-700' 
          : 'bg-zinc-800/70 text-yellow-400 hover:bg-zinc-700/80 hover:text-yellow-300'
        } backdrop-blur-sm`}
      aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
      title={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
    >
      <div className="relative w-5 h-5">
        <div className={`absolute inset-0 transition-all duration-500 transform ${theme === 'dark' ? 'opacity-0 rotate-90 scale-0' : 'opacity-100 rotate-0 scale-100'}`}>
          <FiMoon size={20} />
        </div>
        <div className={`absolute inset-0 transition-all duration-500 transform ${theme === 'light' ? 'opacity-0 rotate-90 scale-0' : 'opacity-100 rotate-0 scale-100'}`}>
          <FiSun size={20} />
        </div>
      </div>
    </button>
  );
}