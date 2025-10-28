"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import ThemeToggle from './ThemeToggle';
import { useState, useEffect } from 'react';

interface HeaderProps {
  showBackButton?: boolean;
  backButtonUrl?: string;
  backButtonText?: string;
}

export default function Header({ 
  showBackButton = false,
  backButtonUrl = '/',
  backButtonText = 'Back'
}: HeaderProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  
  // Add scroll listener to change header style when scrolled
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 
      ${scrolled ? 'bg-white/95 dark:bg-black/95 backdrop-blur-lg shadow-lg py-3 border-b border-gray-200/50 dark:border-zinc-800/50' : 'bg-transparent py-5'}`}>
      <div className="max-w-7xl mx-auto px-4 md:px-6 flex justify-between items-center">
        <div className="flex items-center">
          {showBackButton && (
            <Link 
              href={backButtonUrl} 
              className="mr-4 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors"
            >
              <span className="inline-flex items-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
                </svg>
                {backButtonText}
              </span>
            </Link>
          )}
          <Link href="/" className="flex items-center group">
            <div className="relative">
              <span className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-400 dark:from-purple-500 dark:to-pink-300 text-transparent bg-clip-text tracking-tight relative z-10 group-hover:from-purple-500 group-hover:to-pink-300 transition-all duration-300">
                SYLO
              </span>
              <div className="absolute -bottom-0.5 left-0 w-0 h-0.5 bg-gradient-to-r from-blue-600 to-blue-400 dark:from-blue-500 dark:to-blue-300 group-hover:w-full transition-all duration-300"></div>
            </div>
          </Link>
        </div>
        
        <div className="flex items-center space-x-4">
          <nav className="hidden md:flex">
            <ul className="flex space-x-8">
              <li>
                <Link 
                  href="/browser" 
                  className={`text-sm relative group ${
                    pathname.includes('/browser') 
                      ? 'text-blue-600 dark:text-blue-400 font-medium' 
                      : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  Browser
                  {pathname.includes('/browser') ? (
                    <span className="absolute -bottom-1 left-0 h-0.5 w-full bg-blue-600 dark:bg-blue-400"></span>
                  ) : (
                    <span className="absolute -bottom-1 left-0 h-0.5 w-0 bg-blue-600 dark:bg-blue-400 group-hover:w-full transition-all duration-300"></span>
                  )}
                </Link>
              </li>
              <li>
                <a 
                  href="https://github.com/swaruptripathy/sylo" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-sm relative group text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                >
                  GitHub
                  <span className="absolute -bottom-1 left-0 h-0.5 w-0 bg-gray-600 dark:bg-gray-400 group-hover:w-full transition-all duration-300"></span>
                </a>
              </li>
            </ul>
          </nav>
          
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}