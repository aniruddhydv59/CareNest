import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

export interface QrCodeImageProps {
  readonly value: string;
  readonly size?: number;
  readonly alt?: string;
  readonly onReady?: (dataUrl: string) => void;
}

export function QrCodeImage({
  value,
  size = 88,
  alt = 'Verification QR Code',
  onReady,
}: QrCodeImageProps) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!value) return;
    let cancelled = false;
    QRCode.toDataURL(value, {
      width: size * 2,
      margin: 1,
      color: { dark: '#0B1F3A', light: '#FFFFFF' },
    })
      .then((url) => {
        if (!cancelled) {
          setDataUrl(url);
          onReady?.(url);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [value, size, onReady]);

  if (!dataUrl) {
    return (
      <div
        style={{ width: size, height: size }}
        className="rounded-lg border border-slate-200 bg-slate-50"
        aria-hidden="true"
      />
    );
  }

  return (
    <img
      src={dataUrl}
      width={size}
      height={size}
      alt={alt}
      className="rounded-lg border border-slate-200 bg-white p-1"
    />
  );
}
