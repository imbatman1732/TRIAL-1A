import React, { useState } from 'react';
import { analyzeImage } from '../../services/geminiService';
import { Button } from '../ui/Button';
import { ImageUploader } from '../ImageUploader';
import { Scan, Search } from 'lucide-react';

export const ImageAnalyzer: React.FC = () => {
  const [inputImage, setInputImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('Describe this image in extreme detail. Identify objects, colors, and the general mood.');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!inputImage) return;
    setIsAnalyzing(true);
    try {
      const result = await analyzeImage(inputImage, prompt);
      setAnalysis(result);
    } catch (e) {
      setAnalysis("Error analyzing image. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="h-full grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-surface p-8 rounded-none border border-neutral-900 flex flex-col">
        <h2 className="text-2xl font-light text-white mb-6 flex items-center tracking-tight">
          <Scan className="w-5 h-5 mr-3 text-white" /> Analysis
        </h2>
        
        <div className="space-y-8 flex-1">
          <ImageUploader onImageSelect={(img) => {
            setInputImage(img);
            setAnalysis(null);
          }} label="Input Source" />

          <div className="space-y-3">
            <label className="text-xs font-bold text-neutral-400 uppercase tracking-widest">Inquiry</label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="w-full h-24 bg-black border border-neutral-800 rounded-none p-4 text-white text-sm placeholder-neutral-700 focus:border-white focus:ring-0 resize-none font-mono"
            />
          </div>

          <Button 
            onClick={handleAnalyze} 
            disabled={!inputImage} 
            isLoading={isAnalyzing}
            className="w-full bg-white text-black hover:bg-neutral-200 rounded-none uppercase tracking-widest text-sm font-bold py-3"
            icon={<Search className="w-4 h-4" />}
          >
            Analyze
          </Button>
        </div>
      </div>

      <div className="bg-surface p-8 rounded-none border border-neutral-900 overflow-hidden flex flex-col">
        <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-widest mb-6">Data Output</h3>
        <div className="flex-1 bg-black border border-neutral-800 p-6 overflow-y-auto font-mono text-sm">
          {analysis ? (
            <div className="prose prose-invert max-w-none">
              <p className="whitespace-pre-wrap text-neutral-300 leading-relaxed">{analysis}</p>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-neutral-700">
              <div className="w-2 h-2 bg-neutral-800 mb-2 rounded-full animate-pulse"></div>
              <p className="text-xs uppercase tracking-widest">{isAnalyzing ? 'Processing...' : 'Awaiting Input'}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};