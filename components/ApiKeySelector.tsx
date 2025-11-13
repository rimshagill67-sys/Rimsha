import React, { useState, useEffect, useCallback } from 'react';
import LoadingSpinner from './LoadingSpinner';

// FIX: Moved the AIStudio interface inside the `declare global` block to ensure it has a truly global scope and prevent type conflicts between modules.
declare global {
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }

  // Define the aistudio object on the window
  interface Window {
    aistudio?: AIStudio;
  }
}

interface ApiKeySelectorProps {
  children: React.ReactNode;
  resetTrigger: boolean;
  onResetComplete: () => void;
}

const ApiKeySelector: React.FC<ApiKeySelectorProps> = ({ children, resetTrigger, onResetComplete }) => {
  const [keyStatus, setKeyStatus] = useState<'loading' | 'selected' | 'not_selected'>('loading');

  const checkApiKey = useCallback(async () => {
    if (window.aistudio) {
      try {
        const hasKey = await window.aistudio.hasSelectedApiKey();
        setKeyStatus(hasKey ? 'selected' : 'not_selected');
      } catch (error) {
        console.error("Error checking API key:", error);
        setKeyStatus('not_selected');
      }
    } else {
      console.warn("aistudio object not found on window. Retrying...");
      setTimeout(checkApiKey, 500); // Retry if aistudio is not loaded yet
    }
  }, []);

  useEffect(() => {
    checkApiKey();
  }, [checkApiKey]);
  
  useEffect(() => {
    // This effect listens for a signal from the parent to reset the API key flow
    if (resetTrigger) {
      setKeyStatus('not_selected');
      onResetComplete();
    }
  }, [resetTrigger, onResetComplete]);

  const handleSelectKey = async () => {
    if (window.aistudio) {
      try {
        await window.aistudio.openSelectKey();
        // Optimistically assume key is selected and let the child component's API call confirm.
        setKeyStatus('selected'); 
      } catch (error) {
        console.error("Error opening select key dialog:", error);
        setKeyStatus('not_selected');
      }
    }
  };

  if (keyStatus === 'loading') {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-gray-800 rounded-lg">
        <LoadingSpinner />
        <p className="mt-4 text-gray-400">Verifying API key status...</p>
      </div>
    );
  }

  if (keyStatus === 'not_selected') {
    return (
      <div className="flex flex-col items-center justify-center text-center p-8 bg-gray-800 border-2 border-dashed border-gray-600 rounded-lg">
        <h3 className="text-xl font-semibold text-white mb-2">API Key Required</h3>
        <p className="text-gray-400 mb-4 max-w-md">
          To generate videos, you must select an API key. This is a mandatory step.
          Project billing will apply.
        </p>
        <button
          onClick={handleSelectKey}
          className="bg-indigo-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-indigo-500 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-indigo-500"
        >
          Select Your API Key
        </button>
        <a 
          href="https://ai.google.dev/gemini-api/docs/billing" 
          target="_blank" 
          rel="noopener noreferrer"
          className="mt-4 text-sm text-indigo-400 hover:underline"
        >
          Learn more about billing
        </a>
      </div>
    );
  }

  return <>{children}</>;
};

export default ApiKeySelector;