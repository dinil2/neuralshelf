import React, { useEffect, useState } from "react";
import { Coffee, Pause, Play, RotateCcw, Timer } from "lucide-react";
import { useReaderStore } from "@/shared/store/useReaderStore";

export const PomodoroTimer: React.FC = () => {
  const workMin = useReaderStore((s) => s.pomodoroWorkMin);
  const breakMin = useReaderStore((s) => s.pomodoroBreakMin);

  const [mode, setMode] = useState<"work" | "break">("work");
  const [secondsLeft, setSecondsLeft] = useState(workMin * 60);
  const [running, setRunning] = useState(false);
  const [reminder, setReminder] = useState<string | null>(null);

  useEffect(() => {
    setSecondsLeft((mode === "work" ? workMin : breakMin) * 60);
    setRunning(false);
  }, [workMin, breakMin, mode]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          if (mode === "work") {
            setReminder("Great focus sprint! Stand up, stretch, and take a gentle break.");
            setMode("break");
            return breakMin * 60;
          } else {
            setReminder("Break complete! Ready for another short sprint whenever you are.");
            setMode("work");
            return workMin * 60;
          }
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, mode, workMin, breakMin]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  return (
    <div className="relative">
      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs">
        {mode === "work" ? (
          <Timer className="w-3.5 h-3.5 text-[var(--accent)]" />
        ) : (
          <Coffee className="w-3.5 h-3.5 text-[var(--highlight)]" />
        )}
        <span className="font-mono font-semibold text-[var(--text)]">
          {mins}:{secs}
        </span>
        <button
          onClick={() => {
            setReminder(null);
            setRunning((r) => !r);
          }}
          className="p-1 rounded hover:bg-[var(--surface-elevated)] text-[var(--muted)] hover:text-[var(--text)] cursor-pointer"
          title={running ? "Pause timer" : "Start focus sprint"}
        >
          {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
        </button>
        <button
          onClick={() => {
            setRunning(false);
            setSecondsLeft((mode === "work" ? workMin : breakMin) * 60);
          }}
          className="p-1 rounded hover:bg-[var(--surface-elevated)] text-[var(--muted)] hover:text-[var(--text)] cursor-pointer"
          title="Reset timer"
        >
          <RotateCcw className="w-3 h-3" />
        </button>
      </div>

      {reminder && (
        <div className="absolute right-0 mt-2 w-72 p-3 rounded-xl bg-[var(--surface)] border border-[var(--highlight)]/50 shadow-xl z-40 text-xs text-[var(--text)]">
          <p className="mb-2">{reminder}</p>
          <button
            onClick={() => setReminder(null)}
            className="text-[var(--accent)] font-semibold hover:underline cursor-pointer"
          >
            Got it
          </button>
        </div>
      )}
    </div>
  );
};
