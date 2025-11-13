import React, { useState, useEffect } from 'react';
import { generateVideo } from '../services/geminiService';
import LoadingSpinner from './LoadingSpinner';
import { useCredits } from '../hooks/useCredits';
import { saveCreation } from '../services/galleryService';
import ApiKeySelector from './ApiKeySelector';

const COST = 20;

const loadingMessages = [
    'Initializing AI cinematographer...',
    'Scripting the digital narrative...',
    'Rendering the first frames...',
    'Composing the visual symphony...',
    'Applying cinematic color grade...',
    'Finalizing the masterpiece...',
];

const VideoGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState('');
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

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setError('Please enter a prompt.');
      return;
    }
     if (credits < COST) {
      setError(`You need ${COST} credits to generate a video.`);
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
      const url = await generateVideo(prompt);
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
    link.download = `ai-world-video-${Date.now()}.mp4`;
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
            <h2 className="text-2xl font-bold text-white mb-4">Video Generator</h2>
            <div className="relative">
                <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g., An epic cinematic shot of a futuristic city at sunset"
                className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg text-gray-200 placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition duration-300"
                rows={4}
                disabled={isLoading}
                />
                <div className="absolute bottom-3 right-3 text-xs font-semibold bg-gray-900/50 text-yellow-400 py-1 px-2 rounded-md">
                    Cost: {COST} Credits
                </div>
            </div>
            <button
            onClick={handleGenerate}
            disabled={isLoading || !prompt.trim() || !hasEnoughCredits}
            className="mt-4 w-full flex justify-center items-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold py-3 px-4 rounded-lg hover:opacity-90 transition-opacity duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
            {isLoading ? <LoadingSpinner size="h-5 w-5" /> : null}
            {isLoading ? 'Generating Video...' : 'Generate Video'}
            </button>
        </div>

        {!hasEnoughCredits && !isLoading && (
            <div className="p-4 bg-yellow-900/50 text-yellow-300 border border-yellow-700 rounded-lg">
            You don't have enough credits to generate a video.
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
                    className="flex justify-center items-center gap-2 bg-indigo-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-indigo-500 transition-colors duration-300"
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

export default VideoGenerator;