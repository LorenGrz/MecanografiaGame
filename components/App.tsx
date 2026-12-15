"use client";

import { useState } from "react";
import {
  hasCustomText,
  load,
  type Mode,
  opensGame,
  urlFor,
} from "@/lib/storage";
import { Game } from "./Game";
import { Home } from "./Home";

/** The saved lesson, once the player has made any progress. */
function lessonToResume(): number | null {
  const { settings, best } = load();
  return settings.lesson > 0 || Object.keys(best).length > 0
    ? settings.lesson
    : null;
}

/** A clean link opens the start screen; links with ?e=N, ?modo=texto or ?modo=propio go straight to the game. */
export function App() {
  const [playing, setPlaying] = useState(() =>
    opensGame(window.location.search, load().settings),
  );
  const [askText, setAskText] = useState(false);

  /** "mi texto" with no text saved opens the game in its saved mode with the paste box open. */
  function start(mode: Mode) {
    const saved = load().settings;
    const ask = mode === "custom" && !hasCustomText(saved);
    const settings = ask ? saved : { ...saved, mode };
    window.history.replaceState(null, "", urlFor(settings));
    setAskText(ask);
    setPlaying(true);
  }

  function home() {
    window.history.replaceState(null, "", window.location.pathname);
    setPlaying(false);
  }

  return playing ? (
    <Game onHome={home} askText={askText} />
  ) : (
    <Home resume={lessonToResume()} onStart={start} />
  );
}
