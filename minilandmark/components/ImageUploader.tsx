import React, { useRef } from 'react';
import { UploadedImage } from '../types';

interface ImageUploaderProps {
  selectedImage: UploadedImage | null;
  onImageSelected: (image: UploadedImage | null) => void;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ selectedImage, onImageSelected }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("檔案大小需小於 5MB");
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        onImageSelected({
          file,
          previewUrl: URL.createObjectURL(file),
          base64,
          mimeType: file.type
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (fileInputRef.current) fileInputRef.current.value = '';
    onImageSelected(null);
  };

  return (
    <div className="w-full">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/png, image/jpeg, image/webp"
        className="hidden"
        id="image-upload"
      />
      
      {!selectedImage ? (
        <label
          htmlFor="image-upload"
          className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:bg-gray-50 hover:border-indigo-400 transition-colors group"
        >
          <div className="flex flex-col items-center justify-center pt-5 pb-6">
            <svg className="w-8 h-8 mb-3 text-gray-400 group-hover:text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
            </svg>
            <p className="mb-1 text-sm text-gray-500 font-medium">點擊上傳參考圖片</p>
            <p className="text-xs text-gray-400">JPG, PNG (最大 5MB)</p>
          </div>
        </label>
      ) : (
        <div className="relative w-full h-48 bg-gray-100 rounded-xl overflow-hidden border border-gray-200">
           {/* eslint-disable-next-line @next/next/no-img-element */}
          <img 
            src={selectedImage.previewUrl} 
            alt="Reference" 
            className="w-full h-full object-cover opacity-90"
          />
          <div className="absolute inset-0 bg-black/10"></div>
          <button
            onClick={handleClear}
            className="absolute top-2 right-2 p-1.5 bg-white/90 rounded-full text-red-500 hover:text-red-700 hover:bg-white shadow-sm transition-all"
            title="移除圖片"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
          </button>
          <div className="absolute bottom-2 left-2 px-2 py-1 bg-black/50 rounded text-xs text-white backdrop-blur-sm">
            參考圖片
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageUploader;