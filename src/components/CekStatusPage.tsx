import { FormEvent, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Paperclip,
  Search,
  ShieldAlert,
} from 'lucide-react';
import { AduanItem, PageContentConfig } from '../types';
import { formatFileSize, formatTanggalIndonesia } from '../utils/storage';
import { generateAduanPdf } from '../utils/pdfGenerator';
import { StatusBadge } from './StatusBadge';

interface CekStatusPageProps {
  aduanList: AduanItem[];
  pageContent: PageContentConfig;
  initialSearchId?: string;
  onNotify: (message: string, type?: 'success' | 'error') => void;
}

export function CekStatusPage({
  aduanList,
  pageContent,
  initialSearchId = '',
  onNotify,
}: CekStatusPageProps) {
  const [query, setQuery] = useState(initialSearchId);
  const [searchedId, setSearchedId] = useState(initialSearchId);

  useEffect(() => {
    if (initialSearchId) {
      setQuery(initialSearchId);
      setSearchedId(initialSearchId);
    }
  }, [initialSearchId]);

  const normalizedSearch = searchedId.trim().toUpperCase();
  const matchedAduan = normalizedSearch
    ? aduanList.find((item) => item.id.toUpperCase() === normalizedSearch)
    : undefined;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSearchedId(query.trim());
  };

  const handleQuickLookup = (id: string) => {
    setQuery(id);
    setSearchedId(id);
  };

  const handleDownloadPdf = (aduan: AduanItem) => {
    const res = generateAduanPdf(aduan, { maskName: false });
    if (res.ok) {
      onNotify(`Laporan aduan ${aduan.id} berhasil diunduh.`, 'success');
    } else {
      onNotify(res.error || 'Gagal mengunduh PDF.', 'error');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="space-y-2 border-b border-slate-200 pb-6">
        <p className="text-xs font-semibold text-emerald-700 tracking-wide">
          {pageContent.statusKicker}
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-navy-900">
          {pageContent.statusTitle}
        </h1>
        <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
          {pageContent.statusDescription}
        </p>
      </div>

      {/* Search Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Masukkan Nomor Aduan, misal: ADU-2026-0001"
              aria-label="Nomor Aduan (Primary Key)"
              className="w-full pl-10 pr-4 py-3 rounded-lg border border-slate-300 font-mono text-sm text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:outline-2 focus:outline-navy-900"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Search className="w-4 h-4" aria-hidden="true" />
            <span>Cari Aduan</span>
          </button>
        </form>

        {/* Quick lookup examples from existing database */}
        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-slate-600">
          <span className="font-medium text-slate-500">Contoh kode cepat:</span>
          {aduanList.slice(0, 6).map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => handleQuickLookup(sample.id)}
              className={`font-mono px-2.5 py-1 rounded border text-xs transition-colors cursor-pointer tabular-nums ${
                normalizedSearch === sample.id
                  ? 'border-navy-900 bg-navy-900 text-white'
                  : 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-navy-900'
              }`}
            >
              {sample.id}
            </button>
          ))}
        </div>
      </div>

      {/* Results Area */}
      {normalizedSearch && !matchedAduan && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 flex items-start gap-3.5">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h2 className="font-display text-base font-bold text-rose-900">
              Nomor Aduan Tidak Ditemukan
            </h2>
            <p className="text-sm text-rose-800 mt-1">
              Tidak ada aduan dengan Nomor Registrasi{' '}
              <span className="font-mono font-semibold">{normalizedSearch}</span>. Pastikan penulisan
              kode sudah sesuai (contoh: <span className="font-mono">ADU-2026-0001</span>).
            </p>
          </div>
        </div>
      )}

      {/* Unverified Gate */}
      {matchedAduan && !matchedAduan.isVerified && (
        <section className="rounded-xl border border-amber-200 bg-amber-50/75 p-6 sm:p-8 space-y-5">
          <div className="flex items-start gap-3.5">
            <Clock className="w-6 h-6 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-amber-900">
                <span className="font-mono font-bold tabular-nums">{matchedAduan.id}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{formatTanggalIndonesia(matchedAduan.tanggal)}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {matchedAduan.kategori}
                  {matchedAduan.kategori === 'Perundungan' && matchedAduan.peranPerundungan
                    ? ` (${matchedAduan.peranPerundungan})`
                    : ''}
                </span>
              </div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-amber-950">
                {pageContent.statusPendingMessage}
              </h2>
              <p className="text-sm text-amber-900 leading-relaxed">
                Laporan Anda sudah tercatat dalam sistem dan sedang menunggu peninjauan serta
                verifikasi dari Admin Sekolah. Setelah diverifikasi, status tindak lanjut dan
                tanggapan resmi akan terbuka di halaman ini.
              </p>
            </div>
          </div>

          <div className="rounded-lg bg-white/90 border border-amber-200 p-4 text-sm text-slate-700">
            <p className="text-xs font-semibold text-slate-500 mb-1">Ringkasan Aduan Terkirim</p>
            <p className="leading-relaxed">{matchedAduan.isiAduan}</p>
          </div>
        </section>
      )}

      {/* Verified Report Card */}
      {matchedAduan && matchedAduan.isVerified && (
        <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          {/* Card Top Header */}
          <div className="bg-navy-900 text-white px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs text-emerald-300 font-semibold">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Terverifikasi Admin Sekolah</span>
              </div>
              <h2 className="font-display text-xl font-bold font-mono tabular-nums">
                {matchedAduan.id}
              </h2>
            </div>
            <StatusBadge status={matchedAduan.statusTindakLanjut} />
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {/* Metadata Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pb-6 border-b border-slate-100">
              <div>
                <p className="text-xs font-medium text-slate-500">Nama Siswa</p>
                <p className="text-sm font-semibold text-slate-900 mt-0.5">
                  {matchedAduan.namaSiswa}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">Kelas</p>
                <p className="text-sm font-semibold text-slate-900 mt-0.5">{matchedAduan.kelas}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">Kategori Aduan</p>
                <p className="text-sm font-semibold text-slate-900 mt-0.5">
                  {matchedAduan.kategori}
                  {matchedAduan.kategori === 'Perundungan' && matchedAduan.peranPerundungan
                    ? ` — Sebagai ${matchedAduan.peranPerundungan}`
                    : ''}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">Tanggal Masuk</p>
                <p className="text-sm font-semibold text-slate-900 tabular-nums mt-0.5">
                  {formatTanggalIndonesia(matchedAduan.tanggal)}
                </p>
              </div>
            </div>

            {/* Isi Aduan */}
            <div>
              <h3 className="text-xs font-semibold text-slate-500 mb-2">
                Saran / Masukan / Aduan Siswa
              </h3>
              <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 text-sm text-slate-800 leading-relaxed">
                {matchedAduan.isiAduan}
              </div>
            </div>

            {/* Lampiran if present */}
            {matchedAduan.lampiran && (
              <div>
                <h3 className="text-xs font-semibold text-slate-500 mb-2">Lampiran Bukti</h3>
                <div className="rounded-lg border border-slate-200 p-4 bg-white space-y-3">
                  <div className="flex items-center gap-2.5 text-sm text-slate-700">
                    <Paperclip className="w-4 h-4 text-navy-800 shrink-0" aria-hidden="true" />
                    <span className="font-medium">{matchedAduan.lampiran.fileName}</span>
                    <span className="text-xs text-slate-400 tabular-nums">
                      ({formatFileSize(matchedAduan.lampiran.fileSize)})
                    </span>
                  </div>
                  {matchedAduan.lampiran.previewDataUrl && (
                    <img
                      src={matchedAduan.lampiran.previewDataUrl}
                      alt={matchedAduan.lampiran.fileName}
                      className="max-h-60 rounded-lg border border-slate-200 object-contain"
                    />
                  )}
                </div>
              </div>
            )}

            {/* Official Admin Response */}
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-5 space-y-2">
              <h3 className="text-xs font-semibold text-emerald-900">
                Kalimat Saran / Tanggapan Resmi dari Admin Sekolah
              </h3>
              <p className="text-sm text-slate-800 leading-relaxed">
                {matchedAduan.kalimatSaran ||
                  'Aspirasi Anda telah diverifikasi dan masuk dalam agenda tindak lanjut sekolah.'}
              </p>
            </div>

            {/* Conditional Reason if Belum Dapat Dilakukan */}
            {matchedAduan.statusTindakLanjut === 'Belum Dapat Dilakukan' && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-5 flex items-start gap-3">
                <ShieldAlert className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1">
                  <h3 className="text-xs font-bold text-rose-900">
                    Alasan Belum Dapat Dilakukan
                  </h3>
                  <p className="text-sm text-rose-950 leading-relaxed">
                    {matchedAduan.alasanBelumDapatDilakukan || 'Keterangan belum diisi oleh Admin.'}
                  </p>
                </div>
              </div>
            )}

            {/* Footer Action */}
            <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <FileText className="w-4 h-4" aria-hidden="true" />
                <span>
                  Unduh salinan laporan lengkap beserta tanggapan resmi dalam format PDF.
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleDownloadPdf(matchedAduan)}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Download Laporan Aduan (PDF)</span>
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
