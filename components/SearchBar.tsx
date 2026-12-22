'use client';

import { useState, useEffect, useRef } from 'react';
import { Suggestion } from '@/types/anime';
import { fetchSuggestions } from '@/lib/animeApi';
import { Icon } from '@/components/Icon';

interface SearchBarProps {
  onSearch: (query: string) => void;
  onSuggestionSelect: (suggestion: string) => void;
}

export function SearchBar({ onSearch, onSuggestionSelect }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (query.trim()) {
        setIsLoading(true);
        const results = await fetchSuggestions(query);
        setSuggestions(results);
        setIsOpen(true);
        setIsLoading(false);
      } else {
        setSuggestions([]);
        setIsOpen(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (searchQuery: string) => {
    onSearch(searchQuery);
    setIsOpen(false);
    setSuggestions([]);
  };

  const handleSuggestionClick = (suggestion: string) => {
    setQuery(suggestion);
    onSuggestionSelect(suggestion);
    handleSearch(suggestion);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      handleSearch(query);
    }
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-2xl text-left text-on-surface">
      <form
        onSubmit={handleSubmit}
        className="flex h-14 items-center gap-3 rounded-full bg-surface pr-2 pl-4 outline-offset-2 outline-secondary has-[input:focus-visible]:outline-3"
      >
        <Icon name="search" className="size-6 flex-none text-on-surface-variant" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => query.trim() && setIsOpen(true)}
          placeholder="アニメのタイトルを検索..."
          aria-label="アニメのタイトルを検索"
          className="body-large h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-on-surface-variant"
        />
        <button
          type="submit"
          className="m3e-btn m3e-btn--tonal m3e-btn--s"
        >
          検索
        </button>
      </form>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-surface-container-high rounded-xl shadow-(--elevation-2) z-50 overflow-hidden">
          <div className="max-h-96 overflow-y-auto py-2 [scrollbar-color:var(--outline)_transparent] [scrollbar-width:thin]">
            {isLoading ? (
              <div className="flex justify-center py-1">
                <span className="m3e-loading" role="status" aria-label="読み込み中" />
              </div>
            ) : suggestions.length > 0 ? (
              <ul>
                {suggestions.map((suggestion, index) => (
                  <li
                    key={index}
                    onClick={() => handleSuggestionClick(suggestion.keyword)}
                    className="flex min-h-12 flex-col justify-center px-6 py-2 cursor-pointer hover:bg-secondary-container hover:text-on-secondary-container"
                  >
                    <div
                      dangerouslySetInnerHTML={{ __html: suggestion.keyword_hl }}
                      className="body-large"
                    />
                    <span className="body-small text-on-surface-variant">{suggestion.meta}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="body-medium px-4 py-3 text-center text-on-surface-variant">候補がありません</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

