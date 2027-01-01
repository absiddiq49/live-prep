import { useState } from 'react';
import {
  Search,
  Sun,
  Moon,
  Menu,
  X,
  PlayCircle,
  BookOpen,
  Compass,
  FileText,
  CreditCard,
  Home,
  Shield,
  Download,
} from 'lucide-react';
import BrandLogo from './BrandLogo';

const NAV_ITEMS = [
  { id: 'home', label: 'হোম', icon: Home },
  { id: 'exam', label: 'লাইভ পরীক্ষা', icon: PlayCircle },
  { id: 'archive', label: 'প্রশ্নব্যাংক', icon: BookOpen },
  { id: 'police', label: 'পুলিশ পদোন্নতি', icon: Shield },
  { id: 'resources', label: 'রিসোর্স ও OMR', icon: FileText },
  { id: 'tools', label: 'কম্পাস ও টুলস', icon: Compass },
  { id: 'packages', label: 'প্যাকেজ', icon: CreditCard },
];

export default function Header({
  activeView,
  setActiveView,
  darkMode,
  setDarkMode,
  onOpenSearch,
  bookmarkCount,
  onInstallApp,
  isInstalled,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navigate = (id) => {
    setActiveView(id);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="no-print sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md transition-colors dark:border-slate-800/80 dark:bg-[#090d16]/90">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <button
          onClick={() => navigate('home')}
          className="flex items-center gap-2.5 text-left focus:outline-none"
        >
          <BrandLogo className="h-9 w-9" showPulse />
          <div>
            <div className="flex items-center gap-1 leading-none">
              <span className="text-lg font-bold text-slate-900 dark:text-white">
                প্রস্তুতি <span className="text-orange-500">লাইভ</span>
              </span>
              <span className="hidden rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-bold text-blue-700 sm:inline-block dark:bg-blue-900/50 dark:text-blue-300">
                BD
              </span>
            </div>
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              LivePrep Web Edition
            </p>
          </div>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => navigate(item.id)}
                className={`rounded-full px-3.5 py-2 text-sm font-semibold transition-all ${
                  active
                    ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/30'
                    : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/80'
                }`}
              >
                {item.label}
                {item.id === 'tools' && bookmarkCount > 0 && (
                  <span className={`ml-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold ${active ? 'bg-white text-blue-700' : 'bg-orange-500 text-white'}`}>
                    {bookmarkCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Utility Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={onOpenSearch}
            className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-600 transition hover:border-blue-400 hover:text-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-blue-500"
            title="অনুসন্ধান (Ctrl+K)"
          >
            <Search className="h-4 w-4" />
            <span className="hidden sm:inline">অনুসন্ধান</span>
            <kbd className="hidden rounded bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 xl:inline dark:bg-slate-800 dark:text-slate-400">
              Ctrl K
            </kbd>
          </button>

          <button
            onClick={() => setDarkMode(!darkMode)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-700 transition hover:border-amber-400 hover:text-amber-500 dark:border-slate-700 dark:bg-slate-900 dark:text-amber-300"
            title={darkMode ? 'লাইট মোডে বদলান' : 'ডার্ক মোডে বদলান'}
            aria-label={darkMode ? 'লাইট মোডে বদলান' : 'ডার্ক মোডে বদলান'}
          >
            {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {!isInstalled && onInstallApp && (
            <button
              onClick={onInstallApp}
              className="flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-600 hover:text-white dark:border-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
              title="সকল ডিভাইসে অ্যাপ হিসেবে ইনস্টল করুন"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">অ্যাপ ইনস্টল</span>
            </button>
          )}

          <button
            onClick={() => navigate('exam')}
            className="hidden rounded-full bg-gradient-to-r from-orange-500 to-rose-500 px-4 py-2 text-sm font-bold text-white shadow-md shadow-orange-500/25 transition hover:brightness-110 sm:inline-flex"
          >
            পরীক্ষা দিন
          </button>

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-700 lg:hidden dark:border-slate-700 dark:text-slate-200"
            aria-label="মেনু"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Slide-down Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 shadow-lg lg:hidden dark:border-slate-800 dark:bg-[#0d1322]">
          <div className="grid grid-cols-2 gap-2">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => navigate(item.id)}
                  className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                    active
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
          <div className="mt-3 flex gap-2">
            <button
              onClick={() => navigate('exam')}
              className="flex-1 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 py-2.5 text-sm font-bold text-white shadow-md"
            >
              ফ্রি ডেমো পরীক্ষা শুরু করুন
            </button>
            {!isInstalled && onInstallApp && (
              <button
                onClick={() => {
                  setMobileOpen(false);
                  onInstallApp();
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-500 bg-emerald-50 px-3.5 py-2.5 text-sm font-bold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
              >
                <Download className="h-4 w-4" /> অ্যাপ
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
