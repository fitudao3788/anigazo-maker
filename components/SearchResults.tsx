'use client';

import Image from 'next/image';
import { Work } from '@/types/anime';
import { getProxyImageUrl } from '@/lib/animeApi';

interface SearchResultsProps {
  results: Work[];
  isLoading: boolean;
  onAddToCanvas: (work: Work) => void;
}

export function SearchResults({ results, isLoading, onAddToCanvas }: SearchResultsProps) {
  if (isLoading) {
    return (
      <div className="w-full text-center py-12">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
        <p className="mt-2 text-gray-600">検索中...</p>
      </div>
    );
  }

  if (results.length === 0) {
    return null;
  }

  return (
    <div className="w-full">
      <h2 className="text-lg font-semibold text-white mb-4">検索結果</h2>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {results.map((work) => (
          <div
            key={work.workId}
            className="rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-shadow backdrop-blur-md bg-white/80 border border-white/20"
          >
            <div className="relative w-full aspect-video bg-gray-200">
              <Image
                src={getProxyImageUrl(work.workInfo.mainKeyVisualPath)}
                alt={work.workInfo.mainKeyVisualAlt}
                fill
                unoptimized
                className="object-contain"
              />
            </div>
            <div className="p-3">
              <h3 className="font-medium text-sm line-clamp-2 mb-2">
                {work.workInfo.workTitle}
              </h3>
              <button
                onClick={() => onAddToCanvas(work)}
                className="w-full bg-blue-500 text-white py-2 rounded-md hover:bg-blue-600 transition-colors text-sm font-medium cursor-pointer"
              >
                追加
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}


