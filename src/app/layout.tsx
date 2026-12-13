import type { Metadata } from "next";
import { Caveat, DM_Serif_Display, Fraunces, Inter, Lora, Playfair_Display, Space_Grotesk } from "next/font/google";
import { Toaster } from "@/components/ui/Toaster";
import "leaflet/dist/leaflet.css";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", preload: false });
const dmserif = DM_Serif_Display({ subsets: ["latin"], weight: "400", variable: "--font-dmserif", preload: false });
const caveat = Caveat({ subsets: ["latin"], variable: "--font-caveat", preload: false });
const grotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-grotesk", preload: false });
const lora = Lora({ subsets: ["latin"], variable: "--font-lora", preload: false });

export const metadata: Metadata = {
  title: "Driftbook — plan trips that look like you",
  description: "A visual, map-first travel planner. Days, flights, hotels, concerts, photos and TikToks in one beautiful itinerary.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const fonts = [inter, fraunces, playfair, dmserif, caveat, grotesk, lora].map((f) => f.variable).join(" ");
  return (
    <html lang="en" className={`${fonts} h-full antialiased`}>
      <body className="min-h-full">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
