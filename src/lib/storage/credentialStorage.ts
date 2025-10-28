import CryptoJS from 'crypto-js';
import { S3Credentials } from '../s3/types';

// Key used for encryption (generated once per session)
const ENCRYPTION_KEY = typeof window !== 'undefined' 
  ? sessionStorage.getItem('sylo_encryption_key') || generateEncryptionKey()
  : '';

// Storage key for credentials
const CREDENTIALS_STORAGE_KEY = 's3Credentials';

// Generate a random encryption key and store it in sessionStorage
function generateEncryptionKey(): string {
  const key = CryptoJS.lib.WordArray.random(16).toString();
  if (typeof window !== 'undefined') {
    sessionStorage.setItem('sylo_encryption_key', key);
  }
  return key;
}

// Encrypt the credentials before storing
function encryptCredentials(credentials: S3Credentials): string {
  const credentialsStr = JSON.stringify(credentials);
  return CryptoJS.AES.encrypt(credentialsStr, ENCRYPTION_KEY).toString();
}

// Decrypt stored credentials
function decryptCredentials(encryptedData: string): S3Credentials {
  try {
    const bytes = CryptoJS.AES.decrypt(encryptedData, ENCRYPTION_KEY);
    const decryptedString = bytes.toString(CryptoJS.enc.Utf8);
    return JSON.parse(decryptedString);
  } catch (error) {
    console.error('Failed to decrypt credentials:', error);
    throw new Error('Invalid credentials format');
  }
}

// Save credentials to session storage (encrypted)
export function saveCredentials(credentials: S3Credentials): void {
  if (typeof window === 'undefined') return;
  
  try {
    const encryptedCredentials = encryptCredentials(credentials);
    sessionStorage.setItem(CREDENTIALS_STORAGE_KEY, encryptedCredentials);
  } catch (error) {
    console.error('Failed to save credentials:', error);
    throw error;
  }
}

// Retrieve credentials from session storage (decrypted)
export function getCredentials(): S3Credentials | null {
  if (typeof window === 'undefined') return null;
  
  try {
    const encryptedCredentials = sessionStorage.getItem(CREDENTIALS_STORAGE_KEY);
    if (!encryptedCredentials) return null;
    
    return decryptCredentials(encryptedCredentials);
  } catch (error) {
    console.error('Failed to retrieve credentials:', error);
    // If decryption fails, clear the invalid credentials
    clearCredentials();
    return null;
  }
}

// Check if credentials exist in session storage
export function hasCredentials(): boolean {
  if (typeof window === 'undefined') return false;
  return !!sessionStorage.getItem(CREDENTIALS_STORAGE_KEY);
}

// Clear credentials from session storage
export function clearCredentials(): void {
  if (typeof window === 'undefined') return;
  sessionStorage.removeItem(CREDENTIALS_STORAGE_KEY);
}

// Validate the structure of credentials
export function validateCredentials(credentials: any): credentials is S3Credentials {
  return (
    typeof credentials === 'object' &&
    credentials !== null &&
    typeof credentials.accessKeyId === 'string' &&
    typeof credentials.secretAccessKey === 'string' &&
    typeof credentials.region === 'string' &&
    credentials.accessKeyId.trim() !== '' &&
    credentials.secretAccessKey.trim() !== '' &&
    credentials.region.trim() !== ''
  );
}