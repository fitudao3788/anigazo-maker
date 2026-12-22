'use client';

import { useRef, useEffect, useState } from 'react';
import { CanvasItem } from '@/types/anime';
import { CANVAS_HEIGHT, CANVAS_WIDTH, calculateLayout, fitImage } from '@/lib/canvasLayout';
import { getProxyImageUrl } from '@/lib/animeApi';
import { Icon } from '@/components/Icon';

interface CanvasDisplayProps {
  items: CanvasItem[];
}

export function CanvasDisplay({ items }: CanvasDisplayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isLoading, setIsLoading] = useState(items.length > 0);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleRefresh = () => {
    setRefreshKey((prev) => prev + 1);
  };

  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    canvas.width = CANVAS_WIDTH;
    canvas.height = CANVAS_HEIGHT;

    // Fill background
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (items.length === 0) {
      // Draw empty canvas message
      ctx.fillStyle = '#666666';
      ctx.font = '20px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('アニメを追加してください', canvas.width / 2, canvas.height / 2);
      return;
    }

    const frames = calculateLayout(items.length);

    // Load and draw images
    // 一覧が変わった後に届いた古い画像を、新しいプレビューに描かないためのフラグ
    let cancelled = false;
    let loadedCount = 0;
    items.forEach((item, index) => {
      const frame = frames[index];

      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (cancelled) return;

        const { x, y, width, height } = fitImage(frame, img.width, img.height);
        ctx.drawImage(img, x, y, width, height);

        loadedCount++;
        if (loadedCount === items.length) {
          setIsLoading(false);
        }
      };
      img.onerror = () => {
        if (cancelled) return;

        // Draw error placeholder
        ctx.fillStyle = '#ff3333';
        ctx.fillRect(frame.x, frame.y, frame.width, frame.height);
        
        loadedCount++;
        if (loadedCount === items.length) {
          setIsLoading(false);
        }
      };
      
      img.src = getProxyImageUrl(item.imageUrl);
    });

    return () => {
      cancelled = true;
    };
  }, [items, refreshKey]);

  return (
    <div className="flex flex-col gap-4">
      <div className="relative w-full bg-black rounded-md overflow-hidden">
        <div className="w-full aspect-video">
          <canvas
            ref={canvasRef}
            className="w-full h-full"
          />
        </div>
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-scrim/50">
            <span
              className="m3e-loading m3e-loading--contained"
              role="status"
              aria-label="プレビューを作成中"
            />
          </div>
        )}
      </div>
      <button
        onClick={handleRefresh}
        disabled={items.length === 0 || isLoading}
        className="m3e-btn m3e-btn--outlined m3e-btn--s self-center"
      >
        <Icon name="refresh" />
        プレビューを再生成
      </button>
    </div>
  );
}