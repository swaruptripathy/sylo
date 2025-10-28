"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { S3Client } from '@aws-sdk/client-s3';
import { createS3Client, listBuckets } from '@/lib/s3/s3Client';
import { saveCredentials } from '@/lib/storage/credentialStorage';
import { S3Credentials } from '@/lib/s3/types';

export default function CredentialForm() {
  const router = useRouter();
  const [credentials, setCredentials] = useState<S3Credentials>({
    accessKeyId: '',
    secretAccessKey: '',
    region: 'us-east-1', // Default region
    sessionToken: '', // Optional
    endpoint: '', // Optional for S3-compatible services
    forcePathStyle: true, // Usually needed for S3-compatible services
    isCustomProvider: false,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [useCustomRegion, setUseCustomRegion] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [debugMode, setDebugMode] = useState(false);
  const [connectionDetails, setConnectionDetails] = useState<string | null>(null);

  // Handle form input changes
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    if (name === 'isCustomProvider') {
      // Handle checkbox
      const checked = (e.target as HTMLInputElement).checked;
      setCredentials(prev => ({ 
        ...prev, 
        isCustomProvider: checked,
        // Reset endpoint if turning off custom provider
        endpoint: checked ? prev.endpoint : '',
      }));
    } else {
      setCredentials(prev => ({ ...prev, [name]: value }));
    }
    
    if (error) setError(null);
  };
  
  // Toggle custom region input
  const handleCustomRegionToggle = () => {
    setUseCustomRegion(prev => !prev);
    if (!useCustomRegion) {
      // Switching to custom region
      setCredentials(prev => ({ ...prev, region: '' }));
    } else {
      // Switching back to predefined regions
      setCredentials(prev => ({ ...prev, region: 'us-east-1' }));
    }
  };

  // Validate credentials by attempting to list buckets
  const validateAndSaveCredentials = async () => {
    setLoading(true);
    setError(null);
    setConnectionDetails(null);
    
    // Initialize connection log
    let logMessages = [`Connecting with: 
    - Access Key: ${credentials.accessKeyId.substring(0, 4)}...
    - Region: ${credentials.region}
    - Custom Provider: ${credentials.isCustomProvider ? 'Yes' : 'No'}
    ${credentials.isCustomProvider ? `- Endpoint: ${credentials.endpoint}` : ''}
    ${credentials.isCustomProvider ? `- Force Path Style: ${credentials.forcePathStyle ? 'Yes' : 'No'}` : ''}
    `];
    
    // Update connection details in debug mode
    const updateLog = (newMessage: string) => {
      logMessages.push(newMessage);
      if (debugMode) {
        setConnectionDetails(logMessages.join("\n"));
      }
    };
    
    // Initial log display
    if (debugMode) {
      setConnectionDetails(logMessages.join("\n"));
    }
    
    try {
      console.log("Attempting to connect with credentials:", {
        ...credentials,
        secretAccessKey: "******" // Don't log the actual secret
      });
      
      updateLog("Creating S3 client...");
      
      // Create a test S3 client with the provided credentials
      const client: S3Client = createS3Client(credentials);
      
      updateLog("Attempting to list buckets...");
      
      // Set a timeout to handle unresponsive endpoints
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error("Connection timed out after 15 seconds")), 15000)
      );
      
      // Attempt to list buckets as a validation test with timeout
      const bucketsPromise = listBuckets(client);
      
      await Promise.race([bucketsPromise, timeoutPromise]);
      
      updateLog("Connection successful! Buckets retrieved.");
      console.log("Connection successful, buckets retrieved");
      
      // If successful, save the credentials
      saveCredentials(credentials);
      
      // Redirect to browser page
      router.push('/browser');
    } catch (err: any) {
      console.error('Credential validation error:', err);
      
      // Provide more detailed error messages
      let errorMessage = 'Connection failed. ';
      
      if (err.name === 'TimeoutError' || err.message?.includes('timed out')) {
        errorMessage += 'The connection timed out. The endpoint may be unreachable.';
      } else if (err.name === 'NoSuchEndpoint') {
        errorMessage += 'The endpoint could not be reached. Please check the URL.';
      } else if (err.name === 'InvalidAccessKeyId') {
        errorMessage += 'Invalid Access Key ID.';
      } else if (err.name === 'SignatureDoesNotMatch') {
        errorMessage += 'Invalid Secret Access Key.';
      } else if (err.name === 'NetworkError' || err.message?.includes('network')) {
        errorMessage += 'Network error. Check your internet connection and endpoint URL.';
      } else if (err.name === 'CredentialsError' || err.message?.includes('credentials')) {
        errorMessage += 'Invalid credentials. Check your Access Key and Secret Key.';
      } else if (err.name === 'AccessDenied' || err.message?.includes('access denied')) {
        errorMessage += 'Access denied. You may not have permission to list buckets.';
      } else if (err.message) {
        // Include the actual error message from AWS
        errorMessage += `Error: ${err.message}`;
      } else {
        errorMessage += 'Please check your credentials and endpoint URL.';
      }
      
      updateLog(`Connection failed: ${errorMessage}`);
      updateLog(`Error details: ${JSON.stringify(err)}`);
      
      console.log("Setting error:", errorMessage);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    validateAndSaveCredentials();
  };

  // Comprehensive AWS regions for the dropdown (updated October 2025)
  const awsRegions = [
    // Americas
    { value: 'us-east-1', label: 'US East (N. Virginia)' },
    { value: 'us-east-2', label: 'US East (Ohio)' },
    { value: 'us-west-1', label: 'US West (N. California)' },
    { value: 'us-west-2', label: 'US West (Oregon)' },
    { value: 'ca-central-1', label: 'Canada (Central)' },
    { value: 'ca-west-1', label: 'Canada West (Calgary)' },
    { value: 'sa-east-1', label: 'South America (São Paulo)' },
    
    // Europe
    { value: 'eu-north-1', label: 'Europe (Stockholm)' },
    { value: 'eu-west-1', label: 'Europe (Ireland)' },
    { value: 'eu-west-2', label: 'Europe (London)' },
    { value: 'eu-west-3', label: 'Europe (Paris)' },
    { value: 'eu-central-1', label: 'Europe (Frankfurt)' },
    { value: 'eu-central-2', label: 'Europe (Zurich)' },
    { value: 'eu-south-1', label: 'Europe (Milan)' },
    { value: 'eu-south-2', label: 'Europe (Spain)' },
    
    // Asia Pacific
    { value: 'ap-south-1', label: 'Asia Pacific (Mumbai)' },
    { value: 'ap-south-2', label: 'Asia Pacific (Hyderabad)' },
    { value: 'ap-northeast-1', label: 'Asia Pacific (Tokyo)' },
    { value: 'ap-northeast-2', label: 'Asia Pacific (Seoul)' },
    { value: 'ap-northeast-3', label: 'Asia Pacific (Osaka)' },
    { value: 'ap-southeast-1', label: 'Asia Pacific (Singapore)' },
    { value: 'ap-southeast-2', label: 'Asia Pacific (Sydney)' },
    { value: 'ap-southeast-3', label: 'Asia Pacific (Jakarta)' },
    { value: 'ap-southeast-4', label: 'Asia Pacific (Melbourne)' },
    { value: 'ap-east-1', label: 'Asia Pacific (Hong Kong)' },
    
    // Middle East
    { value: 'me-south-1', label: 'Middle East (Bahrain)' },
    { value: 'me-central-1', label: 'Middle East (UAE)' },
    
    // Africa
    { value: 'af-south-1', label: 'Africa (Cape Town)' },
    
    // China (requires specific AWS China account)
    { value: 'cn-north-1', label: 'China (Beijing)' },
    { value: 'cn-northwest-1', label: 'China (Ningxia)' },
    
    // AWS GovCloud (US) - requires specific GovCloud account
    { value: 'us-gov-east-1', label: 'AWS GovCloud (US-East)' },
    { value: 'us-gov-west-1', label: 'AWS GovCloud (US-West)' },
    
    // Israel
    { value: 'il-central-1', label: 'Israel (Tel Aviv)' },
  ];

  return (
    <div className="p-7 rounded-xl bg-gray-900/70 backdrop-blur-md border border-gray-800 shadow-2xl shadow-blue-900/10">
      <h2 className="text-2xl font-semibold mb-6 text-white">
        <span className="inline-flex items-center">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 mr-2 text-blue-400">
            <path fillRule="evenodd" d="M12 1.5a5.25 5.25 0 00-5.25 5.25v3a3 3 0 00-3 3v6.75a3 3 0 003 3h10.5a3 3 0 003-3v-6.75a3 3 0 00-3-3v-3c0-2.9-2.35-5.25-5.25-5.25zm3.75 8.25v-3a3.75 3.75 0 10-7.5 0v3h7.5z" clipRule="evenodd" />
          </svg>
          Connect to S3
        </span>
      </h2>
      
      {error && (
        <div className="bg-red-900/30 border border-red-800 text-red-300 px-4 py-3 rounded-lg relative mb-6" role="alert">
          <span className="block sm:inline">{error}</span>
          
          {/* Add troubleshooting tips for custom endpoints */}
          {credentials.isCustomProvider && (
            <div className="mt-4 pt-3 border-t border-red-800">
              <p className="font-semibold text-sm">Troubleshooting Tips:</p>
              <ul className="list-disc list-inside text-sm mt-2 space-y-1">
                <li>Verify your endpoint URL is correct (include https://)</li>
                <li>Make sure your region matches exactly what your provider requires</li>
                <li>Check if your S3-compatible service requires special configuration</li>
                <li>Verify your access and secret keys are correct</li>
                <li>Check for CORS restrictions on your S3 service</li>
              </ul>
            </div>
          )}
        
          {/* Debug mode toggle */}
          <div className="mt-2">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={debugMode}
                onChange={(e) => setDebugMode(e.target.checked)}
                className="mr-2 accent-blue-500"
              />
              <span className="text-xs text-gray-400">Enable debug mode</span>
            </label>
          </div>
          
          {/* Connection details debug panel */}
          {debugMode && connectionDetails && (
            <div className="mt-3 p-3 bg-gray-800/50 border border-gray-700 rounded-md text-xs font-mono whitespace-pre-wrap text-gray-300">
              {connectionDetails}
            </div>
          )}
        </div>
      )}
      
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="accessKeyId" className="block text-sm font-medium text-gray-300 mb-2">
            AWS Access Key ID
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 2a1 1 0 00-1 1v1.323l-3.954 1.582A1 1 0 004 6.868V16a1 1 0 001 1h10a1 1 0 001-1V6.868a1 1 0 00-.546-.963L11 4.323V3a1 1 0 00-1-1zM5.868 7.868l6.263-2.506A1 1 0 0113 6.868v2.745l-7 3.5V7.868zm7.132 4.324l-7-3.5v4.106l7 2.333V12.192z" clipRule="evenodd" />
              </svg>
            </div>
            <input
              type="text"
              id="accessKeyId"
              name="accessKeyId"
              value={credentials.accessKeyId}
              onChange={handleChange}
              className="pl-10 pr-4 py-2.5 w-full bg-gray-800/60 border border-gray-700 focus:border-blue-500 rounded-lg text-white shadow-sm focus:ring-2 focus:ring-blue-500/30 focus:outline-none transition-colors"
              required
              autoComplete="off"
              placeholder="Enter your access key ID"
            />
          </div>
        </div>
        
        <div>
          <label htmlFor="secretAccessKey" className="block text-sm font-medium text-gray-300 mb-2">
            AWS Secret Access Key
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
              </svg>
            </div>
            <input
              type="password"
              id="secretAccessKey"
              name="secretAccessKey"
              value={credentials.secretAccessKey}
              onChange={handleChange}
              className="pl-10 pr-4 py-2.5 w-full bg-gray-800/60 border border-gray-700 focus:border-blue-500 rounded-lg text-white shadow-sm focus:ring-2 focus:ring-blue-500/30 focus:outline-none transition-colors"
              required
              autoComplete="off"
              placeholder="Enter your secret access key"
            />
          </div>
        </div>
        
        <div>
          <div className="flex justify-between items-center mb-2">
            <label htmlFor="region" className="block text-sm font-medium text-gray-300">
              Region
            </label>
            <button 
              type="button" 
              onClick={handleCustomRegionToggle} 
              className="text-xs text-blue-400 hover:text-blue-300 flex items-center"
            >
              {useCustomRegion ? "Use predefined regions" : "Use custom region"}
              <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 ml-1" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
          
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
              </svg>
            </div>
            
            {useCustomRegion ? (
              <input
                type="text"
                id="region"
                name="region"
                placeholder="Enter custom region (e.g., eus3)"
                value={credentials.region}
                onChange={handleChange}
                className="pl-10 pr-4 py-2.5 w-full bg-gray-800/60 border border-gray-700 focus:border-blue-500 rounded-lg text-white shadow-sm focus:ring-2 focus:ring-blue-500/30 focus:outline-none transition-colors"
                required
              />
            ) : (
              <select
                id="region"
                name="region"
                value={credentials.region}
                onChange={handleChange}
                className="pl-10 pr-4 py-2.5 w-full bg-gray-800/60 border border-gray-700 focus:border-blue-500 rounded-lg text-white shadow-sm focus:ring-2 focus:ring-blue-500/30 focus:outline-none transition-colors appearance-none"
                required
              >
                <optgroup label="Americas">
                  {awsRegions
                    .filter(r => r.value.startsWith('us-') || r.value.startsWith('ca-') || r.value.startsWith('sa-'))
                    .map(region => (
                      <option key={region.value} value={region.value}>
                        {region.label} ({region.value})
                      </option>
                  ))}
                </optgroup>
                <optgroup label="Europe">
                  {awsRegions
                    .filter(r => r.value.startsWith('eu-'))
                    .map(region => (
                      <option key={region.value} value={region.value}>
                        {region.label} ({region.value})
                      </option>
                  ))}
                </optgroup>
                <optgroup label="Asia Pacific">
                  {awsRegions
                    .filter(r => r.value.startsWith('ap-'))
                    .map(region => (
                      <option key={region.value} value={region.value}>
                        {region.label} ({region.value})
                      </option>
                  ))}
                </optgroup>
                <optgroup label="Middle East & Africa">
                  {awsRegions
                    .filter(r => r.value.startsWith('me-') || r.value.startsWith('af-') || r.value.startsWith('il-'))
                    .map(region => (
                      <option key={region.value} value={region.value}>
                        {region.label} ({region.value})
                      </option>
                  ))}
                </optgroup>
                <optgroup label="Special Regions">
                  {awsRegions
                    .filter(r => r.value.startsWith('cn-') || r.value.startsWith('us-gov-'))
                    .map(region => (
                      <option key={region.value} value={region.value}>
                        {region.label} ({region.value})
                      </option>
                  ))}
                </optgroup>
              </select>
            )}
          </div>
          {!useCustomRegion && <p className="text-xs text-gray-500 mt-1">Region code is shown in parentheses</p>}
        </div>
        
        <div>
          <label htmlFor="sessionToken" className="block text-sm font-medium text-gray-300 mb-2">
            Session Token (Optional)
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" viewBox="0 0 20 20" fill="currentColor">
                <path d="M9 2a2 2 0 00-2 2v8a2 2 0 002 2h6a2 2 0 002-2V6.414A2 2 0 0016.414 5L14 2.586A2 2 0 0012.586 2H9z" />
                <path d="M3 8a2 2 0 012-2v10h8a2 2 0 01-2 2H5a2 2 0 01-2-2V8z" />
              </svg>
            </div>
            <input
              type="password"
              id="sessionToken"
              name="sessionToken"
              value={credentials.sessionToken}
              onChange={handleChange}
              className="pl-10 pr-4 py-2.5 w-full bg-gray-800/60 border border-gray-700 focus:border-blue-500 rounded-lg text-white shadow-sm focus:ring-2 focus:ring-blue-500/30 focus:outline-none transition-colors"
              autoComplete="off"
              placeholder="Enter session token if using temporary credentials"
            />
          </div>
          <p className="text-xs text-gray-400 mt-1">Only required for temporary credentials</p>
        </div>
        
        <div className="mt-2">
          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="text-sm text-blue-400 hover:text-blue-300 flex items-center"
          >
            <span>{showAdvanced ? "Hide" : "Show"} advanced options</span>
            <span className="ml-1">{showAdvanced ? "▲" : "▼"}</span>
          </button>
        </div>
        
        {showAdvanced && (
          <div className="mt-2 p-4 border border-gray-700 rounded-md bg-gray-800/50 backdrop-blur-sm">
            <div className="mb-4">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  name="isCustomProvider"
                  checked={credentials.isCustomProvider}
                  onChange={handleChange}
                  className="mr-2 accent-blue-500"
                />
                <span className="text-sm font-medium text-gray-300">This is an S3-compatible service (not AWS)</span>
              </label>
              <p className="text-xs text-gray-400 mt-1 ml-6">
                Enable this for MinIO, Ceph, Backblaze B2, etc.
              </p>
            </div>
            
            {credentials.isCustomProvider && (
              <>
                <div className="mb-4">
                  <label htmlFor="endpoint" className="block text-sm font-medium text-gray-300 mb-1">
                    Custom Endpoint URL
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M12.586 4.586a2 2 0 112.828 2.828l-3 3a2 2 0 01-2.828 0 1 1 0 00-1.414 1.414 4 4 0 005.656 0l3-3a4 4 0 00-5.656-5.656l-1.5 1.5a1 1 0 101.414 1.414l1.5-1.5zm-5 5a2 2 0 012.828 0 1 1 0 101.414-1.414 4 4 0 00-5.656 0l-3 3a4 4 0 105.656 5.656l1.5-1.5a1 1 0 10-1.414-1.414l-1.5 1.5a2 2 0 11-2.828-2.828l3-3z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <input
                      type="text"
                      id="endpoint"
                      name="endpoint"
                      placeholder="https://your-s3-compatible-endpoint.com"
                      value={credentials.endpoint}
                      onChange={handleChange}
                      className="pl-10 pr-4 py-2.5 w-full bg-gray-800/60 border border-gray-700 focus:border-blue-500 rounded-lg text-white shadow-sm focus:ring-2 focus:ring-blue-500/30 focus:outline-none transition-colors"
                      required={credentials.isCustomProvider}
                    />
                  </div>
                  <p className="text-xs text-gray-400 mt-1">
                    The endpoint URL of your S3-compatible storage service
                  </p>
                </div>
                
                <div>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="forcePathStyle"
                      checked={credentials.forcePathStyle}
                      onChange={(e) => {
                        setCredentials(prev => ({
                          ...prev,
                          forcePathStyle: e.target.checked
                        }));
                      }}
                      className="mr-2 accent-blue-500"
                    />
                    <span className="text-sm font-medium text-gray-300">Force path style addressing</span>
                  </label>
                  <p className="text-xs text-gray-400 mt-1 ml-6">
                    Usually required for S3-compatible services
                  </p>
                </div>
              </>
            )}
          </div>
        )}
        
        <div className="pt-4">
          <button
            type="submit"
            className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white font-medium py-3 px-5 rounded-lg shadow-md hover:shadow-lg transition-all duration-300 flex items-center justify-center"
            disabled={loading}
          >
            {loading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Connecting...
              </>
            ) : credentials.isCustomProvider ? 'Connect to S3-Compatible Storage' : 'Connect to AWS S3'}
          </button>
        </div>
        
        <div className="text-center text-sm text-gray-400 mt-4">
          <p>Your credentials are encrypted and stored only in your browser&apos;s session.</p>
          <p className="mt-1">They will be cleared when you close your browser.</p>
          
          {credentials.isCustomProvider && !error && (
            <p className="mt-3 pt-3 border-t border-gray-700 text-xs">
              <strong className="text-blue-400">Note for S3-compatible storage:</strong> Some services may require specific 
              configuration. If you have trouble connecting, please check your service's documentation.
            </p>
          )}
        </div>
      </form>
    </div>
  );
}