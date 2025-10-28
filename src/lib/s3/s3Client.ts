import { 
  S3Client, 
  ListBucketsCommand, 
  ListObjectsV2Command,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  DeleteObjectCommand
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { 
  S3Credentials, 
  S3Bucket, 
  S3Object, 
  ListObjectsResponse, 
  FileCategory 
} from "./types";

// Create S3 client with provided credentials
export const createS3Client = (credentials: S3Credentials): S3Client => {
  const config: any = {
    region: credentials.region,
    credentials: {
      accessKeyId: credentials.accessKeyId,
      secretAccessKey: credentials.secretAccessKey,
    },
  };
  
  // Add session token if provided
  if (credentials.sessionToken) {
    config.credentials.sessionToken = credentials.sessionToken;
  }
  
  // Handle custom S3-compatible services
  if (credentials.endpoint) {
    config.endpoint = credentials.endpoint;
    
    // Many S3-compatible services require forcePathStyle
    if (credentials.forcePathStyle !== false) { // Default to true for custom endpoints
      config.forcePathStyle = true;
    }
  }
  
  return new S3Client(config);
};

// List all available buckets
export const listBuckets = async (client: S3Client): Promise<S3Bucket[]> => {
  try {
    const { Buckets = [] } = await client.send(new ListBucketsCommand({}));
    
    return Buckets.map(bucket => ({
      name: bucket.Name || '',
      creationDate: bucket.CreationDate,
    }));
  } catch (error) {
    console.error("Error listing buckets:", error);
    throw error;
  }
};

// List objects within a bucket with optional prefix
export const listObjects = async (
  client: S3Client, 
  bucket: string, 
  prefix: string = "", 
  continuationToken?: string,
  delimiter: string = "/"
): Promise<ListObjectsResponse> => {
  try {
    const params = {
      Bucket: bucket,
      Prefix: prefix,
      Delimiter: delimiter,
      ContinuationToken: continuationToken,
      MaxKeys: 1000,
    };
    
    const response = await client.send(new ListObjectsV2Command(params));
    
    // Process objects
    const objects = (response.Contents || []).map(item => {
      // Skip the directory itself if it's in the list
      if (item.Key === prefix) {
        return null;
      }
      
      return {
        key: item.Key || '',
        lastModified: item.LastModified,
        size: item.Size,
        etag: item.ETag?.replace(/"/g, ''), // Remove quotes from ETag
        isDirectory: false,
      };
    }).filter(Boolean) as S3Object[];
    
    // Process directories (common prefixes)
    const commonPrefixes = (response.CommonPrefixes || []).map(prefix => 
      prefix.Prefix || ''
    );
    
    return {
      objects,
      commonPrefixes,
      nextContinuationToken: response.NextContinuationToken,
      isTruncated: response.IsTruncated || false,
    };
  } catch (error) {
    console.error(`Error listing objects in ${bucket}/${prefix}:`, error);
    throw error;
  }
};

// Get a signed URL for downloading an object
export const getSignedDownloadUrl = async (
  client: S3Client,
  bucket: string,
  key: string,
  expiresIn: number = 3600
): Promise<string> => {
  try {
    const command = new GetObjectCommand({
      Bucket: bucket,
      Key: key,
    });
    
    return getSignedUrl(client, command, { expiresIn });
  } catch (error) {
    console.error(`Error generating signed URL for ${bucket}/${key}:`, error);
    throw error;
  }
};

// Generate a shareable URL with custom expiration time
export const getShareableUrl = async (
  client: S3Client,
  bucket: string,
  key: string,
  expiresIn: number = 604800 // Default to 7 days (in seconds)
): Promise<{url: string, expiresAt: Date}> => {
  try {
    const command = new GetObjectCommand({
      Bucket: bucket,
      Key: key,
    });
    
    const url = await getSignedUrl(client, command, { expiresIn });
    
    // Calculate expiration date
    const expiresAt = new Date();
    expiresAt.setSeconds(expiresAt.getSeconds() + expiresIn);
    
    return { url, expiresAt };
  } catch (error) {
    console.error(`Error generating shareable URL for ${bucket}/${key}:`, error);
    throw error;
  }
};

// Helper function to determine file category based on extension or content type
export const getFileCategory = (key: string, contentType?: string): FileCategory => {
  const extension = key.split('.').pop()?.toLowerCase() || '';
  
  // Check content type first if available
  if (contentType) {
    if (contentType.startsWith('image/')) return FileCategory.Image;
    if (contentType.startsWith('video/')) return FileCategory.Video;
    if (contentType.startsWith('audio/')) return FileCategory.Audio;
    if (contentType.includes('pdf') || contentType.includes('document') || 
        contentType.includes('text/')) return FileCategory.Document;
  }
  
  // Then check by extension
  const imageExts = ['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp', 'bmp'];
  const videoExts = ['mp4', 'webm', 'avi', 'mov', 'wmv', 'flv', 'mkv'];
  const audioExts = ['mp3', 'wav', 'ogg', 'm4a', 'flac', 'aac'];
  const docExts = ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'rtf', 'csv'];
  const archiveExts = ['zip', 'rar', 'tar', 'gz', '7z'];
  const codeExts = ['js', 'ts', 'jsx', 'tsx', 'html', 'css', 'json', 'py', 'java', 'c', 'cpp', 'rb', 'php', 'go'];
  
  if (imageExts.includes(extension)) return FileCategory.Image;
  if (videoExts.includes(extension)) return FileCategory.Video;
  if (audioExts.includes(extension)) return FileCategory.Audio;
  if (docExts.includes(extension)) return FileCategory.Document;
  if (archiveExts.includes(extension)) return FileCategory.Archive;
  if (codeExts.includes(extension)) return FileCategory.Code;
  
  return FileCategory.Other;
};

// Get metadata for a specific object
export const getObjectMetadata = async (
  client: S3Client,
  bucket: string,
  key: string
): Promise<Record<string, string>> => {
  try {
    const command = new HeadObjectCommand({
      Bucket: bucket,
      Key: key,
    });
    
    const response = await client.send(command);
    
    // Convert metadata to a simple record
    const metadata: Record<string, string> = {};
    
    // Add standard headers
    if (response.ContentType) metadata['Content-Type'] = response.ContentType;
    if (response.ContentLength) metadata['Content-Length'] = response.ContentLength.toString();
    if (response.LastModified) metadata['Last-Modified'] = response.LastModified.toISOString();
    if (response.ETag) metadata['ETag'] = response.ETag.replace(/"/g, '');
    
    // Add custom metadata
    if (response.Metadata) {
      Object.entries(response.Metadata).forEach(([key, value]) => {
        if (value) metadata[key] = value;
      });
    }
    
    return metadata;
  } catch (error) {
    console.error(`Error getting metadata for ${bucket}/${key}:`, error);
    throw error;
  }
};

// Create a folder in S3 (essentially a zero-byte object with a trailing slash)
export const createFolder = async (
  client: S3Client,
  bucket: string,
  folderPath: string
): Promise<boolean> => {
  try {
    // Ensure the path ends with a slash
    const path = folderPath.endsWith('/') ? folderPath : `${folderPath}/`;
    
    // Create an empty object with a trailing slash (S3 convention for folders)
    const command = new PutObjectCommand({
      Bucket: bucket,
      Key: path,
      ContentLength: 0,
    });
    
    await client.send(command);
    return true;
  } catch (error) {
    console.error(`Error creating folder ${bucket}/${folderPath}:`, error);
    throw error;
  }
};

// Upload a file to S3
export const uploadFile = async (
  client: S3Client,
  bucket: string,
  key: string,
  file: File,
  onProgress?: (progress: number) => void
): Promise<string> => {
  try {
    // Read the file content
    const fileContent = await file.arrayBuffer();
    
    // Upload the file
    const command = new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: new Uint8Array(fileContent),
      ContentType: file.type || 'application/octet-stream',
      ContentLength: file.size,
    });
    
    await client.send(command);
    
    // Generate and return a signed URL for the uploaded file
    return getSignedDownloadUrl(client, bucket, key);
  } catch (error) {
    console.error(`Error uploading file ${bucket}/${key}:`, error);
    throw error;
  }
};

// Delete an object from S3
export const deleteObject = async (
  client: S3Client,
  bucket: string,
  key: string
): Promise<boolean> => {
  try {
    const command = new DeleteObjectCommand({
      Bucket: bucket,
      Key: key,
    });
    
    await client.send(command);
    return true;
  } catch (error) {
    console.error(`Error deleting object ${bucket}/${key}:`, error);
    throw error;
  }
};