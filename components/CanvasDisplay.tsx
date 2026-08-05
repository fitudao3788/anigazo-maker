'use client';

import { useRef, useEffect, useState } from 'react';
import { CanvasItem, calculateGridConfig } from '@/types/anime';
import { getProxyImageUrl } from '@/lib/animeApi';

interface CanvasDisplayProps {
  items: CanvasItem[];
}

// Helper function to calculate position in irregular grid
const getGridPosition = (index: number, rowCells: number[]) => {
  let currentIndex = 0;
  
  for (let row = 0; row < rowCells.length; row++) {
    const cellsInRow = rowCells[row];
    if (index < currentIndex + cellsInRow) {
      const col = index - currentIndex;
      return { row, col, cellsInRow };
    }
    currentIndex += cellsInRow;
  }
  
  return { row: 0, col: 0, cellsInRow: 1 };
};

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
    canvas.width = 1200;
    canvas.height = 675;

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

    // Calculate grid
    const config = calculateGridConfig(items.length);


    // Load and draw images
    let loadedCount = 0;
    items.forEach((item, index) => {
      const { row, col, cellsInRow } = getGridPosition(index, config.rowCells);
      
      // Calculate position based on rownumber and column in row
      // For each row, center the items if they don't fill the full width
      const rowHeight = config.itemHeight;
      const colWidth = 1200 / config.maxColumns;
      const y = row * rowHeight;
      
      // Center items in their row if row is not full
      const rowWidth = cellsInRow * colWidth;
      const startX = (1200 - rowWidth) / 2;
      const x = startX + col * colWidth;

      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        // Calculate dimensions to fit the item while maintaining aspect ratio
        const itemAspectRatio = img.width / img.height;
        const gridAspectRatio = colWidth / rowHeight;

        let drawWidth = colWidth;
        let drawHeight = rowHeight;
        let drawX = x;
        let drawY = y;

        if (itemAspectRatio > gridAspectRatio) {
          // Image is wider
          drawHeight = colWidth / itemAspectRatio;
          drawY = y + (rowHeight - drawHeight) / 2;
        } else {
          // Image is taller
          drawWidth = rowHeight * itemAspectRatio;
          drawX = x + (colWidth - drawWidth) / 2;
        }

        ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight);
        
        loadedCount++;
        if (loadedCount === items.length) {
          setIsLoading(false);
        }
      };
      img.onerror = () => {
        // Draw error placeholder
        ctx.fillStyle = '#ff3333';
        ctx.fillRect(x, y, colWidth, rowHeight);
        
        loadedCount++;
        if (loadedCount === items.length) {
          setIsLoading(false);
        }
      };
      
      img.src = getProxyImageUrl(item.imageUrl);
    });
  }, [items, refreshKey]);

  return (
    <div className="flex flex-col gap-4">
      <div className="relative w-full bg-black rounded-lg overflow-hidden shadow-lg">
        <div className="w-full aspect-video">
          <canvas
            ref={canvasRef}
            className="w-full h-full"
          />
        </div>
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50">
            <div className="text-white">プレビューを作成中...</div>
          </div>
        )}
      </div>
      <button
        onClick={handleRefresh}
        disabled={items.length === 0 || isLoading}
        className="w-full px-4 py-2 bg-blue-500 text-white font-semibold rounded-lg hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors cursor-pointer"
      >
        🔄 プレビューを再生成
      </button>
    </div>
  );
}