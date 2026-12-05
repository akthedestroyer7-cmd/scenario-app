import type { Metadata, Viewport } from "next";
import "./globals.css";
import Footer from "@/components/Footer";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";
import SettingsProvider from "@/components/SettingsProvider";
import TopNav from "@/components/TopNav";
import { scenarios } from "@/data/scenarios";

export const metadata: Metadata = {
  title: "Emergency Skills Trainer",
  description:
    "Practice what to do in an emergency with short scenarios and spaced review. Draft content in development.",
  robots: { index: false, follow: false },
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Skills Trainer",
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  themeColor: "#09090b",
};

const OFFLINE_URLS = [
  "/",
  "/drills",
  "/settings",
  "/rust-check",
  ...scenarios.map((s) => `/scenarios/${s.id}`),
];

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col bg-canvas text-ink antialiased">
        <SettingsProvider>
          <TopNav />
          <div className="mx-auto w-full max-w-[680px] flex-1 px-5 py-8">
            {children}
          </div>
          <Footer />
        </SettingsProvider>
        <ServiceWorkerRegister urls={OFFLINE_URLS} />
      </body>
    </html>
  );
}
