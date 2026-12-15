"use client";

import { useState } from "react";
import { load, type Mode, urlFor } from "@/lib/storage";
import { Game } from "./Game";
import { Home } from "./Home";

/** The saved lesson, once the player has made any progress. */
function lessonToResume(): number | null {
  const { settings, best } = load();
  return settings.lesson > 0 || Object.keys(best).length > 0
    ? settings.lesson
    : null;
}

/** A clean link opens the start screen; links with ?e=N or ?modo=texto go straight to the game. */
export function App() {
  const [playing, setPlaying] = useState(() => window.location.search !== "");
  const [resume, setResume] = useState(lessonToResume);

  function start(mode: Mode) {
    const settings = { ...load().settings, mode };
    window.history.replaceState(null, "", urlFor(settings));
    setPlaying(true);
  }

  function home() {
    setResume(lessonToResume());
    window.history.replaceState(null, "", window.location.pathname);
    setPlaying(false);
  }

  return playing ? (
    <Game onHome={home} />
  ) : (
    <Home resume={resume} onStart={start} />
  );
}
