"use client";

import { useEffect } from "react";
import { listenForInstallPrompt } from "@/lib/homeScreen";

export default function InstallPromptListener() {
  useEffect(() => listenForInstallPrompt(), []);
  return null;
}
