"use client";

import { useEffect, useState } from "react";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

declare global {
  interface Window {
    __linkShelfDeferredInstall?: BeforeInstallPromptEvent | null;
    __linkShelfInstallReady?: boolean;
  }
}

type Mode = "hidden" | "prompt" | "ios" | "manual";

function detectIos() {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  const iOS = /iPad|iPhone|iPod/.test(ua);
  const iPadOs =
    navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
  return iOS || iPadOs;
}

function isStandaloneDisplay() {
  if (typeof window === "undefined") return false;
  const media = window.matchMedia("(display-mode: standalone)").matches;
  const legacy = "standalone" in navigator && Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
  return media || legacy;
}

function browserHint() {
  const ua = navigator.userAgent;
  if (/Brave/i.test(ua) || (navigator as Navigator & { brave?: unknown }).brave) {
    return "In Brave: menu → Save and share → Install page as app. If that is missing, lower Shields for this site (allow cookies / storage) and reload.";
  }
  if (/Edg\//.test(ua)) {
    return "In Edge: address-bar app icon, or menu → Apps → Install this site as an app.";
  }
  if (/Chrome\//.test(ua) && !/Edg\//.test(ua)) {
    return "In Chrome: use the install icon in the address bar, or menu → Cast, save, and share → Install page as app.";
  }
  return "Use your browser’s “Install app” or “Add to Home Screen” option.";
}

type Props = {
  /** Compact list-row style for the sidebar. */
  variant?: "sidebar" | "banner";
};

export function InstallApp({ variant = "sidebar" }: Props) {
  const [mode, setMode] = useState<Mode>("hidden");
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(
    null,
  );
  const [hintOpen, setHintOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const sync = () => {
      if (isStandaloneDisplay()) {
        setDeferred(null);
        setMode("hidden");
        return;
      }
      const event = window.__linkShelfDeferredInstall ?? null;
      if (event) {
        setDeferred(event);
        setMode("prompt");
        return;
      }
      if (detectIos()) {
        setMode("ios");
        return;
      }
      setMode("manual");
    };

    const initial = window.setTimeout(sync, 0);
    const onAvailable = () => sync();
    const onInstalled = () => {
      setDeferred(null);
      setMode("hidden");
      setHintOpen(false);
    };
    window.addEventListener("linkshelf:install-available", onAvailable);
    window.addEventListener("linkshelf:appinstalled", onInstalled);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.clearTimeout(initial);
      window.removeEventListener("linkshelf:install-available", onAvailable);
      window.removeEventListener("linkshelf:appinstalled", onInstalled);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (mode === "hidden") return null;

  async function onInstall() {
    if (!deferred) {
      setHintOpen(true);
      return;
    }
    setBusy(true);
    try {
      await deferred.prompt();
      await deferred.userChoice;
      setDeferred(null);
      window.__linkShelfDeferredInstall = null;
      setMode("hidden");
    } catch {
      setHintOpen(true);
    } finally {
      setBusy(false);
    }
  }

  const label =
    mode === "prompt" ? "Install app" : mode === "ios" ? "Add to Home Screen" : "Install app";

  if (variant === "banner") {
    return (
      <div className="rounded-xl border border-outline-variant/40 bg-surface-container-lowest p-4 shadow-sm">
        <div className="flex items-start gap-3">
          <span className="material-symbols-outlined text-primary text-[24px]">
            install_desktop
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-on-surface">{label}</p>
            <p className="mt-1 text-sm text-on-surface-variant">
              {mode === "ios"
                ? "Safari: tap Share, then Add to Home Screen."
                : "Install The Link Shelf for a dedicated app window."}
            </p>
            {mode === "prompt" ? (
              <button
                type="button"
                disabled={busy}
                onClick={onInstall}
                className="mt-3 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-on-primary disabled:opacity-70"
              >
                {busy ? "Opening…" : "Install app"}
              </button>
            ) : mode === "manual" ? (
              <p className="mt-3 text-sm text-on-surface-variant">{browserHint()}</p>
            ) : null}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={onInstall}
        disabled={busy}
        className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-on-surface-variant transition-colors hover:bg-surface-container-high disabled:opacity-70"
      >
        <span className="material-symbols-outlined text-[20px]">
          install_desktop
        </span>
        {busy ? "Opening…" : label}
      </button>
      {(hintOpen || mode === "ios") && (
        <p className="px-3 text-[11px] leading-relaxed text-on-surface-variant">
          {mode === "ios"
            ? "Safari: Share → Add to Home Screen."
            : browserHint()}
        </p>
      )}
    </div>
  );
}
