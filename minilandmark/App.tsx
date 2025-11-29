import React, { useState } from 'react';
import { generateMiniatureLandmark } from './services/geminiService';
import { LandmarkGenerationState, UploadedImage } from './types';
import Button from './components/Button';
import ImageUploader from './components/ImageUploader';

const App: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [refImage, setRefImage] = useState<UploadedImage | null>(null);
  const [state, setState] = useState<LandmarkGenerationState>({
    isLoading: false,
    generatedImage: null,
    error: null,
  });

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    setState({ isLoading: true, generatedImage: null, error: null });

    try {
      const resultBase64 = await generateMiniatureLandmark(
        prompt,
        refImage?.base64,
        refImage?.mimeType
      );

      setState({
        isLoading: false,
        generatedImage: resultBase64,
        error: null,
      });
    } catch (err: any) {
      setState({
        isLoading: false,
        generatedImage: null,
        error: err.message || '發生錯誤',
      });
    }
  };

  const handleDownload = () => {
    if (!state.generatedImage) return;

    const link = document.createElement('a');
    link.href = state.generatedImage;
    link.download = `minilandmark-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center">
      {/* Header */}
      <header className="w-full bg-white border-b border-gray-100 sticky top-0 z-10 shadow-sm">
        <div className="max-w-md mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🏰</span>
            <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
              MiniLandmark
            </h1>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-md px-4 py-6 flex flex-col gap-6">
        
        {/* Intro */}
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold text-gray-800">將地標變成微型玩具</h2>
          <p className="text-gray-500 text-sm">
            輸入地點名稱，並可選上傳參考照片，生成可愛的 3D 等軸微型模型。
          </p>
        </div>

        {/* Input Section */}
        <div className="space-y-4 bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              參考圖片 <span className="text-gray-400 font-normal">(選填)</span>
            </label>
            <ImageUploader 
              selectedImage={refImage} 
              onImageSelected={setRefImage} 
            />
          </div>

          <div>
            <label htmlFor="landmark-input" className="block text-sm font-medium text-gray-700 mb-1.5">
              地標名稱或描述
            </label>
            <textarea
              id="landmark-input"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="例如：夕陽下的艾菲爾鐵塔、放煙火的台北101、充滿未來感的古堡..."
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none h-24 text-gray-800 placeholder-gray-400 transition-all bg-gray-50 focus:bg-white"
            />
          </div>

          <Button 
            onClick={handleGenerate} 
            isLoading={state.isLoading}
            disabled={!prompt.trim()}
          >
            生成模型
          </Button>
          
          {state.error && (
            <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100 flex items-start gap-2">
              <span className="mt-0.5">⚠️</span>
              {state.error}
            </div>
          )}
        </div>

        {/* Result Section */}
        {state.generatedImage && (
          <div className="bg-white p-4 rounded-2xl shadow-lg border border-gray-100 animate-fade-in-up">
             <div className="flex items-center justify-between mb-3">
               <h3 className="font-semibold text-gray-800">生成結果</h3>
               <span className="text-xs font-medium px-2 py-1 bg-green-100 text-green-700 rounded-full">完成</span>
             </div>
             
             <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-gray-100 mb-4 group shadow-inner">
               {/* eslint-disable-next-line @next/next/no-img-element */}
               <img 
                 src={state.generatedImage} 
                 alt="Generated Miniature" 
                 className="w-full h-full object-cover"
               />
             </div>

             <div className="grid grid-cols-1 gap-3">
               <Button variant="secondary" onClick={handleDownload}>
                 <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path>
                 </svg>
                 下載圖片
               </Button>
             </div>
          </div>
        )}

      </main>

      <footer className="w-full py-6 text-center text-gray-400 text-xs">
        <p>由 Gemini 2.5 Flash 技術驅動</p>
      </footer>
      
      <style>{`
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up {
          animation: fade-in-up 0.5s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default App;