import { useEffect, useState } from 'react';
import { Phone, Mail, MessageCircle, X } from 'lucide-react';
import Header from './components/Header';
import SplashScreen from './components/SplashScreen';
import SearchModal from './components/SearchModal';
import HomeView from './components/HomeView';
import ExamEngine from './components/ExamEngine';
import ArchiveView from './components/ArchiveView';
import ResourcesView from './components/ResourcesView';
import ToolsView from './components/ToolsView';
import PackagesView from './components/PackagesView';
import AdminView from './components/AdminView';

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
  const [examPresetId, setExamPresetId] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const [showSplash, setShowSplash] = useState(true);

  const [darkMode, setDarkMode] = useState(() => loadStorage('liveprep_dark', false));
  const [bookmarks, setBookmarks] = useState(() => loadStorage('liveprep_bookmarks', []));
  const [examHistory, setExamHistory] = useState(() => loadStorage('liveprep_history', []));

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
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleNavigate = (view, subTab) => {
    if (view === 'resources' && subTab) setResourceSubTab(subTab);
    if (view === 'exam') setExamPresetId(null);
    if (view === 'archive') setArchiveInitialExam('ALL');
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartExam = (presetId) => {
    setExamPresetId(presetId);
    setActiveView('exam');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFilterArchive = (examId) => {
    setArchiveInitialExam(examId);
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
            bookmarks={bookmarks}
            onToggleBookmark={toggleBookmark}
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
        {activeView === 'admin' && <AdminView />}
      </main>

      {/* Footer */}
      <footer className="no-print border-t border-slate-200 bg-white pt-12 pb-20 dark:border-slate-800 dark:bg-[#070a12]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                প্রস্তুতি <span className="text-orange-500">লাইভ</span>
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                বাংলাদেশের বিসিএস, ব্যাংক, প্রাইমারি, NTRCA ও সকল চাকরি পরীক্ষার্থীদের জন্য আধুনিক ও ওয়েব-ফার্স্ট প্রস্তুতি প্ল্যাটফর্ম।
              </p>
            </div>
            <div>
              <h4 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">প্ল্যাটফর্ম</h4>
              <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
                <li><button onClick={() => handleNavigate('exam')} className="hover:text-blue-600">লাইভ ডেমো পরীক্ষা</button></li>
                <li><button onClick={() => handleNavigate('archive')} className="hover:text-blue-600">সেন্ট্রাল প্রশ্নব্যাংক</button></li>
                <li><button onClick={() => handleNavigate('tools')} className="hover:text-blue-600">স্মার্ট কম্পাস™</button></li>
                <li><button onClick={() => handleNavigate('packages')} className="hover:text-blue-600">প্যাকেজসমূহ</button></li>
                <li><button onClick={() => handleNavigate('admin')} className="hover:text-blue-600">অ্যাডমিন / পেমেন্ট চেক</button></li>
              </ul>
            </div>
            <div>
              <h4 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">রিসোর্স ও টুলস</h4>
              <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
                <li><button onClick={() => handleNavigate('resources', 'routines')} className="hover:text-blue-600">পরীক্ষার রুটিন</button></li>
                <li><button onClick={() => handleNavigate('resources', 'circulars')} className="hover:text-blue-600">চলমান জব সার্কুলার</button></li>
                <li><button onClick={() => handleNavigate('resources', 'pdfs')} className="hover:text-blue-600">ফ্রি PDF নোটস</button></li>
                <li><button onClick={() => handleNavigate('resources', 'omr')} className="hover:text-blue-600">প্রিন্টেবল OMR শিট</button></li>
              </ul>
            </div>
            <div>
              <h4 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">সহায়তা</h4>
              <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
                <li>
                  <a href="tel:+8801743507177" className="flex items-center gap-2 hover:text-blue-600 dark:hover:text-blue-400">
                    <Phone className="h-4 w-4 text-blue-600" />
                    <span className="font-mono">01743-507177</span>
                  </a>
                </li>
                <li>
                  <a href="mailto:support@liveprep-bd.com" className="flex items-center gap-2 hover:text-blue-600 dark:hover:text-blue-400">
                    <Mail className="h-4 w-4 text-blue-600" />
                    <span>support@liveprep-bd.com</span>
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div className="mt-8 border-t border-slate-100 pt-5 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
            © ২০২৬ প্রস্তুতি লাইভ (LivePrep BD) — বাংলাদেশি পরীক্ষার্থীদের জন্য নির্মিত ওয়েব অ্যাপ।
          </div>
        </div>
      </footer>

      {/* Global Search Modal */}
      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} onNavigate={handleNavigate} />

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
