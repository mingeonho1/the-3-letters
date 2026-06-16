import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/react";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "The Three Letters — 3글자를 영구 소유하세요",
    template: "%s | The Three Letters",
  },
  description:
    "AAA부터 ZZZ까지 17,576개의 3글자 코드 중 하나를 영원히 차지하세요.",
  metadataBase: new URL(
    process.env.SITE_URL ?? "https://placeholder.example.com",
  ),
  openGraph: {
    siteName: "The Three Letters",
    locale: "ko_KR",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <body className="font-sans antialiased">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
