import { useEffect, useState } from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { HomePage } from './pages/HomePage';
import { LorePage } from './pages/LorePage';
import { DominionDetailPage } from './pages/DominionDetailPage';
import { GatePage } from './pages/GatePage';
import { MagicalAppPage } from './pages/MagicalAppPage';
import { EditingAppPage } from './pages/EditingAppPage';
import { Layout } from './components/Layout';
import { GateRitualOverlay } from './components/GateRitualOverlay';
import { SoundProvider } from './audio/SoundContext';

function NotFoundPage() {
  return (
    <Layout>
      <section className="py-28 px-6 text-center">
        <p className="text-xs font-mono tracking-[0.22em] text-[#7E8982]">404 · UNCHARTED PATH</p>
        <h1 className="mt-3 font-serif text-4xl sm:text-5xl text-[#E7ECE8]">
          JALUR TIDAK DITEMUKAN
        </h1>
        <p className="mt-4 max-w-md mx-auto text-sm leading-relaxed text-[#BFC8C1]/85">
          Gerbang yang Anda tuju tidak tercatat dalam peta dimensi DRAEVEN. Kembali ke halaman utama
          untuk melanjutkan penjelajahan.
        </p>
        <div className="mt-8">
          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center border border-[#2A7A53] bg-[#1D563A] px-6 py-2.5 text-xs font-medium tracking-[0.16em] text-[#E7ECE8] hover:bg-[#2A7A53]"
          >
            KEMBALI KE HOME
          </Link>
        </div>
      </section>
    </Layout>
  );
}

export default function App() {
  const [showRitual, setShowRitual] = useState<boolean>(true);

  useEffect(() => {
    const handleReplay = () => {
      window.scrollTo({ top: 0, behavior: 'auto' });
      setShowRitual(true);
    };
    window.addEventListener('draeven:replay-ritual', handleReplay);
    return () => window.removeEventListener('draeven:replay-ritual', handleReplay);
  }, []);

  const handleRitualComplete = () => {
    setShowRitual(false);
  };

  return (
    <MotionConfig reducedMotion="user">
      <SoundProvider>
        <GateRitualOverlay isOpen={showRitual} onComplete={handleRitualComplete} />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/lore" element={<LorePage />} />
            <Route path="/magical-app" element={<MagicalAppPage />} />
            <Route path="/editing-app" element={<EditingAppPage />} />
            <Route path="/editing-cover" element={<EditingAppPage defaultTab="cover" />} />
            <Route path="/edit-ccl" element={<EditingAppPage defaultTab="ccl" />} />
            <Route path="/pendaftaran" element={<GatePage />} />
            <Route path="/gate" element={<GatePage />} />
            <Route path="/dominions" element={<Navigate to="/lore?tab=dominions" replace />} />
            <Route path="/dominions/:slug" element={<DominionDetailPage />} />
            <Route path="/system" element={<Navigate to="/lore?tab=terms" replace />} />
            <Route path="/archive" element={<Navigate to="/lore?tab=archive" replace />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </BrowserRouter>
      </SoundProvider>
    </MotionConfig>
  );
}
