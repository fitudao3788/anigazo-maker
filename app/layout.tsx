import type { Metadata } from "next";
import { Noto_Sans_JP, Roboto_Flex } from "next/font/google";
import { ADSENSE_CLIENT } from "@/lib/adsense";
import "./globals.css";
import {GoogleTagManager} from "@next/third-parties/google";

const robotoFlex = Roboto_Flex({
  variable: "--font-roboto-flex",
  subsets: ["latin"],
  axes: ["opsz"],
});

// 日本語グリフは多数のサブセットに分かれるため、プリロードせず必要な分だけ読み込む
const notoSansJp = Noto_Sans_JP({
  variable: "--font-noto-sans-jp",
  preload: false,
});

const gtmId = process.env.NEXT_PUBLIC_GTM_ID;

export const metadata: Metadata = {
  title: "アニメ画像生成ツール - Anigazo Maker",
  description: "お気に入りのアニメでオリジナル画像を生成できるWebアプリ",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ja"
      className={`${robotoFlex.variable} ${notoSansJp.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {/* Google AdSense: async の script は React が <head> に移し、配信される HTML に直接含まれる */}
        {ADSENSE_CLIENT && (
          <script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
            crossOrigin="anonymous"
          />
        )}
        {children}
      </body>
      {gtmId && <GoogleTagManager gtmId={gtmId} />}
    </html>
  );
}
