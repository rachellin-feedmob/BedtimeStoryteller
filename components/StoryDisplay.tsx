import React, { useState, useRef, useEffect } from 'react';
import { Play, Square, Loader2, Volume2 } from 'lucide-react';
import { generateSpeechFromText } from '../services/geminiService';

interface StoryDisplayProps {
  storyText: string;
}

const StoryDisplay: React.FC<StoryDisplayProps> = ({ storyText }) => {
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const audioBufferRef = useRef<AudioBuffer | null>(null);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  const handlePlayClick = async () => {
    if (isPlaying) {
      // Stop playback
      if (sourceNodeRef.current) {
        sourceNodeRef.current.stop();
        sourceNodeRef.current = null;
      }
      setIsPlaying(false);
      return;
    }

    try {
      // Initialize Audio Context if needed
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      }

      // Fetch audio if not cached
      if (!audioBufferRef.current) {
        setIsLoadingAudio(true);
        audioBufferRef.current = await generateSpeechFromText(storyText);
        setIsLoadingAudio(false);
      }

      if (audioContextRef.current.state === 'suspended') {
        await audioContextRef.current.resume();
      }

      // Create source and play
      const source = audioContextRef.current.createBufferSource();
      source.buffer = audioBufferRef.current;
      source.connect(audioContextRef.current.destination);
      
      source.onended = () => {
        setIsPlaying(false);
        sourceNodeRef.current = null;
      };

      source.start();
      sourceNodeRef.current = source;
      setIsPlaying(true);

    } catch (error) {
      console.error("Playback failed", error);
      setIsLoadingAudio(false);
      setIsPlaying(false);
      alert("Could not generate audio. Please try again.");
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
        <div className="bg-brand-50/50 px-6 py-4 border-b border-brand-100 flex justify-between items-center">
          <div className="flex items-center gap-2 text-brand-800">
            <Volume2 className="w-4 h-4" />
            <span className="text-sm font-semibold tracking-wide uppercase">The Story</span>
          </div>
          
          <button
            onClick={handlePlayClick}
            disabled={isLoadingAudio}
            className={`
              flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium transition-all
              ${isPlaying 
                ? 'bg-red-100 text-red-600 hover:bg-red-200' 
                : 'bg-brand-600 text-white hover:bg-brand-700 shadow-md hover:shadow-lg'}
              disabled:opacity-50 disabled:cursor-not-allowed
            `}
          >
            {isLoadingAudio ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Generating Voice...</span>
              </>
            ) : isPlaying ? (
              <>
                <Square className="w-4 h-4 fill-current" />
                <span>Stop Reading</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" />
                <span>Read Aloud</span>
              </>
            )}
          </button>
        </div>
        
        <div className="p-8 md:p-10">
          <div className="prose prose-lg prose-slate max-w-none">
            <p className="font-serif text-lg leading-relaxed text-slate-700 first-letter:text-5xl first-letter:font-bold first-letter:text-brand-600 first-letter:mr-3 first-letter:float-left">
              {storyText}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StoryDisplay;
