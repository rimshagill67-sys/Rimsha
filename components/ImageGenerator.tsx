import React, { useState } from 'react';
import { generateImage } from '../services/geminiService';
import LoadingSpinner from './LoadingSpinner';
import { useCredits } from '../hooks/useCredits';
import { saveCreation } from '../services/galleryService';

const COST = 5;

const ImageGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  // FIX: Renamed destructured `useCredits` to `spendCredits` to avoid a naming conflict with the `useCredits` hook.
  const { credits, useCredits: spendCredits, addCredits } = useCredits();

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setError('Please enter a prompt.');
      return;
    }
    if (credits < COST) {
      setError(`You need ${COST} credits to generate an image.`);
      return;
    }

    setIsLoading(true);
    setError(null);
    setImageUrl(null);
    setIsSaved(false);

    if (!spendCredits(COST)) {
      setIsLoading(false);
      setError(`An error occurred while processing credits.`);
      return;
    }

    try {
      const url = await generateImage(prompt);
      setImageUrl(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      addCredits(COST); // Refund credits on failure
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = () => {
    if (!imageUrl) return;
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = `ai-world-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  const handleSave = () => {
    if (!imageUrl || !prompt) return;
    saveCreation({ type: 'image', url: imageUrl, prompt });
    setIsSaved(true);
  };

  const hasEnoughCredits = credits >= COST;

  return (
    <div className="space-y-6">
      <div className="p-6 bg-gray-800 rounded-xl shadow-lg">
        <h2 className="text-2xl font-bold text-white mb-4">Image Generator</h2>
        <div className="relative">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g., A surrealist painting of a cat playing a piano in space, vibrant colors"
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
          {isLoading ? 'Generating...' : 'Generate Image'}
        </button>
      </div>

      {!hasEnoughCredits && !isLoading && (
         <div className="p-4 bg-yellow-900/50 text-yellow-300 border border-yellow-700 rounded-lg">
          You don't have enough credits to generate an image.
        </div>
      )}
      {error && <div className="p-4 bg-red-900/50 text-red-300 border border-red-700 rounded-lg">{error}</div>}
      
      <div className="flex flex-col justify-center items-center min-h-[30rem] bg-gray-800/50 rounded-xl border-2 border-dashed border-gray-700 p-4">
        {isLoading ? (
            <div className="text-center">
                <LoadingSpinner size="h-12 w-12" />
                <p className="mt-4 text-gray-400">Conjuring pixels... please wait.</p>
            </div>
        ) : imageUrl ? (
          <div className="text-center">
            <img src={imageUrl} alt="Generated image" className="max-w-full max-h-[40rem] rounded-lg shadow-2xl" />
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
                Download Image
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center text-gray-500">
            <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
            <p className="mt-2">Your generated image will appear here.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageGenerator;
