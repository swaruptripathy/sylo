"use client";

import React, { useState, useRef, useEffect } from 'react';
import { FiFolder, FiX } from 'react-icons/fi';

interface CreateFolderModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentPath: string;
  onCreateFolder: (folderName: string) => Promise<void>;
  isCreatingFolder: boolean;
}

export default function CreateFolderModal({
  isOpen,
  onClose,
  currentPath,
  onCreateFolder,
  isCreatingFolder
}: CreateFolderModalProps) {
  const [folderName, setFolderName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus the input when the modal opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  }, [isOpen]);

  // Reset state when modal closes
  useEffect(() => {
    if (!isOpen) {
      setFolderName('');
      setError(null);
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate folder name
    if (!folderName.trim()) {
      setError('Please enter a folder name');
      return;
    }
    
    // Check for invalid characters
    if (/[\\/:*?"<>|]/.test(folderName)) {
      setError('Folder name contains invalid characters (\\/:*?"<>|)');
      return;
    }
    
    try {
      await onCreateFolder(folderName.trim());
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to create folder');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-screen items-end justify-center p-4 text-center sm:items-center sm:p-0">
        <div 
          className="fixed inset-0 bg-gray-500 dark:bg-gray-900 bg-opacity-75 dark:bg-opacity-75 transition-opacity" 
          onClick={onClose}
        ></div>

        <div className="relative transform overflow-hidden rounded-lg bg-white dark:bg-zinc-900 text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-lg border border-gray-200 dark:border-zinc-700">
          <div className="px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div className="sm:flex sm:items-start">
              <div className="mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/30 sm:mx-0 sm:h-10 sm:w-10">
                <FiFolder className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                <h3 className="text-lg font-medium leading-6 text-gray-900 dark:text-gray-100">
                  Create New Folder
                </h3>
                <div className="mt-2">
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Current location: {currentPath || 'Root'}
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="mt-4">
                  <div>
                    <label htmlFor="folderName" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Folder Name
                    </label>
                    <div className="mt-1">
                      <input
                        type="text"
                        name="folderName"
                        id="folderName"
                        ref={inputRef}
                        className="form-input"
                        placeholder="Enter folder name"
                        value={folderName}
                        onChange={(e) => setFolderName(e.target.value)}
                        disabled={isCreatingFolder}
                      />
                    </div>
                  </div>

                  {error && (
                    <div className="mt-2 text-sm text-red-600 dark:text-red-400">
                      {error}
                    </div>
                  )}
                </form>
              </div>
            </div>
          </div>
          <div className="bg-gray-50 dark:bg-zinc-800 px-4 py-3 sm:flex sm:flex-row-reverse sm:px-6">
            <button
              type="button"
              className="inline-flex w-full justify-center rounded-md border border-transparent bg-blue-600 px-4 py-2 text-base font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 sm:ml-3 sm:w-auto sm:text-sm"
              onClick={handleSubmit}
              disabled={isCreatingFolder}
            >
              {isCreatingFolder ? 'Creating...' : 'Create Folder'}
            </button>
            <button
              type="button"
              className="mt-3 inline-flex w-full justify-center rounded-md border border-gray-300 dark:border-zinc-600 bg-white dark:bg-zinc-800 px-4 py-2 text-base font-medium text-gray-700 dark:text-gray-200 shadow-sm hover:bg-gray-50 dark:hover:bg-zinc-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 sm:mt-0 sm:w-auto sm:text-sm"
              onClick={onClose}
              disabled={isCreatingFolder}
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}