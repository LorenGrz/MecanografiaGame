"use client";

import dynamic from "next/dynamic";

// Client-only: the game reads localStorage, the URL and random text on its first render.
export const GameLoader = dynamic(() => import("./Game").then((m) => m.Game), {
  ssr: false,
});
