import React, { useState } from 'react';
import { AppMode } from './types';
import { ImageGenerator } from './components/features/ImageGenerator';
import { ImageEditor } from './components/features/ImageEditor';
import { ImageAnalyzer } from './components/features/ImageAnalyzer';
import { MagicEnhancer } from './components/features/MagicEnhancer';
import { Wand2, ImagePlus, Scan, Sparkles, LayoutGrid } from 'lucide-react';

const App: React.FC = () => {
  const [mode, setMode] = useState<AppMode>(AppMode.GENERATE);

  const renderContent = () => {
    switch (mode) {
      case AppMode.GENERATE:
        return <ImageGenerator />;
      case AppMode.EDIT:
        return <ImageEditor />;
      case AppMode.ANALYZE:
        return <ImageAnalyzer />;
      case AppMode.MAGIC_ENHANCE:
        return <MagicEnhancer />;
      default:
        return <ImageGenerator />;
    }
  };

  const navItems = [
    { id: AppMode.GENERATE, label: 'Generate', icon: <Wand2 className="w-5 h-5" /> },
    { id: AppMode.EDIT, label: 'Edit', icon: <ImagePlus className="w-5 h-5" /> },
    { id: AppMode.ANALYZE, label: 'Analyze', icon: <Scan className="w-5 h-5" /> },
    { id: AppMode.MAGIC_ENHANCE, label: 'Pipeline', icon: <Sparkles className="w-5 h-5" /> },
  ];

  return (
    <div className="flex h-screen w-screen bg-background text-neutral-200 font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className="w-20 lg:w-64 flex-shrink-0 bg-background border-r border-neutral-900 flex flex-col">
        <div className="h-20 flex items-center justify-center lg:justify-start lg:px-8 border-b border-neutral-900">
          <LayoutGrid className="w-6 h-6 text-white" />
          <span className="hidden lg:block ml-4 font-bold text-lg text-white tracking-tighter uppercase">PixelForge</span>
        </div>
        
        <nav className="flex-1 py-8 px-0 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setMode(item.id)}
              className={`w-full flex items-center justify-center lg:justify-start px-8 py-4 transition-all duration-200 group border-l-2 ${
                mode === item.id
                  ? 'bg-neutral-900 text-white border-white'
                  : 'text-neutral-500 hover:text-white hover:bg-neutral-950 border-transparent'
              }`}
            >
              <span className={`${mode === item.id ? 'text-white' : 'text-neutral-600 group-hover:text-white'} transition-colors`}>
                {item.icon}
              </span>
              <span className="hidden lg:block ml-4 text-sm font-medium uppercase tracking-widest">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-8 border-t border-neutral-900">
          <div className="bg-neutral-900/50 p-4 border border-neutral-800">
            <p className="text-[10px] text-neutral-500 text-center lg:text-left uppercase tracking-widest leading-relaxed">
              Engine<br className="hidden lg:block"/>
              <span className="text-white font-bold">Gemini 2.5 Flash</span>
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative bg-background">
        <header className="h-20 flex-shrink-0 border-b border-neutral-900 bg-background/80 backdrop-blur-md flex items-center px-10 z-10 justify-between">
          <h1 className="text-xl font-light text-white uppercase tracking-widest">
            {navItems.find(n => n.id === mode)?.label}
          </h1>
          <div className="text-xs font-mono text-neutral-600">V 2.0.1 // BLACK_EDITION</div>
        </header>
        
        <div className="flex-1 overflow-y-auto p-0">
          <div className="h-full w-full">
            {renderContent()}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;