import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { ToastProvider } from "@/lib/toast-context";
import Providers from "./providers";
import { AuthProvider } from "@/lib/auth-context";

export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";
export const revalidate = 0;
import { Analytics } from '@vercel/analytics/next';
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Career Counselor - AI-Powered Career Guidance",
  description: "Get personalized career advice and guidance from our AI-powered career counselor. Explore career transitions, interview preparation, salary negotiation, and more.",
  keywords: "career counselor, career advice, job search, interview preparation, career transition, AI career guidance",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ThemeProvider>
          <ToastProvider>
            <Providers>
              <AuthProvider>
                {children}
              </AuthProvider>
            </Providers>
          </ToastProvider>
        </ThemeProvider>
        <Analytics/>
      </body>
    </html>
  );
}
