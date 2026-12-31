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
} from 'lucide-react';
import MfsLogo from './MfsLogo';

const DEMO_PIN = '1234';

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

export default function AdminView() {
  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [tab, setTab] = useState('orders');
  const [orders, setOrders] = useState(() => loadOrders());
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  const handleUnlock = (e) => {
    e.preventDefault();
    if (pin.trim() === DEMO_PIN) {
      setUnlocked(true);
      setPinError('');
      setOrders(loadOrders());
    } else {
      setPinError('ভুল পিন! ডেমো পিন হলো: 1234');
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
          <h1 className="mt-4 text-xl font-extrabold text-slate-900 dark:text-white">
            অ্যাডমিন পেমেন্ট চেক প্যানেল
          </h1>
          <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            এটি লোকাল ব্রাউজার ডেমো ভিউ। টেস্ট করার জন্য পিন দিন: <strong className="font-mono text-blue-600 dark:text-blue-400">1234</strong>
          </p>

          <form onSubmit={handleUnlock} className="mt-5 space-y-3">
            <input
              type="password"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="পিন লিখুন (1234)"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-center font-mono text-base font-bold tracking-widest text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            {pinError && <p className="text-xs font-semibold text-rose-600">{pinError}</p>}
            <button
              type="submit"
              className="w-full rounded-xl bg-blue-600 py-2.5 text-sm font-bold text-white hover:bg-blue-700"
            >
              প্যানেল খুলুন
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
            পেমেন্ট ভেরিফিকেশন ড্যাশবোর্ড
          </span>
          <h1 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
            অর্ডার ও ব্যাকএন্ড চেক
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
          onClick={() => setTab('backend')}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold ${
            tab === 'backend'
              ? 'bg-blue-600 text-white'
              : 'border border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
          }`}
        >
          <Database className="h-4 w-4" /> রিয়েল ব্যাকএন্ড গাইড (Supabase)
        </button>
      </div>

      {tab === 'orders' ? (
        <>
          {/* Stats Cards */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">মোট রিকোয়েস্ট</p>
              <p className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">{stats.total}</p>
            </div>
            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-900/50 dark:bg-amber-950/30">
              <p className="text-xs font-semibold text-amber-700 dark:text-amber-300">পেন্ডিং</p>
              <p className="mt-1 text-2xl font-extrabold text-amber-700 dark:text-amber-300">{stats.pending}</p>
            </div>
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/30">
              <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">অনুমোদিত</p>
              <p className="mt-1 text-2xl font-extrabold text-emerald-700 dark:text-emerald-300">{stats.approved}</p>
            </div>
            <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-4 dark:border-blue-900/50 dark:bg-blue-950/30">
              <p className="text-xs font-semibold text-blue-700 dark:text-blue-300">মোট আয়</p>
              <p className="mt-1 text-2xl font-extrabold text-blue-700 dark:text-blue-300">৳{stats.revenue}</p>
            </div>
          </div>

          {/* Toolbar */}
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

          {/* Orders List */}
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
                        পরিমাণ: <strong className="text-blue-600 dark:text-blue-400">৳{o.amount}</strong> · প্রেরক:{' '}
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

          <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
            <strong>গুরুত্বপূর্ণ:</strong> GitHub Pages শুধু স্ট্যাটিক ফ্রন্টএন্ড হোস্ট করে, তাই এখন অর্ডারগুলো শুধু আপনার ব্রাউজারের `localStorage`-এ সেভ হয়। অন্য ইউজারের ফোন থেকে আসা অর্ডার এক জায়গায় দেখার জন্য পাশের <strong>‘রিয়েল ব্যাকএন্ড গাইড (Supabase)’</strong> ট্যাবটি অনুসরণ করুন।
          </p>
        </>
      ) : (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
            ফ্রি রিয়েল ব্যাকএন্ড (Supabase) যুক্ত করার সহজ ধাপ
          </h2>
          <ol className="list-decimal space-y-2.5 pl-5 leading-relaxed">
            <li>
              <strong>Supabase</strong>-এ (supabase.com) ফ্রি অ্যাকাউন্ট খুলে একটি নতুন প্রজেক্ট তৈরি করুন।
            </li>
            <li>
              নিচের SQL দিয়ে একটি `payments` টেবিল তৈরি করুন:
              <pre className="mt-2 overflow-x-auto rounded-xl bg-slate-950 p-3.5 text-xs text-emerald-300">{`create table payments (
  id uuid default gen_random_uuid() primary key,
  package_name text not null,
  method text not null,
  paid_to text not null,
  sender_number text not null,
  trx_id text not null,
  amount int not null,
  status text default 'Pending',
  created_at timestamptz default now()
);`}</pre>
            </li>
            <li>
              <strong>Row Level Security (RLS)</strong> চালু করুন এবং শুধু পাবলিক `INSERT` আর অ্যাডমিন লগইনের জন্য `SELECT / UPDATE` পলিসি দিন।
            </li>
            <li>
              এরপর আমাকে Supabase `Project URL` ও `anon key` (কখনো `service_role` না!) দিলে আমি এই অ্যাপে সরাসরি রিয়েল ব্যাকএন্ড + অ্যাডমিন লগইন যুক্ত করে দেব।
            </li>
          </ol>
        </div>
      )}
    </div>
  );
}
