import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { Providers } from "@/components/layout/providers";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"], weight: ["600", "700"] });

export const metadata = {
  title: { default: "Tenggat", template: "%s · Tenggat" },
  description: "Susun timeline event dan pantau anggarannya dalam satu periode kepengurusan.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" className={`${inter.variable} ${jakarta.variable} antialiased`}>
      <body><Providers>{children}</Providers></body>
    </html>
  );
}
