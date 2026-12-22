'use client';

import Image from 'next/image';
import { Work } from '@/types/anime';
import { getProxyImageUrl } from '@/lib/animeApi';
import { Icon } from '@/components/Icon';

interface SearchResultsProps {
  results: Work[];
  isLoading: boolean;
  onAddToCanvas: (work: Work) => void;
}

export function SearchResults({ results, isLoading, onAddToCanvas }: SearchResultsProps) {
  if (isLoading) {
    return (
      <div className="flex w-full flex-col items-center py-12" role="status">
        <span className="m3e-loading" data-size="64" aria-hidden="true" />
        <p className="body-medium mt-2 text-on-surface-variant">検索中...</p>
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <p className="body-medium py-8 text-center text-on-surface-variant">
        検索結果はここに表示されます
      </p>
    );
  }

  return (
    <div className="w-full">
      <h2 className="emphasized-title-large mb-4">検索結果</h2>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {results.map((work) => (
          <div
            key={work.workId}
            className="flex flex-col overflow-hidden rounded-md bg-surface-container-low"
          >
            <div className="relative w-full aspect-video bg-surface-container-lowest">
              <Image
                src={getProxyImageUrl(work.workInfo.mainKeyVisualPath)}
                alt={work.workInfo.mainKeyVisualAlt}
                fill
                unoptimized
                className="object-contain"
              />
            </div>
            <div className="flex flex-1 flex-col p-3">
              <h3 className="title-small line-clamp-2 mb-3">
                {work.workInfo.workTitle}
              </h3>
              <button
                onClick={() => onAddToCanvas(work)}
                className="m3e-btn m3e-btn--tonal m3e-btn--s mt-auto w-full"
              >
                <Icon name="add" />
                追加
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}


