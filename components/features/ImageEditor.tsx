import React, { useState } from 'react';
import { editImage } from '../../services/geminiService';
import { Button } from '../ui/Button';
import { ImageUploader } from '../ImageUploader';
import { ImagePlus, Download, ArrowRight } from 'lucide-react';

export const ImageEditor: React.FC = () => {
  const [inputImage, setInputImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleEdit = async () => {
    if (!inputImage || !prompt.trim()) return;
    setIsProcessing(true);
    setError(null);
    try {
      const result = await editImage(inputImage, prompt);
      setResultImage(result);
    } catch (e) {
      setError("Failed to edit image. Try a different prompt.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="h-full flex flex-col gap-6">
      <div className="bg-surface p-8 rounded-none border border-neutral-900 h-full flex flex-col">
        <h2 className="text-2xl font-light text-white mb-2 flex items-center tracking-tight">
          <ImagePlus className="w-5 h-5 mr-3 text-white" /> Editor
        </h2>
        <p className="text-neutral-500 text-sm mb-8 font-mono">
          Modify images with Gemini 2.5 Flash.
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start flex-1">
          {/* Input Section */}
          <div className="space-y-6">
            <ImageUploader onImageSelect={(img) => {
              setInputImage(img);
              setResultImage(null); 
            }} label="Source" />
            
            <div className="flex gap-0 border border-neutral-800 p-1 bg-black">
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Instruction (e.g. 'Make it black and white')"
                className="flex-1 bg-transparent border-none px-4 py-3 text-white placeholder-neutral-700 focus:ring-0 text-sm font-mono"
              />
              <Button 
                onClick={handleEdit} 
                disabled={!inputImage || !prompt.trim()}
                isLoading={isProcessing}
                className="rounded-none px-8 border-l border-neutral-800 bg-white text-black hover:bg-neutral-200"
              >
                EXECUTE
              </Button>
            </div>
            {error && <p className="text-white font-mono text-xs border border-white p-2 inline-block">{error}</p>}
          </div>

          {/* Result Section */}
          <div className="relative h-full min-h-[400px] bg-black rounded-none border border-dashed border-neutral-800 flex items-center justify-center p-4">
             {!inputImage && !resultImage && (
                <p className="text-neutral-700 font-mono text-xs uppercase tracking-widest">Output</p>
             )}
             
             {inputImage && !resultImage && !isProcessing && (
               <div className="text-center opacity-50">
                 <ArrowRight className="w-8 h-8 mx-auto mb-4 text-neutral-600" />
                 <p className="text-neutral-600 font-mono text-xs uppercase">Waiting for input</p>
               </div>
             )}

             {resultImage && (
               <div className="relative group w-full h-full flex items-center justify-center">
                  <img src={resultImage} alt="Edited result" className="max-h-full max-w-full object-contain shadow-[0_0_30px_-10px_rgba(255,255,255,0.1)]" />
                  <a 
                    href={resultImage} 
                    download={`edited-${Date.now()}.png`}
                    className="absolute bottom-6 right-6 bg-black text-white border border-white px-4 py-2 text-xs uppercase font-bold tracking-widest flex items-center transition-all opacity-0 group-hover:opacity-100 hover:bg-white hover:text-black"
                  >
                    <Download className="w-4 h-4 mr-2" /> Save
                  </a>
               </div>
             )}
          </div>
        </div>
      </div>
    </div>
  );
};