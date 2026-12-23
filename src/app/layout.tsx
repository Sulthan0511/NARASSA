import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import PublicChrome from "@/components/PublicChrome";
import ToastHost from "@/components/ToastHost";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jakarta",
});

export const metadata: Metadata = {
  title: {
    default: "NARASSA – Platform Donasi & Relawan Terpercaya",
    template: "%s | NARASSA",
  },
  description:
    "NARASSA adalah platform donasi online, galang dana, dan komunitas relawan terpercaya di Indonesia.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={jakarta.variable}>
      <body className="min-h-screen flex flex-col">
        <ToastHost />
        <PublicChrome>{children}</PublicChrome>
      </body>
    </html>
  );
}
