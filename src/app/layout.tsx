import type { Metadata, Viewport } from "next";
import { Toaster } from "sonner";
import { GymMotionProvider } from "@/components/ui/motion-system";

import { siteConfig } from "@/config/site";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: siteConfig.title,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#09120d",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased"><GymMotionProvider>{children}</GymMotionProvider><Toaster position="top-right" theme="dark" richColors closeButton /></body>
    </html>
  );
}
