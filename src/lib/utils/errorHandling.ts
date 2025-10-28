/**
 * Standardized error handling utilities for SYLO
 */

// S3 Error types for consistent classification and handling
export enum S3ErrorType {
  AUTHENTICATION = 'AUTHENTICATION',
  PERMISSION = 'PERMISSION',
  NETWORK = 'NETWORK',
  TIMEOUT = 'TIMEOUT',
  NOT_FOUND = 'NOT_FOUND',
  RATE_LIMIT = 'RATE_LIMIT',
  UNKNOWN = 'UNKNOWN'
}

// Error information with user-friendly messages
export interface S3ErrorInfo {
  type: S3ErrorType;
  message: string;
  technicalDetails?: string;
  suggestions?: string[];
}

/**
 * Parse AWS/S3 errors and return standardized error information
 */
export function parseS3Error(error: any): S3ErrorInfo {
  // Default error info
  let errorInfo: S3ErrorInfo = {
    type: S3ErrorType.UNKNOWN,
    message: 'An unknown error occurred while connecting to your storage service.',
    suggestions: ['Try again later', 'Check your internet connection']
  };
  
  // No error case
  if (!error) {
    return errorInfo;
  }
  
  const errorName = error.name || '';
  const errorMessage = error.message || '';
  const errorCode = error.Code || error.code || '';
  
  // Authentication errors
  if (
    errorName === 'InvalidAccessKeyId' || 
    errorCode === 'InvalidAccessKeyId' ||
    errorMessage.includes('invalid access key') ||
    errorName === 'SignatureDoesNotMatch' ||
    errorCode === 'SignatureDoesNotMatch' ||
    errorMessage.includes('signature') ||
    errorName === 'CredentialsError' ||
    errorMessage.includes('credentials')
  ) {
    return {
      type: S3ErrorType.AUTHENTICATION,
      message: 'Authentication failed. Your credentials appear to be invalid.',
      technicalDetails: errorMessage,
      suggestions: [
        'Check that your Access Key ID is correct',
        'Verify your Secret Access Key is correct',
        'Ensure your credentials have not expired',
        'For temporary credentials, check if you need to provide a session token'
      ]
    };
  }
  
  // Permission errors
  if (
    errorName === 'AccessDenied' ||
    errorCode === 'AccessDenied' ||
    errorMessage.includes('access denied') ||
    errorMessage.includes('not authorized')
  ) {
    return {
      type: S3ErrorType.PERMISSION,
      message: 'Access denied. You don\'t have permission to perform this operation.',
      technicalDetails: errorMessage,
      suggestions: [
        'Verify your IAM permissions for this operation',
        'Check bucket policies or ACLs that might be restricting access',
        'Make sure you\'re using the correct AWS account or role'
      ]
    };
  }
  
  // Network errors
  if (
    errorName === 'NetworkError' ||
    errorMessage.includes('network') ||
    errorName === 'NetworkingError' ||
    errorMessage.includes('ENOTFOUND') ||
    errorMessage.includes('ECONNREFUSED')
  ) {
    return {
      type: S3ErrorType.NETWORK,
      message: 'Network error. Unable to connect to the storage service.',
      technicalDetails: errorMessage,
      suggestions: [
        'Check your internet connection',
        'Verify that the endpoint URL is correct',
        'Ensure your network allows connections to the S3 service',
        'Check if a firewall is blocking connections'
      ]
    };
  }
  
  // Timeout errors
  if (
    errorName === 'TimeoutError' ||
    errorMessage.includes('timed out') ||
    errorMessage.includes('timeout')
  ) {
    return {
      type: S3ErrorType.TIMEOUT,
      message: 'The connection timed out while connecting to your storage service.',
      technicalDetails: errorMessage,
      suggestions: [
        'Check if the endpoint is correct and reachable',
        'Your internet connection might be slow or unstable',
        'The service might be experiencing high load or outages'
      ]
    };
  }
  
  // Not found errors
  if (
    errorName === 'NoSuchBucket' ||
    errorCode === 'NoSuchBucket' ||
    errorName === 'NoSuchKey' ||
    errorCode === 'NoSuchKey' ||
    errorName === 'NotFound' ||
    errorCode === 'NotFound' ||
    errorMessage.includes('not found')
  ) {
    return {
      type: S3ErrorType.NOT_FOUND,
      message: 'The requested resource was not found.',
      technicalDetails: errorMessage,
      suggestions: [
        'Verify that the bucket or object exists',
        'Check if the name/key is spelled correctly',
        'Ensure you have the correct region selected'
      ]
    };
  }
  
  // Rate limiting
  if (
    errorName === 'ThrottlingException' ||
    errorCode === 'ThrottlingException' ||
    errorMessage.includes('throttl') ||
    errorName === 'TooManyRequestsException' ||
    errorCode === 'TooManyRequestsException'
  ) {
    return {
      type: S3ErrorType.RATE_LIMIT,
      message: 'Too many requests. The service is throttling your requests.',
      technicalDetails: errorMessage,
      suggestions: [
        'Reduce the frequency of your requests',
        'Wait a few minutes before trying again',
        'Consider implementing exponential backoff for retries'
      ]
    };
  }

  // Custom provider specific handling
  if (errorName === 'NoSuchEndpoint') {
    return {
      type: S3ErrorType.NETWORK,
      message: 'The endpoint could not be reached.',
      technicalDetails: errorMessage,
      suggestions: [
        'Check if the endpoint URL is correct',
        'Verify that your S3-compatible service is running',
        'Ensure your network can reach the specified endpoint'
      ]
    };
  }
  
  // For unknown errors, extract as much information as possible
  return {
    type: S3ErrorType.UNKNOWN,
    message: 'An error occurred while connecting to your storage service.',
    technicalDetails: errorMessage || errorName || errorCode || 'Unknown error',
    suggestions: [
      'Check your credentials and endpoint',
      'Verify your internet connection',
      'Check the service status for outages'
    ]
  };
}

/**
 * Format an error for logging
 */
export function formatErrorForLogging(error: any): string {
  if (!error) return 'Unknown error (null or undefined)';
  
  // Try to get a more detailed representation
  try {
    if (typeof error === 'string') return error;
    
    const details = [];
    
    if (error.name) details.push(`Name: ${error.name}`);
    if (error.message) details.push(`Message: ${error.message}`);
    if (error.code || error.Code) details.push(`Code: ${error.code || error.Code}`);
    if (error.requestId || error.RequestId) details.push(`RequestId: ${error.requestId || error.RequestId}`);
    if (error.statusCode) details.push(`Status: ${error.statusCode}`);
    
    if (error.stack) details.push(`Stack: ${error.stack.split('\n')[0]}`);
    
    return details.join(', ') || JSON.stringify(error);
  } catch (e) {
    return 'Error during error formatting';
  }
}