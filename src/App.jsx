import { useEffect, useState } from 'react';
import {
  Phone,
  Mail,
  MessageCircle,
  X,
  ArrowUp,
  ChevronRight,
  Clock,
  Sparkles,
  CheckCircle2,
  Send,
  Smartphone,
  Monitor,
  Download,
} from 'lucide-react';
import Header from './components/Header';
import BrandLogo from './components/BrandLogo';
import MfsLogo from './components/MfsLogo';
import SplashScreen from './components/SplashScreen';
import SearchModal from './components/SearchModal';
import HomeView from './components/HomeView';
import ExamEngine from './components/ExamEngine';
import ArchiveView from './components/ArchiveView';
import ResourcesView from './components/ResourcesView';
import ToolsView from './components/ToolsView';
import PackagesView from './components/PackagesView';
import AdminView from './components/AdminView';
import PoliceView from './components/PoliceView';
import IctScienceView from './components/IctScienceView';

function loadStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeView, setActiveView] = useState('home');
  const [resourceSubTab, setResourceSubTab] = useState('routines');
  const [archiveInitialExam, setArchiveInitialExam] = useState('ALL');
  const [archiveInitialBcs, setArchiveInitialBcs] = useState('ALL');
  const [archiveInitialSubject, setArchiveInitialSubject] = useState('all');
  const [examPresetId, setExamPresetId] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia?.('(display-mode: standalone)').matches ||
      window.navigator?.standalone === true
    );
  });
  const [showSplash, setShowSplash] = useState(true);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const [darkMode, setDarkMode] = useState(() => loadStorage('liveprep_dark', false));
  const [bookmarks, setBookmarks] = useState(() => loadStorage('liveprep_bookmarks', []));
  const [examHistory, setExamHistory] = useState(() => loadStorage('liveprep_history', []));

  useEffect(() => {
    const onBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    const onAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setInstallModalOpen(false);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  const handleInstallApp = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsInstalled(true);
      }
      setDeferredPrompt(null);
      return;
    }
    setInstallModalOpen(true);
  };

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('liveprep_dark', JSON.stringify(darkMode));
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem('liveprep_bookmarks', JSON.stringify(bookmarks));
  }, [bookmarks]);

  useEffect(() => {
    localStorage.setItem('liveprep_history', JSON.stringify(examHistory));
  }, [examHistory]);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((o) => !o);
      }
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setSupportOpen(false);
        setInstallModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleNavigate = (view, subTab) => {
    if (view === 'resources' && subTab) setResourceSubTab(subTab);
    if (view === 'exam') setExamPresetId(null);
    if (view === 'archive') {
      setArchiveInitialExam('ALL');
      setArchiveInitialBcs('ALL');
      setArchiveInitialSubject('all');
    }
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartExam = (presetId) => {
    setExamPresetId(presetId);
    setActiveView('exam');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFilterArchive = (examId, bcsBatch = 'ALL', subjectId = 'all') => {
    setArchiveInitialExam(examId);
    setArchiveInitialBcs(bcsBatch);
    setArchiveInitialSubject(subjectId);
    setActiveView('archive');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleBookmark = (qId) => {
    setBookmarks((prev) => (prev.includes(qId) ? prev.filter((id) => id !== qId) : [...prev, qId]));
  };

  const handleExamComplete = (summary) => {
    setExamHistory((prev) => [summary, ...prev].slice(0, 30));
  };

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden">
      {showSplash && <SplashScreen onFinish={() => setShowSplash(false)} />}
      <Header
        activeView={activeView}
        setActiveView={handleNavigate}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        onOpenSearch={() => setSearchOpen(true)}
        bookmarkCount={bookmarks.length}
        onInstallApp={handleInstallApp}
        isInstalled={isInstalled}
      />

      <main className="flex-1">
        {activeView === 'home' && (
          <HomeView
            onNavigate={handleNavigate}
            onStartExam={handleStartExam}
            onFilterArchive={handleFilterArchive}
            completedCount={examHistory.length}
          />
        )}
        {activeView === 'exam' && (
          <ExamEngine
            initialPresetId={examPresetId}
            bookmarks={bookmarks}
            onToggleBookmark={toggleBookmark}
            onExamComplete={handleExamComplete}
          />
        )}
        {activeView === 'archive' && (
          <ArchiveView
            initialExam={archiveInitialExam}
            initialBcs={archiveInitialBcs}
            initialSubject={archiveInitialSubject}
            bookmarks={bookmarks}
            onToggleBookmark={toggleBookmark}
            onStartExam={handleStartExam}
          />
        )}
        {activeView === 'ict' && (
          <IctScienceView
            onPracticeMcq={() => handleFilterArchive('ALL', 'ALL', 'বিজ্ঞান ও আইসিটি')}
            onStartExam={handleStartExam}
          />
        )}
        {activeView === 'resources' && <ResourcesView initialSubTab={resourceSubTab} />}
        {activeView === 'tools' && (
          <ToolsView
            history={examHistory}
            bookmarks={bookmarks}
            onToggleBookmark={toggleBookmark}
            onClearHistory={() => setExamHistory([])}
          />
        )}
        {activeView === 'packages' && <PackagesView />}
        {activeView === 'police' && <PoliceView />}
        {activeView === 'admin' && <AdminView />}
      </main>

      {/* Modern Footer */}
      <footer className="no-print border-t border-slate-200 bg-white pt-10 pb-20 dark:border-slate-800 dark:bg-[#070b14]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Newsletter / Daily Update CTA Strip */}
          <div className="mb-10 flex flex-col items-start justify-between gap-4 rounded-2xl bg-gradient-to-r from-[#0f172a] via-[#1e3a8a] to-[#2563eb] p-6 text-white shadow-lg sm:flex-row sm:items-center sm:p-7">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold text-amber-300">
                <Sparkles className="h-3.5 w-3.5" /> ফ্রি আপডেট এলার্ট
              </div>
              <h3 className="mt-2 text-lg font-bold sm:text-xl">
                প্রতিদিনের ফ্রি মডেল টেস্ট ও জব সার্কুলার পান
              </h3>
              <p className="mt-0.5 text-xs text-blue-100 sm:text-sm">
                কোনো স্প্যাম নয় — শুধু গুরুত্বপূর্ণ সরকারি চাকরির বিজ্ঞপ্তি ও সাপ্তাহিক রুটিন।
              </p>
            </div>
            {subscribed ? (
              <div className="inline-flex items-center gap-2 rounded-xl bg-emerald-500/20 px-4 py-2.5 text-sm font-bold text-emerald-200 ring-1 ring-emerald-400/40">
                <CheckCircle2 className="h-4 w-4" /> সফলভাবে যুক্ত হয়েছেন!
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const email = newsletterEmail.trim().toLowerCase();
                  if (email.includes('@')) {
                    try {
                      const prev = JSON.parse(localStorage.getItem('liveprep_subscribers') || '[]');
                      if (!prev.some((s) => s.email === email)) {
                        const next = [
                          {
                            id: `sub-${Date.now()}`,
                            email,
                            date: new Date().toLocaleString('bn-BD'),
                            status: 'Active',
                          },
                          ...prev,
                        ];
                        localStorage.setItem('liveprep_subscribers', JSON.stringify(next));
                      }
                    } catch {
                      // Ignore storage errors
                    }
                    setSubscribed(true);
                    setNewsletterEmail('');
                    setTimeout(() => setSubscribed(false), 4000);
                  }
                }}
                className="flex w-full max-w-sm items-center gap-2"
              >
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="আপনার ইমেইল লিখুন..."
                  className="min-w-0 flex-1 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-sm text-white placeholder:text-blue-200 outline-none focus:border-amber-300"
                />
                <button
                  type="submit"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-4 py-2.5 text-sm font-bold text-slate-950 shadow-md transition hover:brightness-110"
                >
                  <Send className="h-4 w-4" /> সাবস্ক্রাইব
                </button>
              </form>
            )}
          </div>

          {/* Main 4-Column Footer Grid */}
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-12">
            {/* Brand & Accepted MFS */}
            <div className="lg:col-span-4">
              <button
                onClick={() => handleNavigate('home')}
                className="flex items-center gap-2.5 text-left focus:outline-none"
              >
                <BrandLogo className="h-10 w-10" />
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    প্রস্তুতি <span className="text-orange-500">লাইভ</span>
                  </h3>
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    LivePrep BD · Web Edition
                  </p>
                </div>
              </button>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                বাংলাদেশের বিসিএস, ব্যাংক, প্রাইমারি, NTRCA ও সকল চাকরি পরীক্ষার্থীদের জন্য আধুনিক, বিজ্ঞাপনমুক্ত ও ওয়েব-ফার্স্ট প্রস্তুতি প্ল্যাটফর্ম।
              </p>

              <p className="mt-4 text-[11px] font-bold uppercase text-slate-400">গ্রহণকৃত পেমেন্ট মাধ্যম</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {['bkash', 'nagad', 'rocket', 'upay'].map((m) => (
                  <button
                    key={m}
                    onClick={() => handleNavigate('packages')}
                    className="flex h-8 w-14 items-center justify-center rounded-lg border border-slate-200 bg-white px-1.5 py-1 shadow-xs transition hover:-translate-y-0.5 hover:border-blue-400"
                    title={`${m.toUpperCase()} Send Money`}
                  >
                    <MfsLogo id={m} className="max-h-5 w-full" />
                  </button>
                ))}
              </div>
            </div>

            {/* Platform Links */}
            <div className="lg:col-span-2">
              <h4 className="mb-3.5 text-sm font-bold text-slate-900 dark:text-white">প্ল্যাটফর্ম</h4>
              <ul className="space-y-2 text-sm">
                {[
                  { label: 'লাইভ ডেমো পরীক্ষা', view: 'exam', badge: 'ফ্রি', badgeCls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300' },
                  { label: 'সেন্ট্রাল প্রশ্নব্যাংক', view: 'archive' },
                  { label: 'পুলিশ পদোন্নতি', view: 'police', badge: 'নতুন', badgeCls: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300' },
                  { label: 'স্মার্ট কম্পাস™', view: 'tools' },
                  { label: 'প্যাকেজসমূহ', view: 'packages' },
                  { label: 'অ্যাডমিন পোর্টাল', view: 'admin', badge: 'Admin', badgeCls: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300' },
                ].map((item) => (
                  <li key={item.label}>
                    <button
                      onClick={() => handleNavigate(item.view)}
                      className="group flex items-center gap-1.5 text-slate-600 transition hover:translate-x-1 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400"
                    >
                      <ChevronRight className="h-3.5 w-3.5 text-slate-400 transition group-hover:text-blue-600" />
                      <span>{item.label}</span>
                      {item.badge && (
                        <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${item.badgeCls}`}>
                          {item.badge}
                        </span>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Resources Links */}
            <div className="lg:col-span-3">
              <h4 className="mb-3.5 text-sm font-bold text-slate-900 dark:text-white">রিসোর্স ও টুলস</h4>
              <ul className="space-y-2 text-sm">
                {[
                  { label: 'পরীক্ষার রুটিন', view: 'resources', sub: 'routines' },
                  { label: 'চলমান জব সার্কুলার', view: 'resources', sub: 'circulars', badge: 'নতুন', badgeCls: 'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300' },
                  { label: 'ফ্রি PDF ও নোটস', view: 'resources', sub: 'pdfs' },
                  { label: 'ভিডিও ক্লাস প্রিভিউ', view: 'resources', sub: 'videos' },
                  { label: 'প্রিন্টেবল OMR শিট', view: 'resources', sub: 'omr' },
                ].map((item) => (
                  <li key={item.label}>
                    <button
                      onClick={() => handleNavigate(item.view, item.sub)}
                      className="group flex items-center gap-1.5 text-slate-600 transition hover:translate-x-1 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400"
                    >
                      <ChevronRight className="h-3.5 w-3.5 text-slate-400 transition group-hover:text-blue-600" />
                      <span>{item.label}</span>
                      {item.badge && (
                        <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${item.badgeCls}`}>
                          {item.badge}
                        </span>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Support Contact Cards */}
            <div className="lg:col-span-3">
              <h4 className="mb-3.5 text-sm font-bold text-slate-900 dark:text-white">সহায়তা ও যোগাযোগ</h4>
              <div className="space-y-2.5">
                <a
                  href="tel:+8801743507177"
                  className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm transition hover:border-blue-400 hover:bg-blue-50/70 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-600"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-300">
                    <Phone className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">হটলাইন / WhatsApp</p>
                    <p className="font-mono text-xs font-bold text-slate-900 dark:text-white">01743-507177</p>
                  </div>
                </a>

                <a
                  href="mailto:support@liveprep-bd.com"
                  className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm transition hover:border-blue-400 hover:bg-blue-50/70 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-600"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-orange-100 text-orange-600 dark:bg-orange-900/40 dark:text-orange-300">
                    <Mail className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">ইমেইল সহায়তা</p>
                    <p className="truncate text-xs font-bold text-slate-900 dark:text-white">support@liveprep-bd.com</p>
                  </div>
                </a>

                <p className="flex items-center gap-1.5 px-1 text-xs text-slate-500 dark:text-slate-400">
                  <Clock className="h-3.5 w-3.5 text-emerald-500" />
                  প্রতিদিন সকাল ৯টা – রাত ১১টা
                </p>
              </div>
            </div>
          </div>

          {/* Bottom Copyright Bar */}
          <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-100 pt-5 text-xs text-slate-500 sm:flex-row dark:border-slate-800 dark:text-slate-400">
            <p>© ২০২৬ প্রস্তুতি লাইভ (LivePrep BD) — সর্বস্বত্ব সংরক্ষিত।</p>
            <div className="flex items-center gap-4">
              <span>বাংলাদেশের পরীক্ষার্থীদের জন্য নির্মিত</span>
              <button
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-semibold text-slate-700 transition hover:border-blue-400 hover:text-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <ArrowUp className="h-3.5 w-3.5" /> উপরে যান
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Global Search Modal */}
      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} onNavigate={handleNavigate} />

      {/* Cross-Device App Install Modal */}
      {installModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={() => setInstallModalOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400">
                  <Download className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    সকল ডিভাইসে অ্যাপ হিসেবে লোড করুন
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Android, iPhone/iPad, Windows ও Mac — অফলাইন সাপোর্টসহ
                  </p>
                </div>
              </div>
              <button
                onClick={() => setInstallModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-sm">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-800/60">
                <p className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                  <Smartphone className="h-4 w-4 text-emerald-600" />
                  Android (Chrome / Edge)
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  ব্রাউজারের উপরের ডানদিকে <strong>⋮ মেনু</strong> → <strong>“Add to Home screen”</strong> বা <strong>“Install app”</strong>-এ ট্যাপ করুন।
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-800/60">
                <p className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                  <Smartphone className="h-4 w-4 text-blue-600" />
                  iPhone / iPad (Safari)
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  Safari-র নিচে <strong>Share (↑)</strong> আইকনে ট্যাপ করে <strong>“Add to Home Screen”</strong> সিলেক্ট করুন।
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-800/60">
                <p className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                  <Monitor className="h-4 w-4 text-indigo-600" />
                  Windows / Mac / Linux (Chrome বা Edge)
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  অ্যাড্রেস বারের ডানদিকে থাকা <strong>Install (⊕)</strong> আইকন অথবা <strong>⋮ → Save and share → Install LivePrep BD</strong> ক্লিক করুন।
                </p>
              </div>
            </div>

            <button
              onClick={() => setInstallModalOpen(false)}
              className="mt-5 w-full rounded-xl bg-blue-600 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700"
            >
              বুঝেছি
            </button>
          </div>
        </div>
      )}

      {/* Clean Floating Support Button */}
      <div className="no-print fixed right-4 bottom-4 z-30">
        {supportOpen && (
          <div className="mb-3 w-72 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2 dark:border-slate-800">
              <span className="text-sm font-bold text-slate-900 dark:text-white">সহায়তা ডেস্ক</span>
              <button onClick={() => setSupportOpen(false)} className="text-slate-400 hover:text-slate-700 dark:hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              প্রশ্ন, রুটিন, বয়স ক্যালকুলেটর বা পেমেন্ট সংক্রান্ত যেকোনো সহায়তার জন্য সরাসরি যোগাযোগ করুন:
            </p>
            <div className="mt-2.5 space-y-1.5 rounded-xl bg-slate-50 p-2.5 text-xs dark:bg-slate-800/70">
              <a href="tel:+8801743507177" className="flex items-center gap-2 font-semibold text-slate-800 hover:text-blue-600 dark:text-slate-200">
                <Phone className="h-3.5 w-3.5 text-blue-600" />
                <span className="font-mono">01743-507177</span>
              </a>
              <a href="mailto:support@liveprep-bd.com" className="flex items-center gap-2 font-semibold text-slate-800 hover:text-blue-600 dark:text-slate-200">
                <Mail className="h-3.5 w-3.5 text-blue-600" />
                <span>support@liveprep-bd.com</span>
              </a>
            </div>
            <button
              onClick={() => {
                setSupportOpen(false);
                handleNavigate('exam');
              }}
              className="mt-3 w-full rounded-xl bg-blue-600 py-2 text-xs font-bold text-white"
            >
              ফ্রি ডেমো পরীক্ষা শুরু করুন
            </button>
          </div>
        )}
        <button
          onClick={() => setSupportOpen((s) => !s)}
          className="ml-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-600 text-white shadow-lg shadow-blue-600/30 transition hover:scale-105 hover:bg-blue-700"
          title="সহায়তা"
          aria-label="সহায়তা"
        >
          <MessageCircle className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
