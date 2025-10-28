"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getCredentials, hasCredentials, clearCredentials } from '@/lib/storage/credentialStorage';
import { createS3Client, listBuckets } from '@/lib/s3/s3Client';
import { S3Bucket, S3Credentials } from '@/lib/s3/types';
import { FiDatabase, FiSearch, FiRefreshCw, FiLogOut, FiExternalLink } from 'react-icons/fi';

export default function BrowserPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [buckets, setBuckets] = useState<S3Bucket[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [credentials, setCredentials] = useState<S3Credentials | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    // Check if user has credentials
    if (!hasCredentials()) {
      router.push('/auth');
      return;
    }

    // Fetch buckets
    fetchBuckets();
  }, [router]);

  // Fetch buckets
  const fetchBuckets = async (isRefreshing: boolean = false) => {
    if (isRefreshing) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    
    setError(null);
    
    try {
      const creds = getCredentials();
      if (!creds) {
        throw new Error('No valid credentials found');
      }
      
      console.log("Browser: Using credentials with region:", creds.region, 
        creds.isCustomProvider ? "and custom endpoint" : "");
      
      setCredentials(creds);
      const s3Client = createS3Client(creds);
      
      // Set a timeout for the request
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error("Connection timed out after 20 seconds")), 20000)
      );
      
      // Fetch buckets with timeout
      const bucketsPromise = listBuckets(s3Client);
      const result = await Promise.race([bucketsPromise, timeoutPromise]) as S3Bucket[];
      
      console.log("Browser: Buckets fetched successfully:", result.length);
      setBuckets(result);
    } catch (err: any) {
      console.error('Error fetching buckets:', err);
      
      let errorMessage = 'Failed to load buckets. ';
      
      if (err.name === 'TimeoutError' || err.message?.includes('timed out')) {
        errorMessage += 'The connection timed out. The endpoint may be unreachable.';
      } else if (err.message) {
        errorMessage += `Error: ${err.message}`;
      } else {
        errorMessage += 'Please check your credentials and try again.';
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleLogout = () => {
    clearCredentials();
    router.push('/');
  };

  // Filter buckets by search query
  const filteredBuckets = buckets.filter(bucket => 
    searchQuery ? bucket.name.toLowerCase().includes(searchQuery.toLowerCase()) : true
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-black text-gray-800 dark:text-gray-200">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-4 md:py-6">
        {/* Enhanced header with glass morphism effect */}
        <header className="bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md shadow-lg rounded-xl p-5 md:p-6 mb-8 flex flex-col md:flex-row md:justify-between md:items-center border border-gray-100 dark:border-zinc-800/50">
          <div>
            <div className="flex items-center">
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-blue-400 dark:from-blue-500 dark:to-blue-300 text-transparent bg-clip-text">S3 Explorer</h1>
              <div className="mx-2 w-px h-6 bg-gray-300 dark:bg-zinc-700"></div>
              <h2 className="text-xl font-medium text-gray-800 dark:text-gray-200">Buckets</h2>
            </div>
            
            {credentials && (
              <p className="text-gray-600 dark:text-gray-400 mt-2 flex items-center text-sm">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1 text-gray-500 dark:text-gray-500" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                </svg>
                Region: <span className="font-medium ml-1">{credentials.region}</span>
                {credentials.isCustomProvider && credentials.endpoint && (
                  <span className="ml-2 opacity-80">
                    ({credentials.endpoint.replace(/^https?:\/\//, '')})
                  </span>
                )}
              </p>
            )}
          </div>
          
          <div className="mt-4 md:mt-0 flex flex-col md:flex-row md:items-center space-y-3 md:space-y-0 md:space-x-4">
              <button 
                onClick={() => fetchBuckets(true)} 
                className="flex items-center justify-center md:justify-start px-4 py-2 bg-white dark:bg-zinc-800 border border-gray-300 dark:border-zinc-700 rounded-lg text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-zinc-700 transition-all shadow-sm hover:shadow"
                disabled={refreshing}
              >
              <FiRefreshCw className={`mr-2 ${refreshing ? 'animate-spin' : ''}`} />
              {refreshing ? 'Refreshing...' : 'Refresh'}
            </button>
            
              <button 
                onClick={handleLogout}
                className="flex items-center justify-center md:justify-start px-4 py-2 bg-white dark:bg-zinc-800 border border-gray-300 dark:border-zinc-700 rounded-lg text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-zinc-700 transition-all shadow-sm hover:shadow"
              >
              <FiLogOut className="mr-2" />
              Disconnect
            </button>
          </div>
        </header>

        {error ? (
          <div className="bg-red-100 dark:bg-red-900/30 border border-red-400 dark:border-red-700 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg shadow-sm mb-6" role="alert">
            <p className="font-medium">Connection Error</p>
            <p className="mt-1">{error}</p>
            <div className="mt-3">
              <button 
                onClick={() => router.push('/auth')} 
                className="text-red-700 underline"
              >
                Reconnect with different credentials
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Enhanced Search Bar with animation */}
            <div className="mb-6">
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none transition-colors group-focus-within:text-blue-500">
                  <FiSearch className="text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                </div>
                <input
                  type="text"
                  className="block w-full pl-10 pr-3 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 focus:ring-2 focus:ring-blue-500/20 dark:focus:ring-blue-400/20 focus:border-blue-500 transition-all shadow-sm focus:shadow"
                  placeholder="Search buckets..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                {searchQuery && (
                  <button 
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                    onClick={() => setSearchQuery('')}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                  </button>
                )}
              </div>
            </div>
            
            {/* Buckets Grid */}
            {loading ? (
              <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-500"></div>
              </div>
            ) : (
              <div>
                {filteredBuckets.length === 0 ? (
                  <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-8 text-center">
                    <FiDatabase className="mx-auto text-gray-400 mb-4" size={48} />
                    <h2 className="text-xl font-medium text-gray-800 mb-2">
                      {searchQuery ? 'No buckets found matching your search' : 'No buckets found'}
                    </h2>
                    <p className="text-gray-500 mb-6">
                      {searchQuery 
                        ? `No S3 buckets match "${searchQuery}"`
                        : 'Your S3 account does not have any buckets.'}
                    </p>
                    <div className="flex justify-center">
                      {searchQuery ? (
                        <button 
                          onClick={() => setSearchQuery('')}
                          className="px-4 py-2 bg-blue-600 dark:bg-blue-700 text-white rounded-md hover:bg-blue-700 dark:hover:bg-blue-800 transition-colors"
                        >
                          Clear search
                        </button>
                      ) : (
                        <a 
                          href="https://docs.aws.amazon.com/AmazonS3/latest/userguide/create-bucket-overview.html" 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="flex items-center px-4 py-2 bg-blue-600 dark:bg-blue-700 text-white rounded-md hover:bg-blue-700 dark:hover:bg-blue-800 transition-colors"
                        >
                          Learn how to create a bucket
                          <FiExternalLink className="ml-2" size={14} />
                        </a>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredBuckets.map((bucket) => (
                      <div 
                        key={bucket.name} 
                        className="bg-white/90 dark:bg-zinc-900/90 backdrop-filter backdrop-blur-sm rounded-xl shadow-sm overflow-hidden hover:shadow-lg transition-all duration-300 hover:translate-y-[-3px] border border-gray-100 dark:border-zinc-800/50"
                      >
                          <div className="p-6 relative overflow-hidden">
                            <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-blue-600 to-blue-400 opacity-80"></div>
                          <div className="flex items-start justify-between">
                            <div>
                              <div className="bg-blue-50 dark:bg-blue-900/20 py-2 px-3 rounded-lg border border-blue-100 dark:border-blue-800/50 mb-4 -mt-1">
                                <h3 className="font-bold text-lg text-blue-700 dark:text-blue-300 break-all">{bucket.name}</h3>
                              </div>
                              
                              {bucket.creationDate && (
                                <p className="text-sm text-gray-500 mt-1 dark:text-gray-400">
                                  <span className="font-medium">Created:</span> {new Date(bucket.creationDate).toLocaleDateString()}
                                </p>
                              )}
                              {credentials && (
                                <p className="text-sm text-gray-500 mt-1 dark:text-gray-400">
                                  <span className="font-medium">Region:</span> {credentials.region}
                                </p>
                              )}
                            </div>
                            <div>
                            <div className="flex space-x-1">
                              <span className="bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-300 text-xs px-2.5 py-0.5 rounded-full flex items-center">
                                <span className="w-1.5 h-1.5 bg-blue-500 rounded-full mr-1"></span>
                                S3
                              </span>
                              {credentials && credentials.isCustomProvider && (
                                <span className="bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300 text-xs px-2.5 py-0.5 rounded-full">
                                  Custom
                                </span>
                              )}
                            </div>
                            </div>
                          </div>
                          
                          <div className="mt-6">
                            <Link 
                              href={`/browser/${encodeURIComponent(bucket.name)}`}
                              className="inline-flex items-center justify-center w-full px-4 py-2.5 bg-gradient-to-r from-blue-600 to-blue-500 dark:from-blue-500 dark:to-blue-400 text-white rounded-lg hover:from-blue-700 hover:to-blue-600 dark:hover:from-blue-600 dark:hover:to-blue-500 transition-all duration-300 shadow-sm hover:shadow group"
                            >
                              Browse files
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-1.5 transition-transform duration-300 group-hover:translate-x-1.5" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M10.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L12.586 11H5a1 1 0 110-2h7.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
                              </svg>
                            </Link>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                
                {/* Stats */}
                {filteredBuckets.length > 0 && (
                  <div className="mt-4 text-sm text-gray-500">
                    Showing {filteredBuckets.length} {filteredBuckets.length === 1 ? 'bucket' : 'buckets'}
                    {searchQuery && ` matching "${searchQuery}"`}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}