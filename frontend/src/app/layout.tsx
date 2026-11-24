import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VAYUNEX AI — Intelligence for a Breathable Future",
  description: "AI-Powered Environmental Intelligence Platform for Urban Families and Communities in Chennai, India.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased dark">
      <body className="min-h-full flex flex-col bg-slate-950 text-slate-100 font-sans">
        {children}
      </body>
    </html>
  );
}
