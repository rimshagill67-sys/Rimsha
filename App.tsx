import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import ImageGenerator from './components/ImageGenerator';
import VideoGenerator from './components/VideoGenerator';
import ImageToVideo from './components/ImageToVideo';
import { ActiveTab } from './types';
import Home from './components/Home';
import Dashboard from './components/Dashboard';
import TextToSpeech from './components/TextToSpeech';
import AdvancedAiTool from './components/AdvancedAiTool';
import TextToVideo from './components/TextToVideo';
import { checkAndGrantDailyReward } from './services/rewardService';
import Toast from './components/Toast';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>(ActiveTab.Home);
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    const rewardAmount = checkAndGrantDailyReward();
    if (rewardAmount > 0) {
      setToastMessage(`Welcome back! You've received your daily ${rewardAmount} credits.`);
    }
  }, []);

  const renderContent = () => {
    switch (activeTab) {
      case ActiveTab.Home:
        return <Home setActiveTab={setActiveTab} />;
      case ActiveTab.Dashboard:
        return <Dashboard setActiveTab={setActiveTab} />;
      case ActiveTab.Image:
        return <ImageGenerator />;
      case ActiveTab.Video:
        return <VideoGenerator />;
      case ActiveTab.ImageToVideo:
        return <ImageToVideo />;
      case ActiveTab.TTS:
        return <TextToSpeech />;
      case ActiveTab.Advanced:
        return <AdvancedAiTool />;
      case ActiveTab.TextToVideo:
        return <TextToVideo />;
      default:
        return <Home setActiveTab={setActiveTab} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 font-sans flex">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="flex-1 p-4 sm:p-6 md:p-8 ml-64">
        <div className="max-w-7xl mx-auto">
          {renderContent()}
        </div>
      </main>
      {toastMessage && <Toast message={toastMessage} onClose={() => setToastMessage('')} />}
    </div>
  );
};

export default App;
