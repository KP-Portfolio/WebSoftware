import type { Metadata } from "next";
import "./globals.css";
import Navigation from "@/components/Navigation";

export const metadata: Metadata = {
  title: "Translate Genie Web",
  description:
    "Professional document translation powered by Azure Translator. Upload, translate, and download your documents in 30+ languages.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sans bg-gray-50 min-h-screen">
        <Navigation />
        <main>{children}</main>
        <footer className="mt-16 border-t border-gray-200 bg-white">
          <div className="max-w-6xl mx-auto px-4 py-8 text-center text-gray-500 text-sm">
            © {new Date().getFullYear()} Translate Genie Web. All rights
            reserved.
          </div>
        </footer>
      </body>
    </html>
  );
}
