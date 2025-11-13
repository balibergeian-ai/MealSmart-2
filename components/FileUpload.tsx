import React, { useState, useCallback, useRef } from 'react';
// Fix: Removed unused and non-existent ImageIcon import.
import { UploadCloudIcon, XIcon } from './IconComponents';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  onClear: () => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, onClear }) => {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (files: FileList | null) => {
    if (files && files[0]) {
      const file = files[0];
      onFileSelect(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const onDragEnter = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);
  
  const onDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const onDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const onDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileChange(e.dataTransfer.files);
      e.dataTransfer.clearData();
    }
  }, []);

  const handleClear = () => {
    setImagePreview(null);
    onClear();
    if (fileInputRef.current) {
        fileInputRef.current.value = "";
    }
  };

  if (imagePreview) {
    return (
      <div className="relative group w-full max-w-lg mx-auto">
        <img src={imagePreview} alt="Meal preview" className="rounded-xl shadow-md w-full h-auto object-cover" />
        <button
          onClick={handleClear}
          className="absolute top-2 right-2 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full transition-opacity opacity-0 group-hover:opacity-100"
          aria-label="Clear image"
        >
          <XIcon />
        </button>
      </div>
    );
  }

  return (
    <div
      className={`border-2 border-dashed ${isDragging ? 'border-primary' : 'border-gray-300 dark:border-gray-600'} rounded-xl p-8 text-center cursor-pointer transition-colors duration-300 bg-gray-50 dark:bg-gray-700/50`}
      onDragEnter={onDragEnter}
      onDragLeave={onDragLeave}
      onDragOver={onDragOver}
      onDrop={onDrop}
      onClick={() => fileInputRef.current?.click()}
    >
      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        accept="image/*"
        onChange={(e) => handleFileChange(e.target.files)}
      />
      <div className="flex flex-col items-center justify-center gap-4 text-gray-500 dark:text-gray-400">
        <UploadCloudIcon />
        <p className="text-lg font-semibold">
          <span className="text-primary">Click to upload</span> or drag and drop
        </p>
        <p className="text-sm">PNG, JPG, or WEBP</p>
      </div>
    </div>
  );
};
