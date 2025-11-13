import React from 'react';
import { ActiveTab } from '../types';

interface HomeProps {
  setActiveTab: (tab: ActiveTab) => void;
}

const FeatureCard: React.FC<{ icon: React.ReactElement, title: string, description: string, onClick: () => void }> = ({ icon, title, description, onClick }) => (
    <div className="bg-gray-800 p-6 rounded-lg hover:bg-gray-700/50 transition-all duration-300 cursor-pointer transform hover:-translate-y-1 flex flex-col" onClick={onClick}>
        <div className="flex-shrink-0">
            <div className="flex items-center justify-center h-12 w-12 rounded-md bg-indigo-500 text-white mb-4">
                {icon}
            </div>
            <h3 className="text-lg font-medium text-white">{title}</h3>
        </div>
        <p className="mt-2 text-base text-gray-400 flex-grow">{description}</p>
    </div>
);


const Home: React.FC<HomeProps> = ({ setActiveTab }) => {
  return (
    <div className="space-y-12">
        <div className="text-center py-16">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-white tracking-tight">
                Welcome to <span className="bg-gradient-to-r from-purple-400 to-indigo-500 text-transparent bg-clip-text">AI World</span>
            </h1>
            <p className="mt-4 max-w-2xl mx-auto text-lg text-gray-400">
                Your All-in-One Creative Suite for Images, Videos, Audio, and More. Unleash your imagination with the power of generative AI.
            </p>
            <div className="mt-8 flex justify-center">
                <button 
                    onClick={() => setActiveTab(ActiveTab.Dashboard)}
                    className="bg-indigo-600 text-white font-bold py-3 px-8 rounded-lg hover:bg-indigo-500 transition-colors duration-300 text-lg"
                >
                    Explore Tools
                </button>
            </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
            <FeatureCard 
                icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>}
                title="Image Generation"
                description="Create stunning, high-quality images from simple text descriptions in seconds."
                onClick={() => setActiveTab(ActiveTab.Image)}
            />
             <FeatureCard 
                icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>}
                title="Video Generation"
                description="Bring your ideas to life by generating dynamic, cinematic videos from text prompts."
                onClick={() => setActiveTab(ActiveTab.Video)}
            />
             <FeatureCard 
                icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h5V4H4zm0 12h5v-5H4v5zm12 0h5v-5h-5v5zM16 4h5v5h-5V4z" /></svg>}
                title="Image to Video"
                description="Animate your static images, adding motion and life to your favorite pictures."
                onClick={() => setActiveTab(ActiveTab.ImageToVideo)}
            />
             <FeatureCard 
                icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1V10a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" /></svg>}
                title="Text to Speech"
                description="Generate realistic, human-like speech from text in a variety of voices."
                onClick={() => setActiveTab(ActiveTab.TTS)}
            />
            <FeatureCard 
                icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8 9l4-4 4 4m0 6l-4 4-4-4" /></svg>}
                title="Advanced AI Tool"
                description="Engage with an expert AI assistant for complex coding tasks and technical questions."
                onClick={() => setActiveTab(ActiveTab.Advanced)}
            />
        </div>
    </div>
  );
};

export default Home;
