import React from 'react';
import { ActiveTab } from '../types';
import { useCredits } from '../hooks/useCredits';

interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
}

const NavButton: React.FC<{
  label: string;
  tab: ActiveTab;
  activeTab: ActiveTab;
  onClick: (tab: ActiveTab) => void;
  icon: React.ReactElement;
}> = ({ label, tab, activeTab, onClick, icon }) => (
  <button
    onClick={() => onClick(tab)}
    className={`w-full flex items-center gap-3 px-4 py-3 text-base font-medium rounded-lg transition-all duration-300 transform hover:scale-105 ${
      activeTab === tab
        ? 'bg-indigo-600 text-white shadow-lg'
        : 'text-gray-400 hover:bg-gray-800/60 hover:text-white'
    }`}
    aria-current={activeTab === tab ? 'page' : undefined}
  >
    {icon}
    <span>{label}</span>
  </button>
);


const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const { credits } = useCredits();

  return (
    <aside className="w-64 bg-gradient-to-b from-gray-900 via-indigo-900/30 to-gray-900 text-gray-200 flex flex-col p-4 fixed h-full shadow-2xl shadow-black/50">
      <div className="flex-shrink-0 mb-10 text-center">
        <h1 className="text-3xl font-bold text-white">
          <span className="bg-gradient-to-r from-purple-400 to-indigo-500 text-transparent bg-clip-text">AI World</span>
        </h1>
      </div>
      
      <nav className="flex-1 space-y-2">
         <NavButton 
            label="Home" 
            tab={ActiveTab.Home} 
            activeTab={activeTab} 
            onClick={setActiveTab} 
            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" /></svg>}
        />
        <NavButton 
            label="Dashboard" 
            tab={ActiveTab.Dashboard} 
            activeTab={activeTab} 
            onClick={setActiveTab} 
            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M4 3a1 1 0 00-1 1v4a1 1 0 001 1h4a1 1 0 001-1V4a1 1 0 00-1-1H4zM12 3a1 1 0 00-1 1v4a1 1 0 001 1h4a1 1 0 001-1V4a1 1 0 00-1-1h-4zM4 11a1 1 0 00-1 1v4a1 1 0 001 1h4a1 1 0 001-1v-4a1 1 0 00-1-1H4zM12 11a1 1 0 00-1 1v4a1 1 0 001 1h4a1 1 0 001-1v-4a1 1 0 00-1-1h-4z" /></svg>}
        />
        <hr className="border-gray-700 my-4" />
        <NavButton 
            label="Image Gen" 
            tab={ActiveTab.Image} 
            activeTab={activeTab} 
            onClick={setActiveTab} 
            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" /></svg>}
        />
        <NavButton 
            label="Video Gen" 
            tab={ActiveTab.Video} 
            activeTab={activeTab} 
            onClick={setActiveTab} 
            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 001.553.832l3-2a1 1 0 000-1.664l-3-2z" /></svg>}
        />
         <NavButton 
            label="Text to Video" 
            tab={ActiveTab.TextToVideo} 
            activeTab={activeTab} 
            onClick={setActiveTab} 
            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm10.293 4.293a1 1 0 011.414 1.414l-3 3a1 1 0 01-1.414 0l-2-2a1 1 0 111.414-1.414L10 9.586l2.293-2.293z" clipRule="evenodd" /></svg>}
        />
        <NavButton 
            label="Image to Video" 
            tab={ActiveTab.ImageToVideo} 
            activeTab={activeTab} 
            onClick={setActiveTab} 
            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg>}
        />
        <NavButton 
            label="Text to Speech" 
            tab={ActiveTab.TTS} 
            activeTab={activeTab} 
            onClick={setActiveTab} 
            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM14.657 2.929a1 1 0 011.414 0A9.972 9.972 0 0119 10a9.972 9.972 0 01-2.929 7.071 1 1 0 01-1.414-1.414A7.971 7.971 0 0017 10c0-2.21-.894-4.208-2.343-5.657a1 1 0 010-1.414z" clipRule="evenodd" /></svg>}
        />
        <NavButton 
            label="Advanced Tool" 
            tab={ActiveTab.Advanced} 
            activeTab={activeTab} 
            onClick={setActiveTab} 
            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M2 5a2 2 0 012-2h12a2 2 0 012 2v10a2 2 0 01-2 2H4a2 2 0 01-2-2V5zm3.293 2.293a1 1 0 011.414 0L8 8.586l1.293-1.293a1 1 0 111.414 1.414L9.414 10l1.293 1.293a1 1 0 01-1.414 1.414L8 11.414l-1.293 1.293a1 1 0 01-1.414-1.414L6.586 10 5.293 8.707a1 1 0 010-1.414z" clipRule="evenodd" /></svg>}
        />
      </nav>

      <div className="flex-shrink-0 mt-auto bg-gray-900/70 p-4 rounded-xl border border-gray-700/50">
         <h3 className="text-sm font-semibold text-gray-400 mb-2 text-center uppercase tracking-wider">Credits Balance</h3>
         <div className="flex items-center justify-center gap-2 p-2 bg-gray-800 rounded-lg">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v.01" />
                <path d="M12 18.5A6.5 6.5 0 1012 5.5a6.5 6.5 0 000 13z" />
            </svg>
            <span className="font-bold text-2xl bg-gradient-to-r from-yellow-400 to-orange-500 text-transparent bg-clip-text">
                {credits}
            </span>
         </div>
      </div>
    </aside>
  );
};

export default Sidebar;