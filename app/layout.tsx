import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tarih Merkezi | Geçmişin İzinde",
  description: "Tarih meraklıları için yazılar, araştırmalar ve videolar.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="tr"><body>{children}</body></html>;
}