import React, { useState, useMemo } from 'react';
import { generateSpeech } from '../services/geminiService';
import LoadingSpinner from './LoadingSpinner';
import { useCredits } from '../hooks/useCredits';

// Helper function to decode base64 string to Uint8Array
const decode = (base64: string): Uint8Array => {
    const binaryString = window.atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
};

// Helper function to create a WAV blob from raw PCM data
const createWavBlob = (pcmData: Uint8Array, sampleRate: number, numChannels: number, bitsPerSample: number): Blob => {
    const dataSize = pcmData.length;
    const buffer = new ArrayBuffer(44 + dataSize);
    const view = new DataView(buffer);

    const writeString = (offset: number, str: string) => {
        for (let i = 0; i < str.length; i++) {
            view.setUint8(offset + i, str.charCodeAt(i));
        }
    };

    const blockAlign = (numChannels * bitsPerSample) / 8;
    const byteRate = sampleRate * blockAlign;
    
    // RIFF header
    writeString(0, 'RIFF');
    view.setUint32(4, 36 + dataSize, true);
    writeString(8, 'WAVE');
    
    // "fmt " sub-chunk
    writeString(12, 'fmt ');
    view.setUint32(16, 16, true); // Sub-chunk size
    view.setUint16(20, 1, true); // Audio format (1 for PCM)
    view.setUint16(22, numChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, byteRate, true);
    view.setUint16(32, blockAlign, true);
    view.setUint16(34, bitsPerSample, true);

    // "data" sub-chunk
    writeString(36, 'data');
    view.setUint32(40, dataSize, true);

    // Write PCM data
    new Uint8Array(buffer, 44).set(pcmData);

    return new Blob([buffer], { type: 'audio/wav' });
};


const TextToSpeech: React.FC = () => {
    const [prompt, setPrompt] = useState('');
    const [voice, setVoice] = useState('Kore');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [audioUrl, setAudioUrl] = useState<string | null>(null);
    // FIX: Renamed destructured `useCredits` to `spendCredits` to avoid a naming conflict with the `useCredits` hook.
    const { credits, useCredits: spendCredits, addCredits } = useCredits();

    const availableVoices = ['Kore', 'Puck', 'Zephyr', 'Charon', 'Fenrir'];

    const cost = useMemo(() => {
        if (!prompt) return 0;
        return Math.max(1, Math.ceil(prompt.length / 100)); // 1 credit per 100 chars, min 1
    }, [prompt]);

    const handleGenerate = async () => {
        if (!prompt.trim()) {
            setError('Please enter some text to generate speech.');
            return;
        }
         if (credits < cost) {
            setError(`You need ${cost} credits for this request.`);
            return;
        }
        setIsLoading(true);
        setError(null);
        if (audioUrl) {
            URL.revokeObjectURL(audioUrl);
        }
        setAudioUrl(null);

        if (!spendCredits(cost)) {
            setIsLoading(false);
            setError('An error occurred while processing credits.');
            return;
        }

        try {
            const base64Audio = await generateSpeech(prompt, voice);
            const pcmData = decode(base64Audio);
            // The TTS model returns 24000Hz, 1 channel, 16-bit PCM audio
            const wavBlob = createWavBlob(pcmData, 24000, 1, 16);
            const url = URL.createObjectURL(wavBlob);
            setAudioUrl(url);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An unknown error occurred.');
            addCredits(cost); // Refund
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleDownload = () => {
        if (!audioUrl) return;
        const link = document.createElement('a');
        link.href = audioUrl;
        link.download = `ai-world-speech-${Date.now()}.wav`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };
    
    const hasEnoughCredits = credits >= cost;

    return (
        <div className="space-y-6">
            <div className="p-6 bg-gray-800 rounded-xl shadow-lg">
                <h2 className="text-2xl font-bold text-white mb-4">Text-to-Speech Generator</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
                    <div className="sm:col-span-2 relative">
                        <label htmlFor="prompt" className="block text-sm font-medium text-gray-300 mb-1">Text to Synthesize</label>
                        <textarea
                            id="prompt"
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            placeholder="e.g., Hello, welcome to AI World. How can I help you today?"
                            className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg text-gray-200 placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition duration-300"
                            rows={4}
                            disabled={isLoading}
                        />
                         <div className="absolute bottom-3 right-3 text-xs font-semibold bg-gray-900/50 text-yellow-400 py-1 px-2 rounded-md">
                            Cost: {cost} Credit(s)
                        </div>
                    </div>
                    <div>
                        <label htmlFor="voice" className="block text-sm font-medium text-gray-300 mb-1">Voice</label>
                        <select
                            id="voice"
                            value={voice}
                            onChange={(e) => setVoice(e.target.value)}
                            disabled={isLoading}
                            className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg text-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition duration-300"
                        >
                            {availableVoices.map(v => <option key={v} value={v}>{v}</option>)}
                        </select>
                    </div>
                </div>

                <button
                    onClick={handleGenerate}
                    disabled={isLoading || !prompt.trim() || !hasEnoughCredits}
                    className="w-full flex justify-center items-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold py-3 px-4 rounded-lg hover:opacity-90 transition-opacity duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isLoading ? <LoadingSpinner size="h-5 w-5" /> : null}
                    {isLoading ? 'Generating...' : 'Generate Speech'}
                </button>
            </div>

            {!hasEnoughCredits && !isLoading && cost > 0 && (
                <div className="p-4 bg-yellow-900/50 text-yellow-300 border border-yellow-700 rounded-lg">
                    You don't have enough credits for this operation.
                </div>
            )}
            {error && <div className="p-4 bg-red-900/50 text-red-300 border border-red-700 rounded-lg">{error}</div>}
            
            <div className="flex justify-center items-center min-h-[8rem] bg-gray-800/50 rounded-xl border-2 border-dashed border-gray-700 p-4">
                {isLoading ? (
                    <div className="text-center">
                        <LoadingSpinner size="h-10 w-10" />
                        <p className="mt-4 text-gray-400">Synthesizing audio...</p>
                    </div>
                ) : audioUrl ? (
                    <div className="text-center w-full max-w-md">
                        <audio src={audioUrl} controls className="w-full" />
                        <button
                            onClick={handleDownload}
                            className="mt-4 flex mx-auto justify-center items-center gap-2 bg-indigo-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-indigo-500 transition-colors duration-300"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                            Download Audio
                        </button>
                    </div>
                ) : (
                    <div className="text-center text-gray-500">
                        <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1V10a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" /></svg>
                        <p className="mt-2">Your generated audio will appear here.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default TextToSpeech;