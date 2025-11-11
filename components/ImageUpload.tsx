import React, { useCallback } from 'react';
import { Upload, Image as ImageIcon } from 'lucide-react';

interface ImageUploadProps {
  onImageSelected: (base64: string) => void;
  selectedImage: string | null;
}

const ImageUpload: React.FC<ImageUploadProps> = ({ onImageSelected, selectedImage }) => {
  const handleFileChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        // Remove data URL prefix for API (data:image/jpeg;base64,)
        const base64Content = base64String.split(',')[1];
        onImageSelected(base64Content);
      };
      reader.readAsDataURL(file);
    }
  }, [onImageSelected]);

  return (
    <div className="w-full max-w-xl mx-auto mb-8">
      <label 
        htmlFor="image-upload" 
        className={`
          relative flex flex-col items-center justify-center w-full h-64 
          border-2 border-dashed rounded-2xl cursor-pointer 
          transition-all duration-300 ease-in-out
          ${selectedImage 
            ? 'border-brand-400 bg-brand-50' 
            : 'border-slate-300 bg-white hover:bg-slate-50 hover:border-brand-300'}
        `}
      >
        {selectedImage ? (
          <div className="absolute inset-0 w-full h-full p-2">
             <img 
               src={`data:image/jpeg;base64,${selectedImage}`} 
               alt="Selected" 
               className="w-full h-full object-contain rounded-xl"
             />
             <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full shadow-sm text-xs font-medium text-slate-600">
               Click to change
             </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center pt-5 pb-6 text-slate-500">
            <Upload className="w-10 h-10 mb-3 text-brand-400" />
            <p className="mb-2 text-sm font-semibold">
              <span className="text-brand-600">Click to upload</span> an image
            </p>
            <p className="text-xs text-slate-400">PNG, JPG (max. 10MB)</p>
          </div>
        )}
        <input 
          id="image-upload" 
          type="file" 
          accept="image/*" 
          className="hidden" 
          onChange={handleFileChange}
        />
      </label>
    </div>
  );
};

export default ImageUpload;
