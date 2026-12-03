import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta-sans",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Golek-In - Ilang digolek i, Nemu di balekne",
  description:
    "Platform Lost & Found kampus untuk melaporkan dan mencari barang hilang atau temuan dengan cepat, terhubung langsung via WhatsApp.",
  openGraph: {
    title: "Golek-In - Ilang digolek i, Nemu di balekne",
    description:
      "Platform Lost & Found kampus untuk melaporkan dan mencari barang hilang atau temuan dengan cepat, terhubung langsung via WhatsApp.",
    type: "website",
    locale: "id_ID",
    siteName: "Golek-In",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${plusJakartaSans.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground font-sans overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
