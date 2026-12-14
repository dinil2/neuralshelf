import React from "react";
import { useReaderStore } from "@/shared/store/useReaderStore";

export const SettingsPage: React.FC = () => {
  const store = useReaderStore();

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <header>
        <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight">
          Reader & ADHD Settings
        </h1>
        <p className="text-sm text-[var(--muted)] mt-1">
          Tune typography, focus aids, theme, and session timers to match how your brain reads best.
        </p>
      </header>

      <section className="ns-card p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <div className="font-medium text-sm">Theme</div>
            <div className="text-xs text-[var(--muted)]">Dark developer notebook or clean daylight mode</div>
          </div>
          <button
            onClick={store.toggleTheme}
            className="px-4 py-2 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-xs font-semibold cursor-pointer"
          >
            Current: {store.theme === "dark" ? "Dark" : "Light"}
          </button>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <div className="font-medium text-sm">Font Size</div>
          </div>
          <div className="flex gap-1.5">
            {(["sm", "md", "lg", "xl"] as const).map((sz) => (
              <button
                key={sz}
                onClick={() => store.setFontSize(sz)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono border cursor-pointer ${
                  store.fontSize === sz
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                    : "border-[var(--border)] bg-[var(--bg)] text-[var(--muted)]"
                }`}
              >
                {sz.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <div className="font-medium text-sm">Line Spacing</div>
          </div>
          <div className="flex gap-1.5">
            {(["normal", "relaxed", "loose"] as const).map((sp) => (
              <button
                key={sp}
                onClick={() => store.setLineSpacing(sp)}
                className={`px-3 py-1.5 rounded-lg text-xs capitalize border cursor-pointer ${
                  store.lineSpacing === sp
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                    : "border-[var(--border)] bg-[var(--bg)] text-[var(--muted)]"
                }`}
              >
                {sp}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <div className="font-medium text-sm">Content Width</div>
          </div>
          <div className="flex gap-1.5">
            {(["narrow", "medium", "wide"] as const).map((w) => (
              <button
                key={w}
                onClick={() => store.setContentWidth(w)}
                className={`px-3 py-1.5 rounded-lg text-xs capitalize border cursor-pointer ${
                  store.contentWidth === w
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                    : "border-[var(--border)] bg-[var(--bg)] text-[var(--muted)]"
                }`}
              >
                {w}
              </button>
            ))}
          </div>
        </div>

        {[
          { label: "Bold-Lead-Letters (Bionic Reading Aid)", desc: "Bolds the first letters of words to anchor ADHD focus", active: store.bionicReading, toggle: store.toggleBionicReading },
          { label: "Dyslexia-Friendly Font", desc: "Increased letter and word spacing", active: store.dyslexiaFont, toggle: store.toggleDyslexiaFont },
          { label: "Reduce Motion", desc: "Disable card entrance transitions", active: store.reduceMotion, toggle: store.toggleReduceMotion },
        ].map((item) => (
          <div key={item.label} className="flex items-center justify-between gap-4">
            <div>
              <div className="font-medium text-sm">{item.label}</div>
              <div className="text-xs text-[var(--muted)]">{item.desc}</div>
            </div>
            <button
              onClick={item.toggle}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                item.active
                  ? "border-[var(--accent)] bg-[var(--accent)] text-[#0B0F14]"
                  : "border-[var(--border)] bg-[var(--bg)] text-[var(--muted)]"
              }`}
            >
              {item.active ? "On" : "Off"}
            </button>
          </div>
        ))}
      </section>

      <section className="ns-card p-6 space-y-4">
        <h2 className="font-display font-bold text-base">Focus Timer & Daily Mission</h2>
        <div className="grid sm:grid-cols-3 gap-4 text-xs">
          <label className="space-y-1.5">
            <span className="text-[var(--muted)]">Focus Sprint (min)</span>
            <input
              type="number"
              min={5}
              max={60}
              value={store.pomodoroWorkMin}
              onChange={(e) => store.setPomodoro(Number(e.target.value), store.pomodoroBreakMin)}
              className="w-full px-3 py-2 rounded-xl bg-[var(--bg)] border border-[var(--border)] font-mono"
            />
          </label>
          <label className="space-y-1.5">
            <span className="text-[var(--muted)]">Break (min)</span>
            <input
              type="number"
              min={1}
              max={20}
              value={store.pomodoroBreakMin}
              onChange={(e) => store.setPomodoro(store.pomodoroWorkMin, Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl bg-[var(--bg)] border border-[var(--border)] font-mono"
            />
          </label>
          <label className="space-y-1.5">
            <span className="text-[var(--muted)]">Today's Mission (lessons)</span>
            <input
              type="number"
              min={1}
              max={5}
              value={store.dailyGoalLessons}
              onChange={(e) => store.setDailyGoal(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl bg-[var(--bg)] border border-[var(--border)] font-mono"
            />
          </label>
        </div>
      </section>
    </div>
  );
};
