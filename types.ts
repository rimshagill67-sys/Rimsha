export enum ActiveTab {
  Home = 'home',
  Dashboard = 'dashboard',
  Image = 'image',
  Video = 'video',
  ImageToVideo = 'image-to-video',
  TTS = 'tts',
  Advanced = 'advanced',
  TextToVideo = 'text-to-video',
}

export interface Creation {
  id: string;
  type: 'image' | 'video';
  prompt: string;
  url: string; 
  createdAt: string;
}
