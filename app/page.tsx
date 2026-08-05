'use client';

import { useState } from 'react';
import { Work, CanvasItem } from '@/types/anime';
import { SearchBar } from '@/components/SearchBar';
import { SearchResults } from '@/components/SearchResults';
import { CanvasDisplay } from '@/components/CanvasDisplay';
import { CanvasList } from '@/components/CanvasList';
import { DownloadButton } from '@/components/DownloadButton';
import { fetchSearchResults } from '@/lib/animeApi';

export default function Home() {
  const [searchResults, setSearchResults] = useState<Work[]>([]);
  const [canvasItems, setCanvasItems] = useState<CanvasItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [itemCounter, setItemCounter] = useState(0);

  const handleSearch = async (query: string) => {
    setIsLoading(true);
    const results = await fetchSearchResults(query);
    setSearchResults(results);
    setIsLoading(false);
  };

  const handleAddToCanvas = (work: Work) => {
    const newItem: CanvasItem = {
      id: `${work.workId}-${Date.now()}-${itemCounter}`,
      workId: work.workId,
      title: work.workInfo.workTitle,
      imageUrl: work.workInfo.mainKeyVisualPath,
    };
    setCanvasItems([...canvasItems, newItem]);
    setItemCounter(itemCounter + 1);
  };

  const handleMoveItem = (fromIndex: number, toIndex: number) => {
    const newItems = [...canvasItems];
    const [movedItem] = newItems.splice(fromIndex, 1);
    newItems.splice(toIndex, 0, movedItem);
    setCanvasItems(newItems);
  };

  const handleRemoveItem = (index: number) => {
    setCanvasItems(canvasItems.filter((_, i) => i !== index));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">アニメ画像生成ツール</h1>
          <p className="text-gray-300">お気に入りのアニメでオリジナル画像を作成</p>
        </div>

        {/* Search Section */}
        <div className="flex justify-center mb-8">
          <SearchBar onSearch={handleSearch} onSuggestionSelect={handleSearch} />
        </div>

        {/* Main Content Area */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Search Results */}
          <div className="lg:col-span-2">
            <div className="bg-white/10 backdrop-blur-md rounded-lg p-6 border border-white/20">
              <SearchResults
                results={searchResults}
                isLoading={isLoading}
                onAddToCanvas={handleAddToCanvas}
              />
            </div>
          </div>

          {/* Right: Canvas Info */}
          <div className="lg:col-span-1">
            <div className="bg-white/10 backdrop-blur-md rounded-lg p-6 border border-white/20">
              <CanvasList
                items={canvasItems}
                onMove={handleMoveItem}
                onRemove={handleRemoveItem}
              />
              <div className="mt-4">
                <DownloadButton items={canvasItems} />
              </div>
            </div>
          </div>
        </div>

        {/* Canvas Display */}
        <div className="mt-8">
          <div className="bg-white/10 backdrop-blur-md rounded-lg p-6 border border-white/20">
            <CanvasDisplay items={canvasItems} />
          </div>
        </div>
      </div>
    </div>
  );
}
