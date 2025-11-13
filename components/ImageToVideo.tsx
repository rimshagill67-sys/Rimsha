import React, { useState, useEffect } from 'react';
import { generateImageToVideo } from '../services/geminiService';
import LoadingSpinner from './LoadingSpinner';
import { useCredits } from '../hooks/useCredits';
import { saveCreation } from '../services/galleryService';
import ApiKeySelector from './ApiKeySelector';

const COST = 25;

const loadingMessages = [
    'Analyzing source image...',
    'Conceptualizing animation paths...',
    'Breathing life into pixels...',
    'Rendering motion frames...',
    'Synchronizing visual flow...',
    'Finalizing the animated sequence...',
];

const ImageToVideo: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<React.ReactNode | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [currentMessage, setCurrentMessage] = useState(loadingMessages[0]);
  const [resetApiKeySelector, setResetApiKeySelector] = useState(false);
  // FIX: Renamed destructured `useCredits` to `spendCredits` to avoid a naming conflict with the `useCredits` hook.
  const { credits, useCredits: spendCredits, addCredits } = useCredits();

  useEffect(() => {
    let interval: number;
    if (isLoading) {
      interval = window.setInterval(() => {
        setCurrentMessage(prev => {
          const currentIndex = loadingMessages.indexOf(prev);
          return loadingMessages[(currentIndex + 1) % loadingMessages.length];
        });
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim() || !imageFile) {
      setError('Please provide an image and a prompt.');
      return;
    }
    if (credits < COST) {
      setError(`You need ${COST} credits to animate an image.`);
      return;
    }

    setIsLoading(true);
    setError(null);
    setVideoUrl(null);
    setIsSaved(false);
    setCurrentMessage(loadingMessages[0]);
    
    if (!spendCredits(COST)) {
      setIsLoading(false);
      setError(`An error occurred while processing credits.`);
      return;
    }

    try {
      const url = await generateImageToVideo(prompt, imageFile);
      setVideoUrl(url);
    } catch (err) {
      let errorMessage = 'An unknown error occurred.';
      let isApiKeyError = false;

      if (err instanceof Error) {
        errorMessage = err.message;
      } else if (typeof err === 'string') {
        errorMessage = err;
      } else if (err && typeof err === 'object' && 'message' in err) {
        errorMessage = String((err as {message: unknown}).message);
      }
      
      const rawErrorString = JSON.stringify(err);
      isApiKeyError = errorMessage.includes("Requested entity was not found") || rawErrorString.includes("Requested entity was not found");
      
      if (isApiKeyError) {
        setError(
            <span>
                API Key Error: The selected key is invalid or lacks permissions.
                Please select a new API key for a project with billing enabled.
                <a 
                    href="https://ai.google.dev/gemini-api/docs/billing" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="ml-2 text-indigo-400 hover:underline font-semibold"
                >
                    Learn more.
                </a>
            </span>
        );
        setResetApiKeySelector(true);
      } else {
        setError(errorMessage);
      }
      addCredits(COST); // Refund
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = () => {
    if (!videoUrl) return;
    const link = document.createElement('a');
    link.href = videoUrl;
    link.download = `ai-world-animation-${Date.now()}.mp4`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  const handleSave = () => {
    if (!videoUrl || !prompt) return;
    saveCreation({ type: 'video', url: videoUrl, prompt });
    setIsSaved(true);
  };

  const hasEnoughCredits = credits >= COST;

  return (
    <ApiKeySelector
      resetTrigger={resetApiKeySelector}
      onResetComplete={() => setResetApiKeySelector(false)}
    >
        <div className="space-y-6">
        <div className="p-6 bg-gray-800 rounded-xl shadow-lg">
            <h2 className="text-2xl font-bold text-white mb-4">Image to Video Generator</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
                <label htmlFor="file-upload" className="block text-sm font-medium text-gray-300 mb-2">Upload Image</label>
                <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-600 border-dashed rounded-md">
                <div className="space-y-1 text-center">
                    {imagePreview ? (
                    <img src={imagePreview} alt="Preview" className="mx-auto h-24 w-auto rounded-md" />
                    ) : (
                    <svg className="mx-auto h-12 w-12 text-gray-500" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true"><path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></svg>
                    )}
                    <div className="flex text-sm text-gray-500">
                    <label htmlFor="file-upload" className="relative cursor-pointer bg-gray-700 rounded-md font-medium text-indigo-400 hover:text-indigo-300 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-offset-gray-800 focus-within:ring-indigo-500 px-2">
                        <span>Upload a file</span>
                        <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleFileChange} accept="image/*" disabled={isLoading} />
                    </label>
                    <p className="pl-1">or drag and drop</p>
                    </div>
                    <p className="text-xs text-gray-600">{imageFile ? imageFile.name : 'PNG, JPG, GIF up to 10MB'}</p>
                </div>
                </div>
            </div>
            <div className="relative h-full flex flex-col">
                <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="e.g., Make the clouds move, add gentle rain, and a zoom-in effect"
                    className="w-full h-full p-3 bg-gray-700 border border-gray-600 rounded-lg text-gray-200 placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition duration-300"
                    rows={7}
                    disabled={isLoading}
                />
                <div className="absolute bottom-3 right-3 text-xs font-semibold bg-gray-900/50 text-yellow-400 py-1 px-2 rounded-md">
                    Cost: {COST} Credits
                </div>
            </div>
            </div>
            <button
            onClick={handleGenerate}
            disabled={isLoading || !prompt.trim() || !imageFile || !hasEnoughCredits}
            className="mt-6 w-full flex justify-center items-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold py-3 px-4 rounded-lg hover:opacity-90 transition-opacity duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
            {isLoading ? <LoadingSpinner size="h-5 w-5" /> : null}
            {isLoading ? 'Animating...' : 'Generate Video'}
            </button>
        </div>
        
        {!hasEnoughCredits && !isLoading && (
            <div className="p-4 bg-yellow-900/50 text-yellow-300 border border-yellow-700 rounded-lg">
            You don't have enough credits to animate an image.
            </div>
        )}
        {error && <div className="p-4 bg-red-900/50 text-red-300 border border-red-700 rounded-lg">{error}</div>}
        
        <div className="flex flex-col justify-center items-center min-h-[30rem] bg-gray-800/50 rounded-xl border-2 border-dashed border-gray-700 p-4">
            {isLoading ? (
                <div className="text-center">
                    <LoadingSpinner size="h-12 w-12" />
                    <p className="mt-4 text-gray-400 animate-pulse">{currentMessage}</p>
                    <p className="text-xs text-gray-500 mt-2">(This may take several minutes)</p>
                </div>
            ) : videoUrl ? (
            <div className="text-center">
                <video src={videoUrl} controls autoPlay loop className="max-w-full max-h-[40rem] rounded-lg shadow-2xl" />
                <div className="flex justify-center items-center gap-4 mt-4">
                <button
                    onClick={handleSave}
                    disabled={isSaved}
                    className="flex justify-center items-center gap-2 bg-gray-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-gray-500 transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M5 4a2 2 0 012-2h6a2 2 0 012 2v12l-5-3-5 3V4z" /></svg>
                    {isSaved ? 'Saved!' : 'Save to Creations'}
                </button>
                <button
                    onClick={handleDownload}
                    className="mt-4 flex justify-center items-center gap-2 bg-indigo-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-indigo-500 transition-colors duration-300"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                    Download Video
                </button>
                </div>
            </div>
            ) : (
            <div className="text-center text-gray-500">
                <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                <p className="mt-2">Your generated video will appear here.</p>
            </div>
            )}
        </div>
        </div>
    </ApiKeySelector>
  );
};

export default ImageToVideo;