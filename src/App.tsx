import React, { Suspense, lazy, useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/shared/lib/supabase";
import { useReaderStore } from "@/shared/store/useReaderStore";
import { AppShell } from "@/shared/ui/AppShell";
import { AuthPage } from "@/features/auth/AuthPage";
import { CardSkeleton } from "@/shared/ui/Skeleton";

// Route-level code splitting keeps cold-start & dev loads instant (defers shiki, mermaid, pdfjs, xyflow)
const HomePage = lazy(() => import("@/features/home/HomePage").then((m) => ({ default: m.HomePage })));
const LibraryPage = lazy(() => import("@/features/library/LibraryPage").then((m) => ({ default: m.LibraryPage })));
const BookOverviewPage = lazy(() => import("@/features/library/BookOverviewPage").then((m) => ({ default: m.BookOverviewPage })));
const ReaderPage = lazy(() => import("@/features/reader/ReaderPage").then((m) => ({ default: m.ReaderPage })));
const RoadmapPage = lazy(() => import("@/features/path/RoadmapPage").then((m) => ({ default: m.RoadmapPage })));
const ConceptMapPage = lazy(() => import("@/features/path/ConceptMapPage").then((m) => ({ default: m.ConceptMapPage })));
const ReviewPage = lazy(() => import("@/features/review/ReviewPage").then((m) => ({ default: m.ReviewPage })));
const GlossaryPage = lazy(() => import("@/features/glossary/GlossaryPage").then((m) => ({ default: m.GlossaryPage })));
const NotesPage = lazy(() => import("@/features/notes/NotesPage").then((m) => ({ default: m.NotesPage })));
const UploadPage = lazy(() => import("@/features/upload/UploadPage").then((m) => ({ default: m.UploadPage })));
const CoveragePage = lazy(() => import("@/features/coverage/CoveragePage").then((m) => ({ default: m.CoveragePage })));
const VideoLessonsPage = lazy(() => import("@/features/videos/VideoLessonsPage").then((m) => ({ default: m.VideoLessonsPage })));
const SettingsPage = lazy(() => import("@/features/settings/SettingsPage").then((m) => ({ default: m.SettingsPage })));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
});

export const App: React.FC = () => {
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const theme = useReaderStore((s) => s.theme);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  useEffect(() => {
    supabase.auth
      .getSession()
      .then(({ data }) => {
        setSession(data.session);
        if (data.session) {
          void supabase.rpc("seed_my_starter_library");
        }
      })
      .catch(() => {
        setSession(null);
      })
      .finally(() => {
        setAuthReady(true);
      });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (nextSession) {
        supabase.rpc("seed_my_starter_library").then(() => {
          queryClient.invalidateQueries({ queryKey: ["books"] });
          queryClient.invalidateQueries({ queryKey: ["lessons-all"] });
          queryClient.invalidateQueries({ queryKey: ["reading-path"] });
          queryClient.invalidateQueries({ queryKey: ["concepts"] });
        });
      }
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[var(--bg)] flex items-center justify-center text-sm font-mono text-[var(--muted)]">
        Loading NeuralShelf...
      </div>
    );
  }

  if (!session) {
    return <AuthPage />;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Suspense fallback={<div className="p-8"><CardSkeleton count={3} /></div>}>
          <Routes>
            <Route element={<AppShell />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/library" element={<LibraryPage />} />
              <Route path="/book/:bookId" element={<BookOverviewPage />} />
              <Route path="/lesson/:lessonId" element={<ReaderPage />} />
              <Route path="/roadmap" element={<RoadmapPage />} />
              <Route path="/map" element={<ConceptMapPage />} />
              <Route path="/review" element={<ReviewPage />} />
              <Route path="/glossary" element={<GlossaryPage />} />
              <Route path="/notes" element={<NotesPage />} />
              <Route path="/upload" element={<UploadPage />} />
              <Route path="/videos" element={<VideoLessonsPage />} />
              <Route path="/coverage" element={<CoveragePage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </QueryClientProvider>
  );
};

export default App;
