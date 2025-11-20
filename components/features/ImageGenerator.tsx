import React, { useState } from 'react';
import { AspectRatio } from '../../types';
import { generateImage } from '../../services/geminiService';
import { Button } from '../ui/Button';
import { Wand2, Download, Image as ImageIcon } from 'lucide-react';

export const ImageGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [ratio, setRatio] = useState<AspectRatio>(AspectRatio.SQUARE);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    setError(null);
    try {
      const result = await generateImage(prompt, ratio);
      setGeneratedImage(result);
    } catch (e) {
      setError("Failed to generate image. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const ratios = Object.values(AspectRatio);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-full">
      {/* Controls */}
      <div className="lg:col-span-1 bg-surface p-8 rounded-none border border-neutral-900 flex flex-col gap-8">
        <div>
          <h2 className="text-2xl font-light text-white mb-2 flex items-center tracking-tight">
            <Wand2 className="w-5 h-5 mr-3 text-white" /> Generate
          </h2>
          <p className="text-neutral-500 text-sm font-mono">Powered by Imagen 4</p>
        </div>

        <div className="space-y-3">
          <label className="text-xs font-bold text-neutral-400 uppercase tracking-widest">Prompt</label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe the visual..."
            className="w-full h-40 bg-black border border-neutral-800 rounded-none p-4 text-white placeholder-neutral-700 focus:border-white focus:ring-0 resize-none font-mono text-sm transition-colors"
          />
        </div>

        <div className="space-y-3">
          <label className="text-xs font-bold text-neutral-400 uppercase tracking-widest">Aspect Ratio</label>
          <div className="grid grid-cols-3 gap-2">
            {ratios.map((r) => (
              <button
                key={r}
                onClick={() => setRatio(r)}
                className={`px-2 py-3 rounded-none text-xs font-mono border transition-all ${
                  ratio === r
                    ? 'bg-white border-white text-black'
                    : 'bg-black border-neutral-800 text-neutral-500 hover:border-neutral-600 hover:text-neutral-300'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-auto pt-6 border-t border-neutral-900">
          <Button 
            onClick={handleGenerate} 
            isLoading={isGenerating} 
            disabled={!prompt.trim()} 
            className="w-full py-4 text-sm uppercase tracking-widest font-bold"
          >
            {isGenerating ? 'Processing...' : 'Generate'}
          </Button>
          {error && <p className="text-white text-xs mt-4 text-center border border-white p-2 font-mono">{error}</p>}
        </div>
      </div>

      {/* Output Preview */}
      <div className="lg:col-span-2 bg-neutral-900/20 rounded-none border border-neutral-900 p-8 flex items-center justify-center relative overflow-hidden">
        {generatedImage ? (
          <div className="relative group max-h-full max-w-full">
            <img 
              src={generatedImage} 
              alt="Generated" 
              className="max-h-[75vh] shadow-[0_0_50px_-12px_rgba(255,255,255,0.1)] border border-neutral-800" 
            />
            <div className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity">
              <a 
                href={generatedImage} 
                download={`imagen-${Date.now()}.png`}
                className="bg-black text-white border border-white px-4 py-2 rounded-none hover:bg-white hover:text-black flex items-center gap-3 text-xs uppercase tracking-widest transition-colors font-bold"
              >
                <Download className="w-4 h-4" /> Save
              </a>
            </div>
          </div>
        ) : (
          <div className="text-center text-neutral-700">
            <div className="w-24 h-24 border border-neutral-800 rounded-full flex items-center justify-center mx-auto mb-6">
              <ImageIcon className="w-8 h-8 opacity-50" />
            </div>
            <p className="font-mono text-xs tracking-widest uppercase">Canvas Empty</p>
          </div>
        )}
      </div>
    </div>
  );
};