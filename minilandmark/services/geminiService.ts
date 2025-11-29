import { GoogleGenAI, Part } from "@google/genai";

// Initialize Gemini Client
// Note: In a real production app, API keys should be handled securely on a backend.
// Here we assume it is injected via process.env.API_KEY as per instructions.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateMiniatureLandmark = async (
  prompt: string,
  referenceImageBase64?: string,
  referenceMimeType?: string
): Promise<string> => {
  try {
    const model = 'gemini-2.5-flash-image';

    // Construct the prompt to enforce the style
    const stylePrompt = `
      Generate a high-quality 3D rendered image of a miniature scale model.
      Subject: ${prompt}.
      Style: Isometric view, tilt-shift photography effect (blurred foreground and background),
      cute aesthetics, clay or matte plastic texture, highly detailed, studio lighting,
      clean background. It should look like a tiny toy version of the landmark.
    `;

    const parts: Part[] = [];

    // Add reference image if provided
    if (referenceImageBase64 && referenceMimeType) {
      // Clean base64 string if it contains metadata header
      const base64Data = referenceImageBase64.split(',')[1] || referenceImageBase64;
      
      parts.push({
        inlineData: {
          data: base64Data,
          mimeType: referenceMimeType,
        },
      });
      
      parts.push({
        text: "Use this image as a visual reference for the structure, but apply the miniature 3D isometric style described below."
      });
    }

    // Add the text prompt
    parts.push({ text: stylePrompt });

    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: parts,
      },
      config: {
        // imageConfig can be used, but flash-image handles inlineData generation output natively
        // We rely on the model to generate an image part in the response.
      }
    });

    // Parse response for image data
    if (response.candidates && response.candidates.length > 0) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
           // Return standard data URI format
           return `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
        }
      }
    }

    throw new Error("無法生成圖片，請嘗試不同的描述。");

  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(error.message || "圖片生成失敗。");
  }
};