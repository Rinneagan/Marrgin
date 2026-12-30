"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, Pause, Play } from "lucide-react";
import { formatTime } from "@/lib/reading";

interface ReadingPlayerProps {
  src: string;
  seconds: number;
  label: string;
}

export default function ReadingPlayer({ src, seconds, label }: ReadingPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isWaiting, setIsWaiting] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);
  const [position, setPosition] = useState(0);

  // Leaving the page removes the player, but the sound would otherwise carry on
  useEffect(() => {
    const audio = audioRef.current;
    return () => audio?.pause();
  }, []);

  const toggle = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!audio.paused) {
      audio.pause();
      return;
    }
    if (hasFailed) audio.load();
    setHasFailed(false);
    setIsWaiting(true);
    try {
      await audio.play();
    } catch (error) {
      setIsWaiting(false);
      // Pausing before the sound has loaded also lands here, and is not a failure
      if ((error as Error).name !== "AbortError") setHasFailed(true);
    }
  };

  const seek = (to: number) => {
    if (audioRef.current) audioRef.current.currentTime = to;
    setPosition(to);
  };

  return (
    <div className="mt-6 flex items-center gap-4 rounded-2xl border border-gray-200 dark:border-gray-800 px-4 py-3">
      <audio
        ref={audioRef}
        src={src}
        preload="none"
        onPlaying={() => {
          setIsPlaying(true);
          setIsWaiting(false);
        }}
        onWaiting={() => setIsWaiting(true)}
        onPause={() => {
          setIsPlaying(false);
          setIsWaiting(false);
        }}
        onTimeUpdate={(e) => setPosition(e.currentTarget.currentTime)}
        onEnded={() => seek(0)}
        onError={() => {
          setIsPlaying(false);
          setIsWaiting(false);
          setHasFailed(true);
        }}
      />
      <button
        type="button"
        onClick={toggle}
        aria-label={isPlaying ? "Pause the reading" : "Play the reading"}
        className="shrink-0 w-11 h-11 rounded-full bg-accent text-white dark:bg-neutral-100 dark:text-neutral-900 flex items-center justify-center hover:opacity-90 transition-opacity"
      >
        {isWaiting ? (
          <Loader2 size={18} className="animate-spin" />
        ) : isPlaying ? (
          <Pause size={18} fill="currentColor" />
        ) : (
          <Play size={18} fill="currentColor" className="translate-x-px" />
        )}
      </button>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline justify-between gap-3">
          <span className="font-serif text-base text-gray-900 dark:text-gray-100" aria-live="polite">
            {hasFailed ? "The reading didn't load. Tap play to try again." : label}
          </span>
          <span className="font-sans text-xs text-gray-600 dark:text-gray-400 tabular-nums shrink-0">
            {position > 0 ? `${formatTime(position)} / ` : ""}
            {formatTime(seconds)}
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={seconds}
          step={1}
          value={Math.min(position, seconds)}
          onChange={(e) => seek(Number(e.target.value))}
          aria-label="Position in the reading"
          aria-valuetext={`${formatTime(position)} of ${formatTime(seconds)}`}
          className="w-full h-1 accent-accent dark:accent-neutral-100 cursor-pointer"
        />
      </div>
    </div>
  );
}
