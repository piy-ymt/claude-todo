import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TODOアプリ",
  description: "Next.jsで作ったTODOリストアプリ",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
