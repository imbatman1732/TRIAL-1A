export enum AppMode {
  GENERATE = 'generate',
  EDIT = 'edit',
  ANALYZE = 'analyze',
  MAGIC_ENHANCE = 'magic_enhance',
}

export interface GeneratedImage {
  url: string;
  prompt: string;
  timestamp: number;
}

export interface AnalysisResult {
  text: string;
}

export enum AspectRatio {
  SQUARE = '1:1',
  PORTRAIT = '3:4',
  LANDSCAPE = '4:3',
  WIDE = '16:9',
  TALL = '9:16',
}

export interface MagicWorkflowState {
  step: 'idle' | 'enhancing' | 'removing_bg' | 'complete' | 'error';
  enhancedImage?: string;
  finalImage?: string;
  error?: string;
}