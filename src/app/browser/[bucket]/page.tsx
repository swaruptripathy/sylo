"use client";

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getCredentials, hasCredentials } from '@/lib/storage/credentialStorage';
import { createS3Client, listObjects, getSignedDownloadUrl, getShareableUrl, getFileCategory } from '@/lib/s3/s3Client';
import { S3Object, FileCategory } from '@/lib/s3/types';
import { 
  FiFolder, FiFile, FiImage, FiVideo, FiMusic, 
  FiArchive, FiCode, FiFileText,
  FiSearch, FiGrid, FiList, FiDownload, FiRefreshCw,
  FiFilter, FiXCircle, FiFolderPlus, FiUpload,
  FiHome
} from 'react-icons/fi';
import CreateFolderModal from '@/components/browser/CreateFolderModal';
import UploadFileModal from '@/components/browser/UploadFileModal';

type BucketPageProps = {
  params: {
    bucket: string;
  };
  searchParams?: {
    prefix?: string;
  };
};

type ViewMode = 'grid' | 'list';
type SortField = 'name' | 'size' | 'lastModified';
type SortOrder = 'asc' | 'desc';

export default function BucketPage({ params, searchParams }: BucketPageProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [objects, setObjects] = useState<S3Object[]>([]);
  const [commonPrefixes, setCommonPrefixes] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [currentPath, setCurrentPath] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedFileType, setSelectedFileType] = useState<FileCategory | 'all'>('all');
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
  const [showCreateFolderModal, setShowCreateFolderModal] = useState(false);
  const [showUploadFileModal, setShowUploadFileModal] = useState(false);
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selectedFiles, setSelectedFiles] = useState<Set<string>>(new Set());
  const [isZipping, setIsZipping] = useState(false);
  
  // Count files by category
  const fileCountsByCategory = useMemo(() => {
    const counts: Record<string, number> = {
      all: objects.length,
      image: 0,
      video: 0,
      audio: 0,
      document: 0,
      archive: 0,
      code: 0,
      other: 0
    };
    
    objects.forEach(file => {
      const category = getFileCategory(file.key);
      counts[category]++;
    });
    
    return counts;
  }, [objects]);
  
  const bucket = decodeURIComponent(params.bucket);
  const prefix = searchParams?.prefix || '';

  // Handle sorting
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      // Toggle sort order if clicking the same field
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      // Set new sort field and default to ascending
      setSortField(field);
      setSortOrder('asc');
    }
  };

  // Get icon background color based on file type
  const getFileIconBackground = (file: S3Object) => {
    const category = getFileCategory(file.key);
    
    const bgColors = {
      [FileCategory.Image]: 'rgba(147, 51, 234, 0.1)', // Purple for images
      [FileCategory.Video]: 'rgba(220, 38, 38, 0.1)', // Red for videos
      [FileCategory.Audio]: 'rgba(249, 115, 22, 0.1)', // Orange for audio
      [FileCategory.Document]: 'rgba(59, 130, 246, 0.1)', // Blue for documents
      [FileCategory.Archive]: 'rgba(139, 92, 246, 0.1)', // Purple for archives
      [FileCategory.Code]: 'rgba(34, 197, 94, 0.1)', // Green for code
      [FileCategory.Other]: 'rgba(156, 163, 175, 0.1)' // Gray for other types
    };
    
    return bgColors[category] || bgColors[FileCategory.Other];
  };

  // Get file icon based on file type
  const getFileIcon = (file: S3Object) => {
    const category = getFileCategory(file.key);
    
    const iconMap = {
      [FileCategory.Image]: <FiImage className="text-purple-600" size={20} />,
      [FileCategory.Video]: <FiVideo className="text-red-600" size={20} />,
      [FileCategory.Audio]: <FiMusic className="text-orange-500" size={20} />,
      [FileCategory.Document]: <FiFileText className="text-blue-600" size={20} />,
      [FileCategory.Archive]: <FiArchive className="text-violet-600" size={20} />,
      [FileCategory.Code]: <FiCode className="text-green-600" size={20} />,
      [FileCategory.Other]: <FiFile className="text-gray-500" size={20} />
    };
    
    return iconMap[category] || iconMap[FileCategory.Other];
  };

  // Check if a file can be previewed
  const canPreviewFile = (file: S3Object) => {
    const ext = file.key.split('.').pop()?.toLowerCase();
    return ['jpg', 'jpeg', 'png', 'gif', 'svg', 'pdf', 'txt', 'md', 'html', 'csv'].includes(ext || '');
  };
  
  // Navigate to a folder
  const navigateToFolder = (folderPath: string) => {
    router.push(`/browser/${encodeURIComponent(bucket)}?prefix=${encodeURIComponent(folderPath)}`);
  };

  // Download a file
  const downloadFile = async (file: S3Object, e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
    }
    
    try {
      const credentials = getCredentials();
      if (!credentials) {
        throw new Error('No valid credentials found');
      }

      const s3Client = createS3Client(credentials);
      const url = await getSignedDownloadUrl(s3Client, bucket, file.key);
      
      // Open in new tab or download
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (err: any) {
      console.error(`Error downloading file:`, err);
      setError(`Failed to download file. Error: ${err.message || 'Unknown error'}`);
    }
  };

  // Download multiple files as a ZIP
  const downloadAsZip = async (files: S3Object[]) => {
    try {
      // We need to dynamically import JSZip as it's a client-side only library
      const JSZip = (await import('jszip')).default;
      const zip = new JSZip();
      
      const credentials = getCredentials();
      if (!credentials) {
        throw new Error('No valid credentials found');
      }
      
      const s3Client = createS3Client(credentials);
      
      // Create a folder name based on current date-time
      const folderName = `files_${new Date().toISOString().replace(/[:.]/g, '-')}`;
      const folder = zip.folder(folderName);
      
      if (!folder) {
        throw new Error('Failed to create zip folder');
      }
      
      // Add each file to the zip
      for (const file of files) {
        // Get the file name from the key (removing the path)
        const fileName = file.key.split('/').pop() || file.key;
        
        // Get a signed URL for the file
        const url = await getSignedDownloadUrl(s3Client, bucket, file.key);
        
        // Fetch the file content
        const response = await fetch(url);
        const blob = await response.blob();
        
        // Add the file to the zip
        folder.file(fileName, blob);
      }
      
      // Generate the zip file
      const content = await zip.generateAsync({ type: 'blob' });
      
      // Create download link
      const link = document.createElement('a');
      link.href = URL.createObjectURL(content);
      link.download = `${folderName}.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Clean up the object URL
      URL.revokeObjectURL(link.href);
    } catch (err) {
      console.error('Error creating zip:', err);
      throw err;
    }
  };

  // Preview a file
  const previewFile = async (file: S3Object, e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
    }
    
    try {
      const credentials = getCredentials();
      if (!credentials) {
        throw new Error('No valid credentials found');
      }

      const s3Client = createS3Client(credentials);
      const result = await getShareableUrl(s3Client, bucket, file.key);
      
      // Open in new tab
      window.open(result.url, '_blank', 'noopener,noreferrer');
    } catch (err: any) {
      console.error(`Error previewing file:`, err);
      setError(`Failed to preview file. Error: ${err.message || 'Unknown error'}`);
    }
  };

  // Toggle file selection
  const toggleFileSelection = (file: S3Object) => {
    setSelectedFiles(prev => {
      const newSelection = new Set(prev);
      if (newSelection.has(file.key)) {
        newSelection.delete(file.key);
      } else {
        newSelection.add(file.key);
      }
      return newSelection;
    });
  };

  // Handle file click
  const handleFileClick = (file: S3Object & { displayName: string; isFolder: false }) => {
    // Select/deselect the file when clicked
    toggleFileSelection(file);
  };

  // Select or deselect all files
  const toggleSelectAllFiles = () => {
    // If all files are already selected, clear selection
    const fileKeys = objects.map(obj => obj.key);
    const allSelected = fileKeys.every(key => selectedFiles.has(key));
    
    if (allSelected) {
      setSelectedFiles(new Set());
    } else {
      // Otherwise, select all files
      setSelectedFiles(new Set(fileKeys));
    }
  };

  // Check if all files are selected
  const areAllFilesSelected = useMemo(() => {
    if (objects.length === 0) return false;
    return objects.every(obj => selectedFiles.has(obj.key));
  }, [objects, selectedFiles]);

  // Fetch objects within the bucket
  const fetchObjects = async (isRefreshing: boolean = false) => {
    if (isRefreshing) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    
    setError(null);
    
    try {
      const credentials = getCredentials();
      if (!credentials) {
        throw new Error('No valid credentials found');
      }

      const s3Client = createS3Client(credentials);
      const result = await listObjects(s3Client, bucket, prefix);
      
      setObjects(result.objects);
      setCommonPrefixes(result.commonPrefixes);
      setCurrentPath(prefix);
    } catch (err: any) {
      console.error(`Error fetching objects in bucket ${bucket}:`, err);
      setError(`Failed to load files. Error: ${err.message || 'Unknown error'}`);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Initial load
  useEffect(() => {
    // Check if user has credentials
    if (!hasCredentials()) {
      router.push('/auth');
      return;
    }

    // Set current path from prefix
    setCurrentPath(prefix);

    // Reset search when changing folders
    setSearchQuery('');
    setSelectedFileType('all');

    fetchObjects();
  }, [router, bucket, prefix]);

  // Function definitions for folder creation, file upload, etc.
  // These would be implemented here but for brevity, let's focus on the core functionality

  // Format size in human readable format
  const formatSize = (bytes?: number): string => {
    if (bytes === undefined) return '--';
    
    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    let size = bytes;
    let unitIndex = 0;
    
    while (size >= 1024 && unitIndex < units.length - 1) {
      size /= 1024;
      unitIndex++;
    }
    
    return `${size.toFixed(1)} ${units[unitIndex]}`;
  };

  // Filter and sort content based on search, file type, and sort settings
  const filteredContent = useMemo(() => {
    // Filter folders first
    let filteredFolders = commonPrefixes
      .map(prefixPath => {
        const folderName = prefixPath.replace(prefix, '').replace(/\/$/, '');
        // Apply search filter to folders
        if (searchQuery && !folderName.toLowerCase().includes(searchQuery.toLowerCase())) {
          return null;
        }
        return { 
          prefixPath, 
          name: folderName,
          isFolder: true
        };
      })
      .filter(Boolean) as { prefixPath: string; name: string; isFolder: true }[];
    
    // Filter files
    let filteredFiles = objects
      .map(object => {
        // Extract filename from the key, removing the prefix
        const fileName = object.key.replace(prefix, '');
        if (!fileName) return null; // Skip the current directory itself
        
        // Apply search filter
        if (searchQuery && !fileName.toLowerCase().includes(searchQuery.toLowerCase())) {
          return null;
        }
        
        // Apply file type filter
        if (selectedFileType !== 'all') {
          const fileCategory = getFileCategory(object.key);
          if (fileCategory !== selectedFileType) {
            return null;
          }
        }
        
        return {
          ...object,
          displayName: fileName,
          isFolder: false
        };
      })
      .filter(Boolean) as (S3Object & { displayName: string; isFolder: false })[];
    
    // Sort files
    filteredFiles = [...filteredFiles].sort((a, b) => {
      if (sortField === 'name') {
        return sortOrder === 'asc' 
          ? a.displayName.localeCompare(b.displayName)
          : b.displayName.localeCompare(a.displayName);
      } 
      
      if (sortField === 'size') {
        const sizeA = a.size || 0;
        const sizeB = b.size || 0;
        return sortOrder === 'asc' ? sizeA - sizeB : sizeB - sizeA;
      }
      
      if (sortField === 'lastModified') {
        const dateA = a.lastModified ? new Date(a.lastModified).getTime() : 0;
        const dateB = b.lastModified ? new Date(b.lastModified).getTime() : 0;
        return sortOrder === 'asc' ? dateA - dateB : dateB - dateA;
      }
      
      return 0;
    });
    
    // Sort folders alphabetically
    filteredFolders = [...filteredFolders].sort((a, b) => {
      return sortOrder === 'asc' 
        ? a.name.localeCompare(b.name)
        : b.name.localeCompare(a.name);
    });
    
    return {
      folders: filteredFolders,
      files: filteredFiles,
      isEmpty: filteredFolders.length === 0 && filteredFiles.length === 0
    };
  }, [commonPrefixes, objects, prefix, searchQuery, selectedFileType, sortField, sortOrder]);

  // Basic UI renderers
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-black text-gray-800 dark:text-gray-200">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-4 md:py-6">
        <header className="mb-8">
          <div className="flex items-center mb-6">
            <Link href="/browser" className="flex items-center text-blue-600 dark:text-blue-400 hover:underline mr-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
              </svg>
              Back to Buckets
            </Link>
            
            <div className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 font-medium rounded-full text-sm">
              <span className="font-mono">{bucket}</span>
            </div>
          </div>
          
          {/* Breadcrumbs and Navigation Controls */}
          <div className="flex flex-col md:flex-row items-start md:items-center space-y-3 md:space-y-0 mb-4">
            {/* Breadcrumbs */}
            <div className="flex items-center flex-wrap max-w-full overflow-x-auto scrollbar-hide py-1 flex-1">
              <button 
                onClick={() => router.push(`/browser/${encodeURIComponent(bucket)}`)}
                className="inline-flex items-center px-2.5 py-1.5 bg-gray-100 dark:bg-zinc-800 text-gray-800 dark:text-gray-200 rounded-lg text-sm hover:bg-gray-200 dark:hover:bg-zinc-700 transition-colors"
              >
                <FiHome className="mr-1.5" size={14} />
                Root
              </button>

              {currentPath && (
                <>
                  <span className="mx-2 text-gray-400">/</span>
                  
                  {/* Generate breadcrumb segments based on current path */}
                  {currentPath.split('/').filter(Boolean).map((segment, index, segments) => {
                    // Calculate the path for this breadcrumb
                    const segmentPath = segments.slice(0, index + 1).join('/') + '/';
                    
                    const isLast = index === segments.length - 1;
                    
                    return (
                      <div key={segmentPath} className="inline-flex">
                        {isLast ? (
                          <span className="inline-flex items-center px-2.5 py-1.5 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 rounded-lg text-sm font-medium">
                            {segment}
                          </span>
                        ) : (
                          <>
                            <button
                              onClick={() => navigateToFolder(segmentPath)}
                              className="inline-flex items-center px-2.5 py-1.5 bg-gray-100 dark:bg-zinc-800 text-gray-800 dark:text-gray-200 rounded-lg text-sm hover:bg-gray-200 dark:hover:bg-zinc-700 transition-colors whitespace-nowrap"
                            >
                              {segment}
                            </button>
                            <span className="mx-2 text-gray-400">/</span>
                          </>
                        )}
                      </div>
                    );
                  })}
                </>
              )}
            </div>
          </div>
          
          {/* Controls bar */}
          <div className="flex flex-wrap gap-3 mb-6">
            {/* Search and filter */}
            <div className="flex flex-1 min-w-0 gap-2">
              <div className="relative md:max-w-xs w-full">
                <input
                  type="text"
                  placeholder="Search files and folders..."
                  className="w-full px-4 py-2 pl-10 bg-white dark:bg-zinc-800 text-gray-700 dark:text-gray-200 rounded-lg border border-gray-300 dark:border-zinc-700 focus:outline-none focus:border-blue-500 dark:focus:border-blue-400 transition-colors"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500" />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300"
                  >
                    <FiXCircle />
                  </button>
                )}
              </div>

              {/* File Type Filter */}
              <div className="relative">
                <select
                  className="h-full px-4 py-2 pl-10 bg-white dark:bg-zinc-800 text-gray-700 dark:text-gray-200 rounded-lg border border-gray-300 dark:border-zinc-700 focus:outline-none focus:border-blue-500 dark:focus:border-blue-400 transition-colors appearance-none pr-8"
                  value={selectedFileType}
                  onChange={(e) => setSelectedFileType(e.target.value as FileCategory | 'all')}
                >
                  <option value="all">All Types ({fileCountsByCategory.all})</option>
                  <option value="image">Images ({fileCountsByCategory.image})</option>
                  <option value="video">Videos ({fileCountsByCategory.video})</option>
                  <option value="audio">Audio ({fileCountsByCategory.audio})</option>
                  <option value="document">Documents ({fileCountsByCategory.document})</option>
                  <option value="archive">Archives ({fileCountsByCategory.archive})</option>
                  <option value="code">Code ({fileCountsByCategory.code})</option>
                  <option value="other">Other ({fileCountsByCategory.other})</option>
                </select>
                <FiFilter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500" />
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                  <svg className="h-4 w-4 text-gray-400 dark:text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>
            <button 
              onClick={() => setShowCreateFolderModal(true)}
              className="flex items-center px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-lg transition-all"
            >
              <FiFolderPlus className="mr-2" />
              New Folder
            </button>
            
            <button
              onClick={() => setShowUploadFileModal(true)}
              className="flex items-center px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg transition-all"
            >
              <FiUpload className="mr-2" />
              Upload
            </button>
            
            <button
              onClick={() => fetchObjects(true)}
              className="flex items-center px-4 py-2 bg-white dark:bg-zinc-800 text-gray-700 dark:text-gray-200 rounded-lg border border-gray-300 dark:border-zinc-700 transition-all"
              disabled={refreshing}
            >
              <FiRefreshCw className={`mr-2 ${refreshing ? 'animate-spin text-blue-500' : ''}`} />
              {refreshing ? 'Refreshing...' : 'Refresh'}
            </button>
            
            <div className="flex items-center gap-2 ml-auto">
              <button
                className={`p-2 rounded ${viewMode === 'grid' ? 'bg-blue-500 text-white' : 'text-gray-500'}`}
                onClick={() => setViewMode('grid')}
                title="Grid view"
              >
                <FiGrid size={20} />
              </button>
              <button
                className={`p-2 rounded ${viewMode === 'list' ? 'bg-blue-500 text-white' : 'text-gray-500'}`}
                onClick={() => setViewMode('list')}
                title="List view"
              >
                <FiList size={20} />
              </button>
            </div>
          </div>
        </header>

          {/* Error message */}
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 p-4 rounded-lg mb-6">
              <p className="font-medium">Error</p>
              <p>{error}</p>
            </div>
          )}

          {/* Selection toolbar - shows when files are selected or when in selection mode */}
          {selectedFiles.size > 0 && (
            <div className="mb-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800/60 rounded-lg p-3 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <span className="text-blue-700 dark:text-blue-300 font-medium">
                  {selectedFiles.size} {selectedFiles.size === 1 ? 'item' : 'items'} selected
                </span>
                <div className="flex items-center space-x-3 text-xs">
                  <button 
                    onClick={toggleSelectAllFiles}
                    className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 underline"
                  >
                    {areAllFilesSelected ? 'Deselect all' : 'Select all'}
                  </button>
                  <span className="text-gray-400">|</span>
                  <button 
                    onClick={() => setSelectedFiles(new Set())}
                    className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 underline"
                  >
                    Clear selection
                  </button>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={async () => {
                    // Get selected files
                    const selectedFileObjects = objects.filter(obj => selectedFiles.has(obj.key));
                    
                    if (selectedFileObjects.length === 0) {
                      return;
                    }
                    
                    // For a single file, just use the direct download
                    if (selectedFileObjects.length === 1) {
                      downloadFile(selectedFileObjects[0]);
                      return;
                    }
                    
                    // For multiple files, create a zip and download
                    try {
                      setIsZipping(true);
                      await downloadAsZip(selectedFileObjects);
                    } catch (err: any) {
                      console.error(`Error creating zip:`, err);
                      setError(`Failed to create zip file. Error: ${err.message || 'Unknown error'}`);
                    } finally {
                      setIsZipping(false);
                    }
                  }}
                  disabled={isZipping}
                  className="flex items-center px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-md transition-colors disabled:bg-blue-400 disabled:cursor-not-allowed"
                >
                  {isZipping ? (
                    <>
                      <FiRefreshCw className="mr-1.5 animate-spin" size={14} />
                      Zipping...
                    </>
                  ) : (
                    <>
                      <FiDownload className="mr-1.5" size={14} />
                      Download
                    </>
                  )}
                </button>
                {/* Other bulk actions would go here */}
              </div>
            </div>
          )}

          {/* Loading spinner */}
          {loading && (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-500"></div>
            </div>
          )}

        {/* Content display with List and Grid Views */}
        {!loading && !error && (
          <div className="mb-8">
            {filteredContent.isEmpty ? (
              <div className="bg-white dark:bg-zinc-900 rounded-xl p-12 text-center border border-gray-100 dark:border-zinc-800">
                <div className="flex flex-col items-center">
                  <FiFolder className="text-gray-400 mb-4" size={48} />
                  <h3 className="text-xl font-medium mb-2">This folder is empty</h3>
                  <p className="text-gray-500 mb-6">Upload files or create folders to get started</p>
                </div>
              </div>
            ) : (
              <>
                {viewMode === 'list' ? (
                  <div className="bg-white/80 dark:bg-zinc-900/80 backdrop-filter backdrop-blur-sm rounded-xl shadow-sm overflow-hidden border border-gray-200/50 dark:border-zinc-800/50">
                    <div className="overflow-x-auto">
                      <table className="min-w-full">
                        <colgroup>
                          <col style={{ width: '24px' }} />
                          <col style={{ width: '54%' }} />
                          <col style={{ width: '15%' }} />
                          <col style={{ width: '20%' }} className="hidden md:table-column" />
                          <col style={{ width: '11%' }} />
                        </colgroup>
                        <thead>
                          <tr className="border-b border-gray-200 dark:border-zinc-800/70">
                            <th scope="col" className="py-3.5 px-3 text-center">
                              <div className="flex justify-center">
                                <input
                                  type="checkbox"
                                  className="h-3 w-3 accent-blue-500 cursor-pointer"
                                  checked={areAllFilesSelected}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    toggleSelectAllFiles();
                                  }}
                                  onChange={() => {}}
                                />
                              </div>
                            </th>
                            <th 
                              scope="col" 
                              className="group pl-2 pr-6 py-3.5 text-left text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer font-normal"
                              onClick={() => handleSort('name')}
                            >
                              <div className="flex items-center">
                                <span className="font-medium">Name</span>
                                <div className="ml-2">
                                  {sortField === 'name' ? (
                                    sortOrder === 'asc' ? (
                                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-blue-500" viewBox="0 0 20 20" fill="currentColor">
                                        <path fillRule="evenodd" d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z" clipRule="evenodd" />
                                      </svg>
                                    ) : (
                                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-blue-500" viewBox="0 0 20 20" fill="currentColor">
                                        <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                                      </svg>
                                    )
                                  ) : (
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-400 opacity-0 group-hover:opacity-40 transition-opacity" viewBox="0 0 20 20" fill="currentColor">
                                      <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                                    </svg>
                                  )}
                                </div>
                              </div>
                            </th>
                            <th 
                              scope="col" 
                              className="group px-6 py-3.5 text-left text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer w-1/12 font-normal"
                              onClick={() => handleSort('size')}
                            >
                              <div className="flex items-center">
                                <span className="font-medium">Size</span>
                                <div className="ml-2">
                                  {sortField === 'size' ? (
                                    sortOrder === 'asc' ? (
                                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-blue-500" viewBox="0 0 20 20" fill="currentColor">
                                        <path fillRule="evenodd" d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z" clipRule="evenodd" />
                                      </svg>
                                    ) : (
                                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-blue-500" viewBox="0 0 20 20" fill="currentColor">
                                        <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                                      </svg>
                                    )
                                  ) : (
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-400 opacity-0 group-hover:opacity-40 transition-opacity" viewBox="0 0 20 20" fill="currentColor">
                                      <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                                    </svg>
                                  )}
                                </div>
                              </div>
                            </th>
                            <th 
                              scope="col" 
                              className="group px-6 py-3.5 text-left text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer hidden md:table-cell w-2/12 font-normal"
                              onClick={() => handleSort('lastModified')}
                            >
                              <div className="flex items-center whitespace-nowrap">
                                <span className="font-medium">Last Modified</span>
                                <div className="ml-2">
                                  {sortField === 'lastModified' ? (
                                    sortOrder === 'asc' ? (
                                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-blue-500" viewBox="0 0 20 20" fill="currentColor">
                                        <path fillRule="evenodd" d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z" clipRule="evenodd" />
                                      </svg>
                                    ) : (
                                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-blue-500" viewBox="0 0 20 20" fill="currentColor">
                                        <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                                      </svg>
                                    )
                                  ) : (
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-400 opacity-0 group-hover:opacity-40 transition-opacity" viewBox="0 0 20 20" fill="currentColor">
                                      <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                                    </svg>
                                  )}
                                </div>
                              </div>
                            </th>
                            <th scope="col" className="px-6 py-3.5 text-right text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider w-1/12 font-normal">
                              <span className="font-medium">Actions</span>
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredContent.isEmpty && (
                            <tr>
                              <td colSpan={4} className="px-6 py-10 text-center">
                                <div className="flex flex-col items-center justify-center text-gray-500 dark:text-gray-400">
                                  <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mb-3 text-gray-300 dark:text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                                  </svg>
                                  <p className="text-sm font-medium mb-1">
                                    {searchQuery ? 'No files match your search criteria' : 'This folder is empty'}
                                  </p>
                                  <p className="text-xs">
                                    {searchQuery ? 'Try a different search term' : 'Upload files or create a folder to get started'}
                                  </p>
                                </div>
                              </td>
                            </tr>
                          )}
                          
                          {/* Folders */}
                          {filteredContent.folders.map(({ prefixPath, name }) => (
                            <tr 
                              key={prefixPath} 
                              className="group border-b border-gray-100 dark:border-zinc-800/50 hover:bg-blue-50/40 dark:hover:bg-blue-900/10 cursor-pointer transition-colors"
                              onClick={() => navigateToFolder(prefixPath)}
                            >
                              <td style={{ width: '24px' }} className="py-4 px-3">
                                {/* Empty cell for folders to maintain alignment */}
                              </td>
                              <td className="pl-2 pr-6 py-4 text-sm font-medium text-gray-900 dark:text-gray-100">
                                <div className="flex items-center">
                                  <div className="flex-shrink-0 h-10 w-10 rounded-lg bg-yellow-100 dark:bg-yellow-900/20 flex items-center justify-center mr-3 group-hover:bg-yellow-200 dark:group-hover:bg-yellow-800/30 transition-colors">
                                    <FiFolder className="text-yellow-500" size={20} />
                                  </div>
                                  <div className="min-w-0">
                                    <div className="flex items-center">
                                      <span className="truncate max-w-xs md:max-w-md" title={name}>{name}/</span>
                                    </div>
                                  </div>
                                </div>
                              </td>
                              <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400 whitespace-nowrap">
                                <span className="px-2 py-1 text-xs rounded-md bg-gray-100 dark:bg-zinc-800 font-mono">Folder</span>
                              </td>
                              <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400 whitespace-nowrap hidden md:table-cell">
                                —
                              </td>
                              <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400 text-right">
                                <div className="flex items-center justify-end space-x-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                  <button 
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      navigateToFolder(prefixPath);
                                    }}
                                    className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 bg-blue-100/80 dark:bg-blue-900/30 hover:bg-blue-200 dark:hover:bg-blue-800/30 p-1.5 rounded-lg transition-colors"
                                    title="Open folder"
                                  >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 19a2 2 0 01-2-2V7a2 2 0 012-2h4l2 2h4a2 2 0 012 2v1M5 19h14a2 2 0 002-2v-5a2 2 0 00-2-2H9a2 2 0 00-2 2v5a2 2 0 01-2 2z" />
                                    </svg>
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                          
                          {/* Files */}
                          {filteredContent.files.map((file) => (
                            <tr 
                              key={file.key} 
                              className={`group border-b border-gray-100 dark:border-zinc-800/50 hover:bg-blue-50/40 dark:hover:bg-blue-900/10 cursor-pointer transition-colors ${
                                selectedFiles.has(file.key) ? 'bg-blue-50/30 dark:bg-blue-900/5' : ''
                              }`}
                              onClick={() => handleFileClick(file)}
                            >
                              <td style={{ width: '24px' }} className="py-4 px-3 text-center">
                                <div className="flex justify-center">
                                  <input
                                    type="checkbox"
                                    className="h-3 w-3 accent-blue-500 cursor-pointer"
                                    checked={selectedFiles.has(file.key)}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      toggleFileSelection(file);
                                    }}
                                  />
                                </div>
                              </td>
                              <td className="pl-2 pr-6 py-4 text-sm font-medium text-gray-900 dark:text-gray-100">
                                <div className="flex items-center">
                                  <div className="flex-shrink-0 h-10 w-10 rounded-lg flex items-center justify-center mr-3 transition-colors" 
                                      style={{
                                        backgroundColor: getFileIconBackground(file),
                                      }}>
                                    {getFileIcon(file)}
                                  </div>
                                  <div className="min-w-0">
                                    <div className="flex items-center">
                                      <span className="truncate max-w-xs md:max-w-md" title={file.displayName}>{file.displayName}</span>
                                    </div>
                                    <div className="text-xs text-gray-500 dark:text-gray-400 md:hidden">
                                      {formatSize(file.size)}
                                    </div>
                                  </div>
                                </div>
                              </td>
                              <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400 whitespace-nowrap">
                                <div className="font-mono">{formatSize(file.size)}</div>
                              </td>
                              <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400 whitespace-nowrap hidden md:table-cell">
                                {file.lastModified ? new Date(file.lastModified).toLocaleString() : '—'}
                              </td>
                              <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400 text-right">
                                <div className="flex items-center justify-end space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                  {/* Download button */}
                                  <button 
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      downloadFile(file);
                                    }}
                                    className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 bg-blue-100/80 dark:bg-blue-900/30 hover:bg-blue-200 dark:hover:bg-blue-800/30 p-1.5 rounded-lg transition-colors"
                                    title="Download file"
                                  >
                                    <FiDownload size={16} />
                                  </button>
                                  
                                  {/* Preview button - only for previewable files */}
                                  {canPreviewFile(file) && (
                                    <button 
                                      onClick={(e) => previewFile(file, e)}
                                      className="text-green-600 hover:text-green-800 dark:text-green-400 dark:hover:text-green-300 bg-green-100/80 dark:bg-green-900/30 hover:bg-green-200 dark:hover:bg-green-800/30 p-1.5 rounded-lg transition-colors"
                                      title="Preview file"
                                    >
                                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                      </svg>
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : (
                  /* Grid View */
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
                    {/* Folders */}
                    {filteredContent.folders.map(({ prefixPath, name }) => (
                      <div 
                        key={prefixPath}
                        className="group relative bg-white/90 dark:bg-zinc-900/90 backdrop-blur-sm rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-all duration-300 hover:translate-y-[-3px] cursor-pointer border border-gray-200/50 dark:border-zinc-800/50 flex flex-col"
                        onClick={() => navigateToFolder(prefixPath)}
                      >
                        {/* Subtle top gradient accent */}
                        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-yellow-400 to-yellow-300 opacity-70"></div>
                        
                        <div className="p-5 flex-1 flex flex-col">
                          <div className="flex items-center justify-center mb-3">
                            <div className="h-16 w-16 rounded-2xl bg-yellow-100 dark:bg-yellow-900/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                              <FiFolder className="text-yellow-500" size={32} />
                            </div>
                          </div>
                          
                          <div className="text-center mt-2">
                            <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate w-full" title={name}>
                              {name}/
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">Folder</p>
                          </div>
                          
                          {/* Hidden action bar */}
                          <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-gray-100/90 dark:from-zinc-800/90 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                            <button
                              className="px-3 py-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300"
                              onClick={(e) => {
                                e.stopPropagation();
                                navigateToFolder(prefixPath);
                              }}
                            >
                              Open folder
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                    
                    {/* Files */}
                    {filteredContent.files.map((file) => (
                      <div 
                        key={file.key}
                        className={`group relative bg-white/90 dark:bg-zinc-900/90 backdrop-blur-sm rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-all duration-300 hover:translate-y-[-3px] cursor-pointer border border-gray-200/50 dark:border-zinc-800/50 flex flex-col ${
                          selectedFiles.has(file.key) ? 'ring-2 ring-blue-500 dark:ring-blue-400' : ''
                        }`}
                        onClick={() => handleFileClick(file)}
                      >
                        {/* Checkbox for file selection - more subtle design */}
                        <div className="absolute top-2 left-2 z-10">
                          <div className="bg-white/90 dark:bg-zinc-800/90 rounded-md p-1 shadow-sm">
                            <input
                              type="checkbox"
                              className="h-3.5 w-3.5 accent-blue-500 cursor-pointer"
                              checked={selectedFiles.has(file.key)}
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleFileSelection(file);
                              }}
                            />
                          </div>
                        </div>
                        {/* Type-specific gradient accent */}
                        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-600 to-blue-400 opacity-80"></div>
                        
                        <div className="p-5 flex-1 flex flex-col">
                          <div className="flex items-center justify-center mb-3">
                            <div className="h-16 w-16 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300" 
                                style={{
                                  backgroundColor: getFileIconBackground(file)
                                }}>
                              {getFileIcon(file)}
                            </div>
                          </div>
                          
                          <div className="text-center mt-2 flex-1">
                            <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate w-full" title={file.displayName}>
                              {file.displayName}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                              {formatSize(file.size || 0)}
                            </p>
                          </div>
                          
                          {/* Icon-only action buttons for grid view */}
                          <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-gray-100/90 dark:from-zinc-800/90 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center space-x-3">
                            {/* Download button */}
                            <button
                              className="flex items-center justify-center h-7 w-7 text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 bg-blue-50/90 dark:bg-blue-900/30 rounded-full transition-colors"
                              onClick={(e) => {
                                e.stopPropagation();
                                downloadFile(file);
                              }}
                              title="Download file"
                            >
                              <FiDownload size={14} />
                            </button>
                            
                            {/* Preview button */}
                            {canPreviewFile(file) && (
                              <button
                                className="flex items-center justify-center h-7 w-7 text-green-600 dark:text-green-400 hover:text-green-800 dark:hover:text-green-300 bg-green-50/90 dark:bg-green-900/30 rounded-full transition-colors"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  previewFile(file, e);
                                }}
                                title="Preview file"
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                </svg>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* Modals for creating folders and uploading files */}
        <CreateFolderModal
          isOpen={showCreateFolderModal}
          onClose={() => setShowCreateFolderModal(false)}
          currentPath={currentPath || '/'}
          onCreateFolder={async (folderName: string) => {
            console.log("Creating folder:", folderName);
            // This would be implemented to create a folder
            // In a real implementation, this would call createFolder from s3Client.ts
          }}
          isCreatingFolder={isCreatingFolder}
        />
        
        <UploadFileModal
          isOpen={showUploadFileModal}
          onClose={() => setShowUploadFileModal(false)}
          currentPath={currentPath || '/'}
          onUploadFiles={async (files: File[]) => {
            console.log("Uploading files:", files);
            // This would be implemented to upload files
            // In a real implementation, this would call uploadFile from s3Client.ts
          }}
          isUploading={isUploading}
          uploadProgress={uploadProgress}
        />
      </div>
    </div>
  );
}