import { useMemo, useState } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Clock,
  Download,
  Search,
  Trash2,
  Lock,
  Database,
  PlusCircle,
  LogOut,
  Mail,
  Copy,
  Send,
  Users,
} from 'lucide-react';
import MfsLogo from './MfsLogo';

const ADMIN_PASS_HASH = '04d0542a0a96f5ae7e30f4977cf5f3427038c51381d021db084e4e41976ac826';
const MAX_ATTEMPTS = 5;
const LOCK_MS = 30000;

async function sha256Hex(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function loadOrders() {
  try {
    const raw = localStorage.getItem('liveprep_orders');
    const parsed = raw ? JSON.parse(raw) : [];
    return parsed.map((o, i) => ({
      id: o.id || `ord-${i}-${o.trxId || Date.now()}`,
      status: o.status || 'Pending',
      providerId:
        o.providerId ||
        (String(o.method || '').toLowerCase().includes('nagad')
          ? 'nagad'
          : String(o.method || '').toLowerCase().includes('rocket')
          ? 'rocket'
          : String(o.method || '').toLowerCase().includes('upay')
          ? 'upay'
          : 'bkash'),
      ...o,
    }));
  } catch {
    return [];
  }
}

function saveOrders(list) {
  try {
    localStorage.setItem('liveprep_orders', JSON.stringify(list));
  } catch {
    // Ignore storage errors
  }
}

function loadSubscribers() {
  try {
    const raw = localStorage.getItem('liveprep_subscribers');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveSubscribers(list) {
  try {
    localStorage.setItem('liveprep_subscribers', JSON.stringify(list));
  } catch {
    // Ignore storage errors
  }
}

export default function AdminView() {
  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [lockedUntil, setLockedUntil] = useState(0);
  const [tab, setTab] = useState('orders');
  const [orders, setOrders] = useState(() => loadOrders());
  const [subscribers, setSubscribers] = useState(() => loadSubscribers());
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [copiedEmails, setCopiedEmails] = useState(false);

  // Email Alert Composer State
  const [alertSubject, setAlertSubject] = useState('আজকের ফ্রি মডেল টেস্ট ও নতুন জব সার্কুলার — প্রস্তুতি লাইভ');
  const [alertBody, setAlertBody] = useState(
    'প্রিয় পরীক্ষার্থী,\n\nপ্রস্তুতি লাইভ (LivePrep BD)-এ নতুন ফ্রি মডেল টেস্ট ও চলমান সরকারি চাকরির সার্কুলার হালনাগাদ করা হয়েছে।\n\nএখনই অংশ নিন: https://absiddiq49.github.io/live-prep/\n\nশুভকামনায়,\nটিম প্রস্তুতি লাইভ'
  );

  const handleUnlock = async (e) => {
    e.preventDefault();
    const now = Date.now();
    if (now < lockedUntil) {
      const waitSec = Math.ceil((lockedUntil - now) / 1000);
      setPinError(`অনেকবার ভুল চেষ্টা হয়েছে। ${waitSec} সেকেন্ড পর আবার চেষ্টা করুন।`);
      return;
    }
    const hashed = await sha256Hex(pin.trim());
    if (hashed === ADMIN_PASS_HASH) {
      setUnlocked(true);
      setPin('');
      setPinError('');
      setAttempts(0);
      setOrders(loadOrders());
      setSubscribers(loadSubscribers());
    } else {
      const nextAttempts = attempts + 1;
      setAttempts(nextAttempts);
      setPin('');
      if (nextAttempts >= MAX_ATTEMPTS) {
        setLockedUntil(Date.now() + LOCK_MS);
        setAttempts(0);
        setPinError('নিরাপত্তার কারণে ৩০ সেকেন্ডের জন্য লক করা হয়েছে।');
      } else {
        setPinError(`ভুল পাসকোড। অবশিষ্ট চেষ্টা: ${MAX_ATTEMPTS - nextAttempts} বার।`);
      }
    }
  };

  const updateStatus = (id, status) => {
    const next = orders.map((o) => (o.id === id ? { ...o, status } : o));
    setOrders(next);
    saveOrders(next);
  };

  const deleteOrder = (id) => {
    const next = orders.filter((o) => o.id !== id);
    setOrders(next);
    saveOrders(next);
  };

  const addDemoOrder = () => {
    const sample = {
      id: `demo-${Date.now()}`,
      pkgName: 'বার্ষিক প্রিমিয়াম প্যাকেজ',
      amount: 1199,
      method: 'বিকাশ (bKash)',
      providerId: 'bkash',
      paidTo: '01615-649989',
      sender: '01812-345678',
      trxId: `BK${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      time: new Date().toLocaleString('bn-BD'),
      status: 'Pending',
    };
    const next = [sample, ...orders];
    setOrders(next);
    saveOrders(next);
  };

  const addDemoSubscriber = () => {
    const sampleEmail = `candidate${Math.floor(100 + Math.random() * 900)}@example.com`;
    const next = [
      { id: `sub-${Date.now()}`, email: sampleEmail, date: new Date().toLocaleString('bn-BD'), status: 'Active' },
      ...subscribers,
    ];
    setSubscribers(next);
    saveSubscribers(next);
  };

  const deleteSubscriber = (id) => {
    const next = subscribers.filter((s) => s.id !== id);
    setSubscribers(next);
    saveSubscribers(next);
  };

  const copyAllEmails = async () => {
    const list = subscribers.map((s) => s.email).join(', ');
    if (!list) return;
    try {
      await navigator.clipboard.writeText(list);
      setCopiedEmails(true);
      setTimeout(() => setCopiedEmails(false), 1800);
    } catch {
      setCopiedEmails(false);
    }
  };

  const exportCsv = () => {
    const headers = ['ID', 'Package', 'Method', 'PaidTo', 'Sender', 'TrxID', 'Amount', 'Status', 'Time'];
    const rows = orders.map((o) => [
      o.id,
      `"${String(o.pkgName || '').replace(/"/g, '""')}"`,
      `"${String(o.method || '')}"`,
      o.paidTo || '',
      o.sender || '',
      o.trxId || '',
      o.amount || 0,
      o.status || 'Pending',
      `"${String(o.time || '')}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `liveprep-payments-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportSubscribersCsv = () => {
    const headers = ['Email', 'SubscribedAt', 'Status'];
    const rows = subscribers.map((s) => [s.email, `"${String(s.date || '')}"`, s.status || 'Active']);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `liveprep-subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const mailtoBroadcastHref = useMemo(() => {
    const bcc = subscribers.map((s) => s.email).join(',');
    const subj = encodeURIComponent(alertSubject);
    const body = encodeURIComponent(alertBody);
    return `mailto:?bcc=${encodeURIComponent(bcc)}&subject=${subj}&body=${body}`;
  }, [subscribers, alertSubject, alertBody]);

  const stats = useMemo(() => {
    const total = orders.length;
    const pending = orders.filter((o) => o.status === 'Pending').length;
    const approved = orders.filter((o) => o.status === 'Approved').length;
    const revenue = orders
      .filter((o) => o.status === 'Approved')
      .reduce((sum, o) => sum + Number(o.amount || 0), 0);
    return { total, pending, approved, revenue };
  }, [orders]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (filter !== 'ALL' && o.status !== filter) return false;
      if (
        q &&
        !String(o.trxId || '').toLowerCase().includes(q) &&
        !String(o.sender || '').toLowerCase().includes(q) &&
        !String(o.pkgName || '').toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [orders, filter, search]);

  if (!unlocked) {
    return (
      <div className="mx-auto max-w-md px-4 py-14">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-300">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">
            অ্যাডমিন পোর্টাল
          </h1>
          <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            এই অংশটি শুধুমাত্র অনুমোদিত অ্যাডমিনের জন্য সংরক্ষিত।
          </p>

          <form onSubmit={handleUnlock} className="mt-5 space-y-3" autoComplete="off">
            <input
              type="password"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="অ্যাডমিন পাসকোড লিখুন"
              autoComplete="new-password"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-center text-sm font-semibold text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            {pinError && <p className="text-xs font-semibold text-rose-600">{pinError}</p>}
            <button
              type="submit"
              className="w-full rounded-xl bg-blue-600 py-2.5 text-sm font-bold text-white hover:bg-blue-700"
            >
              লগইন করুন
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
            প্রস্তুতি লাইভ · অ্যাডমিন পোর্টাল
          </span>
          <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
            পেমেন্ট ও গ্রাহক ব্যবস্থাপনা
          </h1>
        </div>
        <button
          onClick={() => setUnlocked(false)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <LogOut className="h-4 w-4" /> লক করুন
        </button>
      </div>

      {/* Mode Switch */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setTab('orders')}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold ${
            tab === 'orders'
              ? 'bg-blue-600 text-white'
              : 'border border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
          }`}
        >
          <ShieldCheck className="h-4 w-4" /> পেমেন্ট রিকোয়েস্ট ({stats.total})
        </button>
        <button
          onClick={() => setTab('subscribers')}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold ${
            tab === 'subscribers'
              ? 'bg-blue-600 text-white'
              : 'border border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
          }`}
        >
          <Users className="h-4 w-4" /> সাবস্ক্রাইবার ও ইমেইল এলার্ট ({subscribers.length})
        </button>
        <button
          onClick={() => setTab('backend')}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold ${
            tab === 'backend'
              ? 'bg-blue-600 text-white'
              : 'border border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
          }`}
        >
          <Database className="h-4 w-4" /> ক্লাউড ডেটাবেজ সেটআপ
        </button>
      </div>

      {/* ORDERS TAB */}
      {tab === 'orders' && (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">মোট রিকোয়েস্ট</p>
              <p className="mt-1 font-mono text-2xl font-bold text-slate-900 dark:text-white">{stats.total}</p>
            </div>
            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-900/50 dark:bg-amber-950/30">
              <p className="text-xs font-semibold text-amber-700 dark:text-amber-300">পেন্ডিং</p>
              <p className="mt-1 font-mono text-2xl font-bold text-amber-700 dark:text-amber-300">{stats.pending}</p>
            </div>
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/30">
              <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">অনুমোদিত</p>
              <p className="mt-1 font-mono text-2xl font-bold text-emerald-700 dark:text-emerald-300">{stats.approved}</p>
            </div>
            <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-4 dark:border-blue-900/50 dark:bg-blue-950/30">
              <p className="text-xs font-semibold text-blue-700 dark:text-blue-300">মোট আয়</p>
              <p className="mt-1 font-mono text-2xl font-bold text-blue-700 dark:text-blue-300">৳{stats.revenue}</p>
            </div>
          </div>

          <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap gap-1.5">
              {['ALL', 'Pending', 'Approved', 'Rejected'].map((st) => (
                <button
                  key={st}
                  onClick={() => setFilter(st)}
                  className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                    filter === st
                      ? 'bg-slate-900 text-white dark:bg-blue-600'
                      : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {st === 'ALL' ? 'সব' : st}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 sm:w-52">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="TrxID / নম্বর খুঁজুন..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <button
                onClick={addDemoOrder}
                className="inline-flex items-center gap-1 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
              >
                <PlusCircle className="h-3.5 w-3.5" /> ডেমো অর্ডার
              </button>
              <button
                onClick={exportCsv}
                disabled={orders.length === 0}
                className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white disabled:opacity-40"
              >
                <Download className="h-3.5 w-3.5" /> CSV
              </button>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
              <Clock className="mx-auto h-8 w-8 text-slate-400" />
              <p className="mt-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                এখনো কোনো পেমেন্ট রিকোয়েস্ট নেই।
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                প্যাকেজ পেজ থেকে একটি Send Money অর্ডার সাবমিট করুন অথবা উপরের ‘ডেমো অর্ডার’ বাটনে ক্লিক করে টেস্ট করুন।
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((o) => (
                <div
                  key={o.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-11 w-16 shrink-0 items-center justify-center rounded-xl bg-white px-1.5 py-1 ring-1 ring-slate-200">
                      <MfsLogo id={o.providerId} className="max-h-7 w-full" />
                    </div>
                    <div className="space-y-0.5 text-xs sm:text-sm">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-slate-900 dark:text-white">{o.pkgName}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            o.status === 'Approved'
                              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                              : o.status === 'Rejected'
                              ? 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300'
                              : 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300'
                          }`}
                        >
                          {o.status}
                        </span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-300">
                        পরিমাণ: <strong className="font-mono text-blue-600 dark:text-blue-400">৳{o.amount}</strong> · প্রেরক:{' '}
                        <span className="font-mono font-semibold">{o.sender}</span> · TrxID:{' '}
                        <span className="font-mono font-bold text-slate-900 dark:text-white">{o.trxId}</span>
                      </p>
                      <p className="text-[11px] text-slate-400">
                        প্রাপক: {o.paidTo || '—'} · সময়: {o.time}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => updateStatus(o.id, 'Approved')}
                      className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> অনুমোদন
                    </button>
                    <button
                      onClick={() => updateStatus(o.id, 'Rejected')}
                      className="inline-flex items-center gap-1 rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-700"
                    >
                      <XCircle className="h-3.5 w-3.5" /> বাতিল
                    </button>
                    <button
                      onClick={() => deleteOrder(o.id)}
                      className="rounded-xl border border-slate-200 p-1.5 text-slate-500 hover:border-rose-300 hover:text-rose-600 dark:border-slate-700"
                      title="ডিলিট"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* SUBSCRIBERS & EMAIL ALERT TAB */}
      {tab === 'subscribers' && (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Subscriber List */}
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                ফ্রি আপডেট সাবস্ক্রাইবার ({subscribers.length})
              </h2>
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={addDemoSubscriber}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
                >
                  <PlusCircle className="h-3.5 w-3.5" /> ডেমো
                </button>
                <button
                  onClick={copyAllEmails}
                  disabled={subscribers.length === 0}
                  className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1.5 text-[11px] font-bold text-white disabled:opacity-40"
                >
                  <Copy className="h-3.5 w-3.5" /> {copiedEmails ? 'কপি হয়েছে!' : 'সব কপি'}
                </button>
                <button
                  onClick={exportSubscribersCsv}
                  disabled={subscribers.length === 0}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[11px] font-bold text-white disabled:opacity-40"
                >
                  <Download className="h-3.5 w-3.5" /> CSV
                </button>
              </div>
            </div>

            {subscribers.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center dark:border-slate-700">
                <Mail className="mx-auto h-7 w-7 text-slate-400" />
                <p className="mt-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                  এখনো কোনো ইমেইল যুক্ত হয়নি
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Footer-এর “ফ্রি আপডেট এলার্ট” ফর্মে ইমেইল দিলে এখানে স্বয়ংক্রিয়ভাবে দেখা যাবে।
                </p>
              </div>
            ) : (
              <div className="max-h-96 space-y-2 overflow-y-auto pr-1">
                {subscribers.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-800/60"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-mono text-xs font-bold text-slate-900 dark:text-white">
                        {s.email}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">{s.date}</p>
                    </div>
                    <button
                      onClick={() => deleteSubscriber(s.id)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                      title="মুছে ফেলুন"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Email Alert Composer */}
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              সবাইকে ইমেইল এলার্ট পাঠান (BCC)
            </h2>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-400">
                ইমেইলের বিষয় (Subject)
              </label>
              <input
                value={alertSubject}
                onChange={(e) => setAlertSubject(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-400">
                বার্তা (Message)
              </label>
              <textarea
                rows={6}
                value={alertBody}
                onChange={(e) => setAlertBody(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm leading-relaxed text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            {subscribers.length > 0 ? (
              <a
                href={mailtoBroadcastHref}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 py-3 text-sm font-bold text-white shadow-md transition hover:brightness-110"
              >
                <Send className="h-4 w-4" />
                {subscribers.length} জনকে Gmail / Email অ্যাপ দিয়ে পাঠান (BCC)
              </a>
            ) : (
              <button
                disabled
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-200 py-3 text-sm font-bold text-slate-500 dark:bg-slate-800"
              >
                <Send className="h-4 w-4" /> আগে কমপক্ষে ১টি সাবস্ক্রাইবার যুক্ত করুন
              </button>
            )}

            <p className="rounded-xl bg-blue-50 p-3 text-xs leading-relaxed text-blue-900 dark:bg-blue-950/40 dark:text-blue-200">
              <strong>টিপস:</strong> BCC ব্যবহার করার ফলে একজন পরীক্ষার্থী অন্যজনের ইমেইল দেখতে পারবেন না। বড় লিস্টের জন্য উপরের <strong>CSV</strong> ডাউনলোড করে <strong>Brevo / Mailchimp / Resend</strong>-এ ইম্পোর্ট করে অটো ইমেইল পাঠাতে পারবেন।
            </p>
          </div>
        </div>
      )}

      {/* CLOUD DATABASE SETUP TAB */}
      {tab === 'backend' && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            ক্লাউড ডেটাবেজ (Supabase) যুক্ত করার সহজ ধাপ
          </h2>
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            GitHub Pages শুধু স্ট্যাটিক ফ্রন্টএন্ড হোস্ট করে, তাই এখন পেমেন্ট রিকোয়েস্ট ও সাবস্ক্রাইবার ইমেইলগুলো আপনার ব্রাউজারের `localStorage`-এ থাকে। সবার ফোন থেকে আসা ডেটা এক জায়গায় দেখতে নিচের SQL টেবিল দুটি ফ্রি Supabase প্রজেক্টে তৈরি করুন:
          </p>
          <pre className="overflow-x-auto rounded-xl bg-slate-950 p-3.5 text-xs text-emerald-300">{`create table payments (
  id uuid default gen_random_uuid() primary key,
  package_name text not null,
  method text not null,
  paid_to text not null,
  sender_number text not null,
  trx_id text not null,
  amount int not null,
  status text default 'Pending',
  created_at timestamptz default now()
);

create table subscribers (
  id uuid default gen_random_uuid() primary key,
  email text unique not null,
  status text default 'Active',
  created_at timestamptz default now()
);`}</pre>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            এরপর আপনার Supabase `Project URL` এবং `anon key` দিলে এই অ্যাপে সরাসরি রিয়েল ক্লাউড সিঙ্ক ও সিকিউর অ্যাডমিন লগইন যুক্ত করে দেওয়া যাবে।
          </p>
        </div>
      )}
    </div>
  );
}
