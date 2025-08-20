'use client';

import MainProvider from "@/src/providers/MainProvider";
import MainKeyboard from "@/src/components/MainKeyboard";

export default function Home() {
  return (
    <main>
      <MainProvider>
        <MainKeyboard />
      </MainProvider>
    </main>
  );
}
