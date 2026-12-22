'use client';

import { useState } from 'react';
import { Work, CanvasItem } from '@/types/anime';
import { SearchBar } from '@/components/SearchBar';
import { SearchResults } from '@/components/SearchResults';
import { CanvasDisplay } from '@/components/CanvasDisplay';
import { CanvasList } from '@/components/CanvasList';
import { DownloadButton } from '@/components/DownloadButton';
import { AdUnit } from '@/components/AdUnit';
import { fetchSearchResults } from '@/lib/animeApi';
import { ADSENSE_SLOT } from '@/lib/adsense';
// リップルとローディング表示の描画 (副作用のみ)
import '@/design-system/m3e/bundle.js';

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
    <main className="min-h-screen bg-surface text-on-surface">
      <div className="container mx-auto px-4 py-6 max-w-6xl">
        {/* Hero: タイトルと検索 */}
        <header className="m3e-card m3e-card--hero mb-6 flex flex-col items-center px-4 py-8 text-center sm:px-8 sm:py-12">
          <h1 className="emphasized-headline-medium sm:text-[45px] sm:leading-[52px]">
            アニメ画像生成ツール
          </h1>
          <p className="body-large mt-2 mb-6">お気に入りのアニメでオリジナル画像を作成</p>
          <SearchBar onSearch={handleSearch} onSuggestionSelect={handleSearch} />
        </header>

        {/* Main Content Area */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Search Results */}
          <div className="lg:col-span-2">
            <div className="m3e-card m3e-card--outlined">
              <SearchResults
                results={searchResults}
                isLoading={isLoading}
                onAddToCanvas={handleAddToCanvas}
              />
            </div>
          </div>

          {/* Right: Canvas Info */}
          <div className="lg:col-span-1">
            <div className="m3e-card m3e-card--elevated">
              <CanvasList
                items={canvasItems}
                onMove={handleMoveItem}
                onRemove={handleRemoveItem}
              />
              <div className="mt-4">
                <DownloadButton items={canvasItems} />
              </div>
            </div>
            {/* PC では右列の下、スマホではプレビューの真上に出る。誤タップを防ぐためボタンから離す */}
            <AdUnit slot={ADSENSE_SLOT} width={300} height={250} className="mt-6" />
          </div>
        </div>

        {/* Canvas Display */}
        <div className="mt-6">
          <div className="m3e-card m3e-card--elevated">
            <CanvasDisplay items={canvasItems} />
          </div>
        </div>
      </div>
    </main>
  );
}
