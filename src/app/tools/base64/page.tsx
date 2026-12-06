'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  Binary,
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
  Copy,
  Trash2,
  ArrowLeftRight,
  Upload,
  CheckCircle2,
  AlertTriangle,
  SlidersHorizontal,
} from 'lucide-react';

export default function Base64ToolPage() {
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const [urlSafe, setUrlSafe] = useState(false);
  const [railCollapsed, setRailCollapsed] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains('dark'));
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle('dark', next);
    try {
      localStorage.setItem('theme', next ? 'dark' : 'light');
    } catch {}
  };

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2000);
  };

  const result = useMemo(() => {
    if (!input) return { output: '', error: null as string | null };
    try {
      if (mode === 'encode') {
        let encoded = btoa(unescape(encodeURIComponent(input)));
        if (urlSafe) encoded = encoded.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
        return { output: encoded, error: null };
      } else {
        let normalized = input.trim().replace(/-/g, '+').replace(/_/g, '/');
        while (normalized.length % 4) normalized += '=';
        const decoded = decodeURIComponent(escape(atob(normalized)));
        return { output: decoded, error: null };
      }
    } catch (e: unknown) {
      return { output: '', error: e instanceof Error ? e.message : 'Invalid Base64 input' };
    }
  }, [input, mode, urlSafe]);

  const handleSwap = () => {
    if (!result.output || result.error) return;
    setInput(result.output);
    setMode((m) => (m === 'encode' ? 'decode' : 'encode'));
    showToast('Swapped input & output');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setMode('decode');
        const base64Part = reader.result.split(',')[1] || reader.result;
        setInput(base64Part);
        showToast(`Loaded ${file.name} as Base64`);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleCopy = async () => {
    if (!result.output) return;
    await navigator.clipboard.writeText(result.output);
    showToast('Copied output to clipboard');
  };

  return (
    <div className="fixed inset-0 z-[90] w-full h-[100dvh] overflow-hidden flex flex-col bg-[#F3F5F8] dark:bg-[#0B0F17] text-[#0F172A] dark:text-slate-100 transition-colors">
      <header className="h-[52px] shrink-0 bg-white dark:bg-[#111827] border-b border-[#E5E7EB] dark:border-slate-800 px-3 sm:px-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <Link
            href="/tools"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F8FAFC] dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 hover:bg-[#EFF6FF] dark:hover:bg-slate-700 text-[12px] font-semibold shrink-0"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Back to Tools</span>
            <span className="sm:hidden">Tools</span>
          </Link>
          <div className="min-w-0">
            <div className="text-[14px] font-bold truncate flex items-center gap-1.5">
              <Binary className="w-4 h-4 text-[#2563EB] shrink-0" />
              Base64 Encoder / Decoder Studio
            </div>
            <div className="text-[11px] text-[#94A3B8] truncate">
              UTF-8 Safe • URL-Safe Base64 • File-to-Base64 • 100% Offline
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleSwap}
            disabled={!result.output || !!result.error}
            className="px-2.5 py-1.5 rounded-lg bg-[#F8FAFC] dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 disabled:opacity-40 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeftRight className="w-3.5 h-3.5 text-[#2563EB]" />
            <span className="hidden sm:inline">Swap</span>
          </button>
          <button
            type="button"
            onClick={handleCopy}
            disabled={!result.output}
            className="px-2.5 py-1.5 rounded-lg bg-[#2563EB] hover:bg-blue-700 disabled:opacity-40 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Copy</span>
          </button>
          <button
            type="button"
            onClick={() => setInput('')}
            className="p-2 rounded-lg bg-[#F8FAFC] dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 text-rose-500 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-lg bg-[#F8FAFC] dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 cursor-pointer"
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <aside className={`hidden md:flex flex-col shrink-0 bg-white dark:bg-[#111827] border-r border-[#E5E7EB] dark:border-slate-800 transition-all duration-200 ${railCollapsed ? 'w-[52px]' : 'w-[252px]'}`}>
          <div className="p-2.5 border-b border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between">
            {!railCollapsed && (
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-1.5 flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#2563EB]" /> Mode &amp; Options
              </span>
            )}
            <button type="button" onClick={() => setRailCollapsed((v) => !v)} className="p-1.5 rounded-lg hover:bg-[#F8FAFC] dark:hover:bg-slate-800 text-slate-500 ml-auto cursor-pointer">
              {railCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          </div>
          {!railCollapsed && (
            <div className="flex-1 overflow-y-auto p-3 space-y-4 text-xs">
              <div className="space-y-1.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Direction</div>
                <button
                  type="button"
                  onClick={() => setMode('encode')}
                  className={`w-full px-3 py-2 rounded-lg font-bold text-left cursor-pointer ${mode === 'encode' ? 'bg-[#EFF6FF] dark:bg-blue-600/20 text-[#2563EB] dark:text-blue-400' : 'bg-[#F8FAFC] dark:bg-slate-800/60 text-slate-600 dark:text-slate-300'}`}
                >
                  Encode (Text → Base64)
                </button>
                <button
                  type="button"
                  onClick={() => setMode('decode')}
                  className={`w-full px-3 py-2 rounded-lg font-bold text-left cursor-pointer ${mode === 'decode' ? 'bg-[#EFF6FF] dark:bg-blue-600/20 text-[#2563EB] dark:text-blue-400' : 'bg-[#F8FAFC] dark:bg-slate-800/60 text-slate-600 dark:text-slate-300'}`}
                >
                  Decode (Base64 → Text)
                </button>
              </div>

              <label className="p-2.5 rounded-lg bg-[#F8FAFC] dark:bg-slate-800/60 border border-[#E5E7EB] dark:border-slate-700 flex items-center justify-between cursor-pointer font-semibold">
                <span>URL-Safe (- and _)</span>
                <input type="checkbox" checked={urlSafe} onChange={(e) => setUrlSafe(e.target.checked)} className="accent-[#2563EB]" />
              </label>

              <div className="space-y-1.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">File to Base64</div>
                <input ref={fileRef} type="file" onChange={handleFileUpload} className="hidden" />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="w-full px-3 py-2 rounded-lg bg-[#EFF6FF] dark:bg-blue-600/15 border border-[#2563EB]/30 text-[#2563EB] dark:text-blue-400 font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" /> Encode Any File
                </button>
              </div>
            </div>
          )}
        </aside>

        <main className="flex-1 flex flex-col overflow-hidden p-3 sm:p-4 gap-3 min-w-0">
          {toastMsg && (
            <div className="fixed top-20 right-6 z-50 px-4 py-2 rounded-xl bg-slate-900 dark:bg-slate-800 text-white text-xs font-semibold shadow-xl flex items-center gap-2 border border-slate-700">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              {toastMsg}
            </div>
          )}

          <div className="flex md:hidden gap-2 shrink-0">
            <button type="button" onClick={() => setMode('encode')} className={`px-3 py-1.5 rounded-lg text-xs font-bold ${mode === 'encode' ? 'bg-[#2563EB] text-white' : 'bg-white dark:bg-slate-800 border'}`}>Encode</button>
            <button type="button" onClick={() => setMode('decode')} className={`px-3 py-1.5 rounded-lg text-xs font-bold ${mode === 'decode' ? 'bg-[#2563EB] text-white' : 'bg-white dark:bg-slate-800 border'}`}>Decode</button>
          </div>

          <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4 min-h-0">
            <section className="rounded-2xl bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 shadow-sm flex flex-col overflow-hidden min-h-0">
              <div className="px-4 py-2.5 border-b border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between shrink-0">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {mode === 'encode' ? 'Plain Text Input' : 'Base64 Input'}
                </span>
                <span className="text-[11px] font-mono text-slate-400">{new Blob([input]).size} B</span>
              </div>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                spellCheck={false}
                placeholder={mode === 'encode' ? 'Enter text to encode to Base64...' : 'Paste Base64 string to decode...'}
                className="flex-1 w-full p-4 bg-transparent font-mono text-[13px] leading-relaxed outline-none resize-none"
              />
            </section>

            <section className="rounded-2xl bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 shadow-sm flex flex-col overflow-hidden min-h-0">
              <div className="px-4 py-2.5 border-b border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between shrink-0">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {mode === 'encode' ? 'Base64 Output' : 'Decoded Text Output'}
                </span>
                <span className="text-[11px] font-mono text-slate-400">{new Blob([result.output]).size} B</span>
              </div>
              {result.error ? (
                <div className="flex-1 p-5 bg-rose-50/60 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 font-mono text-xs flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{result.error}</span>
                </div>
              ) : (
                <textarea
                  value={result.output}
                  readOnly
                  spellCheck={false}
                  placeholder="Result updates live as you type..."
                  className="flex-1 w-full p-4 bg-transparent font-mono text-[13px] leading-relaxed text-emerald-700 dark:text-emerald-300 outline-none resize-none break-all"
                />
              )}
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}

// Copyright (c) 2026 Isuru Sameera (https://adins.lk)
