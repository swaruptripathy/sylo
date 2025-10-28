"use client";

import React, { useState, useRef, useEffect } from 'react';
import { FiUpload, FiFile, FiX, FiPlus, FiCheck, FiImage, FiVideo, FiMusic, FiFileText, FiArchive, FiCode, FiPlay, FiMaximize } from 'react-icons/fi';

interface UploadFileModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentPath: string;
  onUploadFiles: (files: File[]) => Promise<void>;
  isUploading: boolean;
  uploadProgress?: number;
}

interface FileWithPreview extends File {
  preview?: string;
  isVideo?: boolean;
}

export default function UploadFileModal({
  isOpen,
  onClose,
  currentPath,
  onUploadFiles,
  isUploading,
  uploadProgress = 0
}: UploadFileModalProps) {
  const [files, setFiles] = useState<FileWithPreview[]>([]);
  const [previewFile, setPreviewFile] = useState<FileWithPreview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadComplete, setUploadComplete] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropZoneRef = useRef<HTMLDivElement>(null);

  // Reset state when modal closes
  useEffect(() => {
    if (!isOpen) {
      setFiles([]);
      setError(null);
      setIsDragging(false);
      setUploadComplete(false);
    }
  }, [isOpen]);
  
  // Watch uploadProgress to detect completion
  useEffect(() => {
    if (uploadProgress === 100 && isUploading) {
      setUploadComplete(true);
    }
  }, [uploadProgress, isUploading]);

  // Add global drag-and-drop handlers when modal is open
  useEffect(() => {
    if (!isOpen) return;
    
    const handleWindowDragOver = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
    };
    
    const handleWindowDrop = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
    };
    
    window.addEventListener('dragover', handleWindowDragOver);
    window.addEventListener('drop', handleWindowDrop);
    
    return () => {
      window.removeEventListener('dragover', handleWindowDragOver);
      window.removeEventListener('drop', handleWindowDrop);
    };
  }, [isOpen]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const fileArray = Array.from(e.target.files);
      setFiles(prev => [...prev, ...fileArray]);
      setError(null);
      setUploadComplete(false);
    }
  };

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };
  
  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Only set isDragging to false if we're leaving the drop zone itself,
    // not when entering a child element within the drop zone
    if (dropZoneRef.current && !dropZoneRef.current.contains(e.relatedTarget as Node)) {
      setIsDragging(false);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };
  
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const fileArray = Array.from(e.dataTransfer.files);
      setFiles(prev => [...prev, ...fileArray]);
      setError(null);
      setUploadComplete(false);
    }
  };
  
  // Get file icon based on file type
  const getFileIcon = (file: File) => {
    const extension = file.name.split('.').pop()?.toLowerCase() || '';
    const imageExts = ['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp', 'bmp'];
    const videoExts = ['mp4', 'webm', 'avi', 'mov', 'wmv', 'flv', 'mkv'];
    const audioExts = ['mp3', 'wav', 'ogg', 'm4a', 'flac', 'aac'];
    const docExts = ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'rtf', 'csv'];
    const archiveExts = ['zip', 'rar', 'tar', 'gz', '7z'];
    const codeExts = ['js', 'ts', 'jsx', 'tsx', 'html', 'css', 'json', 'py', 'java', 'c', 'cpp', 'rb', 'php', 'go'];
    
    if (imageExts.includes(extension)) return <FiImage className="text-blue-500" />;
    if (videoExts.includes(extension)) return <FiVideo className="text-red-500" />;
    if (audioExts.includes(extension)) return <FiMusic className="text-green-500" />;
    if (docExts.includes(extension)) return <FiFileText className="text-amber-600" />;
    if (archiveExts.includes(extension)) return <FiArchive className="text-purple-500" />;
    if (codeExts.includes(extension)) return <FiCode className="text-gray-700 dark:text-gray-300" />;
    
    return <FiFile className="text-gray-500 dark:text-gray-400" />;
  };

  // Format file size
  const formatFileSize = (size: number): string => {
    const units = ['bytes', 'KB', 'MB', 'GB'];
    let unitIndex = 0;
    let fileSize = size;
    
    while (fileSize >= 1024 && unitIndex < units.length - 1) {
      fileSize /= 1024;
      unitIndex++;
    }
    
    return `${fileSize.toFixed(1)} ${units[unitIndex]}`;
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    
    if (files.length === 0) {
      setError('Please select at least one file to upload');
      return;
    }
    
    setUploadComplete(false);
    
    try {
      await onUploadFiles(files);
    } catch (err: any) {
      setError(err.message || 'Failed to upload files');
    }
  };

  const removeFile = (index: number) => {
    setFiles(files.filter((_, i) => i !== index));
    setUploadComplete(false);
  };

  // This function is used to open the file selector dialog when clicking the drop area
  // or when using the "browse files" link inside the drop area
  const openFileSelector = () => {
    fileInputRef.current?.click();
  };

  const clearFiles = () => {
    setFiles([]);
    setUploadComplete(false);
  };
  
  const hasReachedMaxFiles = files.length >= 20; // Set a reasonable max number of files

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-screen items-end justify-center p-4 text-center sm:items-center sm:p-0">
        <div 
          className="fixed inset-0 bg-gray-500/75 dark:bg-gray-900/75 backdrop-blur-sm transition-opacity" 
          onClick={!isUploading ? onClose : undefined}
        ></div>

        <div className="relative transform overflow-hidden rounded-xl bg-white/95 dark:bg-zinc-900/95 backdrop-blur-sm text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-lg border border-gray-200 dark:border-zinc-700">
          {/* Header with gradient border */}
          <div className="h-1 w-full bg-gradient-to-r from-blue-500 to-purple-500"></div>
          
          <div className="px-5 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div className="sm:flex sm:items-start">
              <div className="mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/30 sm:mx-0 sm:h-12 sm:w-12">
                <FiUpload className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                <h3 className="text-xl font-semibold leading-6 text-gray-900 dark:text-gray-100">
                  Upload Files
                </h3>
                <div className="mt-2">
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Current location: <span className="font-medium">{currentPath || 'Root'}</span>
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="mt-4">
                  {/* Drag and drop area with animation */}
                  <div
                    ref={dropZoneRef}
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onDragEnter={handleDragEnter}
                    onDragLeave={handleDragLeave}
                    className={`mt-1 flex justify-center items-center px-6 pt-5 pb-6 border-2 border-dashed rounded-xl transition-all duration-200 
                      ${isDragging 
                        ? 'border-blue-500 dark:border-blue-400 bg-blue-50 dark:bg-blue-900/20' 
                        : 'border-gray-300 dark:border-gray-600 hover:border-blue-400 dark:hover:border-blue-500'
                      }
                      ${hasReachedMaxFiles ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                      ${isUploading ? 'pointer-events-none' : ''}
                    `}
                    onClick={hasReachedMaxFiles || isUploading ? undefined : openFileSelector}
                  >
                    <div className="space-y-2 text-center">
                      <div className={`mx-auto h-14 w-14 flex items-center justify-center rounded-full 
                        ${isDragging ? 'bg-blue-100 dark:bg-blue-900/30 scale-110' : 'bg-gray-100 dark:bg-gray-800'}
                        transition-all duration-200
                      `}>
                        <FiUpload 
                          className={`h-6 w-6 ${isDragging ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400'}`}
                        />
                      </div>
                      
                      <div className="flex flex-col items-center text-sm text-gray-600 dark:text-gray-400">
                        {hasReachedMaxFiles ? (
                          <p className="text-amber-600 dark:text-amber-400 font-medium">
                            Maximum number of files reached
                          </p>
                        ) : (
                          <>
                            <p className="font-medium mb-1">
                              {isDragging ? 'Drop files here' : 'Click or drag files here'}
                            </p>
                            <div className="flex items-center">
                              <button
                                type="button"
                                onClick={openFileSelector}
                                className="relative cursor-pointer rounded-md font-medium text-blue-600 dark:text-blue-400 hover:text-blue-500 dark:hover:text-blue-300 focus-within:outline-none"
                                disabled={hasReachedMaxFiles || isUploading}
                              >
                                <span>Select files</span>
                                <input
                                  id="file-upload"
                                  name="file-upload"
                                  type="file"
                                  className="sr-only"
                                  ref={fileInputRef}
                                  onChange={handleFileChange}
                                  disabled={hasReachedMaxFiles || isUploading}
                                  multiple
                                />
                              </button>
                            </div>
                          </>
                        )}
                        <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                          Supports any file type (max 20 files)
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* File list with thumbnails */}
                  {files.length > 0 && (
                    <div className="mt-5">
                      <div className="flex justify-between items-center mb-3">
                        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          Selected Files ({files.length})
                        </h4>
                        
                        {!isUploading && (
                          <button
                            type="button"
                            onClick={clearFiles}
                            className="text-xs text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 transition-colors"
                          >
                            Clear all
                          </button>
                        )}
                      </div>
                      
                      <div className="max-h-48 overflow-y-auto pr-1 rounded-lg">
                        {files.map((file, index) => (
                          <div
                            key={`${file.name}-${index}`}
                            className="flex items-center justify-between py-2 px-3 bg-gray-50 dark:bg-zinc-800 rounded-lg mb-2 group border border-gray-100 dark:border-zinc-700"
                          >
                            <div className="flex items-center overflow-hidden">
                              <div className="flex-shrink-0 h-8 w-8 flex items-center justify-center bg-gray-200 dark:bg-zinc-700 rounded mr-3">
                                {getFileIcon(file)}
                              </div>
                              <div className="min-w-0">
                                <p className="text-sm text-gray-800 dark:text-gray-200 font-medium truncate" title={file.name}>
                                  {file.name}
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                  {formatFileSize(file.size)}
                                </p>
                              </div>
                            </div>
                            
                            {!isUploading && (
                              <button
                                type="button"
                                onClick={() => removeFile(index)}
                                className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-opacity p-1 ml-2 flex-shrink-0"
                                aria-label="Remove file"
                              >
                                <FiX size={18} />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Animated progress bar */}
                  {isUploading && (
                    <div className="mt-5">
                      <div className="relative">
                        <div className="flex mb-2 items-center justify-between">
                          <div className="flex items-center">
                            {uploadComplete ? (
                              <FiCheck className="text-green-500 mr-2" />
                            ) : (
                              <div className="mr-2 h-4 w-4 rounded-full border-2 border-blue-500 border-t-transparent animate-spin"></div>
                            )}
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                              {uploadComplete ? 'Upload complete!' : `Uploading ${files.length} ${files.length === 1 ? 'file' : 'files'}...`}
                            </span>
                          </div>
                          <div className="text-right">
                            <span className={`text-sm font-medium ${uploadComplete ? 'text-green-600 dark:text-green-400' : 'text-blue-600 dark:text-blue-400'}`}>
                              {uploadProgress}%
                            </span>
                          </div>
                        </div>
                        
                        {/* Enhanced progress bar with animation */}
                        <div className="overflow-hidden h-3 text-xs flex rounded-full bg-gray-200 dark:bg-zinc-700">
                          <div
                            style={{ width: `${uploadProgress}%` }}
                            className={`shadow-lg ${
                              uploadComplete 
                                ? 'bg-green-500' 
                                : 'animate-pulse bg-gradient-to-r from-blue-500 via-blue-400 to-blue-500'
                            } transition-all duration-300 ease-out`}
                          ></div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Error message */}
                  {error && (
                    <div className="mt-3 flex items-center text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 p-3 rounded-lg">
                      <div className="mr-2 flex-shrink-0 rounded-full bg-red-100 dark:bg-red-800/50 p-1">
                        <FiX className="h-4 w-4 text-red-600 dark:text-red-400" />
                      </div>
                      <p>{error}</p>
                    </div>
                  )}
                </form>
              </div>
            </div>
          </div>
          
          {/* Footer buttons - Fixed alignment */}
          <div className="bg-gray-50 dark:bg-zinc-800 px-5 py-4 sm:flex sm:flex-row-reverse sm:px-6 border-t border-gray-100 dark:border-zinc-700/50">
            {uploadComplete ? (
              <button
                type="button"
                className="inline-flex w-full justify-center items-center rounded-lg border border-transparent bg-green-600 px-5 py-2.5 text-base font-medium text-white shadow-sm hover:bg-green-700 sm:ml-3 sm:w-auto sm:text-sm transition-all duration-200"
                onClick={onClose}
              >
                <FiCheck className="mr-1.5" />
                Done
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="inline-flex w-full justify-center items-center rounded-lg border border-transparent bg-blue-600 px-5 py-2.5 text-base font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 sm:ml-3 sm:w-auto sm:text-sm transition-all duration-200"
                  onClick={handleSubmit}
                  disabled={isUploading || files.length === 0}
                >
                  {isUploading ? 'Uploading...' : 'Upload'}
                </button>
                
                <button
                  type="button"
                  className="mt-3 inline-flex w-full justify-center rounded-lg border border-gray-300 dark:border-zinc-600 bg-white dark:bg-zinc-800 px-5 py-2.5 text-base font-medium text-gray-700 dark:text-gray-200 shadow-sm hover:bg-gray-50 dark:hover:bg-zinc-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm transition-all duration-200"
                  onClick={onClose}
                  disabled={isUploading}
                >
                  Cancel
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}