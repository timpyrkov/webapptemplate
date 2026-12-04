"use client";
/** Main panel: animation area on top, playback controls at the bottom. */
import { PlaybackBar } from "./PlaybackBar";
import { SolarCanvas } from "./SolarCanvas";

export function MainView() {
  return (
    <div className="stage">
      <SolarCanvas />
      <PlaybackBar />
    </div>
  );
}
