import React from 'react';
import { ChevronDown, Layers } from 'lucide-react';

interface GenreSelectorProps {
  selectedGenre: string;
  onSelectGenre: (genre: string) => void;
  genres: string[];
  disabled?: boolean;
}

const GenreSelector: React.FC<GenreSelectorProps> = ({ selectedGenre, onSelectGenre, genres, disabled }) => {
  return (
    <div className="w-full max-w-xl mx-auto mb-6 animate-in fade-in slide-in-from-bottom-2">
      <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
        <Layers className="w-4 h-4 text-brand-500" />
        Choose a Genre
      </label>
      <div className="relative">
        <select
          value={selectedGenre}
          onChange={(e) => onSelectGenre(e.target.value)}
          disabled={disabled}
          className="block w-full pl-4 pr-10 py-3 text-base border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 sm:text-sm rounded-xl shadow-sm appearance-none cursor-pointer transition-all hover:border-brand-300 disabled:opacity-60 disabled:cursor-not-allowed text-slate-700 font-medium"
        >
          {genres.map((g) => (
            <option key={g} value={g}>{g}</option>
          ))}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
          <ChevronDown className="h-4 w-4" />
        </div>
      </div>
    </div>
  );
};

export default GenreSelector;