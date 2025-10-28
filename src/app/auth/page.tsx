"use client";

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import CredentialForm from '@/components/auth/CredentialForm';
import { hasCredentials } from '@/lib/storage/credentialStorage';

export default function AuthPage() {
  const router = useRouter();
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    // If credentials already exist, redirect to browser
    if (hasCredentials()) {
      router.push('/browser');
      return;
    }
    setCheckingAuth(false);
  }, [router]);

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex justify-center items-center bg-black dark:bg-black text-white">
        <div className="text-center animate-pulse">
          <p className="text-lg font-medium">Checking authentication...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col py-8 bg-black dark:bg-black text-gray-200">
      {/* Simple gradient background */}
      <div className="absolute inset-0 overflow-hidden z-0">
        <div className="absolute w-full h-full bg-gradient-to-br from-black via-gray-900 to-black"></div>
        <div className="absolute w-[500px] h-[500px] rounded-full bg-blue-700/10 blur-3xl top-0 -left-48 animate-float-slow"></div>
        <div className="absolute w-[400px] h-[400px] rounded-full bg-purple-700/10 blur-3xl bottom-0 -right-48 animate-float"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-6 w-full relative z-10">
        <div className="flex justify-end items-center mb-6">
          <div className="flex items-center py-1 px-3">
            <div className="h-2 w-2 rounded-full bg-green-500 mr-2"></div>
            <span className="text-sm text-gray-400">Secure</span>
          </div>
        </div>

        <div className="flex flex-col items-center mb-10 animate-fade-in-up" style={{animationDelay: '0.1s'}}>
          <div className="mb-4">
            <svg viewBox="0 0 24 24" className="w-14 h-14" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="headerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#3B82F6" />
                  <stop offset="100%" stopColor="#8B5CF6" />
                </linearGradient>
              </defs>
              <path 
                d="M12.53 2c-.55-.02-1.05.32-1.25.82L7.28 13.85c-.22.55.05 1.18.6 1.43 5.95 2.7 2.01-.98 6.53 3.24.43.4 1.11.39 1.53-.04 4.14-4.28.27-1.08 6.31-3.38.55-.21.87-.78.69-1.34l-4.06-10.82c-.17-.5-.63-.83-1.16-.85-.07-.01-5.12-.01-5.19.01z"
                fill="url(#headerGrad)" 
              />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-white mb-3 tracking-tight text-center">
            Connect to <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">Cloud Storage</span>
          </h1>
          <p className="text-gray-400 text-center max-w-md text-sm">
            Securely access your AWS S3 or compatible storage
          </p>
        </div>

        <div className="flex items-center justify-center animate-fade-in-up" style={{animationDelay: '0.2s'}}>
          <div className="w-full max-w-md">
            <CredentialForm />
            
            <div className="mt-6 text-center">
              <a 
                href="https://docs.aws.amazon.com/powershell/latest/userguide/pstools-appendix-sign-up.html" 
                target="_blank" 
                rel="noopener noreferrer"
                className="inline-flex items-center px-4 py-2 rounded-lg bg-gray-800 border border-gray-700 text-gray-300 hover:bg-gray-700 transition-all duration-200 text-sm"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Need help getting AWS credentials?
              </a>
            </div>
          </div>
        </div>

        <div className="mt-6 text-center text-sm text-gray-600">
          <p className="flex items-center justify-center gap-1">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-blue-500" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <span>Credentials stored only in your browser</span>
          </p>
        </div>
      </div>
    </div>
  );
}