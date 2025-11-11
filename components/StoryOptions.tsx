import React from 'react';
import { Settings2, Sparkles, Moon, BookOpen } from 'lucide-react';
import { StoryOptions } from '../types';

interface StoryOptionsProps {
  options: StoryOptions;
  onChange: (options: StoryOptions) => void;
  disabled?: boolean;
}

const THEMES = [
  "Courage & Bravery",
  "Friendship & Kindness",
  "Sharing & Generosity",
  "Nature & Animals",
  "Imagination & Dreams",
  "Family & Love",
  "Problem Solving",
  "Lost & Found"
];

const StoryOptionsForm: React.FC<StoryOptionsProps> = ({ options, onChange, disabled }) => {
  const handleChange = (key: keyof StoryOptions, value: any) => {
    onChange({ ...options, [key]: value });
  };

  return (
    <div className="w-full max-w-2xl mx-auto mb-8 bg-white rounded-2xl shadow-sm border border-brand-100 overflow-hidden animate-in fade-in slide-in-from-bottom-2">
      <div className="bg-brand-50/50 px-6 py-3 border-b border-brand-100 flex items-center gap-2">
        <Settings2 className="w-4 h-4 text-brand-600" />
        <h3 className="text-sm font-bold text-brand-800 uppercase tracking-wide">Story Settings</h3>
      </div>
      
      <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Age & Language */}
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1.5">Child's Age: {options.age}</label>
            <input 
              type="range" 
              min="3" 
              max="10" 
              value={options.age} 
              onChange={(e) => handleChange('age', parseInt(e.target.value))}
              disabled={disabled}
              className="w-full accent-brand-500 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-xs text-slate-400 mt-1">
              <span>3 yrs</span>
              <span>10 yrs</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1.5">Language</label>
            <select
              value={options.language}
              onChange={(e) => handleChange('language', e.target.value)}
              disabled={disabled}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-brand-200 focus:border-brand-400 outline-none"
            >
              <option value="English">English</option>
              <option value="Traditional Chinese">Traditional Chinese (繁體中文)</option>
              <option value="Spanish">Spanish</option>
              <option value="Japanese">Japanese</option>
            </select>
          </div>
        </div>

        {/* Theme & Mode */}
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1.5">Theme</label>
            <div className="relative">
              <select
                value={options.theme}
                onChange={(e) => handleChange('theme', e.target.value)}
                disabled={disabled}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-brand-200 focus:border-brand-400 outline-none appearance-none"
              >
                {THEMES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              <Sparkles className="w-4 h-4 text-slate-400 absolute right-3 top-2.5 pointer-events-none" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1.5">Story Mode</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'Sleepy/Calm', icon: Moon, label: 'Sleepy' },
                { id: 'Adventure', icon: BookOpen, label: 'Adventure' },
                { id: 'Educational', icon: Sparkles, label: 'Lesson' }
              ].map((mode) => (
                <button
                  key={mode.id}
                  onClick={() => handleChange('mode', mode.id)}
                  disabled={disabled}
                  className={`
                    flex flex-col items-center justify-center py-2 rounded-lg border text-xs transition-all
                    ${options.mode === mode.id 
                      ? 'bg-brand-100 border-brand-300 text-brand-700 font-medium ring-1 ring-brand-200' 
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-white'}
                  `}
                >
                  <mode.icon className="w-3 h-3 mb-1" />
                  {mode.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Note - Full Width */}
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-slate-500 uppercase mb-1.5">
            Special Notes <span className="font-normal text-slate-400 normal-case">(Optional: e.g. "Loves dinosaurs", "Afraid of the dark")</span>
          </label>
          <input
            type="text"
            value={options.note}
            onChange={(e) => handleChange('note', e.target.value)}
            disabled={disabled}
            placeholder="Add a little magic detail..."
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-brand-200 focus:border-brand-400 outline-none placeholder:text-slate-300"
          />
        </div>
      </div>
    </div>
  );
};

export default StoryOptionsForm;