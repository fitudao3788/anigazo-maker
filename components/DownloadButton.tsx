'use client';

import { CanvasItem } from '@/types/anime';
import { CANVAS_HEIGHT, CANVAS_WIDTH, calculateLayout, fitImage } from '@/lib/canvasLayout';
import { getProxyImageUrl } from '@/lib/animeApi';
import { useState } from 'react';
import { Icon } from '@/components/Icon';

interface DownloadButtonProps {
  items: CanvasItem[];
}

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
      canvas.width = CANVAS_WIDTH;
      canvas.height = CANVAS_HEIGHT;
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        throw new Error('Canvas context not available');
      }

      // Fill background
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const frames = calculateLayout(items.length);

      // Load and draw images
      const promises = items.map((item, index) => {
        return new Promise<void>((resolve, reject) => {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => {
            const { x, y, width, height } = fitImage(frames[index], img.width, img.height);
            ctx.drawImage(img, x, y, width, height);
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
      className="m3e-btn m3e-btn--filled m3e-btn--m w-full"
    >
      <Icon name="download" />
      {isGenerating ? 'ダウンロード中...' : `ダウンロード (${items.length})`}
    </button>
  );
}