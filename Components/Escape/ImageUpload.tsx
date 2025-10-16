'use client';

import React, { useState, useRef } from 'react';
import styles from './ImageUpload.module.css';

interface ImageUploadProps {
  onImageUpload: (imageUrl: string) => void;
  currentImage?: string;
  onReset?: () => void;
}

const ImageUpload: React.FC<ImageUploadProps> = ({ onImageUpload, currentImage, onReset }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState<string>('');
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateFile = (file: File): boolean => {
    // Check file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setUploadError('Please upload a valid image file (JPG, PNG, GIF, or WebP)');
      return false;
    }

    // Check file size (max 5MB)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      setUploadError('Image must be smaller than 5MB');
      return false;
    }

    setUploadError('');
    return true;
  };

  const processFile = (file: File) => {
    if (!validateFile(file)) return;

    setIsUploading(true);
    
    // Create a FileReader to convert image to data URL
    const reader = new FileReader();
    
    reader.onload = (e) => {
      const result = e.target?.result as string;
      if (result) {
        onImageUpload(result);
        setIsUploading(false);
      }
    };
    
    reader.onerror = () => {
      setUploadError('Error reading file. Please try again.');
      setIsUploading(false);
    };
    
    reader.readAsDataURL(file);
  };

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  };

  const handleBrowseClick = () => {
    fileInputRef.current?.click();
  };

  const handleReset = () => {
    if (onReset) {
      onReset();
      setUploadError('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className={styles.uploadContainer}>
      <h3 className={styles.title}>Escape Room Background</h3>
      
      {/* Hidden file input - always present */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
        onChange={handleFileSelect}
        className={styles.fileInput}
      />
      
      {currentImage ? (
        <div className={styles.previewSection}>
          <div className={styles.previewContainer}>
            <img 
              src={currentImage} 
              alt="Current background" 
              className={styles.preview}
            />
          </div>
          <div className={styles.previewActions}>
            <button 
              className={styles.changeButton}
              onClick={handleBrowseClick}
              type="button"
            >
              Change Image
            </button>
            <button 
              className={styles.resetButton}
              onClick={handleReset}
              type="button"
            >
              Use Default
            </button>
          </div>
        </div>
      ) : (
        <div 
          className={`${styles.dropZone} ${isDragging ? styles.dragging : ''} ${isUploading ? styles.uploading : ''}`}
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onClick={handleBrowseClick}
        >
          {isUploading ? (
            <div className={styles.uploadingState}>
              <div className={styles.spinner}></div>
              <p className={styles.uploadingText}>Uploading...</p>
            </div>
          ) : (
            <>
              <h4 className={styles.dropZoneTitle}>
                {isDragging ? 'Drop image here' : 'Drag & drop your escape room image'}
              </h4>
              <p className={styles.dropZoneText}>or</p>
              <button 
                className={styles.browseButton}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleBrowseClick();
                }}
              >
                Browse Files
              </button>
              <p className={styles.fileInfo}>
                Supported: JPG, PNG, GIF, WebP • Max size: 5MB
              </p>
            </>
          )}
        </div>
      )}

      {uploadError && (
        <div className={styles.errorMessage}>
          ⚠️ {uploadError}
        </div>
      )}

      <div className={styles.infoBox}>
        <p className={styles.infoText}>
          💡 <strong>Tip:</strong> Upload a custom background image for your escape room.
          The image will be used as the clickable area where users find challenges.
        </p>
      </div>
    </div>
  );
};

export default ImageUpload;
