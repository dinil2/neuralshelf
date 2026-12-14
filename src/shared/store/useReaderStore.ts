import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface ReaderSettingsState {
  theme: "dark" | "light";
  fontSize: "sm" | "md" | "lg" | "xl";
  lineSpacing: "normal" | "relaxed" | "loose";
  contentWidth: "narrow" | "medium" | "wide";
  dyslexiaFont: boolean;
  bionicReading: boolean;
  reduceMotion: boolean;
  focusMode: boolean;
  pomodoroWorkMin: number;
  pomodoroBreakMin: number;
  dailyGoalLessons: number;
  commandPaletteOpen: boolean;

  setTheme: (theme: "dark" | "light") => void;
  toggleTheme: () => void;
  setFontSize: (s: "sm" | "md" | "lg" | "xl") => void;
  setLineSpacing: (l: "normal" | "relaxed" | "loose") => void;
  setContentWidth: (w: "narrow" | "medium" | "wide") => void;
  toggleDyslexiaFont: () => void;
  toggleBionicReading: () => void;
  toggleReduceMotion: () => void;
  setFocusMode: (v: boolean) => void;
  setPomodoro: (workMin: number, breakMin: number) => void;
  setDailyGoal: (n: number) => void;
  setCommandPaletteOpen: (v: boolean) => void;
}

export const useReaderStore = create<ReaderSettingsState>()(
  persist(
    (set) => ({
      theme: "dark",
      fontSize: "md",
      lineSpacing: "relaxed",
      contentWidth: "medium",
      dyslexiaFont: false,
      bionicReading: false,
      reduceMotion: false,
      focusMode: false,
      pomodoroWorkMin: 15,
      pomodoroBreakMin: 5,
      dailyGoalLessons: 2,
      commandPaletteOpen: false,

      setTheme: (theme) => {
        document.documentElement.classList.toggle("dark", theme === "dark");
        set({ theme });
      },
      toggleTheme: () =>
        set((s) => {
          const next = s.theme === "dark" ? "light" : "dark";
          document.documentElement.classList.toggle("dark", next === "dark");
          return { theme: next };
        }),
      setFontSize: (fontSize) => set({ fontSize }),
      setLineSpacing: (lineSpacing) => set({ lineSpacing }),
      setContentWidth: (contentWidth) => set({ contentWidth }),
      toggleDyslexiaFont: () => set((s) => ({ dyslexiaFont: !s.dyslexiaFont })),
      toggleBionicReading: () => set((s) => ({ bionicReading: !s.bionicReading })),
      toggleReduceMotion: () => set((s) => ({ reduceMotion: !s.reduceMotion })),
      setFocusMode: (focusMode) => set({ focusMode }),
      setPomodoro: (pomodoroWorkMin, pomodoroBreakMin) =>
        set({ pomodoroWorkMin, pomodoroBreakMin }),
      setDailyGoal: (dailyGoalLessons) => set({ dailyGoalLessons }),
      setCommandPaletteOpen: (commandPaletteOpen) => set({ commandPaletteOpen }),
    }),
    {
      name: "neuralshelf-reader-settings",
      partialize: (state) => ({
        theme: state.theme,
        fontSize: state.fontSize,
        lineSpacing: state.lineSpacing,
        contentWidth: state.contentWidth,
        dyslexiaFont: state.dyslexiaFont,
        bionicReading: state.bionicReading,
        reduceMotion: state.reduceMotion,
        pomodoroWorkMin: state.pomodoroWorkMin,
        pomodoroBreakMin: state.pomodoroBreakMin,
        dailyGoalLessons: state.dailyGoalLessons,
      }),
    }
  )
);
