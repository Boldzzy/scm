import React, { useCallback, useState } from 'react';
import { Upload, FileType } from 'lucide-react';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const files = e.dataTransfer.files;
      if (files.length > 0) {
        onFileSelect(files[0]);
      }
    },
    [onFileSelect]
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files.length > 0) {
        onFileSelect(e.target.files[0]);
      }
    },
    [onFileSelect]
  );

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`
        relative group cursor-pointer
        border-2 border-dashed rounded-2xl p-12 transition-all duration-300
        flex flex-col items-center justify-center text-center
        ${
          isDragging
            ? 'border-brand-500 bg-brand-50 scale-[1.02]'
            : 'border-slate-300 hover:border-brand-400 hover:bg-slate-50'
        }
      `}
    >
      <input
        type="file"
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        accept=".xlsx, .xls, .csv"
        onChange={handleFileInput}
      />
      
      <div className={`
        p-4 rounded-full mb-4 transition-colors duration-300
        ${isDragging ? 'bg-brand-200 text-brand-700' : 'bg-slate-100 text-slate-500 group-hover:bg-brand-100 group-hover:text-brand-600'}
      `}>
        <Upload className="w-8 h-8" />
      </div>

      <h3 className="text-lg font-semibold text-slate-900">
        Drop your Excel file here
      </h3>
      <p className="text-slate-500 mt-2 max-w-sm">
        Support for .xlsx, .xls, and .csv. <br/> 
        <span className="text-xs text-slate-400">Drag & Drop or Click to Browse</span>
      </p>

      <div className="mt-6 flex gap-3 opacity-50">
        <div className="flex items-center gap-1 text-xs text-slate-400">
          <FileType className="w-3 h-3" /> XLSX
        </div>
        <div className="flex items-center gap-1 text-xs text-slate-400">
          <FileType className="w-3 h-3" /> CSV
        </div>
      </div>
    </div>
  );
};

export default FileUpload;