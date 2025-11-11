export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface StoryState {
  imageBase64: string | null;
  storyText: string | null;
  isGeneratingStory: boolean;
  isGeneratingAudio: boolean;
  audioContext: AudioContext | null;
  isPlayingAudio: boolean;
}

export interface StoryOptions {
  age: number;
  language: string;
  theme: string;
  length: 'Short' | 'Medium' | 'Long';
  mode: 'Sleepy/Calm' | 'Adventure' | 'Educational';
  note: string;
}

export interface AnalysisResult {
  mood: string;
  setting: string;
  storyOpening: string;
}