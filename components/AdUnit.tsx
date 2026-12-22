'use client';

import { useEffect, useRef } from 'react';
import { ADSENSE_CLIENT } from '@/lib/adsense';

declare global {
  interface Window {
    adsbygoogle?: Record<string, unknown>[];
  }
}

interface AdUnitProps {
  slot: string | undefined;
  width: number;
  height: number;
  className?: string;
}

export function AdUnit({ slot, width, height, className = '' }: AdUnitProps) {
  const requested = useRef(false);
  const enabled = Boolean(ADSENSE_CLIENT && slot);

  useEffect(() => {
    // 1つの枠に2回リクエストすると AdSense がエラーを出すため、初回だけ送る
    if (!enabled || requested.current) return;
    requested.current = true;
    (window.adsbygoogle = window.adsbygoogle || []).push({});
  }, [enabled]);

  // 開発中は広告を読み込まず、位置と大きさだけ示す
  const showPlaceholder = !enabled && process.env.NODE_ENV === 'development';
  if (!enabled && !showPlaceholder) return null;

  return (
    // 配信する広告がなかったときは、ラベルごと隠す
    <aside
      aria-label="広告"
      className={`flex flex-col items-center gap-1 has-[[data-ad-status=unfilled]]:hidden ${className}`}
    >
      <span className="label-small text-on-surface-variant">広告</span>
      {showPlaceholder ? (
        <div
          className="body-small grid flex-none place-items-center border border-dashed border-outline text-on-surface-variant"
          style={{ width, height }}
        >
          {width}x{height} (本番のみ表示)
        </div>
      ) : (
        <ins
          className="adsbygoogle flex-none"
          style={{ display: 'inline-block', width, height }}
          data-ad-client={ADSENSE_CLIENT}
          data-ad-slot={slot}
        />
      )}
    </aside>
  );
}
