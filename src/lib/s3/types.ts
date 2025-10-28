// S3 credential types
export interface S3Credentials {
  accessKeyId: string;
  secretAccessKey: string;
  region: string;
  sessionToken?: string; // Optional for temporary credentials
  endpoint?: string; // Optional custom endpoint for S3-compatible services
  forcePathStyle?: boolean; // Optional flag for S3-compatible services
  isCustomProvider?: boolean; // Flag to indicate non-AWS S3 service
}

// File/object type
export interface S3Object {
  key: string;
  lastModified?: Date;
  size?: number;
  etag?: string;
  contentType?: string;
  isDirectory: boolean;
}

// Bucket type
export interface S3Bucket {
  name: string;
  creationDate?: Date;
}

// Path representation for navigation
export interface S3Path {
  bucket: string;
  prefix: string;
}

// Response for listing objects
export interface ListObjectsResponse {
  objects: S3Object[];
  commonPrefixes: string[];
  nextContinuationToken?: string;
  isTruncated: boolean;
}

// Types of file categories for the UI
export enum FileCategory {
  Image = 'image',
  Video = 'video',
  Audio = 'audio',
  Document = 'document',
  Archive = 'archive',
  Code = 'code',
  Other = 'other'
}

// Extended file metadata for the UI
export interface FileMetadata extends S3Object {
  category: FileCategory;
  thumbnailUrl?: string;
  downloadUrl?: string;
  previewUrl?: string;
}