import type { Metadata, Viewport } from 'next';
import './globals.scss';

export const metadata: Metadata = {
  title: 'RandomTrip — 랜덤 여행지 추천',
  description: '어디 갈지 모르겠다면? 룰렛으로 여행지를 정해드립니다.',
};

export const viewport: Viewport = {
  themeColor: '#f3f4f7', // $ground
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="anonymous" />
        {/* Pretendard: 한글 UI용 가변 서체, 쓰는 글자만 나눠 받는 dynamic subset */}
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
