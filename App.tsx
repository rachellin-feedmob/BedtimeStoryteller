import React, { useState } from 'react';
import { MoonStar, Sparkles, PenTool } from 'lucide-react';
import ImageUpload from './components/ImageUpload';
import StoryDisplay from './components/StoryDisplay';
import ChatInterface from './components/ChatInterface';
import StoryOptionsForm from './components/StoryOptions';
import { generateStoryFromImage } from './services/geminiService';
import { StoryOptions } from './types';

const DEFAULT_OPTIONS: StoryOptions = {
  age: 5,
  language: 'English',
  theme: 'Courage & Bravery',
  length: 'Medium',
  mode: 'Sleepy/Calm',
  note: ''
};

const App: React.FC = () => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [storyText, setStoryText] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [options, setOptions] = useState<StoryOptions>(DEFAULT_OPTIONS);

  const handleImageSelected = (base64: string) => {
    setSelectedImage(base64);
    setStoryText(null);
  };

  const handleGenerateStory = async () => {
    if (!selectedImage) return;
    
    setIsGenerating(true);
    setStoryText(null);

    try {
      const text = await generateStoryFromImage(selectedImage, options);
      setStoryText(text);
    } catch (error) {
      console.error(error);
      alert("Oops! The storyteller needs a moment. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#faf9f6] pb-20 font-sans">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-brand-100 sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-brand-500 p-2 rounded-xl text-white shadow-sm">
              <MoonStar className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold text-brand-900 tracking-tight font-serif">
              Bedtime<span className="text-brand-600">Storyteller</span>
            </h1>
          </div>
          <div className="text-xs font-medium text-brand-600 bg-brand-50 px-3 py-1 rounded-full border border-brand-100 flex items-center gap-1">
            <Sparkles className="w-3 h-3" />
            AI Powered
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-10 flex flex-col items-center">
        
        {/* Hero / Intro */}
        <div className="text-center mb-10 max-w-xl">
          <h2 className="text-3xl font-bold text-slate-800 mb-3 font-serif">
            Make bedtime magical.
          </h2>
          <p className="text-lg text-slate-600 leading-relaxed">
            Turn any photo into a soothing, safe, and personalized bedtime story for your little one.
          </p>
        </div>

        {/* Upload Section */}
        <ImageUpload 
          onImageSelected={handleImageSelected} 
          selectedImage={selectedImage} 
        />

        {/* Controls Section - Visible when image is selected */}
        {selectedImage && (
          <div className="w-full flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            
            <StoryOptionsForm 
              options={options} 
              onChange={setOptions} 
              disabled={isGenerating}
            />
            
            <div className="max-w-xs mx-auto w-full">
              <button
                onClick={handleGenerateStory}
                disabled={isGenerating}
                className={`
                  w-full py-4 px-6 rounded-2xl font-bold text-white shadow-lg shadow-brand-200
                  flex items-center justify-center gap-3 text-lg
                  transition-all duration-300
                  ${isGenerating 
                    ? 'bg-slate-300 cursor-not-allowed scale-95' 
                    : 'bg-brand-600 hover:bg-brand-700 hover:shadow-xl hover:-translate-y-1 active:translate-y-0'}
                `}
              >
                {isGenerating ? (
                  <>
                    <Sparkles className="w-5 h-5 animate-spin" />
                    <span>Dreaming up story...</span>
                  </>
                ) : (
                  <>
                    <PenTool className="w-5 h-5" />
                    <span>Write Bedtime Story</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Loading State Display */}
        {isGenerating && (
          <div className="flex flex-col items-center my-12 animate-pulse text-center">
            <p className="text-brand-800 font-serif text-xl mb-2">Weaving a gentle tale...</p>
            <div className="flex gap-2 text-brand-400">
              <MoonStar className="w-4 h-4 animate-bounce" style={{ animationDelay: '0ms' }} />
              <MoonStar className="w-4 h-4 animate-bounce" style={{ animationDelay: '200ms' }} />
              <MoonStar className="w-4 h-4 animate-bounce" style={{ animationDelay: '400ms' }} />
            </div>
          </div>
        )}

        {/* Results Section */}
        {!isGenerating && storyText && (
          <div className="w-full space-y-10 mt-12">
            <StoryDisplay storyText={storyText} />
            <ChatInterface storyContext={storyText} />
          </div>
        )}

      </main>
    </div>
  );
};

export default App;