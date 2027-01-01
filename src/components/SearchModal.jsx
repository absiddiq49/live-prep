import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X, BookOpen, Calendar, Briefcase, FileText, Play, Cpu } from 'lucide-react';
import { QUESTION_BANK } from '../data/questions';
import { JOB_CIRCULARS, ROUTINES, PDF_RESOURCES, VIDEO_CLASSES } from '../data/content';
import { ICT_CHAPTERS, SCIENCE_CHAPTERS } from '../data/ictScience';

const QUICK_TAGS = ['বিসিএস', 'ব্যাংক', 'সংবিধান', 'ENIAC', 'ভিটামিন', 'প্রাইমারি'];

export default function SearchModal({ open, onClose, onNavigate }) {
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 40);
    } else {
      setQuery('');
    }
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const items = [];

    [...ICT_CHAPTERS, ...SCIENCE_CHAPTERS].forEach((ch) => {
      if (JSON.stringify(ch).toLowerCase().includes(q)) {
        items.push({
          type: 'নোটস',
          label: `${ch.badge}: ${ch.title}`,
          sub: ch.subtitle,
          target: 'ict',
          icon: Cpu,
        });
      }
    });

    QUESTION_BANK.forEach((item) => {
      if (
        item.question.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q) ||
        item.exam.toLowerCase().includes(q) ||
        item.topic.toLowerCase().includes(q)
      ) {
        items.push({ type: 'MCQ', label: item.question, sub: `${item.exam} · ${item.subject}`, target: 'archive', icon: BookOpen });
      }
    });

    JOB_CIRCULARS.forEach((item) => {
      if (item.title.toLowerCase().includes(q) || item.category.toLowerCase().includes(q) || item.organization.toLowerCase().includes(q)) {
        items.push({ type: 'সার্কুলার', label: item.title, sub: `${item.vacancies} · শেষ: ${item.deadline}`, target: 'resources', subTab: 'circulars', icon: Briefcase });
      }
    });

    ROUTINES.forEach((item) => {
      if (item.title.toLowerCase().includes(q) || item.exam.toLowerCase().includes(q) || item.syllabus.toLowerCase().includes(q)) {
        items.push({ type: 'রুটিন', label: item.title, sub: `${item.duration} · ${item.totalExams}টি পরীক্ষা`, target: 'resources', subTab: 'routines', icon: Calendar });
      }
    });

    PDF_RESOURCES.forEach((item) => {
      if (item.title.toLowerCase().includes(q) || item.subject.toLowerCase().includes(q)) {
        items.push({ type: 'PDF', label: item.title, sub: `${item.pages} পৃষ্ঠা · ${item.access}`, target: 'resources', subTab: 'pdfs', icon: FileText });
      }
    });

    VIDEO_CLASSES.forEach((item) => {
      if (item.title.toLowerCase().includes(q) || item.subject.toLowerCase().includes(q)) {
        items.push({ type: 'ভিডিও', label: item.title, sub: `${item.duration} · ${item.access}`, target: 'resources', subTab: 'videos', icon: Play });
      }
    });

    return items.slice(0, 10);
  }, [query]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/60 p-4 pt-16 backdrop-blur-sm" onClick={onClose}>
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3.5 dark:border-slate-800">
          <Search className="h-5 w-5 text-blue-500" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="প্রশ্ন, রুটিন, সার্কুলার, PDF বা ভিডিও খুঁজুন..."
            className="flex-1 bg-transparent text-base text-slate-900 outline-none placeholder:text-slate-400 dark:text-white"
          />
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-4">
          {!query && (
            <div>
              <p className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
                জনপ্রিয় অনুসন্ধান
              </p>
              <div className="flex flex-wrap gap-2">
                {QUICK_TAGS.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => setQuery(tag)}
                    className="rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-sm font-medium text-slate-700 transition hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-blue-500"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          )}

          {query && results.length === 0 && (
            <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
              “{query}” এর জন্য কোনো ফলাফল পাওয়া যায়নি। অন্য কীওয়ার্ড চেষ্টা করুন।
            </p>
          )}

          {results.length > 0 && (
            <div className="space-y-2">
              {results.map((r, i) => {
                const Icon = r.icon;
                return (
                  <button
                    key={i}
                    onClick={() => {
                      onNavigate(r.target, r.subTab);
                      onClose();
                    }}
                    className="flex w-full items-start gap-3 rounded-xl border border-transparent p-3 text-left transition hover:border-blue-200 hover:bg-blue-50/70 dark:hover:border-blue-900 dark:hover:bg-blue-950/40"
                  >
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-600 dark:bg-blue-900/50 dark:text-blue-300">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          {r.type}
                        </span>
                        <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                          {r.label}
                        </p>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{r.sub}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
