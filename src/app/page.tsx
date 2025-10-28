"use client";

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  FiLock, FiEye, FiCode, FiArrowRight, FiDatabase, 
  FiGlobe, FiServer, FiShield, FiUploadCloud, FiDownloadCloud,
  FiPlus, FiMinus, FiChevronDown, FiChevronUp, FiExternalLink
} from 'react-icons/fi';
import BinaryAnimation from '@/components/ui/BinaryAnimation';

export default function Home() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const handleGetStarted = () => {
    setLoading(true);
    // Check if we already have credentials in session storage
    const hasCredentials = sessionStorage.getItem('s3Credentials');
    
    if (hasCredentials) {
      router.push('/browser');
    } else {
      router.push('/auth');
    }
  };

  // Toggle FAQ item
  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section - Modern with animated elements */}
      <section className="relative py-20 md:py-32 overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-[10%] w-72 h-72 rounded-full bg-gradient-to-r from-blue-600/10 to-purple-600/10 dark:from-blue-500/20 dark:to-purple-500/20 blur-3xl animate-float"></div>
          <div className="absolute top-40 right-[5%] w-64 h-64 rounded-full bg-gradient-to-r from-indigo-600/10 to-pink-600/10 dark:from-indigo-500/20 dark:to-pink-500/20 blur-3xl animate-float-delayed"></div>
          <div className="absolute bottom-20 left-[20%] w-80 h-80 rounded-full bg-gradient-to-r from-purple-600/10 to-blue-600/10 dark:from-purple-500/20 dark:to-blue-500/20 blur-3xl animate-float-slow"></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 md:px-6 relative z-10">
          <div className="flex flex-col md:flex-row items-center">
            <div className="md:w-1/2 mb-10 md:mb-0 md:pr-12">
              <div className="mb-2 animate-fade-in-up" style={{ animationDelay: "0.1s" }}>
                <span className="bg-gradient-to-r from-blue-500/20 to-purple-500/20 dark:from-blue-900/30 dark:to-purple-900/30 text-blue-600 dark:text-blue-400 text-xs font-medium px-3 py-1.5 rounded-full border border-blue-100 dark:border-blue-900/40">
                  Open Source
                </span>
              </div>
              <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight animate-fade-in-up" style={{ animationDelay: "0.2s" }}>
                <span className="block text-gray-800 dark:text-gray-100 mt-1">
                  Modern Browser for S3 and Compatible Storage
                </span>
              </h1>
              <p className="text-xl text-gray-600 dark:text-gray-400 mb-6 leading-relaxed animate-fade-in-up" style={{ animationDelay: "0.3s" }}>
                A sleek, secure interface for <span className="text-blue-600 dark:text-blue-400 font-medium">AWS S3</span>, <span className="text-purple-600 dark:text-purple-400 font-medium">MinIO</span>, <span className="text-indigo-600 dark:text-indigo-400 font-medium">Backblaze B2</span>, and <em>any</em> S3-compatible storage service.
              </p>
              <p className="text-lg text-gray-600 dark:text-gray-400 mb-8 animate-fade-in-up" style={{ animationDelay: "0.4s" }}>
                No server, no tracking, just a beautiful experience.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 animate-fade-in-up" style={{ animationDelay: "0.5s" }}>
                <button
                  onClick={handleGetStarted}
                  className="inline-flex items-center bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 dark:from-blue-500 dark:to-indigo-500 dark:hover:from-blue-600 dark:hover:to-indigo-600 text-white font-medium py-3.5 px-7 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                  disabled={loading}
                >
                  {loading ? 'Loading...' : 'Connect Your Storage'}
                  {!loading && <FiArrowRight className="ml-2" />}
                </button>
                <a
                  href="#how-it-works"
                  className="inline-flex items-center justify-center bg-white dark:bg-zinc-800 hover:bg-gray-50 dark:hover:bg-zinc-700 text-gray-800 dark:text-gray-200 font-medium py-3.5 px-7 rounded-xl transition-all duration-300 border border-gray-200 dark:border-zinc-700 shadow-sm hover:shadow"
                >
                  Learn More
                </a>
              </div>
            </div>
            <div className="md:w-1/2 animate-fade-in-up" style={{ animationDelay: "0.6s" }}>
              <div className="relative">
                <div className="bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-indigo-500/20 dark:from-blue-500/30 dark:via-purple-500/30 dark:to-indigo-500/30 rounded-3xl p-1.5 rotate-1 transform hover:rotate-0 transition-transform duration-500">
                  <div className="bg-white/90 dark:bg-zinc-900/90 backdrop-blur-sm rounded-2xl shadow-xl p-6 -rotate-1 transform hover:rotate-0 transition-transform duration-500">
                    <div className="flex items-center space-x-2 mb-4">
                      <div className="w-3 h-3 rounded-full bg-red-500"></div>
                      <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                      <div className="w-3 h-3 rounded-full bg-green-500"></div>
                      <div className="ml-2 text-xs text-gray-500 dark:text-gray-400">browser.sylo</div>
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      {[...Array(6)].map((_, i) => (
                        <div 
                          key={i} 
                          className="bg-gray-50 dark:bg-zinc-800 rounded-lg p-4 flex flex-col items-center transform hover:scale-105 transition-all duration-300 hover:shadow-md border border-gray-100 dark:border-zinc-700"
                          style={{ animationDelay: `${0.1 * i}s` }}
                        >
                          <div className="w-10 h-10 bg-gradient-to-br from-blue-500/20 to-purple-500/20 dark:from-blue-500/30 dark:to-purple-500/30 rounded-lg mb-2 flex items-center justify-center">
                            <div className="w-5 h-5 bg-gradient-to-r from-blue-500 to-purple-500 dark:from-blue-400 dark:to-purple-400 rounded-md"></div>
                          </div>
                          <div className="w-12 h-2 bg-gray-200 dark:bg-zinc-700 rounded"></div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                {/* Decorative elements */}
                <div className="absolute -top-8 -right-8 w-20 h-20 bg-gradient-to-br from-blue-500/20 to-purple-500/20 dark:from-blue-500/30 dark:to-purple-500/30 rounded-full blur-xl animate-pulse"></div>
                <div className="absolute -bottom-8 -left-8 w-24 h-24 bg-gradient-to-br from-purple-500/20 to-pink-500/20 dark:from-purple-500/30 dark:to-pink-500/30 rounded-full blur-xl animate-pulse-delayed"></div>
                
                {/* Floating elements */}
                <div className="absolute -top-4 right-12 w-12 h-12 bg-white dark:bg-zinc-800 rounded-lg shadow-lg flex items-center justify-center border border-gray-100 dark:border-zinc-700 animate-float-slow">
                  <div className="text-blue-500 text-lg font-bold">S3</div>
                </div>
                <div className="absolute top-1/2 -right-4 w-12 h-12 bg-white dark:bg-zinc-800 rounded-lg shadow-lg flex items-center justify-center border border-gray-100 dark:border-zinc-700 animate-float">
                  <div className="text-purple-500 text-lg font-bold">B2</div>
                </div>
                <div className="absolute -bottom-4 left-12 w-12 h-12 bg-white dark:bg-zinc-800 rounded-lg shadow-lg flex items-center justify-center border border-gray-100 dark:border-zinc-700 animate-float-delayed">
                  <div className="text-indigo-500 text-lg font-bold">IO</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Compatible Providers Section - Clean, Modern Design */}
      <section className="py-20 bg-gradient-to-b from-gray-50 to-white dark:from-zinc-950 dark:to-black relative">
        <div className="max-w-7xl mx-auto px-4 md:px-6 relative">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-6 text-gray-800 dark:text-gray-100 animate-fade-in-up">
              Works With Your Preferred Storage
            </h2>
            <div className="h-1 w-20 bg-gradient-to-r from-blue-500 to-indigo-500 mx-auto rounded-full mb-6"></div>
            <p className="text-gray-600 dark:text-gray-400 text-lg leading-relaxed">
              SYLO connects to any storage service that implements the S3 API, including private and self-hosted instances.
            </p>
          </div>
          
          <div className="flex flex-wrap justify-center gap-8 md:gap-12 mb-16">
            <div className="text-center">
              <div className="inline-block w-16 h-16 rounded-lg bg-white dark:bg-zinc-900 shadow-md border border-gray-100 dark:border-zinc-800 flex items-center justify-center mb-3">
                <span className="text-lg font-semibold text-blue-600 dark:text-blue-400">AWS</span>
              </div>
              <div className="text-gray-700 dark:text-gray-300 text-sm">Amazon S3</div>
            </div>
            
            <div className="text-center">
              <div className="inline-block w-16 h-16 rounded-lg bg-white dark:bg-zinc-900 shadow-md border border-gray-100 dark:border-zinc-800 flex items-center justify-center mb-3">
                <span className="text-lg font-semibold text-red-600 dark:text-red-400">MinIO</span>
              </div>
              <div className="text-gray-700 dark:text-gray-300 text-sm">Self-hosted</div>
            </div>
            
            <div className="text-center">
              <div className="inline-block w-16 h-16 rounded-lg bg-white dark:bg-zinc-900 shadow-md border border-gray-100 dark:border-zinc-800 flex items-center justify-center mb-3">
                <span className="text-lg font-semibold text-purple-600 dark:text-purple-400">B2</span>
              </div>
              <div className="text-gray-700 dark:text-gray-300 text-sm">Backblaze</div>
            </div>
            
            <div className="text-center">
              <div className="inline-block w-16 h-16 rounded-lg bg-white dark:bg-zinc-900 shadow-md border border-gray-100 dark:border-zinc-800 flex items-center justify-center mb-3">
                <span className="text-lg font-semibold text-teal-600 dark:text-teal-400">DO</span>
              </div>
              <div className="text-gray-700 dark:text-gray-300 text-sm">DigitalOcean</div>
            </div>
            
            <div className="text-center">
              <div className="inline-block w-16 h-16 rounded-lg bg-white dark:bg-zinc-900 shadow-md border border-gray-100 dark:border-zinc-800 flex items-center justify-center mb-3">
                <span className="text-lg font-semibold text-green-600 dark:text-green-400">WAS</span>
              </div>
              <div className="text-gray-700 dark:text-gray-300 text-sm">Wasabi</div>
            </div>
            
            <div className="text-center">
              <div className="inline-block w-16 h-16 rounded-lg bg-white dark:bg-zinc-900 shadow-md border border-gray-100 dark:border-zinc-800 flex items-center justify-center mb-3">
                <FiPlus className="text-indigo-600 dark:text-indigo-400" size={22} />
              </div>
              <div className="text-gray-700 dark:text-gray-300 text-sm">Any S3 API</div>
            </div>
          </div>
          
          <div className="bg-white dark:bg-zinc-900 rounded-xl shadow-md border border-gray-100 dark:border-zinc-800 p-8 max-w-4xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <div className="flex items-center mb-4">
                  <FiDatabase className="text-blue-600 dark:text-blue-400 mr-3" size={20} />
                  <h3 className="font-medium text-lg text-gray-800 dark:text-gray-200">
                    All Major Cloud Providers
                  </h3>
                </div>
                <p className="text-gray-600 dark:text-gray-400">
                  Connect to AWS S3, Google Cloud Storage with S3 interoperability, Azure, DigitalOcean Spaces, and more.
                </p>
              </div>
              
              <div>
                <div className="flex items-center mb-4">
                  <FiServer className="text-purple-600 dark:text-purple-400 mr-3" size={20} />
                  <h3 className="font-medium text-lg text-gray-800 dark:text-gray-200">
                    Private Deployments
                  </h3>
                </div>
                <p className="text-gray-600 dark:text-gray-400">
                  Works with self-hosted solutions like MinIO, Ceph, Cloudian, and other S3-compatible storage systems.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section - Modern Design */}
      <section className="py-24 bg-gradient-to-b from-white via-gray-50 to-white dark:from-black dark:via-zinc-950 dark:to-black relative overflow-hidden">
        {/* Background decorative elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute right-0 top-0 w-1/3 h-1/3 bg-gradient-to-br from-blue-500/5 to-purple-500/5 dark:from-blue-500/10 dark:to-purple-500/10 blur-3xl rounded-full transform translate-x-1/4 -translate-y-1/4"></div>
          <div className="absolute left-0 bottom-0 w-1/3 h-1/3 bg-gradient-to-tl from-indigo-500/5 to-pink-500/5 dark:from-indigo-500/10 dark:to-pink-500/10 blur-3xl rounded-full transform -translate-x-1/4 translate-y-1/4"></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 md:px-6 relative z-10">
          <div className="text-center mb-16">
            <div className="inline-block mb-4">
              <span className="px-3 py-1 text-xs font-semibold text-blue-800 dark:text-blue-300 bg-blue-100 dark:bg-blue-900/30 rounded-full">Feature-rich</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-gray-100 mb-4">
              Why Choose SYLO?
            </h2>
            <div className="h-1 w-24 bg-gradient-to-r from-blue-500 to-purple-500 mx-auto rounded-full mb-6"></div>
            <p className="text-gray-600 dark:text-gray-400 max-w-3xl mx-auto text-lg">
              The modern solution for managing your object storage with powerful features designed for both casual users and IT professionals.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="relative group animate-fade-in-up" style={{ animationDelay: "0.1s" }}>
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-indigo-500/20 dark:from-blue-500/30 dark:to-indigo-500/30 rounded-2xl blur-sm opacity-0 group-hover:opacity-100 transition-all duration-300 transform group-hover:scale-105"></div>
              <div className="bg-white dark:bg-zinc-900 p-8 rounded-2xl shadow-md group-hover:shadow-xl transition-all duration-300 border border-gray-100 dark:border-zinc-800 relative z-10 h-full transform group-hover:translate-y-[-5px]">
                <div className="flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900/30 dark:to-indigo-900/30 rounded-2xl mb-6 group-hover:scale-110 transition-transform duration-300">
                  <FiLock className="text-blue-600 dark:text-blue-400" size={24} />
                </div>
                <h3 className="text-xl font-semibold mb-3 text-gray-800 dark:text-gray-200">Secure by Design</h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  Your credentials never leave your browser and are securely encrypted. No server-side storage or tracking.
                </p>
                <ul className="mt-4 space-y-3">
                  <li className="flex items-start">
                    <div className="flex-shrink-0 h-5 w-5 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mr-2">
                      <span className="text-green-600 dark:text-green-400 text-xs">✓</span>
                    </div>
                    <span className="text-sm text-gray-600 dark:text-gray-400">Client-side encryption</span>
                  </li>
                  <li className="flex items-start">
                    <div className="flex-shrink-0 h-5 w-5 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mr-2">
                      <span className="text-green-600 dark:text-green-400 text-xs">✓</span>
                    </div>
                    <span className="text-sm text-gray-600 dark:text-gray-400">Zero server storage</span>
                  </li>
                </ul>
              </div>
            </div>
            
            <div className="relative group animate-fade-in-up" style={{ animationDelay: "0.2s" }}>
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-pink-500/20 dark:from-purple-500/30 dark:to-pink-500/30 rounded-2xl blur-sm opacity-0 group-hover:opacity-100 transition-all duration-300 transform group-hover:scale-105"></div>
              <div className="bg-white dark:bg-zinc-900 p-8 rounded-2xl shadow-md group-hover:shadow-xl transition-all duration-300 border border-gray-100 dark:border-zinc-800 relative z-10 h-full transform group-hover:translate-y-[-5px]">
                <div className="flex items-center justify-center w-16 h-16 bg-gradient-to-br from-purple-100 to-pink-100 dark:from-purple-900/30 dark:to-pink-900/30 rounded-2xl mb-6 group-hover:scale-110 transition-transform duration-300">
                  <FiEye className="text-purple-600 dark:text-purple-400" size={24} />
                </div>
                <h3 className="text-xl font-semibold mb-3 text-gray-800 dark:text-gray-200">Beautiful Interface</h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  Intuitive navigation, file previews, and a sleek design that makes browsing your storage a pleasure.
                </p>
                <ul className="mt-4 space-y-3">
                  <li className="flex items-start">
                    <div className="flex-shrink-0 h-5 w-5 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mr-2">
                      <span className="text-green-600 dark:text-green-400 text-xs">✓</span>
                    </div>
                    <span className="text-sm text-gray-600 dark:text-gray-400">Media previews & players</span>
                  </li>
                  <li className="flex items-start">
                    <div className="flex-shrink-0 h-5 w-5 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mr-2">
                      <span className="text-green-600 dark:text-green-400 text-xs">✓</span>
                    </div>
                    <span className="text-sm text-gray-600 dark:text-gray-400">Light & dark themes</span>
                  </li>
                </ul>
              </div>
            </div>
            
            <div className="relative group animate-fade-in-up" style={{ animationDelay: "0.3s" }}>
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/20 to-blue-500/20 dark:from-indigo-500/30 dark:to-blue-500/30 rounded-2xl blur-sm opacity-0 group-hover:opacity-100 transition-all duration-300 transform group-hover:scale-105"></div>
              <div className="bg-white dark:bg-zinc-900 p-8 rounded-2xl shadow-md group-hover:shadow-xl transition-all duration-300 border border-gray-100 dark:border-zinc-800 relative z-10 h-full transform group-hover:translate-y-[-5px]">
                <div className="flex items-center justify-center w-16 h-16 bg-gradient-to-br from-indigo-100 to-blue-100 dark:from-indigo-900/30 dark:to-blue-900/30 rounded-2xl mb-6 group-hover:scale-110 transition-transform duration-300">
                  <FiDatabase className="text-indigo-600 dark:text-indigo-400" size={24} />
                </div>
                <h3 className="text-xl font-semibold mb-3 text-gray-800 dark:text-gray-200">Universal Compatibility</h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  Connect to any S3-compatible storage service, including custom endpoints and private deployments.
                </p>
                <ul className="mt-4 space-y-3">
                  <li className="flex items-start">
                    <div className="flex-shrink-0 h-5 w-5 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mr-2">
                      <span className="text-green-600 dark:text-green-400 text-xs">✓</span>
                    </div>
                    <span className="text-sm text-gray-600 dark:text-gray-400">Custom endpoints support</span>
                  </li>
                  <li className="flex items-start">
                    <div className="flex-shrink-0 h-5 w-5 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mr-2">
                      <span className="text-green-600 dark:text-green-400 text-xs">✓</span>
                    </div>
                    <span className="text-sm text-gray-600 dark:text-gray-400">Path & virtual style</span>
                  </li>
                </ul>
              </div>
            </div>
            
            <div className="relative group animate-fade-in-up" style={{ animationDelay: "0.4s" }}>
              <div className="absolute inset-0 bg-gradient-to-r from-pink-500/20 to-purple-500/20 dark:from-pink-500/30 dark:to-purple-500/30 rounded-2xl blur-sm opacity-0 group-hover:opacity-100 transition-all duration-300 transform group-hover:scale-105"></div>
              <div className="bg-white dark:bg-zinc-900 p-8 rounded-2xl shadow-md group-hover:shadow-xl transition-all duration-300 border border-gray-100 dark:border-zinc-800 relative z-10 h-full transform group-hover:translate-y-[-5px]">
                <div className="flex items-center justify-center w-16 h-16 bg-gradient-to-br from-pink-100 to-purple-100 dark:from-pink-900/30 dark:to-purple-900/30 rounded-2xl mb-6 group-hover:scale-110 transition-transform duration-300">
                  <FiCode className="text-pink-600 dark:text-pink-400" size={24} />
                </div>
                <h3 className="text-xl font-semibold mb-3 text-gray-800 dark:text-gray-200">Open Source</h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  Fully open source and free to use. Customize and extend it to fit your specific needs.
                </p>
                <ul className="mt-4 space-y-3">
                  <li className="flex items-start">
                    <div className="flex-shrink-0 h-5 w-5 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mr-2">
                      <span className="text-green-600 dark:text-green-400 text-xs">✓</span>
                    </div>
                    <span className="text-sm text-gray-600 dark:text-gray-400">MIT licensed</span>
                  </li>
                  <li className="flex items-start">
                    <div className="flex-shrink-0 h-5 w-5 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mr-2">
                      <span className="text-green-600 dark:text-green-400 text-xs">✓</span>
                    </div>
                    <span className="text-sm text-gray-600 dark:text-gray-400">Modern React & TypeScript</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section - Modern & Sleek Design */}
      <section id="how-it-works" className="py-20 bg-gradient-to-b from-white to-gray-50 dark:from-black dark:to-zinc-950 border-t border-gray-100 dark:border-zinc-900">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="text-center mb-16">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-gray-200 mb-4">
              How SYLO Works
            </h2>
            <div className="h-1 w-20 bg-gradient-to-r from-blue-500 to-purple-500 mx-auto rounded-full mb-5"></div>
            <p className="text-gray-600 dark:text-gray-400 max-w-3xl mx-auto text-lg">
              A seamless connection between your browser and storage with no intermediaries
            </p>
          </div>
          
          <div className="flex flex-col md:flex-row gap-8 mb-16">
            <div className="flex-1 group">
              <div className="bg-white dark:bg-zinc-900 rounded-2xl p-8 h-full border border-gray-100 dark:border-zinc-800 shadow-sm hover:shadow-md transition-all duration-300 hover:translate-y-[-5px] relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-blue-500 opacity-70"></div>
                <div className="flex justify-center mb-6">
                  <div className="w-16 h-16 bg-blue-50 dark:bg-blue-900/20 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                    <FiLock className="text-blue-600 dark:text-blue-400" size={28} />
                  </div>
                </div>
                <h3 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-200 text-center">Secure Connection</h3>
                <p className="text-gray-600 dark:text-gray-400 text-center">
                  Your S3-compatible credentials are encrypted and stored only on your device, never sent to any third-party servers.
                </p>
              </div>
            </div>
            
            <div className="flex-1 group">
              <div className="bg-white dark:bg-zinc-900 rounded-2xl p-8 h-full border border-gray-100 dark:border-zinc-800 shadow-sm hover:shadow-md transition-all duration-300 hover:translate-y-[-5px] relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-purple-500 opacity-70"></div>
                <div className="flex justify-center mb-6">
                  <div className="w-16 h-16 bg-purple-50 dark:bg-purple-900/20 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                    <FiDatabase className="text-purple-600 dark:text-purple-400" size={28} />
                  </div>
                </div>
                <h3 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-200 text-center">Direct Access</h3>
                <p className="text-gray-600 dark:text-gray-400 text-center">
                  SYLO communicates directly with your storage using the standard S3 API, with no intermediary servers in between.
                </p>
              </div>
            </div>
            
            <div className="flex-1 group">
              <div className="bg-white dark:bg-zinc-900 rounded-2xl p-8 h-full border border-gray-100 dark:border-zinc-800 shadow-sm hover:shadow-md transition-all duration-300 hover:translate-y-[-5px] relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-teal-500 opacity-70"></div>
                <div className="flex justify-center mb-6">
                  <div className="w-16 h-16 bg-teal-50 dark:bg-teal-900/20 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                    <FiServer className="text-teal-600 dark:text-teal-400" size={28} />
                  </div>
                </div>
                <h3 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-200 text-center">Browse & Manage</h3>
                <p className="text-gray-600 dark:text-gray-400 text-center">
                  Upload files, create folders, preview media, and generate shareable links with our modern, intuitive interface.
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-gradient-to-r from-blue-600/5 to-purple-600/5 dark:from-blue-900/10 dark:to-purple-900/10 rounded-3xl p-1">
            <div className="bg-white dark:bg-zinc-900 rounded-2xl p-8 border border-gray-100 dark:border-zinc-800 backdrop-blur-sm relative overflow-hidden">
              {/* Client-side binary animation to avoid hydration errors */}
              <BinaryAnimation />
              
              <div className="flex flex-col md:flex-row gap-8 items-center relative z-10">
                <div className="md:w-1/4 flex justify-center">
                  <div className="w-24 h-24 bg-gradient-to-br from-blue-500/20 to-purple-500/20 dark:from-blue-500/30 dark:to-purple-500/30 rounded-2xl flex items-center justify-center shadow-md">
                    <div className="w-16 h-16 bg-white dark:bg-zinc-900 rounded-xl flex items-center justify-center">
                      <FiShield className="text-blue-600 dark:text-blue-400 animate-pulse" size={32} />
                    </div>
                  </div>
                </div>
                <div className="md:w-3/4 text-center md:text-left">
                  <h3 className="text-2xl font-semibold mb-3 text-gray-800 dark:text-gray-200">Security First Approach</h3>
                  <div className="bg-gradient-to-r from-blue-600/10 to-purple-600/10 dark:from-blue-600/20 dark:to-purple-600/20 p-4 rounded-lg backdrop-blur-sm">
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                      <strong className="text-blue-600 dark:text-blue-400">SYLO prioritizes your security above all.</strong> Your credentials and data never pass through any third-party servers. 
                      All communication happens directly between your browser and your storage provider using secure, encrypted connections.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section - New */}
      <section className="py-16 bg-white dark:bg-black">
        <div className="max-w-5xl mx-auto px-4 md:px-6">
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-gray-200 mb-3">
              Frequently Asked Questions
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              Everything you need to know about SYLO and connecting to your S3-compatible storage.
            </p>
          </div>
          
          <div className="space-y-4">
            {/* General FAQs */}
            <div className="border border-gray-200 dark:border-zinc-800 rounded-lg overflow-hidden">
              <div className="bg-gray-50 dark:bg-zinc-900 py-3 px-4 border-b border-gray-200 dark:border-zinc-800">
                <h3 className="text-md font-medium text-gray-800 dark:text-gray-200">General</h3>
              </div>
              
              <div>
                {/* FAQ Item 1 */}
                <div className="border-b border-gray-200 dark:border-zinc-800 last:border-0">
                  <button
                    className="flex justify-between items-center w-full py-4 px-5 text-left"
                    onClick={() => toggleFaq(0)}
                  >
                    <span className="font-medium text-gray-900 dark:text-gray-100">What is SYLO?</span>
                    <span>{openFaq === 0 ? <FiChevronUp /> : <FiChevronDown />}</span>
                  </button>
                  
                  <div className={`px-5 pb-4 ${openFaq === 0 ? 'block' : 'hidden'}`}>
                    <p className="text-gray-600 dark:text-gray-400">
                      SYLO is a modern, open-source browser-based application that allows you to connect to, browse, and manage files in any S3-compatible object storage. It provides a sleek interface with features like file uploads/downloads, folder creation, file previews, and shareable links.
                    </p>
                  </div>
                </div>
                
                {/* FAQ Item 2 */}
                <div className="border-b border-gray-200 dark:border-zinc-800 last:border-0">
                  <button
                    className="flex justify-between items-center w-full py-4 px-5 text-left"
                    onClick={() => toggleFaq(1)}
                  >
                    <span className="font-medium text-gray-900 dark:text-gray-100">Is SYLO free to use?</span>
                    <span>{openFaq === 1 ? <FiChevronUp /> : <FiChevronDown />}</span>
                  </button>
                  
                  <div className={`px-5 pb-4 ${openFaq === 1 ? 'block' : 'hidden'}`}>
                    <p className="text-gray-600 dark:text-gray-400">
                      Yes, SYLO is completely free and open source. You can use it without any limitations or subscriptions. The only costs you might incur are from your storage provider for storage and data transfer.
                    </p>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Compatibility FAQs */}
            <div className="border border-gray-200 dark:border-zinc-800 rounded-lg overflow-hidden">
              <div className="bg-gray-50 dark:bg-zinc-900 py-3 px-4 border-b border-gray-200 dark:border-zinc-800">
                <h3 className="text-md font-medium text-gray-800 dark:text-gray-200">Compatibility</h3>
              </div>
              
              <div>
                {/* FAQ Item 3 */}
                <div className="border-b border-gray-200 dark:border-zinc-800 last:border-0">
                  <button
                    className="flex justify-between items-center w-full py-4 px-5 text-left"
                    onClick={() => toggleFaq(2)}
                  >
                    <span className="font-medium text-gray-900 dark:text-gray-100">Which S3-compatible storage providers are supported?</span>
                    <span>{openFaq === 2 ? <FiChevronUp /> : <FiChevronDown />}</span>
                  </button>
                  
                  <div className={`px-5 pb-4 ${openFaq === 2 ? 'block' : 'hidden'}`}>
                    <p className="text-gray-600 dark:text-gray-400 mb-2">
                      SYLO works with any service that implements the S3 API, including:
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-gray-600 dark:text-gray-400">
                      <li>Amazon S3</li>
                      <li>MinIO</li>
                      <li>Backblaze B2</li>
                      <li>DigitalOcean Spaces</li>
                      <li>Wasabi</li>
                      <li>Linode Object Storage</li>
                      <li>Scaleway Object Storage</li>
                      <li>Any self-hosted S3-compatible service</li>
                    </ul>
                  </div>
                </div>
                
                {/* FAQ Item 4 */}
                <div className="border-b border-gray-200 dark:border-zinc-800 last:border-0">
                  <button
                    className="flex justify-between items-center w-full py-4 px-5 text-left"
                    onClick={() => toggleFaq(3)}
                  >
                    <span className="font-medium text-gray-900 dark:text-gray-100">Does SYLO work with private S3 deployments?</span>
                    <span>{openFaq === 3 ? <FiChevronUp /> : <FiChevronDown />}</span>
                  </button>
                  
                  <div className={`px-5 pb-4 ${openFaq === 3 ? 'block' : 'hidden'}`}>
                    <p className="text-gray-600 dark:text-gray-400">
                      Yes, SYLO fully supports private S3 deployments, including those behind a firewall. You can specify custom endpoints, regions, and choose between path-style and virtual-hosted style addressing to connect to your private deployment.
                    </p>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Security FAQs */}
            <div className="border border-gray-200 dark:border-zinc-800 rounded-lg overflow-hidden">
              <div className="bg-gray-50 dark:bg-zinc-900 py-3 px-4 border-b border-gray-200 dark:border-zinc-800">
                <h3 className="text-md font-medium text-gray-800 dark:text-gray-200">Security</h3>
              </div>
              
              <div>
                {/* FAQ Item 5 */}
                <div className="border-b border-gray-200 dark:border-zinc-800 last:border-0">
                  <button
                    className="flex justify-between items-center w-full py-4 px-5 text-left"
                    onClick={() => toggleFaq(4)}
                  >
                    <span className="font-medium text-gray-900 dark:text-gray-100">How does SYLO handle my storage credentials?</span>
                    <span>{openFaq === 4 ? <FiChevronUp /> : <FiChevronDown />}</span>
                  </button>
                  
                  <div className={`px-5 pb-4 ${openFaq === 4 ? 'block' : 'hidden'}`}>
                    <p className="text-gray-600 dark:text-gray-400">
                      SYLO is built with a security-first approach. Your credentials are stored locally in your browser's storage and are never sent to any server other than your storage provider. For additional security, credentials can be stored encrypted using a passphrase that you create.
                    </p>
                  </div>
                </div>
                
                {/* FAQ Item 6 */}
                <div className="border-b border-gray-200 dark:border-zinc-800 last:border-0">
                  <button
                    className="flex justify-between items-center w-full py-4 px-5 text-left"
                    onClick={() => toggleFaq(5)}
                  >
                    <span className="font-medium text-gray-900 dark:text-gray-100">Does SYLO track my usage or data?</span>
                    <span>{openFaq === 5 ? <FiChevronUp /> : <FiChevronDown />}</span>
                  </button>
                  
                  <div className={`px-5 pb-4 ${openFaq === 5 ? 'block' : 'hidden'}`}>
                    <p className="text-gray-600 dark:text-gray-400">
                      No. SYLO is completely client-side and does not include any tracking, analytics, or telemetry. Your file operations and browsing activity are not monitored or recorded in any way.
                    </p>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Features FAQs */}
            <div className="border border-gray-200 dark:border-zinc-800 rounded-lg overflow-hidden">
              <div className="bg-gray-50 dark:bg-zinc-900 py-3 px-4 border-b border-gray-200 dark:border-zinc-800">
                <h3 className="text-md font-medium text-gray-800 dark:text-gray-200">Features</h3>
              </div>
              
              <div>
                {/* FAQ Item 7 */}
                <div className="border-b border-gray-200 dark:border-zinc-800 last:border-0">
                  <button
                    className="flex justify-between items-center w-full py-4 px-5 text-left"
                    onClick={() => toggleFaq(6)}
                  >
                    <span className="font-medium text-gray-900 dark:text-gray-100">Can I upload and download files with SYLO?</span>
                    <span>{openFaq === 6 ? <FiChevronUp /> : <FiChevronDown />}</span>
                  </button>
                  
                  <div className={`px-5 pb-4 ${openFaq === 6 ? 'block' : 'hidden'}`}>
                    <p className="text-gray-600 dark:text-gray-400">
                      Yes, SYLO provides full file management capabilities including uploading files (single or multiple), downloading files, creating folders, and organizing your content. You can upload files via drag-and-drop or file browser.
                    </p>
                  </div>
                </div>
                
                {/* FAQ Item 8 */}
                <div className="border-b border-gray-200 dark:border-zinc-800 last:border-0">
                  <button
                    className="flex justify-between items-center w-full py-4 px-5 text-left"
                    onClick={() => toggleFaq(7)}
                  >
                    <span className="font-medium text-gray-900 dark:text-gray-100">Does SYLO support file previewing?</span>
                    <span>{openFaq === 7 ? <FiChevronUp /> : <FiChevronDown />}</span>
                  </button>
                  
                  <div className={`px-5 pb-4 ${openFaq === 7 ? 'block' : 'hidden'}`}>
                    <p className="text-gray-600 dark:text-gray-400">
                      Yes, SYLO includes built-in preview capabilities for many file types including images, videos, audio files, PDFs, text files, and more. This allows you to view content without downloading it first.
                    </p>
                  </div>
                </div>
                
                {/* FAQ Item 9 */}
                <div className="border-b border-gray-200 dark:border-zinc-800 last:border-0">
                  <button
                    className="flex justify-between items-center w-full py-4 px-5 text-left"
                    onClick={() => toggleFaq(8)}
                  >
                    <span className="font-medium text-gray-900 dark:text-gray-100">Can I share files with others using SYLO?</span>
                    <span>{openFaq === 8 ? <FiChevronUp /> : <FiChevronDown />}</span>
                  </button>
                  
                  <div className={`px-5 pb-4 ${openFaq === 8 ? 'block' : 'hidden'}`}>
                    <p className="text-gray-600 dark:text-gray-400">
                      Yes, SYLO allows you to generate shareable links for any file. You can set an expiration time for these links ranging from 1 hour to 90 days, depending on your storage provider's capabilities.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section - Enhanced */}
      <section className="py-16 text-center bg-gradient-to-b from-gray-50 to-white dark:from-zinc-950 dark:to-black">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-xl overflow-hidden border border-gray-200 dark:border-zinc-800 p-8 md:p-12">
            <div className="max-w-3xl mx-auto">
              <h2 className="text-2xl md:text-3xl font-bold mb-4 text-gray-800 dark:text-gray-200">
                Ready to explore your object storage?
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-400 mb-8 max-w-2xl mx-auto">
                Get started in seconds with no installation or configuration required.
              </p>
              
              <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
                <button
                  onClick={handleGetStarted}
                  className="inline-flex items-center bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-700 text-white font-medium py-3 px-8 rounded-lg shadow-lg hover:shadow-xl transition-all duration-200"
                  disabled={loading}
                >
                  {loading ? 'Loading...' : 'Get Started'}
                  {!loading && <FiArrowRight className="ml-2" />}
                </button>
                
                <Link 
                  href="https://github.com/swaruptripathy/sylo" 
                  className="inline-flex items-center bg-gray-100 dark:bg-zinc-800 hover:bg-gray-200 dark:hover:bg-zinc-700 text-gray-800 dark:text-gray-200 font-medium py-3 px-6 rounded-lg transition-all duration-200"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <FiCode className="mr-2" />
                  View on GitHub
                  <FiExternalLink className="ml-2" size={14} />
                </Link>
              </div>
              
              <div className="mt-8 pt-6 border-t border-gray-100 dark:border-zinc-800 text-sm text-gray-500 dark:text-gray-400">
                <p>
                  By using SYLO, you maintain full control of your data. We never see your files or credentials.
                </p>
                <div className="mt-2 flex justify-center space-x-4">
                  <Link href="/privacy" className="hover:text-blue-600 dark:hover:text-blue-400">Privacy Policy</Link>
                  <Link href="/terms" className="hover:text-blue-600 dark:hover:text-blue-400">Terms of Use</Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      {/* Removed duplicate footer as it's now in the global layout */}
    </div>
  );
}