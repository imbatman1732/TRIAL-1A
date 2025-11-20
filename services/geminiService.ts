import { GoogleGenAI, Modality } from "@google/genai";
import { AspectRatio } from "../types";

// Models
const MODEL_ANALYSIS = 'gemini-3-pro-preview';
const MODEL_EDITING = 'gemini-2.5-flash-image';
const MODEL_GENERATION = 'imagen-4.0-generate-001';

// Helper to get the client safely
const getAiClient = () => {
  // Safety check for process.env to prevent white-screen crashes in local/downloaded environments
  // In a proper environment, process.env.API_KEY will be available.
  const apiKey = (typeof process !== 'undefined' && process.env) ? process.env.API_KEY : '';
  return new GoogleGenAI({ apiKey });
};

/**
 * Generates an image using Imagen 4
 */
export const generateImage = async (prompt: string, aspectRatio: AspectRatio): Promise<string> => {
  try {
    const ai = getAiClient();
    const response = await ai.models.generateImages({
      model: MODEL_GENERATION,
      prompt: prompt,
      config: {
        numberOfImages: 1,
        outputMimeType: 'image/png', // Using PNG for quality
        aspectRatio: aspectRatio,
      },
    });

    const base64ImageBytes = response.generatedImages?.[0]?.image?.imageBytes;
    if (!base64ImageBytes) throw new Error("No image generated");

    return `data:image/png;base64,${base64ImageBytes}`;
  } catch (error) {
    console.error("Error generating image:", error);
    throw error;
  }
};

/**
 * Edits an image using Gemini 2.5 Flash Image (Nano Banana)
 */
export const editImage = async (base64Image: string, prompt: string): Promise<string> => {
  try {
    const ai = getAiClient();
    // Extract base64 data from data URL
    const base64Data = base64Image.split(',')[1];
    const mimeType = base64Image.substring(base64Image.indexOf(':') + 1, base64Image.indexOf(';'));

    const response = await ai.models.generateContent({
      model: MODEL_EDITING,
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Data,
              mimeType: mimeType,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });

    const part = response.candidates?.[0]?.content?.parts?.[0];
    if (part && part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
    
    throw new Error("No image returned from edit operation");
  } catch (error) {
    console.error("Error editing image:", error);
    throw error;
  }
};

/**
 * Analyzes an image using Gemini 3 Pro
 */
export const analyzeImage = async (base64Image: string, prompt: string): Promise<string> => {
  try {
    const ai = getAiClient();
    const base64Data = base64Image.split(',')[1];
    const mimeType = base64Image.substring(base64Image.indexOf(':') + 1, base64Image.indexOf(';'));

    const response = await ai.models.generateContent({
      model: MODEL_ANALYSIS,
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Data,
              mimeType: mimeType,
            },
          },
          {
            text: prompt,
          },
        ],
      },
    });

    return response.text || "No analysis generated.";
  } catch (error) {
    console.error("Error analyzing image:", error);
    throw error;
  }
};

/**
 * Runs the 2-step Magic Enhancement workflow
 */
export const runMagicEnhance = async (
  base64Image: string, 
  removalPrompt: string,
  onStepComplete: (step: 'enhancing' | 'removing_bg', image: string) => void
): Promise<string> => {
  
  // Step 1: Enhancement & Upscaling
  const enhancePrompt = "Improve clarity, sharpness, detail, lighting, and color accuracy. Reduce noise and fix low-light issues. Upscale the image to 1080p resolution while keeping it natural and preserving fine details.";
  
  const enhancedImage = await editImage(base64Image, enhancePrompt);
  onStepComplete('enhancing', enhancedImage);

  // Step 2: Background Removal / Custom Isolation
  const finalPrompt = removalPrompt || "Remove the background cleanly. Detect the main subject accurately and output a high-quality image with a transparent background and smooth, artifact-free edges.";
  
  const finalImage = await editImage(enhancedImage, finalPrompt);
  onStepComplete('removing_bg', finalImage);

  return finalImage;
};