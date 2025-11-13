import React, { useState, useEffect } from 'react';
import { ActiveTab, Creation } from '../types';
import { getCreations, deleteCreation } from '../services/galleryService';

interface DashboardProps {
  setActiveTab: (tab: ActiveTab) => void;
}

const TemplateCard: React.FC<{
    icon: React.ReactElement;
    title: string;
    description: string;
    onClick: () => void;
}> = ({ icon, title, description, onClick }) => (
    <div className="bg-gray-800 rounded-lg p-6 flex flex-col hover:bg-gray-700/50 transition-colors duration-300 transform hover:-translate-y-1">
        <div className="flex-shrink-0">
            <div className="flex items-center justify-center h-12 w-12 rounded-md bg-indigo-500 text-white">
                {icon}
            </div>
        </div>
        <div className="flex-1 mt-4">
            <h3 className="text-lg font-medium text-white">{title}</h3>
            <p className="mt-2 text-base text-gray-400">{description}</p>
        </div>
        <div className="mt-6">
            <button onClick={onClick} className="w-full bg-gray-700 text-indigo-400 font-semibold py-2 px-4 rounded-md hover:bg-gray-600 transition-colors">
                Use Template
            </button>
        </div>
    </div>
);

const CreationCard: React.FC<{ creation: Creation; onDelete: (id: string) => void; }> = ({ creation, onDelete }) => {
    const handleDownload = () => {
        const link = document.createElement('a');
        link.href = creation.url;
        const extension = creation.type === 'image' ? 'png' : 'mp4';
        link.download = `ai-world-${creation.type}-${creation.id}.${extension}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="bg-gray-800 rounded-lg overflow-hidden group relative">
            {creation.type === 'image' ? (
                <img src={creation.url} alt={creation.prompt} className="w-full h-48 object-cover" />
            ) : (
                <video src={creation.url} muted loop className="w-full h-48 object-cover" />
            )}
            <div className="absolute inset-0 bg-black/70 p-4 flex flex-col opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <p className="text-sm text-gray-300 flex-grow overflow-y-auto">{creation.prompt}</p>
                <div className="flex-shrink-0 mt-2 flex items-center justify-end gap-2">
                     <button onClick={() => onDelete(creation.id)} className="p-2 rounded-full bg-red-600/50 hover:bg-red-600 text-white transition-colors" title="Delete">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" /></svg>
                    </button>
                    <button onClick={handleDownload} className="p-2 rounded-full bg-indigo-600/50 hover:bg-indigo-600 text-white transition-colors" title="Download">
                       <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                    </button>
                </div>
            </div>
             <p className="absolute bottom-2 left-2 bg-black/50 text-white text-xs px-2 py-1 rounded capitalize">{creation.type}</p>
        </div>
    );
};


const Dashboard: React.FC<DashboardProps> = ({ setActiveTab }) => {
    const [activeSubTab, setActiveSubTab] = useState<'templates' | 'creations'>('templates');
    const [creations, setCreations] = useState<Creation[]>([]);

    useEffect(() => {
        if (activeSubTab === 'creations') {
            setCreations(getCreations());
        }
    }, [activeSubTab]);

    const handleDeleteCreation = (id: string) => {
        deleteCreation(id);
        setCreations(creations.filter(c => c.id !== id));
    };

    const templates = [
        {
            icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>,
            title: 'Marketing Ad Video',
            description: 'Generate a short, punchy video for your product. Describe the scene and key features.',
            tab: ActiveTab.Video,
        },
        {
            icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3.5A1.5 1.5 0 012 19.5v-11A1.5 1.5 0 013.5 7H7m3 0v14m0-14H7m3 0h2M7 7H5m2 0v14" /></svg>,
            title: 'Logo Concept',
            description: 'Create a unique logo concept. Try prompts like "minimalist logo for a coffee shop, line art".',
            tab: ActiveTab.Image,
        },
        {
            icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>,
            title: 'Podcast Intro',
            description: 'Create a professional voiceover for your podcast intro or outro script.',
            tab: ActiveTab.TTS,
        },
        {
            icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>,
            title: 'Animate Your Photo',
            description: 'Bring a static photo to life. Upload an image and describe the animation you want.',
            tab: ActiveTab.ImageToVideo,
        },
        {
            icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l4-4 4 4m0 6l-4 4-4-4" /></svg>,
            title: 'Code Assistant',
            description: 'Get expert help with code, algorithms, and technical questions from an advanced AI.',
            tab: ActiveTab.Advanced,
        },
        {
            icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>,
            title: 'Audio Narration',
            description: 'Turn a blog post, article, or story into an audio narration with a clear voice.',
            tab: ActiveTab.TTS,
        },
    ];

    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-3xl font-bold text-white">Dashboard</h2>
                <p className="mt-2 text-lg text-gray-400">
                    Kickstart your creativity or browse your saved work.
                </p>
            </div>

            <div className="border-b border-gray-700">
                <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                    <button
                        onClick={() => setActiveSubTab('templates')}
                        className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${
                            activeSubTab === 'templates'
                            ? 'border-indigo-500 text-indigo-400'
                            : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-500'
                        }`}
                    >
                        Templates
                    </button>
                    <button
                        onClick={() => setActiveSubTab('creations')}
                        className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${
                            activeSubTab === 'creations'
                            ? 'border-indigo-500 text-indigo-400'
                            : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-500'
                        }`}
                    >
                        My Creations
                    </button>
                </nav>
            </div>
            
            {activeSubTab === 'templates' && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {templates.map((template, index) => (
                        <TemplateCard
                            key={index}
                            icon={template.icon}
                            title={template.title}
                            description={template.description}
                            onClick={() => setActiveTab(template.tab)}
                        />
                    ))}
                </div>
            )}
            
            {activeSubTab === 'creations' && (
                <div>
                    {creations.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                            {creations.map((creation) => (
                                <CreationCard key={creation.id} creation={creation} onDelete={handleDeleteCreation} />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-16 px-4 border-2 border-dashed border-gray-700 rounded-lg">
                            <h3 className="text-xl font-medium text-white">No Creations Yet</h3>
                            <p className="mt-2 text-gray-400">
                                Your saved images and videos will appear here. Start creating!
                            </p>
                        </div>
                    )}
                </div>
            )}

        </div>
    );
};

export default Dashboard;
