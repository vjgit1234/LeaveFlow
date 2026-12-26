import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";
import { BalanceQuestions } from "./_components/balance-questions";
import { SiteHeader } from "./_components/site-header";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "LeaveFlow",
  description: "LeaveFlow leave management",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      {/* The space at the bottom keeps the question button off the content. */}
      <body className="min-h-full flex flex-col pb-20">
        <SiteHeader />
        {children}
        <Suspense fallback={null}>
          <BalanceQuestions />
        </Suspense>
      </body>
    </html>
  );
}
