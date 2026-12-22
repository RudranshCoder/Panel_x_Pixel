import type { Metadata } from "next";
import "@fontsource-variable/fraunces/wght.css";
import "@fontsource-variable/manrope/wght.css";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "./globals.css";
import { AppFrame } from "@/components/archive-app";
export const metadata: Metadata = { title: "Panel × Pixel — Personal Archive", description: "Your personal anime and manga collection journal." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><AppFrame>{children}</AppFrame></body></html>;
}
