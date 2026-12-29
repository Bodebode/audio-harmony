import { useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { canUseWebPayments } from './lib/platform';
import DeleteAccountPage from './pages/DeleteAccount';
import Index from "./pages/Index";
import AboutArtist from "./pages/AboutArtist";
import Premium from "./pages/Premium";
import Support from "./pages/Support";
import Auth from "./pages/Auth";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfService from "./pages/TermsOfService";
import LyricsSync from "./pages/LyricsSync";
import DesignPreview from "./pages/DesignPreview";
import ErrorBoundary from "./components/ErrorBoundary";
import { AudioProvider } from "./contexts/AudioContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import Settings from "./pages/Settings";
import Arcade from "./pages/Arcade";

const queryClient = new QueryClient();

const App = () => {
  // Prevent right-click, text selection, and dragging
  useEffect(() => {
    const preventDefault = (e: Event) => e.preventDefault();
    
    document.addEventListener('contextmenu', preventDefault);
    document.addEventListener('selectstart', preventDefault);
    document.addEventListener('dragstart', preventDefault);
    
    return () => {
      document.removeEventListener('contextmenu', preventDefault);
      document.removeEventListener('selectstart', preventDefault);
      document.removeEventListener('dragstart', preventDefault);
    };
  }, []);

  return (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
    <TooltipProvider>
      <AudioProvider>
        <ErrorBoundary>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/about-artist" element={<AboutArtist />} />
              <Route path="/premium" element={canUseWebPayments() ? <Premium /> : <Navigate to="/" replace />} />
              <Route path="/support" element={canUseWebPayments() ? <Support /> : <Navigate to="/" replace />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/arcade" element={<Arcade />} />
              <Route path="/merch" element={<Navigate to="/" replace />} />
              <Route path="/privacy-policy" element={<PrivacyPolicy />} />
              <Route path="/delete-account" element={<DeleteAccountPage />} />
              <Route path="/terms-of-service" element={<TermsOfService />} />
              <Route path="/lyrics-sync" element={<LyricsSync />} />
              <Route path="/design-preview" element={<DesignPreview />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </ErrorBoundary>
      </AudioProvider>
    </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
  );
};

export default App;
