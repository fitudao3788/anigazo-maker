'use client';

import Image from 'next/image';
import { CanvasItem } from '@/types/anime';

interface CanvasListProps {
  items: CanvasItem[];
  onMove: (fromIndex: number, toIndex: number) => void;
  onRemove: (index: number) => void;
}

export function CanvasList({ items, onMove, onRemove }: CanvasListProps) {
  if (items.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        アニメをキャンバスに追加してください
      </div>
    );
  }

  return (
    <div className="w-full">
      <h2 className="text-lg font-semibold mb-4 text-white">アニメ一覧</h2>
      <div className="space-y-2">
        {items.map((item, index) => (
          <div
            key={item.id}
            className="flex items-center justify-between gap-2 p-3 bg-white/80 rounded-lg border border-gray-200 backdrop-blur-md"
          >
            <span className="text-sm font-medium text-gray-700 min-w-fit">
              #{index + 1}
            </span>
            <span className="text-sm text-gray-600 flex-1 truncate">
              {item.title}
            </span>

            <div className="flex gap-2">
              {index > 0 && (
                <button
                  onClick={() => onMove(index, index - 1)}
                  className="p-2 hover:bg-gray-200 rounded transition-colors"
                  title="上へ"
                >
                  ↑
                </button>
              )}
              {index < items.length - 1 && (
                <button
                  onClick={() => onMove(index, index + 1)}
                  className="p-2 hover:bg-gray-200 rounded transition-colors"
                  title="下へ"
                >
                  ↓
                </button>
              )}
              <button
                onClick={() => onRemove(index)}
                className="p-2 hover:bg-red-100 text-red-500 rounded transition-colors"
                title="削除"
              >
                ✕
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

