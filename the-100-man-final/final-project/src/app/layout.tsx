import type { Metadata } from "next";
import { DM_Serif_Display, Manrope } from "next/font/google";
import "./globals.css";
import { Toaster as SonnerToaster } from "@/components/ui/sonner";

const dmSerif = DM_Serif_Display({
  variable: "--font-dm-serif",
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "The $100 Man — On-Demand Gig Labor, $100 for 4 Hours",
  description:
    "One worker. Four hours. One hundred dollars. Browse vetted workers, check real-time availability, and book reliable help for moving, cleaning, yard work, handyman jobs, warehouse labor, office support, and more.",
  keywords: [
    "gig labor",
    "hire a worker",
    "moving help",
    "cleaning services",
    "handyman",
    "warehouse labor",
    "$100 for 4 hours",
    "The $100 Man",
  ],
  authors: [{ name: "The $100 Man" }],
  openGraph: {
    title: "The $100 Man — $100 for 4 Hours of Reliable Labor",
    description:
      "Browse vetted workers, check real-time availability, and book reliable help for everyday practical tasks. One worker, four hours, one hundred dollars.",
    siteName: "The $100 Man",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "The $100 Man — $100 for 4 Hours",
    description:
      "Browse vetted workers, check real-time availability, and book reliable help.",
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
        className={`${dmSerif.variable} ${manrope.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <SonnerToaster
          position="top-center"
          toastOptions={{
            style: {
              background: "#10201b",
              color: "#fcf8ed",
              border: "1px solid rgba(217,177,93,0.3)",
            },
          }}
        />
      </body>
    </html>
  );
}
