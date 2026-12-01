import type { Metadata } from "next";
import "./globals.css";
import React from "react";
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/ui/app-sidebar";
import AppBar from "@/components/ui/appBar";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";

const geist = Geist({ subsets: ['latin'], variable: '--font-sans' });

export const metadata: Metadata = {
  title: "JudoBitWeb",
  description: "The web app for JudoBit, a management app built for and used by a judo club",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={cn("font-sans", geist.variable)}
      suppressHydrationWarning
    >

      <body >
        <ThemeProvider
          attribute={["class", "data-bs-theme"]}
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <SidebarProvider style={
            {
              "--sidebar-width": "20rem",
              "--sidebar-width-mobile": "20rem",
            } as React.CSSProperties
          }>

            <AppSidebar />
            <SidebarInset className="flex flex-col w-full min-w-0">
              <AppBar />
              <main className="flex-1">{children}</main>
              <Toaster />
            </SidebarInset>
          </SidebarProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
