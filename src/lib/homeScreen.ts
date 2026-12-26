import { useSyncExternalStore } from "react";

// Chrome on Android hands the page this event when Marrgin can be added. iPhones never do.
interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
}

export type Phone = "ios" | "android";

const HIDDEN_KEY = "marrgin_home_screen_hidden";

let installPrompt: InstallPromptEvent | null = null;
let hiddenThisVisit = false;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach(listener => listener());

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

/** The kind of phone, or null where adding isn't possible or is already done. */
export const getPhone = (): Phone | null => {
  const standalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  if (standalone) return null;

  const ua = navigator.userAgent;
  // Browsers inside apps such as Instagram and Facebook can't add to the home screen
  if (/FBAN|FBAV|Instagram|; wv\)/.test(ua)) return null;
  if (/Android/.test(ua)) return "android";
  // iPads call themselves Macs, but no Mac has a touch screen
  const isApple = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  return isApple && /Safari\//.test(ua) ? "ios" : null;
};

const isHidden = () => {
  if (hiddenThisVisit) return true;
  try {
    return localStorage.getItem(HIDDEN_KEY) === "true";
  } catch {
    return false;
  }
};

export const hideSuggestion = () => {
  hiddenThisVisit = true;
  try {
    localStorage.setItem(HIDDEN_KEY, "true");
  } catch {
    // Storage is blocked, so it stays hidden for this visit only
  }
  notify();
};

/** Starts listening for Chrome's event. Runs from the root layout because it can fire on any page. */
export const listenForInstallPrompt = () => {
  const onPrompt = (event: Event) => {
    if (getPhone() !== "android") return;
    event.preventDefault(); // keeps Chrome's own banner from popping up over the writing
    installPrompt = event as InstallPromptEvent;
    notify();
  };
  const onInstalled = () => {
    installPrompt = null;
    hideSuggestion();
  };
  window.addEventListener("beforeinstallprompt", onPrompt);
  window.addEventListener("appinstalled", onInstalled);
  return () => {
    window.removeEventListener("beforeinstallprompt", onPrompt);
    window.removeEventListener("appinstalled", onInstalled);
  };
};

/** Opens the phone's own "add" box. Returns false when there isn't one, so steps are needed. */
export const openInstallPrompt = async () => {
  const event = installPrompt;
  if (!event) return false;
  installPrompt = null; // each event can only be used once
  try {
    await event.prompt();
    return true;
  } catch {
    return false;
  }
};

export const usePhone = () => useSyncExternalStore(subscribe, getPhone, () => null);
export const useSuggestionHidden = () => useSyncExternalStore(subscribe, isHidden, () => true);
