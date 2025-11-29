export interface LandmarkGenerationState {
  isLoading: boolean;
  generatedImage: string | null; // Base64 string
  error: string | null;
}

export interface UploadedImage {
  file: File;
  previewUrl: string;
  base64: string;
  mimeType: string;
}
