import React from 'react';
import type { Metadata, Viewport } from 'next';
import '../styles/tailwind.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  title: 'PhotoBooth — Chụp Ảnh Kỷ Niệm Ngay Trên Trình Duyệt',
  description: 'Ứng dụng photobooth trực tuyến với nhiều layout, bộ lọc màu và khung ảnh đẹp. Chụp ảnh kỷ niệm ngay trên trình duyệt không cần cài đặt.',
  icons: {
    icon: [{ url: '/favicon.ico', type: 'image/x-icon' }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi">
      <body>{children}
</body>
    </html>
  );
}