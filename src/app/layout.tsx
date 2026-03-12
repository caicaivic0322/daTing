import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DaTing",
  description: "Local matchmaking experience with guided onboarding and curated daily matching."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
