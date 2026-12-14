import React, { useEffect, useId, useRef } from "react";

interface YTPlayerInstance {
  getCurrentTime?: () => number;
  getPlayerState?: () => number;
  destroy?: () => void;
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        elementId: string,
        options: Record<string, unknown>
      ) => YTPlayerInstance;
      PlayerState?: { PLAYING: number; PAUSED: number; ENDED: number };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

let ytApiPromise: Promise<void> | null = null;

function loadYouTubeIframeApi(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.YT?.Player) return Promise.resolve();
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise<void>((resolve) => {
    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prevCallback?.();
      resolve();
    };
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.async = true;
    document.head.appendChild(script);
  });

  return ytApiPromise;
}

interface YouTubeResumePlayerProps {
  videoId: string;
  startSeconds: number;
  onSavePosition: (seconds: number) => void;
}

export const YouTubeResumePlayer: React.FC<YouTubeResumePlayerProps> = ({
  videoId,
  startSeconds,
  onSavePosition,
}) => {
  const containerId = useId().replace(/:/g, "");
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const lastSavedRef = useRef<number>(startSeconds);
  const saveRef = useRef(onSavePosition);
  saveRef.current = onSavePosition;

  useEffect(() => {
    let active = true;
    let intervalId: number | null = null;

    const flushTime = () => {
      const t = playerRef.current?.getCurrentTime?.();
      if (typeof t === "number" && !Number.isNaN(t)) {
        const sec = Math.floor(t);
        if (Math.abs(sec - lastSavedRef.current) >= 3) {
          lastSavedRef.current = sec;
          saveRef.current(sec);
        }
      }
    };

    loadYouTubeIframeApi().then(() => {
      if (!active || !window.YT?.Player) return;

      playerRef.current = new window.YT.Player(containerId, {
        host: "https://www.youtube-nocookie.com",
        videoId,
        width: "100%",
        height: "100%",
        playerVars: {
          rel: 0,
          modestbranding: 1,
          iv_load_policy: 3,
          start: Math.max(0, Math.floor(startSeconds)),
        },
        events: {
          onStateChange: (ev: { data: number }) => {
            // Save immediately when paused (2) or ended (0)
            if (ev.data === 2 || ev.data === 0) {
              flushTime();
            }
          },
        },
      });

      // Auto-save watch timestamp every 6 seconds while playing
      intervalId = window.setInterval(() => {
        if (playerRef.current?.getPlayerState?.() === 1) {
          flushTime();
        }
      }, 6000);
    });

    const onBeforeUnload = () => flushTime();
    window.addEventListener("beforeunload", onBeforeUnload);

    return () => {
      active = false;
      window.removeEventListener("beforeunload", onBeforeUnload);
      if (intervalId !== null) window.clearInterval(intervalId);
      flushTime();
      try {
        playerRef.current?.destroy?.();
      } catch {
        // ignore destroy errors
      }
      playerRef.current = null;
    };
  }, [videoId, containerId]);

  return <div id={containerId} className="w-full h-full" />;
};
