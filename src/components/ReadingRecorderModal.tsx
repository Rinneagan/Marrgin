"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, Mic, Square, Trash2, Upload, X } from "lucide-react";
import { EditorialMode, PieceReading } from "@/lib/db";
import {
  formatTime, getReading, loadReading, MAX_READING_SECONDS, removeReading, saveReading, toMp3,
} from "@/lib/reading";

interface ReadingRecorderModalProps {
  pieceId: string;
  mode: EditorialMode;
  title: string;
  content: string;
  isVaulted: boolean;
  onClose: () => void;
}

interface Take {
  mp3: Blob;
  seconds: number;
  url: string;
}

const messageOf = (error: unknown, fallback: string) =>
  error instanceof Error && error.message.startsWith("Readings can be") ? error.message : fallback;

const primaryButton =
  "inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 text-sm font-medium hover:opacity-90 transition-opacity";
const quietButton =
  "inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full border border-gray-200 dark:border-gray-800 text-neutral-600 dark:text-neutral-400 text-sm font-medium hover:border-neutral-400 transition-colors";

// Shows the piece to read from, with the recording controls underneath
export default function ReadingRecorderModal({
  pieceId, mode, title, content, isVaulted, onClose,
}: ReadingRecorderModalProps) {
  const [saved, setSaved] = useState<PieceReading | null>(null);
  const [savedUrl, setSavedUrl] = useState("");
  const [take, setTake] = useState<Take | null>(null);
  const [busy, setBusy] = useState("Loading...");
  const [isRecording, setIsRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState("");
  const [confirming, setConfirming] = useState<"discard" | "remove" | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const isOpenRef = useRef(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    isOpenRef.current = true;
    (async () => {
      try {
        const reading = await getReading(pieceId);
        if (reading) {
          const url = URL.createObjectURL(await loadReading(pieceId, reading));
          if (!isOpenRef.current) return;
          setSaved(reading);
          setSavedUrl(url);
        }
      } catch (e) {
        console.error("Failed to load the reading:", e);
        setError("Your saved reading couldn't be loaded. You can still record a new one.");
      } finally {
        setBusy("");
      }
    })();
    return () => {
      isOpenRef.current = false;
      recorderRef.current?.stream.getTracks().forEach((track) => track.stop());
    };
  }, [pieceId]);

  useEffect(() => () => URL.revokeObjectURL(savedUrl), [savedUrl]);
  useEffect(() => () => { if (take) URL.revokeObjectURL(take.url); }, [take]);

  // Count the time, stop at the limit, and keep a phone's screen on while reading
  useEffect(() => {
    if (!isRecording) return;
    const startedAt = Date.now();
    const timer = setInterval(() => {
      const seconds = (Date.now() - startedAt) / 1000;
      setElapsed(seconds);
      if (seconds >= MAX_READING_SECONDS && recorderRef.current?.state === "recording") recorderRef.current.stop();
    }, 250);
    const lock = navigator.wakeLock?.request("screen").catch(() => null);
    return () => {
      clearInterval(timer);
      lock?.then((l) => l?.release());
    };
  }, [isRecording]);

  // A take only exists on this page until it is saved
  const hasUnsavedTake = isRecording || Boolean(take);
  useEffect(() => {
    if (!hasUnsavedTake) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [hasUnsavedTake]);

  const prepare = async (source: Blob) => {
    setBusy("Preparing your reading...");
    try {
      const { mp3, seconds } = await toMp3(source);
      if (isOpenRef.current) setTake({ mp3, seconds, url: URL.createObjectURL(mp3) });
    } catch (e) {
      console.error("Failed to prepare the reading:", e);
      setError(messageOf(e, "That audio couldn't be read. Try an MP3, M4A or WAV file, or record it here."));
    } finally {
      setBusy("");
    }
  };

  const startRecording = async () => {
    setError("");
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false } });
    } catch (e) {
      console.error("Microphone unavailable:", e);
      setError(
        (e as Error).name === "NotAllowedError"
          ? "Your browser is blocking the microphone. Allow it for this site, then try again."
          : "No microphone was found. You can upload a recording instead."
      );
      return;
    }
    if (!isOpenRef.current) {
      stream.getTracks().forEach((track) => track.stop());
      return;
    }
    const recorder = new MediaRecorder(stream, { audioBitsPerSecond: 128_000 });
    const pieces: Blob[] = [];
    recorder.ondataavailable = (e) => pieces.push(e.data);
    recorder.onstop = () => {
      stream.getTracks().forEach((track) => track.stop());
      setIsRecording(false);
      if (isOpenRef.current) prepare(new Blob(pieces, { type: recorder.mimeType }));
    };
    recorderRef.current = recorder;
    recorder.start(1000);
    setElapsed(0);
    setIsRecording(true);
  };

  const save = async () => {
    if (!take) return;
    setError("");
    setBusy("Saving your reading...");
    try {
      const reading = await saveReading(pieceId, mode, take.mp3, take.seconds);
      setSaved(reading);
      setSavedUrl(URL.createObjectURL(take.mp3));
      setTake(null);
    } catch (e) {
      console.error("Failed to save the reading:", e);
      setError("The reading didn't save. Check your connection and try again.");
    } finally {
      setBusy("");
    }
  };

  const remove = async () => {
    setConfirming(null);
    setError("");
    setBusy("Removing...");
    try {
      await removeReading(pieceId);
      setSaved(null);
      setSavedUrl("");
    } catch (e) {
      console.error("Failed to remove the reading:", e);
      setError("The reading wasn't fully removed. Please try again.");
    } finally {
      setBusy("");
    }
  };

  const text = content.replace(/<\/?fold>/g, "").trim();

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-6">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Audio reading"
        className="w-full sm:max-w-2xl h-[100dvh] sm:h-[85vh] bg-white dark:bg-neutral-950 sm:rounded-3xl sm:border border-gray-200 dark:border-gray-800 shadow-2xl flex flex-col"
      >
        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-900 flex items-center justify-between">
          <h3 className="font-serif text-xl text-neutral-900 dark:text-neutral-100">Audio Reading</h3>
          <button
            type="button"
            onClick={() => (take ? setConfirming("discard") : onClose())}
            disabled={isRecording || Boolean(busy)}
            aria-label="Close"
            className="p-1.5 text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 rounded-lg disabled:opacity-30"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 sm:px-10 py-8">
          <h4 className="font-serif text-3xl mb-6 text-neutral-900 dark:text-neutral-100">{title || "Untitled"}</h4>
          <p className="font-poem text-xl leading-relaxed whitespace-pre-wrap text-neutral-800 dark:text-neutral-200">
            {text || "Nothing written yet."}
          </p>
        </div>

        <div className="px-6 py-5 border-t border-gray-100 dark:border-gray-900 space-y-4 font-sans">
          {error && <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">{error}</p>}

          {busy ? (
            <p className="flex items-center justify-center gap-2 py-2.5 text-sm text-neutral-500" aria-live="polite">
              <Loader2 size={16} className="animate-spin" /> {busy}
            </p>
          ) : confirming ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-neutral-700 dark:text-neutral-300">
                {confirming === "remove" ? "Remove this reading for good?" : "Close without saving this take?"}
              </p>
              <div className="flex gap-2">
                <button type="button" onClick={() => setConfirming(null)} className={quietButton}>Keep it</button>
                <button type="button" onClick={confirming === "remove" ? remove : onClose} className={primaryButton}>
                  {confirming === "remove" ? "Remove" : "Close"}
                </button>
              </div>
            </div>
          ) : isRecording ? (
            <div className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-sm text-neutral-700 dark:text-neutral-300 tabular-nums">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" /> Recording {formatTime(elapsed)}
              </span>
              <button type="button" onClick={() => recorderRef.current?.stop()} className={primaryButton}>
                <Square size={14} fill="currentColor" /> Stop
              </button>
            </div>
          ) : take ? (
            <>
              <audio controls src={take.url} className="w-full" />
              <div className="flex flex-wrap justify-end gap-2">
                <button type="button" onClick={() => setTake(null)} className={quietButton}>Discard take</button>
                <button type="button" onClick={save} className={primaryButton}>
                  {saved ? "Replace saved reading" : "Save reading"}
                </button>
              </div>
            </>
          ) : (
            <>
              {saved && (
                <div className="flex items-center gap-2">
                  <audio controls src={savedUrl} className="flex-1 min-w-0" />
                  <button
                    type="button"
                    onClick={() => setConfirming("remove")}
                    aria-label="Remove this reading"
                    className="p-2.5 text-neutral-400 hover:text-rose-500 transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={startRecording} className={primaryButton}>
                  <Mic size={16} /> {saved ? "Record again" : "Record"}
                </button>
                <button type="button" onClick={() => fileInputRef.current?.click()} className={quietButton}>
                  <Upload size={16} /> Upload a file
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="audio/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (!file) return;
                    setError("");
                    prepare(file);
                  }}
                />
              </div>
              <p className="text-xs text-neutral-400">
                {isVaulted
                  ? "This piece is vaulted, so its reading stays private and only plays here."
                  : `Up to ${MAX_READING_SECONDS / 60} minutes. Readers can play it only while the piece is published.`}
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
