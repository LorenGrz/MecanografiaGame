import type { Metadata } from "next";
import { Roboto_Mono } from "next/font/google";
import "./globals.css";

const robotoMono = Roboto_Mono({
  variable: "--font-roboto-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MecanografiaGame",
  description: "Mecanografía con teclado inglés internacional.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${robotoMono.variable} h-full antialiased`}>
      <body className="min-h-full">
        {children}
        <p className="pointer-events-none fixed right-4 bottom-3 text-[11px] text-sub">
          by LorenGrz
        </p>
      </body>
    </html>
  );
}
