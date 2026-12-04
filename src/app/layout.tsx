import type { Metadata } from "next";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "스크린샷세이버 | AI 지능형 스크린샷 아카이브",
  description:
    "갤러리에 방치된 스크린샷을 멀티모달 AI가 대분류·중분류·세부 폴더로 자동 계층화하고 요약 및 맞춤 액션 버튼을 제공하는 웹앱",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className="light" suppressHydrationWarning>
      <body className="min-h-screen antialiased selection:bg-[#3182f6]/15">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
