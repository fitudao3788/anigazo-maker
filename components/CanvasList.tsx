'use client';

import { CanvasItem } from '@/types/anime';
import { Icon } from '@/components/Icon';

interface CanvasListProps {
  items: CanvasItem[];
  onMove: (fromIndex: number, toIndex: number) => void;
  onRemove: (index: number) => void;
}

export function CanvasList({ items, onMove, onRemove }: CanvasListProps) {
  if (items.length === 0) {
    return (
      <div className="body-medium text-center py-8 text-on-surface-variant">
        アニメをキャンバスに追加してください
      </div>
    );
  }

  return (
    <div className="w-full">
      <h2 className="emphasized-title-large mb-4">アニメ一覧</h2>
      <ul className="flex flex-col gap-0.5">
        {items.map((item, index) => (
          <li
            key={item.id}
            className="flex items-center justify-between gap-2 py-1 pr-2 pl-4 min-h-14 bg-surface-container-high rounded-xs first:rounded-t-lg last:rounded-b-lg"
          >
            <span className="emphasized-label-large text-primary min-w-fit">
              #{index + 1}
            </span>
            <span className="body-medium flex-1 truncate">
              {item.title}
            </span>

            <div className="flex gap-2">
              {index > 0 && (
                <button
                  onClick={() => onMove(index, index - 1)}
                  className="m3e-ib"
                  title="上へ"
                  aria-label={`${item.title}を上へ`}
                >
                  <Icon name="arrowUp" />
                </button>
              )}
              {index < items.length - 1 && (
                <button
                  onClick={() => onMove(index, index + 1)}
                  className="m3e-ib"
                  title="下へ"
                  aria-label={`${item.title}を下へ`}
                >
                  <Icon name="arrowDown" />
                </button>
              )}
              <button
                onClick={() => onRemove(index)}
                className="m3e-ib"
                title="削除"
                aria-label={`${item.title}を削除`}
              >
                <Icon name="close" />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

