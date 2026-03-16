import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Sidebar, BottomNav } from "../components/Navigation";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "System.Habits | Tech Dashboard",
  description: "A dark-mode tech themed habit tracker.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased bg-slate-950 text-slate-300 selection:bg-cyan-500/30`}>
        <div className="flex min-h-screen flex-col sm:flex-row">
          <Sidebar />
          <div className="flex-1 w-full relative">
            {children}
          </div>
          <BottomNav />
        </div>
      </body>
    </html>
  );
}
