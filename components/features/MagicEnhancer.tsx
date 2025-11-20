import React, { useState } from 'react';
import { runMagicEnhance } from '../../services/geminiService';
import { Button } from '../ui/Button';
import { ImageUploader } from '../ImageUploader';
import { Sparkles, Layers, Eraser, CheckCircle2, AlertCircle, Download } from 'lucide-react';
import { MagicWorkflowState } from '../../types';

export const MagicEnhancer: React.FC = () => {
  const [inputImage, setInputImage] = useState<string | null>(null);
  const [removalPrompt, setRemovalPrompt] = useState("Remove the background cleanly. Detect the main subject accurately and output a high-quality image with a transparent background and smooth, artifact-free edges.");
  const [state, setState] = useState<MagicWorkflowState>({ step: 'idle' });

  const handleRunWorkflow = async () => {
    if (!inputImage) return;
    
    setState({ step: 'enhancing' });
    
    try {
      const finalResult = await runMagicEnhance(inputImage, removalPrompt, (step, intermediateImage) => {
        if (step === 'enhancing') {
          setState(prev => ({ ...prev, step: 'removing_bg', enhancedImage: intermediateImage }));
        }
      });
      
      setState(prev => ({ ...prev, step: 'complete', finalImage: finalResult }));
    } catch (e) {
      setState(prev => ({ ...prev, step: 'error', error: "Workflow failed." }));
    }
  };

  return (
    <div className="h-full flex flex-col gap-6">
      <div className="bg-surface p-8 rounded-none border border-neutral-900 h-full flex flex-col">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-light text-white flex items-center tracking-tight">
              <Sparkles className="w-5 h-5 mr-3 text-white" /> Pipeline
            </h2>
            <p className="text-neutral-500 text-sm mt-1 font-mono">Enhance &rarr; Upscale &rarr; Isolate</p>
          </div>
        </div>

        {!inputImage ? (
           <div className="max-w-xl mx-auto w-full py-10">
             <ImageUploader onImageSelect={setInputImage} label="Source Material" />
           </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 flex-1 overflow-y-auto">
            {/* Step 1: Input */}
            <div className="relative bg-black p-4 border border-neutral-800 flex flex-col">
              <div className="absolute -top-3 left-4 bg-black border border-neutral-800 px-2 py-1 text-[10px] uppercase tracking-widest text-white">Step 1: Config</div>
              
              <div className="w-full h-48 flex items-center justify-center bg-neutral-900/50 mb-4 border border-neutral-900">
                  <img src={inputImage} alt="Original" className="max-w-full max-h-full object-contain grayscale" />
              </div>

              <div className="space-y-4 flex-1 flex flex-col">
                 <div className="mt-2">
                    <label className="text-[10px] text-neutral-500 uppercase tracking-widest font-bold block mb-2">Isolation Logic</label>
                    <textarea 
                      value={removalPrompt}
                      onChange={(e) => setRemovalPrompt(e.target.value)}
                      disabled={state.step !== 'idle'}
                      className="w-full h-24 bg-neutral-900 border border-neutral-800 p-3 text-xs text-white font-mono focus:border-white focus:outline-none resize-none"
                      placeholder="Describe what to keep or remove..."
                    />
                 </div>
              
                 <div className="mt-auto pt-4 border-t border-neutral-900">
                    {state.step === 'idle' ? (
                        <div className="flex gap-2">
                            <Button onClick={handleRunWorkflow} className="flex-1 bg-white text-black hover:bg-neutral-200 font-bold text-xs uppercase tracking-widest">
                            Run Sequence
                            </Button>
                            <button onClick={() => setInputImage(null)} className="px-3 border border-neutral-800 text-neutral-500 hover:text-white hover:border-white transition-colors text-xs uppercase font-bold">
                                X
                            </button>
                        </div>
                    ) : (
                        <div className="text-center py-2 text-xs font-mono text-neutral-500 uppercase">Processing Locked</div>
                    )}
                 </div>
              </div>
            </div>

            {/* Step 2: Enhancement */}
            <div className={`relative bg-black p-4 border transition-all duration-500 flex flex-col ${state.enhancedImage ? 'border-white shadow-[0_0_15px_rgba(255,255,255,0.1)]' : 'border-neutral-800 opacity-30'}`}>
               <div className="absolute -top-3 left-4 bg-black border border-neutral-800 px-2 py-1 text-[10px] uppercase tracking-widest text-white flex items-center">
                 <Layers className="w-3 h-3 mr-2" /> Enhanced
               </div>
               {state.step === 'enhancing' && !state.enhancedImage && (
                 <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 z-10">
                    <div className="w-8 h-8 border border-neutral-700 border-t-white rounded-full animate-spin mb-4"></div>
                    <p className="text-white text-[10px] uppercase tracking-widest animate-pulse">Processing...</p>
                 </div>
               )}
               <div className="w-full flex-1 flex items-center justify-center bg-neutral-900/20 overflow-hidden min-h-[200px]">
                  {state.enhancedImage ? (
                    <img src={state.enhancedImage} alt="Enhanced" className="max-w-full max-h-full object-contain" />
                  ) : (
                    <div className="w-12 h-12 border border-dashed border-neutral-800 rounded-full flex items-center justify-center">
                        <Layers className="w-4 h-4 text-neutral-800" />
                    </div>
                  )}
               </div>
               {state.enhancedImage && (
                 <div className="mt-4 pt-4 border-t border-neutral-900">
                   <a 
                    href={state.enhancedImage} 
                    download="enhanced-intermediate.png"
                    className="flex items-center justify-center w-full border border-neutral-800 text-neutral-300 hover:border-white hover:text-white py-3 text-xs uppercase tracking-widest font-bold transition-colors"
                   >
                     <Download className="w-3 h-3 mr-2" /> Download
                   </a>
                 </div>
               )}
            </div>

            {/* Step 3: Background Removal */}
            <div className={`relative bg-black p-4 border transition-all duration-500 flex flex-col ${state.finalImage ? 'border-white shadow-[0_0_15px_rgba(255,255,255,0.1)]' : 'border-neutral-800 opacity-30'}`}>
               <div className="absolute -top-3 left-4 bg-black border border-neutral-800 px-2 py-1 text-[10px] uppercase tracking-widest text-white flex items-center">
                 <Eraser className="w-3 h-3 mr-2" /> Isolated
               </div>
               {state.step === 'removing_bg' && (
                 <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 z-10">
                    <div className="w-8 h-8 border border-neutral-700 border-t-white rounded-full animate-spin mb-4"></div>
                    <p className="text-white text-[10px] uppercase tracking-widest animate-pulse">Refining...</p>
                 </div>
               )}
               <div className="w-full flex-1 flex items-center justify-center bg-[radial-gradient(#222_1px,transparent_1px)] [background-size:16px_16px] overflow-hidden mb-4 min-h-[200px]">
                  {state.finalImage ? (
                    <img src={state.finalImage} alt="Final" className="max-w-full max-h-full object-contain" />
                  ) : (
                    <div className="w-12 h-12 border border-dashed border-neutral-800 rounded-full flex items-center justify-center">
                         <Eraser className="w-4 h-4 text-neutral-800" />
                    </div>
                  )}
               </div>
               {state.finalImage && (
                 <div className="mt-auto">
                   <a 
                    href={state.finalImage} 
                    download="magic-result.png"
                    className="flex items-center justify-center w-full bg-white text-black hover:bg-neutral-200 py-3 text-xs uppercase tracking-widest font-bold transition-colors"
                   >
                     <Download className="w-3 h-3 mr-2" /> Download
                   </a>
                 </div>
               )}
            </div>
          </div>
        )}

        {/* Status Bar */}
        {state.step !== 'idle' && (
          <div className="mt-auto pt-6 border-t border-neutral-900 flex items-center justify-between font-mono">
             <span className="text-xs text-neutral-500 uppercase tracking-widest">Status</span>
             
             {state.step === 'enhancing' && <span className="text-white text-xs flex items-center"><span className="w-2 h-2 bg-white rounded-full mr-2 animate-pulse"></span> Upscaling...</span>}
             {state.step === 'removing_bg' && <span className="text-white text-xs flex items-center"><span className="w-2 h-2 bg-white rounded-full mr-2 animate-pulse"></span> Isolating Subject...</span>}
             {state.step === 'complete' && <span className="text-white text-xs flex items-center border border-white px-2 py-1"><CheckCircle2 className="w-3 h-3 mr-2" /> DONE</span>}
             {state.step === 'error' && <span className="text-white text-xs flex items-center border border-white px-2 py-1"><AlertCircle className="w-3 h-3 mr-2" /> FAILED</span>}
          </div>
        )}
      </div>
    </div>
  );
};