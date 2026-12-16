import type { Metadata } from "next";
import { Roboto_Mono } from "next/font/google";
import { AppStateProvider } from "@/contexts/app-state";
import { TypingTestSettingsProvider } from "@/contexts/typing-test-settings";
import Navbar from "./_components/navbar";
import "./globals.css";

const robotoMono = Roboto_Mono({
  variable: "--font-roboto-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "FAEZI TYPE",
  description: "Practice blindfold typing! ",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${robotoMono.variable} h-full antialiased`}>
      <body className="flex min-h-screen flex-col">
        <AppStateProvider>
          <TypingTestSettingsProvider>
            <Navbar />
            <main className="container mx-auto flex flex-1 flex-col">
              {children}
            </main>
          </TypingTestSettingsProvider>
        </AppStateProvider>
      </body>
    </html>
  );
}
