'use client';

import { CanvasItem, calculateGridConfig } from '@/types/anime';
import { getProxyImageUrl } from '@/lib/animeApi';
import { useState } from 'react';

interface DownloadButtonProps {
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

export function DownloadButton({ items }: DownloadButtonProps) {
  const [isGenerating, setIsGenerating] = useState(false);

  const generateCanvasImage = async () => {
    if (items.length === 0) {
      alert('キャンバスにアニメを追加してください');
      return;
    }

    setIsGenerating(true);

    try {
      const canvas = document.createElement('canvas');
      canvas.width = 1200;
      canvas.height = 675;
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        throw new Error('Canvas context not available');
      }

      // Fill background
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Calculate grid
      const config = calculateGridConfig(items.length);

      // Load and draw images
      const promises = items.map((item, index) => {
        return new Promise<void>((resolve, reject) => {
          const { row, col, cellsInRow } = getGridPosition(index, config.rowCells);
          
          // Calculate position based on row and column in row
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
            resolve();
          };
          img.onerror = () => reject(new Error(`Failed to load image: ${item.title}`));
          // Use proxy URL for images
          img.src = getProxyImageUrl(item.imageUrl);
        });
      });

      await Promise.all(promises);

      // Convert to blob and download
      canvas.toBlob((blob) => {
        if (blob) {
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `anigazo-${Date.now()}.png`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(url);
        }
      }, 'image/png');
    } catch (error) {
      console.error('Failed to generate image:', error);
      alert('画像生成に失敗しました');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <button
      onClick={generateCanvasImage}
      disabled={isGenerating || items.length === 0}
      suppressHydrationWarning
      className="w-full px-6 py-3 bg-green-500 text-white font-semibold rounded-lg hover:bg-green-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
    >
      {isGenerating ? 'ダウンロード中...' : `ダウンロード (${items.length})`}
    </button>
  );
}