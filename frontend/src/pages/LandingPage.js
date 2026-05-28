import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  Clock3,
  Download,
  Eye,
  FileCheck2,
  FileUp,
  KeyRound,
  LockKeyhole,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

const reveal = {
  hidden: { opacity: 0, y: 32 },
  show: { opacity: 1, y: 0 },
};

const sectionTransition = {
  duration: 0.7,
  ease: [0.22, 1, 0.36, 1],
};

const steps = [
  {
    icon: FileUp,
    eyebrow: 'Step 01',
    title: 'Upload without the clutter',
    text: 'Drop in a file, keep the interface calm, and move straight to sharing.',
  },
  {
    icon: KeyRound,
    eyebrow: 'Step 02',
    title: 'Add the right guardrails',
    text: 'Protect links with expiry rules, passwords, and download limits.',
  },
  {
    icon: Download,
    eyebrow: 'Step 03',
    title: 'Track every handoff',
    text: 'See what was downloaded and keep temporary links from living forever.',
  },
];

const files = ['Design-review.zip', 'Investor-update.pdf', 'Legal-redlines.docx'];

const LandingPage = () => {
  return (
    <div className="h-screen snap-y snap-mandatory overflow-y-auto scroll-smooth bg-slate-50 text-slate-950">
      <header className="fixed left-0 right-0 top-0 z-50 border-b border-white/60 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600 text-white shadow-lg shadow-blue-600/20">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <span className="text-base font-bold">SnapVault</span>
          </Link>
          <nav className="hidden items-center gap-6 text-sm font-semibold text-slate-500 sm:flex">
            <a href="#upload" className="hover:text-slate-950">Upload</a>
            <a href="#protect" className="hover:text-slate-950">Protect</a>
            <a href="#track" className="hover:text-slate-950">Track</a>
          </nav>
          <Link to="/login" className="app-button-secondary">
            Sign in
          </Link>
        </div>
      </header>

      <main>
        <section className="relative flex min-h-screen snap-start items-center overflow-hidden px-4 pt-20 sm:px-6 lg:px-8">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(59,130,246,0.16),transparent_30%),radial-gradient(circle_at_80%_30%,rgba(20,184,166,0.12),transparent_28%),linear-gradient(180deg,#f8fafc_0%,#eef2f7_100%)]" />
          <div className="relative mx-auto grid w-full max-w-6xl items-center gap-10 lg:grid-cols-[1fr_0.92fr]">
            <motion.div
              className="space-y-8"
              variants={reveal}
              initial="hidden"
              animate="show"
              transition={sectionTransition}
            >
              <div className="space-y-5">
                <span className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-white/80 px-3 py-1 text-xs font-semibold text-blue-700 shadow-sm">
                  <Sparkles className="h-3.5 w-3.5" />
                  Secure sharing that feels effortless
                </span>
                <h1 className="max-w-3xl text-5xl font-bold leading-tight text-slate-950 sm:text-6xl">
                  SnapVault
                </h1>
                <p className="max-w-2xl text-lg leading-8 text-slate-600">
                  A polished workspace for temporary file links, controlled access, and download visibility.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Link to="/signup" className="app-button-primary px-5 py-3">
                  Get started
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/login" className="app-button-secondary px-5 py-3">
                  Open workspace
                </Link>
              </div>
            </motion.div>

            <motion.div
              className="rounded-lg border border-white/80 bg-white/90 p-4 shadow-2xl shadow-slate-900/12 backdrop-blur"
              initial={{ opacity: 0, y: 28, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ ...sectionTransition, delay: 0.12 }}
            >
              <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <p className="text-sm font-bold text-slate-950">Today in SnapVault</p>
                  <p className="text-xs text-slate-500">3 secure links are active</p>
                </div>
                <span className="rounded-lg bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">Protected</span>
              </div>
              <div className="space-y-3">
                {files.map((name, index) => (
                  <motion.div
                    key={name}
                    className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 p-3"
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.45, delay: 0.25 + index * 0.12 }}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-white text-blue-600 shadow-sm">
                        <FileCheck2 className="h-5 w-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">{name}</p>
                        <p className="text-xs text-slate-500">{index + 2} verified downloads</p>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-slate-500">{index + 1}d left</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        <section id="upload" className="flex min-h-screen snap-start items-center bg-white px-4 py-24 sm:px-6 lg:px-8">
          <motion.div
            className="mx-auto grid w-full max-w-6xl items-center gap-10 lg:grid-cols-[0.95fr_1fr]"
            variants={reveal}
            initial="hidden"
            whileInView="show"
            viewport={{ once: false, amount: 0.45 }}
            transition={sectionTransition}
          >
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 shadow-xl shadow-slate-900/5">
              <div className="flex min-h-80 flex-col items-center justify-center rounded-lg border border-dashed border-blue-300 bg-white p-8 text-center">
                <span className="mb-5 flex h-16 w-16 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                  <FileUp className="h-8 w-8" />
                </span>
                <p className="text-xl font-bold text-slate-950">Drop file to upload</p>
                <p className="mt-2 text-sm text-slate-500">Quarterly-board-pack.pdf</p>
                <div className="mt-6 h-2 w-full max-w-xs overflow-hidden rounded-full bg-slate-100">
                  <motion.div
                    className="h-full rounded-full bg-blue-600"
                    initial={{ width: '12%' }}
                    whileInView={{ width: '86%' }}
                    viewport={{ once: false }}
                    transition={{ duration: 1.1, ease: 'easeOut' }}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-5">
              <p className="text-sm font-semibold text-blue-600">Upload</p>
              <h2 className="text-4xl font-bold leading-tight text-slate-950 sm:text-5xl">First, add the file.</h2>
              <p className="max-w-xl text-lg leading-8 text-slate-600">
                A focused upload step keeps the workflow simple: select the file, confirm it, and move on.
              </p>
            </div>
          </motion.div>
        </section>

        <section id="protect" className="flex min-h-screen snap-start items-center bg-slate-950 px-4 py-24 text-white sm:px-6 lg:px-8">
          <motion.div
            className="mx-auto grid w-full max-w-6xl items-center gap-10 lg:grid-cols-[1fr_0.95fr]"
            variants={reveal}
            initial="hidden"
            whileInView="show"
            viewport={{ once: false, amount: 0.45 }}
            transition={sectionTransition}
          >
            <div className="space-y-5">
              <p className="text-sm font-semibold text-teal-300">Protect</p>
              <h2 className="text-4xl font-bold leading-tight sm:text-5xl">Then set the rules.</h2>
              <p className="max-w-xl text-lg leading-8 text-slate-300">
                Passwords, expiry windows, and download limits are visible before the link goes out.
              </p>
            </div>

            <div className="rounded-lg border border-white/10 bg-white/5 p-5 shadow-2xl shadow-black/20">
              <div className="space-y-3">
                {[
                  { icon: LockKeyhole, label: 'Password required', value: 'Enabled' },
                  { icon: Clock3, label: 'Expires after', value: '48 hours' },
                  { icon: Eye, label: 'Max downloads', value: '5' },
                ].map((item, index) => {
                  const Icon = item.icon;
                  return (
                    <motion.div
                      key={item.label}
                      className="flex items-center justify-between rounded-lg border border-white/10 bg-white/10 p-4"
                      initial={{ opacity: 0, x: -24 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: false }}
                      transition={{ duration: 0.45, delay: index * 0.12 }}
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-300/15 text-teal-200">
                          <Icon className="h-5 w-5" />
                        </span>
                        <span className="text-sm font-semibold text-slate-100">{item.label}</span>
                      </div>
                      <span className="rounded-lg bg-white px-3 py-1 text-xs font-bold text-slate-950">{item.value}</span>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </section>

        <section id="track" className="flex min-h-screen snap-start items-center bg-[#eef4f1] px-4 py-24 sm:px-6 lg:px-8">
          <motion.div
            className="mx-auto grid w-full max-w-6xl items-center gap-10 lg:grid-cols-[0.95fr_1fr]"
            variants={reveal}
            initial="hidden"
            whileInView="show"
            viewport={{ once: false, amount: 0.45 }}
            transition={sectionTransition}
          >
            <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-xl shadow-slate-900/8">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-slate-950">Download activity</p>
                  <p className="text-xs text-slate-500">Live share status</p>
                </div>
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                  <Check className="h-5 w-5" />
                </span>
              </div>
              <div className="space-y-4">
                {['Finance team opened link', 'Password accepted', 'File downloaded'].map((event, index) => (
                  <motion.div
                    key={event}
                    className="flex items-center gap-3"
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: false }}
                    transition={{ duration: 0.4, delay: index * 0.14 }}
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                      <Check className="h-4 w-4" />
                    </span>
                    <div className="flex-1 rounded-lg bg-slate-50 px-4 py-3">
                      <p className="text-sm font-semibold text-slate-800">{event}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            <div className="space-y-5">
              <p className="text-sm font-semibold text-emerald-700">Track</p>
              <h2 className="text-4xl font-bold leading-tight text-slate-950 sm:text-5xl">Finally, know what happened.</h2>
              <p className="max-w-xl text-lg leading-8 text-slate-600">
                Shared files should not disappear into a black box. SnapVault keeps the handoff visible and temporary.
              </p>
              <Link to="/signup" className="app-button-primary px-5 py-3">
                Start sharing
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </motion.div>
        </section>
      </main>
    </div>
  );
};

export default LandingPage;
