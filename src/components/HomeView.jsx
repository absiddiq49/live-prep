import { useState } from 'react';
import {
  PlayCircle,
  BookOpen,
  Pause,
  Play,
  ArrowRight,
  Trophy,
  Calculator,
  Printer,
  ChevronDown,
  Sparkles,
  CheckCircle2,
  Briefcase,
  ShieldCheck,
  Clock,
  GraduationCap,
} from 'lucide-react';
import { BCS_BATCHES, EXAM_TRACKS } from '../data/questions';
import { JOB_CIRCULARS, LEADERBOARD, RECENT_INFO, FAQS } from '../data/content';

export default function HomeView({ onNavigate, onStartExam, onFilterArchive, completedCount }) {
  const [tickerPaused, setTickerPaused] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div className="space-y-12 pb-16">
      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0b132b] via-[#172554] to-[#3b1d1e] text-white">
        <div className="hero-grid absolute inset-0" />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-amber-300 backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5" />
                লগইন ও অ্যাপ ডাউনলোড ছাড়াই সরাসরি ওয়েব ভার্সনে পরীক্ষা দিন
              </div>

              <h1 className="mt-5 text-3xl font-bold leading-snug sm:text-5xl">
                ঘরে বসেই সকল{' '}
                <span className="bg-gradient-to-r from-amber-300 via-orange-400 to-rose-400 bg-clip-text text-transparent">
                  প্রতিযোগিতামূলক চাকরির
                </span>{' '}
                পূর্ণাঙ্গ প্রস্তুতি
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
                বিসিএস, ব্যাংক, প্রাইমারি, NTRCA, গ্রেড ৯–২০, বার কাউন্সিল ও BJS পরীক্ষার লাইভ মডেল টেস্ট,
                ব্যাখ্যাসহ প্রশ্নব্যাংক, রুটিন, বয়স ও নেগেটিভ মার্কিং ক্যালকুলেটর এবং প্রিন্টেবল OMR শিট — সব এক প্ল্যাটফর্মে।
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <button
                  onClick={() => onStartExam('bcs-mini')}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-orange-500 to-rose-500 px-6 py-3.5 text-base font-bold text-white shadow-lg shadow-orange-600/30 transition hover:scale-[1.02] hover:brightness-110"
                >
                  <PlayCircle className="h-5 w-5" />
                  ফ্রি ডেমো পরীক্ষা দিন
                </button>
                <button
                  onClick={() => onNavigate('archive')}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-3.5 text-base font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
                >
                  <BookOpen className="h-5 w-5" />
                  প্রশ্নব্যাংক দেখুন
                </button>
              </div>

              {/* Floating Track Chips */}
              <div className="mt-7 flex flex-wrap gap-2">
                {['BCS', 'Bank', 'Primary', 'NTRCA', 'Grade 9-20', 'Bar Council', 'BJS'].map((t) => (
                  <button
                    key={t}
                    onClick={() => onFilterArchive(t)}
                    className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-slate-100 transition hover:bg-orange-500 hover:text-white"
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Right Interactive Highlight Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-white/15 bg-white/10 p-5 shadow-2xl backdrop-blur-md">
                <div className="flex items-center justify-between border-b border-white/15 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-400" />
                    <span className="text-sm font-bold text-white">আজকের ফ্রি লাইভ টেস্ট</span>
                  </div>
                  <span className="rounded-full bg-amber-400/20 px-2.5 py-0.5 text-xs font-bold text-amber-300">
                    কোনো লগইন নেই
                  </span>
                </div>

                <h3 className="mt-4 text-lg font-bold text-white">
                  সাপ্তাহিক ফ্রি মডেল টেস্ট — বিসিএস ও ব্যাংক কম্বাইন্ড
                </h3>
                <p className="mt-1 text-sm text-slate-300">
                  সকল বিষয়ের ২০টি বাছাইকৃত MCQ · সময় ১০ মিনিট · নেগেটিভ মার্কিং -০.৫০
                </p>

                <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl bg-white/10 p-2.5">
                    <p className="text-lg font-extrabold text-amber-300">২০</p>
                    <p className="text-[11px] text-slate-300">প্রশ্ন</p>
                  </div>
                  <div className="rounded-xl bg-white/10 p-2.5">
                    <p className="text-lg font-extrabold text-emerald-300">১০ মি.</p>
                    <p className="text-[11px] text-slate-300">সময়</p>
                  </div>
                  <div className="rounded-xl bg-white/10 p-2.5">
                    <p className="text-lg font-extrabold text-sky-300">-০.৫০</p>
                    <p className="text-[11px] text-slate-300">নেগেটিভ</p>
                  </div>
                </div>

                <button
                  onClick={() => onStartExam('friday-full')}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-white py-2.5 text-sm font-bold text-slate-900 transition hover:bg-amber-300"
                >
                  এখনই অংশগ্রহণ করুন
                  <ArrowRight className="h-4 w-4" />
                </button>

                {completedCount > 0 && (
                  <p className="mt-3 text-center text-xs text-emerald-300">
                    ✓ আপনি ইতিমধ্যে {completedCount}টি পরীক্ষা সম্পন্ন করেছেন
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Trust Stats Bar */}
          <div className="mt-12 grid grid-cols-2 gap-4 border-t border-white/15 pt-8 sm:grid-cols-4">
            {[
              { value: '২৫ লাখ+', label: 'লক্ষ্যমাত্রা ও কমিউনিটি' },
              { value: '১০০% ওয়েব', label: 'ইনস্টল ছাড়াই ব্যবহারযোগ্য' },
              { value: '৭টি ট্র্যাক', label: 'BCS থেকে BJS পর্যন্ত' },
              { value: 'বিজ্ঞাপনমুক্ত', label: 'পড়াশোনায় পূর্ণ মনোযোগ' },
            ].map((s, i) => (
              <div key={i} className="text-center sm:text-left">
                <p className="text-2xl font-extrabold text-amber-300 sm:text-3xl">{s.value}</p>
                <p className="mt-0.5 text-xs font-medium text-slate-300 sm:text-sm">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Live Job Circular Ticker */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex shrink-0 items-center gap-2 bg-blue-600 px-3.5 py-3 text-xs font-bold text-white sm:px-4 sm:text-sm">
            <Briefcase className="h-4 w-4" />
            <span className="hidden sm:inline">চলমান সার্কুলার</span>
          </div>
          <div className="relative flex-1 overflow-hidden py-3">
            <div className={`animate-marquee ${tickerPaused ? 'paused' : ''}`}>
              {[...JOB_CIRCULARS, ...JOB_CIRCULARS].map((c, idx) => (
                <button
                  key={`${c.id}-${idx}`}
                  onClick={() => onNavigate('resources', 'circulars')}
                  className="mx-6 inline-flex items-center gap-2 text-sm font-medium text-slate-700 hover:text-blue-600 dark:text-slate-200 dark:hover:text-blue-400"
                >
                  <span className="rounded bg-orange-100 px-1.5 py-0.5 text-[10px] font-bold text-orange-700 dark:bg-orange-900/40 dark:text-orange-300">
                    {c.category}
                  </span>
                  <span>{c.title}</span>
                  <span className="text-xs text-slate-400">({c.vacancies})</span>
                </button>
              ))}
            </div>
          </div>
          <button
            onClick={() => setTickerPaused(!tickerPaused)}
            className="flex shrink-0 items-center gap-1 border-l border-slate-200 px-3 py-3 text-xs font-semibold text-slate-600 hover:text-blue-600 dark:border-slate-800 dark:text-slate-300"
            title={tickerPaused ? 'স্ক্রল চালু করুন' : 'স্ক্রল থামান'}
          >
            {tickerPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">{tickerPaused ? 'চালু' : 'থামান'}</span>
          </button>
        </div>
      </section>

      {/* 7 Exam Tracks */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
              পরীক্ষার বিভাগসমূহ
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              যেকোনো বিভাগে ক্লিক করে সরাসরি প্রশ্নব্যাংক ও মডেল টেস্ট শুরু করুন
            </p>
          </div>
          <button
            onClick={() => onNavigate('resources', 'routines')}
            className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:underline dark:text-blue-400"
          >
            সকল রুটিন দেখুন <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {EXAM_TRACKS.map((track) => (
            <button
              key={track.id}
              onClick={() => (track.id === 'Police' ? onNavigate('police') : onFilterArchive(track.id))}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-blue-400 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className={`rounded-lg bg-gradient-to-r ${track.color} px-2.5 py-1 text-xs font-bold text-white`}>
                    {track.id}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {track.badge}
                  </span>
                </div>
                <h3 className="mt-3 text-lg font-bold text-slate-900 group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400">
                  {track.name}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {track.description}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <span>{track.marks}</span>
                <span>নেগেটিভ: {track.negative}</span>
                <span className="text-blue-600 dark:text-blue-400">শুরু →</span>
              </div>
            </button>
          ))}
        </div>

        {/* BCS-Wise Question Solution Quick Access */}
        <div className="mt-6 rounded-2xl border border-indigo-200/80 bg-gradient-to-r from-indigo-50 via-blue-50/70 to-white p-5 shadow-xs dark:border-indigo-900/50 dark:from-indigo-950/40 dark:via-slate-900 dark:to-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
                <GraduationCap className="h-5 w-5" />
              </span>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  প্রতি বিসিএস অনুযায়ী প্রশ্ন সমাধান (BCS-Wise Solution)
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  যেকোনো বিসিএস ব্যাচ নির্বাচন করে ব্যাখ্যাসহ প্রশ্নব্যাংক দেখুন অথবা মডেল টেস্ট দিন
                </p>
              </div>
            </div>
            <button
              onClick={() => onFilterArchive('BCS', 'ALL')}
              className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              সকল বিসিএস দেখুন <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-3.5 flex flex-wrap gap-2">
            {BCS_BATCHES.map((batch) => (
              <button
                key={batch}
                onClick={() => onFilterArchive('BCS', batch)}
                className="rounded-xl border border-indigo-200 bg-white px-3.5 py-2 text-xs font-bold text-indigo-700 shadow-2xs transition hover:-translate-y-0.5 hover:bg-indigo-600 hover:text-white dark:border-indigo-800 dark:bg-slate-800 dark:text-indigo-300 dark:hover:bg-indigo-600 dark:hover:text-white"
              >
                {batch}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* What's Upgraded from BD Perspective */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-blue-200/70 bg-gradient-to-br from-blue-50 via-white to-orange-50 p-6 sm:p-8 dark:border-blue-900/50 dark:from-slate-900 dark:via-slate-900 dark:to-blue-950/30">
          <div className="mb-6 flex items-center gap-2 text-blue-700 dark:text-blue-400">
            <ShieldCheck className="h-5 w-5" />
            <span className="text-sm font-bold">বাংলাদেশের পরীক্ষার্থীদের জন্য নতুন সংযোজনসমূহ</span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: PlayCircle,
                title: 'লগইন ছাড়াই ডেমো এক্সাম',
                desc: 'OTP বা ২১২ MB অ্যাপ ডাউনলোড ছাড়াই সরাসরি ব্রাউজারে পরীক্ষা দিন ও ব্যাখ্যা দেখুন।',
                action: () => onStartExam('bcs-mini'),
                cta: 'পরীক্ষা দিন',
              },
              {
                icon: Calculator,
                title: 'বয়স ও নেগেটিভ ক্যালকুলেটর',
                desc: '৩২ বছর বয়সসীমা অনুযায়ী যোগ্যতা যাচাই এবং BCS/Bank কাট-অফ ক্যালকুলেটর।',
                action: () => onNavigate('tools'),
                cta: 'টুলস খুলুন',
              },
              {
                icon: Printer,
                title: 'ইনস্ট্যান্ট প্রিন্টেবল OMR',
                desc: '৫০, ১০০ বা ২০০ নম্বরের OMR শিট সরাসরি ব্রাউজার থেকে প্রিন্ট করে প্র্যাকটিস করুন।',
                action: () => onNavigate('resources', 'omr'),
                cta: 'OMR জেনারেট করুন',
              },
              {
                icon: BookOpen,
                title: 'ওয়েবে ফ্রি PDF ও ভিডিও',
                desc: 'ডেস্কটপ বা কম স্টোরেজ ফোনেই ফ্রি নোটস ও ভিডিও চ্যাপ্টার প্রিভিউ পড়ুন।',
                action: () => onNavigate('resources', 'pdfs'),
                cta: 'রিসোর্স দেখুন',
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={idx}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90"
                >
                  <div>
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-600 dark:bg-blue-900/50 dark:text-blue-300">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">{item.title}</h3>
                    <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">{item.desc}</p>
                  </div>
                  <button
                    onClick={item.action}
                    className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:underline dark:text-blue-400"
                  >
                    {item.cta} <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Public Leaderboard + Recent Changed Info */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Public Merit List */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-amber-500" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  সাপ্তাহিক ফ্রি মডেল টেস্ট — মেরিট লিস্ট
                </h2>
              </div>
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                পাবলিক প্রিভিউ
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <th className="py-2.5 pr-3">র‍্যাংক</th>
                    <th className="py-2.5 pr-3">পরীক্ষার্থী</th>
                    <th className="py-2.5 pr-3">জেলা</th>
                    <th className="py-2.5 pr-3 text-right">স্কোর</th>
                    <th className="py-2.5 text-right">নির্ভুলতা</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {LEADERBOARD.map((row) => (
                    <tr key={row.rank} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      <td className="py-3 pr-3 font-bold">
                        <span className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs ${row.rank <= 3 ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'}`}>
                          {row.rank}
                        </span>
                      </td>
                      <td className="py-3 pr-3 font-semibold text-slate-900 dark:text-white">{row.name}</td>
                      <td className="py-3 pr-3 text-slate-600 dark:text-slate-400">{row.district}</td>
                      <td className="py-3 pr-3 text-right font-bold text-blue-600 dark:text-blue-400">{row.score}</td>
                      <td className="py-3 text-right text-emerald-600 dark:text-emerald-400">{row.accuracy}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Dynamic Recently Changed Info */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex items-center gap-2">
              <Clock className="h-5 w-5 text-blue-500" />
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                সম্প্রতি পরিবর্তিত তথ্য
              </h2>
            </div>
            <div className="space-y-3">
              {RECENT_INFO.map((info) => (
                <div
                  key={info.id}
                  className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-800/50"
                >
                  <div className="flex items-center justify-between text-[11px] font-semibold">
                    <span className="text-orange-600 dark:text-orange-400">{info.tag}</span>
                    <span className="text-slate-400">{info.date}</span>
                  </div>
                  <h3 className="mt-1 text-sm font-bold text-slate-900 dark:text-white">{info.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {info.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <h2 className="mb-6 text-center text-2xl font-bold text-slate-900 dark:text-white">
          সাধারণ প্রশ্নোত্তর (FAQ)
        </h2>
        <div className="space-y-3">
          {FAQS.map((faq, idx) => (
            <div
              key={idx}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
            >
              <button
                onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                className="flex w-full items-center justify-between px-5 py-4 text-left text-base font-bold text-slate-900 dark:text-white"
              >
                <span className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
                  {faq.q}
                </span>
                <ChevronDown
                  className={`h-5 w-5 shrink-0 text-slate-400 transition-transform ${openFaq === idx ? 'rotate-180' : ''}`}
                />
              </button>
              {openFaq === idx && (
                <div className="border-t border-slate-100 px-5 pb-4 pt-3 text-sm leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-300">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
