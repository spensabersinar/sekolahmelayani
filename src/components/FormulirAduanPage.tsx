import { ChangeEvent, FormEvent, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileText,
  Image as ImageIcon,
  Lock,
  Search,
  Send,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  AduanItem,
  KategoriAduan,
  LampiranAduan,
  PageContentConfig,
  PeranPerundungan,
} from '../types';
import { KATEGORI_LIST, KELAS_SMP_GROUPS } from '../data/initialData';
import { formatFileSize, formatTanggalIndonesia, peekNextAduanPrimaryKey } from '../utils/storage';
import { generateAduanPdf } from '../utils/pdfGenerator';

interface FormulirAduanPageProps {
  aduanList: AduanItem[];
  pageContent: PageContentConfig;
  onSubmitAduan: (payload: {
    namaSiswa: string;
    kelas: string;
    kategori: KategoriAduan;
    peranPerundungan?: PeranPerundungan;
    isiAduan: string;
    lampiran?: LampiranAduan;
  }) => AduanItem;
  onGoToCekStatus: (aduanId: string) => void;
  onNotify: (message: string, type?: 'success' | 'error') => void;
}

function readImageAsResizedDataUrl(file: File): Promise<string | undefined> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : undefined;
      if (!result) {
        resolve(undefined);
        return;
      }
      // Resize large images slightly so localStorage remains fast and reliable
      const img = new Image();
      img.onload = () => {
        const maxWidth = 960;
        if (img.width <= maxWidth) {
          resolve(result);
          return;
        }
        const scale = maxWidth / img.width;
        const canvas = document.createElement('canvas');
        canvas.width = maxWidth;
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => resolve(result);
      img.src = result;
    };
    reader.onerror = () => resolve(undefined);
    reader.readAsDataURL(file);
  });
}

export function FormulirAduanPage({
  aduanList,
  pageContent,
  onSubmitAduan,
  onGoToCekStatus,
  onNotify,
}: FormulirAduanPageProps) {
  const [namaSiswa, setNamaSiswa] = useState('');
  const [kelas, setKelas] = useState('');
  const [kategori, setKategori] = useState<KategoriAduan | ''>('');
  const [peranPerundungan, setPeranPerundungan] = useState<PeranPerundungan | ''>('');
  const [isiAduan, setIsiAduan] = useState('');
  const [lampiran, setLampiran] = useState<LampiranAduan | undefined>(undefined);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submittedAduan, setSubmittedAduan] = useState<AduanItem | null>(null);
  const [copied, setCopied] = useState(false);

  const previewNextPk = peekNextAduanPrimaryKey(aduanList);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isImage = file.type.startsWith('image/');
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');

    if (!isImage && !isPdf) {
      setErrors((prev) => ({
        ...prev,
        lampiran: 'Format file harus berupa gambar (JPG/PNG/WEBP) atau dokumen PDF.',
      }));
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        lampiran: 'Ukuran file maksimal 5 MB.',
      }));
      return;
    }

    setErrors((prev) => {
      const next = { ...prev };
      delete next.lampiran;
      return next;
    });

    let previewDataUrl: string | undefined;
    if (isImage) {
      previewDataUrl = await readImageAsResizedDataUrl(file);
    }

    setLampiran({
      fileName: file.name,
      fileType: file.type || (isPdf ? 'application/pdf' : 'image/jpeg'),
      fileSize: file.size,
      previewDataUrl,
    });
  };

  const validate = (): boolean => {
    const nextErrors: Record<string, string> = {};
    if (!namaSiswa.trim()) nextErrors.namaSiswa = 'Nama siswa wajib diisi.';
    if (!kelas.trim()) nextErrors.kelas = 'Pilih kelas Anda terlebih dahulu.';
    if (!kategori) nextErrors.kategori = 'Pilih salah satu kategori aduan.';
    if (kategori === 'Perundungan' && !peranPerundungan) {
      nextErrors.peranPerundungan = 'Pilih peran Anda: Sebagai Korban atau Saksi atau Teman.';
    }
    if (!isiAduan.trim() || isiAduan.trim().length < 10) {
      nextErrors.isiAduan = 'Tuliskan saran, masukan, atau aduan minimal 10 karakter.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validate() || !kategori) return;

    const created = onSubmitAduan({
      namaSiswa: namaSiswa.trim(),
      kelas: kelas.trim(),
      kategori,
      peranPerundungan:
        kategori === 'Perundungan' && peranPerundungan ? peranPerundungan : undefined,
      isiAduan: isiAduan.trim(),
      lampiran,
    });

    setSubmittedAduan(created);
    setCopied(false);
    setNamaSiswa('');
    setKelas('');
    setKategori('');
    setPeranPerundungan('');
    setIsiAduan('');
    setLampiran(undefined);
    setErrors({});
    onNotify(`Aduan berhasil dikirim dengan Nomor Registrasi ${created.id}.`, 'success');
  };

  const handleCopyId = async () => {
    if (!submittedAduan) return;
    try {
      await navigator.clipboard.writeText(submittedAduan.id);
      setCopied(true);
      onNotify(`Nomor Aduan ${submittedAduan.id} disalin ke papan klip.`, 'success');
      setTimeout(() => setCopied(false), 2500);
    } catch {
      onNotify('Silakan salin kode secara manual: ' + submittedAduan.id, 'error');
    }
  };

  const handleDownloadProof = () => {
    if (!submittedAduan) return;
    const res = generateAduanPdf(submittedAduan, { maskName: false });
    if (res.ok) {
      onNotify(`Bukti aduan ${submittedAduan.id} berhasil diunduh.`, 'success');
    } else {
      onNotify(res.error || 'Gagal mengunduh PDF.', 'error');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Title */}
      <div className="space-y-2 border-b border-slate-200 pb-6">
        <p className="text-xs font-semibold text-emerald-700 tracking-wide">
          {pageContent.formKicker}
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-navy-900">
          {pageContent.formTitle}
        </h1>
        <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
          {pageContent.formDescription}
        </p>
      </div>

      {/* Confirmation Box after successful submit */}
      {submittedAduan && (
        <section
          aria-live="polite"
          className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-6 sm:p-8 space-y-5"
        >
          <div className="flex items-start gap-3.5">
            <CheckCircle2 className="w-7 h-7 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1">
              <h2 className="font-display text-xl font-bold text-emerald-950">
                Aduan Anda Berhasil Diterima Sistem
              </h2>
              <p className="text-sm text-emerald-900">
                Simpan Nomor Aduan (Primary Key) di bawah ini untuk memantau verifikasi dan
                tanggapan resmi Admin di halaman Cek Status Aduan.
              </p>
            </div>
          </div>

          <div className="rounded-lg bg-white border border-emerald-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-slate-500">Nomor Aduan (Primary Key)</p>
              <p className="font-mono text-2xl font-bold text-navy-900 tabular-nums mt-0.5">
                {submittedAduan.id}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {submittedAduan.namaSiswa} · Kelas {submittedAduan.kelas} ·{' '}
                {submittedAduan.kategori}
                {submittedAduan.kategori === 'Perundungan' && submittedAduan.peranPerundungan
                  ? ` (${submittedAduan.peranPerundungan})`
                  : ''}{' '}
                · {formatTanggalIndonesia(submittedAduan.tanggal)}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleCopyId}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                    <span>Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-navy-800" aria-hidden="true" />
                    <span>Salin Nomor Aduan</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleDownloadProof}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Download Bukti Aduan (PDF)</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={() => onGoToCekStatus(submittedAduan.id)}
              className="inline-flex items-center gap-2 text-sm font-semibold text-navy-900 hover:underline cursor-pointer"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
              <span>Pantau Status Nomor Ini Sekarang</span>
            </button>

            <button
              type="button"
              onClick={() => setSubmittedAduan(null)}
              className="text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              Tutup Notifikasi
            </button>
          </div>
        </section>
      )}

      {/* Submission Form Card */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6"
      >
        {/* Auto Primary Key Read-only Box */}
        <div className="rounded-lg bg-slate-50 border border-slate-200 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Lock className="w-4 h-4 text-navy-800 shrink-0" aria-hidden="true" />
            <div>
              <p className="text-xs font-semibold text-slate-700">
                Nomor Aduan Otomatis (Primary Key Permanen)
              </p>
              <p className="text-xs text-slate-500">
                Dibuat berurutan oleh sistem saat formulir dikirim dan tidak dapat diubah.
              </p>
            </div>
          </div>
          <span className="font-mono text-sm font-bold text-navy-900 bg-white border border-slate-200 px-3 py-1.5 rounded-md tabular-nums self-start sm:self-center">
            {previewNextPk}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {/* Nama Siswa */}
          <div>
            <label htmlFor="namaSiswa" className="block text-sm font-semibold text-slate-800 mb-1.5">
              Nama Siswa <span className="text-rose-600">*</span>
            </label>
            <input
              id="namaSiswa"
              type="text"
              value={namaSiswa}
              onChange={(e) => setNamaSiswa(e.target.value)}
              placeholder="Contoh: Muhammad Rizky"
              className={`w-full px-3.5 py-2.5 rounded-lg border text-sm text-slate-900 bg-white focus:outline-2 focus:outline-navy-900 ${
                errors.namaSiswa ? 'border-rose-400' : 'border-slate-300'
              }`}
              required
            />
            {errors.namaSiswa && (
              <p className="mt-1.5 text-xs text-rose-600 font-medium">{errors.namaSiswa}</p>
            )}
          </div>

          {/* Kelas Dropdown (7, 8, 9 paralel A-I) */}
          <div>
            <label htmlFor="kelas" className="block text-sm font-semibold text-slate-800 mb-1.5">
              Kelas <span className="text-rose-600">*</span>
            </label>
            <select
              id="kelas"
              value={kelas}
              onChange={(e) => setKelas(e.target.value)}
              className={`w-full px-3.5 py-2.5 rounded-lg border text-sm text-slate-900 bg-white focus:outline-2 focus:outline-navy-900 ${
                errors.kelas ? 'border-rose-400' : 'border-slate-300'
              }`}
              required
            >
              <option value="">-- Pilih Kelas (7A - 9I) --</option>
              {KELAS_SMP_GROUPS.map((group) => (
                <optgroup key={group.label} label={group.label}>
                  {group.options.map((opt) => (
                    <option key={opt} value={opt}>
                      Kelas {opt}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
            {errors.kelas && (
              <p className="mt-1.5 text-xs text-rose-600 font-medium">{errors.kelas}</p>
            )}
          </div>
        </div>

        {/* Kategori Aduan */}
        <div>
          <label htmlFor="kategori" className="block text-sm font-semibold text-slate-800 mb-1.5">
            Kategori Aduan <span className="text-rose-600">*</span>
          </label>
          <select
            id="kategori"
            value={kategori}
            onChange={(e) => {
              const nextVal = e.target.value as KategoriAduan | '';
              setKategori(nextVal);
              if (nextVal !== 'Perundungan') {
                setPeranPerundungan('');
                setErrors((prev) => {
                  const next = { ...prev };
                  delete next.peranPerundungan;
                  return next;
                });
              }
            }}
            className={`w-full px-3.5 py-2.5 rounded-lg border text-sm text-slate-900 bg-white focus:outline-2 focus:outline-navy-900 ${
              errors.kategori ? 'border-rose-400' : 'border-slate-300'
            }`}
            required
          >
            <option value="">-- Pilih Kategori Aduan --</option>
            {KATEGORI_LIST.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          {errors.kategori && (
            <p className="mt-1.5 text-xs text-rose-600 font-medium">{errors.kategori}</p>
          )}
        </div>

        {/* Opsi Kondisional untuk Kategori Perundungan */}
        {kategori === 'Perundungan' && (
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 sm:p-5 space-y-3">
            <div>
              <p className="text-sm font-bold text-navy-900">
                Posisi Pelapor pada Aduan Perundungan <span className="text-rose-600">*</span>
              </p>
              <p className="text-xs text-slate-600 mt-0.5">
                Pilih apakah Anda melaporkan peristiwa ini sebagai korban langsung atau sebagai
                saksi / teman. Identitas Anda ditangani secara aman oleh Tim BK/TPPK.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(['Korban', 'Saksi atau Teman'] as PeranPerundungan[]).map((role) => {
                const active = peranPerundungan === role;
                return (
                  <label
                    key={role}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg border text-sm font-semibold cursor-pointer transition-colors ${
                      active
                        ? 'border-navy-900 bg-white text-navy-900 ring-1 ring-navy-900'
                        : 'border-slate-200 bg-white/80 text-slate-700 hover:bg-white'
                    }`}
                  >
                    <input
                      type="radio"
                      name="peranPerundungan"
                      value={role}
                      checked={active}
                      onChange={() => setPeranPerundungan(role)}
                      className="accent-navy-900 w-4 h-4 cursor-pointer"
                    />
                    <span>Sebagai {role}</span>
                  </label>
                );
              })}
            </div>

            {errors.peranPerundungan && (
              <p className="text-xs text-rose-600 font-semibold">{errors.peranPerundungan}</p>
            )}
          </div>
        )}

        {/* Saran / Masukan / Aduan */}
        <div>
          <label htmlFor="isiAduan" className="block text-sm font-semibold text-slate-800 mb-1.5">
            Saran / Masukan / Aduan <span className="text-rose-600">*</span>
          </label>
          <textarea
            id="isiAduan"
            rows={5}
            value={isiAduan}
            onChange={(e) => setIsiAduan(e.target.value)}
            placeholder="Jelaskan aspirasi, lokasi kejadian, kondisi yang dialami, serta harapan tindak lanjut secara sopan dan jelas..."
            className={`w-full px-3.5 py-2.5 rounded-lg border text-sm text-slate-900 bg-white focus:outline-2 focus:outline-navy-900 leading-relaxed ${
              errors.isiAduan ? 'border-rose-400' : 'border-slate-300'
            }`}
            required
          />
          <div className="mt-1.5 flex items-center justify-between text-xs text-slate-500">
            <span>
              {errors.isiAduan ? (
                <span className="text-rose-600 font-medium">{errors.isiAduan}</span>
              ) : (
                'Gunakan bahasa yang santun dan informasi yang akurat.'
              )}
            </span>
            <span className="tabular-nums">{isiAduan.length} karakter</span>
          </div>
        </div>

        {/* Lampiran Bukti Dokumen */}
        <div>
          <label className="block text-sm font-semibold text-slate-800 mb-1.5">
            Lampiran Bukti Dokumen <span className="text-slate-400 font-normal">(Opsional)</span>
          </label>

          {!lampiran ? (
            <label
              htmlFor="lampiranInput"
              className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 hover:border-navy-700 rounded-xl p-6 bg-slate-50/70 hover:bg-navy-50/40 transition-colors cursor-pointer text-center"
            >
              <Upload className="w-6 h-6 text-navy-800 mb-2" aria-hidden="true" />
              <span className="text-sm font-medium text-slate-800">
                Klik untuk mengunggah foto atau berkas PDF
              </span>
              <span className="text-xs text-slate-500 mt-1">
                Mendukung JPG, PNG, WEBP, atau PDF (Maksimal 5 MB)
              </span>
              <input
                id="lampiranInput"
                type="file"
                accept="image/*,.pdf,application/pdf"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {lampiran.previewDataUrl ? (
                    <ImageIcon className="w-5 h-5 text-emerald-700 shrink-0" aria-hidden="true" />
                  ) : (
                    <FileText className="w-5 h-5 text-navy-800 shrink-0" aria-hidden="true" />
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {lampiran.fileName}
                    </p>
                    <p className="text-xs text-slate-500 tabular-nums">
                      {formatFileSize(lampiran.fileSize)}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setLampiran(undefined)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-200 bg-white hover:bg-rose-50 text-rose-700 text-xs font-semibold cursor-pointer shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Hapus</span>
                </button>
              </div>

              {lampiran.previewDataUrl && (
                <div className="pt-2 border-t border-slate-200">
                  <p className="text-xs font-medium text-slate-600 mb-2">Pratinjau Gambar:</p>
                  <img
                    src={lampiran.previewDataUrl}
                    alt={`Pratinjau ${lampiran.fileName}`}
                    className="max-h-56 rounded-lg border border-slate-200 object-contain bg-white"
                  />
                </div>
              )}
            </div>
          )}

          {errors.lampiran && (
            <p className="mt-1.5 text-xs text-rose-600 font-medium">{errors.lampiran}</p>
          )}
        </div>

        <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-xs text-slate-500">{pageContent.formSubmitNote}</p>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            <span>Kirim Aduan</span>
          </button>
        </div>
      </form>
    </div>
  );
}
