import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";
import { ColorModeScript } from "@chakra-ui/react";

export const metadata: Metadata = {
  title: 'YJX Gaming Keyboard',
  description: 'YJX Gaming Keyboard',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {/* 注入颜色模式脚本，确保SSR与客户端颜色模式一致 */}
        <ColorModeScript initialColorMode="light" />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
