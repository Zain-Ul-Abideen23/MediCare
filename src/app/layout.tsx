import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as SonnerToaster } from "@/components/ui/sonner";
import { ThemeBootstrap } from "@/components/theme-bootstrap";
import { Providers } from "@/components/shared/providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MediCare — Doctor Appointment & Medical Services",
  description: "Book appointments with expert doctors. Premium healthcare platform for physical checkups, specialist consultations, and priority care.",
  keywords: ["doctor appointment", "healthcare", "medical booking", "clinic", "telemedicine"],
  authors: [{ name: "MediCare" }],
  openGraph: {
    title: "MediCare — Your Health, Our Priority",
    description: "Book appointments with expert doctors across 10+ specialties.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <ThemeBootstrap />
        <Providers>{children}</Providers>
        <Toaster />
        <SonnerToaster richColors position="top-right" />
      </body>
    </html>
  );
}
