"use client";

import dynamic from "next/dynamic";

// Client-only: the app reads localStorage, the URL and random text on its first render.
export const GameLoader = dynamic(() => import("./App").then((m) => m.App), {
  ssr: false,
});
