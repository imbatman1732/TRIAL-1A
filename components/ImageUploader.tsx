import React, { ChangeEvent, useState } from 'react';
import { Upload, Image as ImageIcon } from 'lucide-react';

interface ImageUploaderProps {
  onImageSelect: (base64: string) => void;
  label?: string;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageSelect, label = "Upload an image" }) => {
  const [preview, setPreview] = useState<string | null>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setPreview(base64);
        onImageSelect(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="w-full">
      <label className="block text-xs font-bold uppercase tracking-widest text-neutral-500 mb-2">
        {label}
      </label>
      <div className="relative group cursor-pointer">
        <input
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
        />
        
        <div className={`
          border border-dashed rounded-lg p-8 flex flex-col items-center justify-center transition-all duration-200
          ${preview ? 'border-neutral-500 bg-neutral-900' : 'border-neutral-800 hover:border-neutral-400 bg-black'}
        `}>
          {preview ? (
            <div className="relative w-full h-64 flex items-center justify-center overflow-hidden rounded">
              <img src={preview} alt="Preview" className="max-w-full max-h-full object-contain grayscale hover:grayscale-0 transition-all duration-500" />
              <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                <p className="text-white font-mono text-sm flex items-center border border-white px-3 py-1 rounded">
                  <Upload className="w-3 h-3 mr-2" /> REPLACE
                </p>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="w-12 h-12 border border-neutral-800 rounded-full flex items-center justify-center mx-auto mb-4 text-neutral-600 group-hover:text-white group-hover:border-white transition-all">
                <ImageIcon className="w-5 h-5" />
              </div>
              <p className="text-neutral-300 font-medium text-sm">Click or drag to upload</p>
              <p className="text-neutral-600 text-xs mt-1 font-mono">JPG, PNG ONLY</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};