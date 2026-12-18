import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Building2,
  ChevronDown,
  ChevronUp,
  Download,
  Eye,
  EyeOff,
  FileText,
  Filter,
  Handshake,
  Megaphone,
  MessageSquare,
  Paperclip,
  Search,
} from 'lucide-react';
import {
  ActiveMenu,
  AduanItem,
  InformasiItem,
  KemitraanItem,
  KategoriAduan,
  PageContentConfig,
  StatusTindakLanjut,
} from '../types';
import { KATEGORI_LIST, STATUS_LIST } from '../data/initialData';
import { formatTanggalIndonesia, maskStudentName } from '../utils/storage';
import { generateAduanPdf } from '../utils/pdfGenerator';
import { StatusBadge } from './StatusBadge';

interface InformasiPageProps {
  aduanList: AduanItem[];
  kemitraanList: KemitraanItem[];
  informasiList: InformasiItem[];
  pageContent: PageContentConfig;
  onNavigate: (menu: ActiveMenu) => void;
  onNotify: (message: string, type?: 'success' | 'error') => void;
}

export function InformasiPage({
  aduanList,
  kemitraanList,
  informasiList,
  pageContent,
  onNavigate,
  onNotify,
}: InformasiPageProps) {
  const [heroImgError, setHeroImgError] = useState(false);
  const [expandedInfoIds, setExpandedInfoIds] = useState<Record<string, boolean>>({});
  const [revealedNames, setRevealedNames] = useState<Record<string, boolean>>({});
  const [globalMaskNames, setGlobalMaskNames] = useState<boolean>(true);
  const [filterKategori, setFilterKategori] = useState<KategoriAduan | 'Semua'>('Semua');
  const [filterStatus, setFilterStatus] = useState<StatusTindakLanjut | 'Semua'>('Semua');
  const [previewImage, setPreviewImage] = useState<{ url: string; name: string } | null>(null);

  const publishedInformasi = useMemo(
    () =>
      informasiList
        .filter((item) => item.isPublished)
        .sort((a, b) => b.tanggal.localeCompare(a.tanggal)),
    [informasiList]
  );

  const publishedKemitraan = useMemo(
    () =>
      kemitraanList
        .filter((item) => item.isPublished)
        .sort((a, b) => b.tanggal.localeCompare(a.tanggal)),
    [kemitraanList]
  );

  const publishedAduan = useMemo(
    () =>
      aduanList
        .filter((item) => item.isVerified && item.isPublished)
        .sort((a, b) => b.tanggal.localeCompare(a.tanggal)),
    [aduanList]
  );

  const filteredPublishedAduan = useMemo(() => {
    return publishedAduan.filter((item) => {
      const matchKategori = filterKategori === 'Semua' || item.kategori === filterKategori;
      const matchStatus = filterStatus === 'Semua' || item.statusTindakLanjut === filterStatus;
      return matchKategori && matchStatus;
    });
  }, [publishedAduan, filterKategori, filterStatus]);

  const totalDitindaklanjuti = useMemo(
    () =>
      aduanList.filter(
        (item) =>
          item.isVerified &&
          (item.statusTindakLanjut === 'Kami Melakukan' || item.statusTindakLanjut === 'Sedang Proses')
      ).length,
    [aduanList]
  );

  const toggleInfoExpand = (id: string) => {
    setExpandedInfoIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleCardName = (id: string) => {
    setRevealedNames((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const isNameMaskedForCard = (id: string) => {
    if (revealedNames[id] !== undefined) {
      return !revealedNames[id];
    }
    return globalMaskNames;
  };

  const handleDownloadPdf = (aduan: AduanItem) => {
    const masked = isNameMaskedForCard(aduan.id);
    const result = generateAduanPdf(aduan, { maskName: masked });
    if (result.ok) {
      onNotify(`Laporan ${aduan.id} berhasil diunduh dalam format PDF.`, 'success');
    } else {
      onNotify(result.error || 'Gagal mengunduh PDF.', 'error');
    }
  };

  return (
    <div className="space-y-14 pb-16">
      {/* Hero Banner */}
      <section className="bg-navy-900 text-white border-b border-navy-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center space-y-5">
              <p className="text-xs font-semibold tracking-wider text-amber-300 uppercase">
                {pageContent.heroKicker}
              </p>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold leading-tight tracking-tight text-balance">
                {pageContent.heroTitle}
              </h1>
              <p className="text-base text-slate-200 leading-relaxed max-w-2xl">
                {pageContent.heroSubtitle}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('formulir')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-amber-400 hover:bg-amber-300 text-navy-950 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Kirim Aduan / Aspirasi</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('cek-status')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-white/25 bg-white/10 hover:bg-white/15 text-white font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Search className="w-4 h-4" aria-hidden="true" />
                  <span>Cek Status Aduan</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative h-64 sm:h-72 lg:h-full min-h-[260px] rounded-xl overflow-hidden border border-white/15 bg-navy-950">
                {!heroImgError && pageContent.heroImageUrl ? (
                  <img
                    src={pageContent.heroImageUrl}
                    alt="Suasana diskusi siswa di halaman sekolah yang asri dan modern"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-navy-800 to-navy-950">
                    <Building2 className="w-12 h-12 text-amber-300 mb-3" aria-hidden="true" />
                    <p className="font-display font-bold text-white text-lg">
                      {pageContent.brandTitle}
                    </p>
                    <p className="text-sm text-slate-300 mt-1">
                      Ruang dialog terbuka antara siswa, guru, dan manajemen sekolah
                    </p>
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-navy-950/85 via-navy-950/35 to-transparent flex items-end p-4">
                  <p className="text-xs font-medium text-slate-100">
                    {pageContent.heroImageCaption}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 4-Column Summary Strip below Hero */}
        <div className="bg-navy-950/60 border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <p className="text-xs text-slate-300">Total Aspirasi Tercatat</p>
              <p className="font-display text-2xl font-bold text-white tabular-nums mt-0.5">
                {aduanList.length}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-300">Sedang &amp; Telah Ditindaklanjuti</p>
              <p className="font-display text-2xl font-bold text-emerald-300 tabular-nums mt-0.5">
                {totalDitindaklanjuti}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-300">Mitra Kerja Sama Aktif</p>
              <p className="font-display text-2xl font-bold text-amber-300 tabular-nums mt-0.5">
                {publishedKemitraan.length}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-300">Pengumuman Sekolah Aktif</p>
              <p className="font-display text-2xl font-bold text-white tabular-nums mt-0.5">
                {publishedInformasi.length}
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Bagian A: Informasi Sekolah */}
        <section aria-labelledby="heading-info-sekolah">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-slate-200">
            <div>
              <p className="text-xs font-semibold text-emerald-700 tracking-wide">
                Bagian A · Informasi Resmi
              </p>
              <h2
                id="heading-info-sekolah"
                className="font-display text-2xl font-bold text-navy-900 mt-1 flex items-center gap-2.5"
              >
                <Megaphone className="w-6 h-6 text-navy-800 shrink-0" aria-hidden="true" />
                <span>{pageContent.sectionATitle}</span>
              </h2>
            </div>
            <p className="text-sm text-slate-600">{pageContent.sectionASubtitle}</p>
          </div>

          {publishedInformasi.length === 0 ? (
            <div className="mt-6 rounded-xl border border-slate-200 bg-white p-8 text-center">
              <p className="text-sm text-slate-600">
                Belum ada pengumuman sekolah yang dipublikasikan saat ini.
              </p>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
              {publishedInformasi.map((info) => {
                const isExpanded = !!expandedInfoIds[info.id];
                return (
                  <article
                    key={info.id}
                    className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between transition-shadow hover:shadow-sm"
                  >
                    <div>
                      <div className="flex items-center gap-2 text-xs text-slate-500 mb-2.5">
                        <span className="font-semibold text-navy-800">{info.kategori}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{formatTanggalIndonesia(info.tanggal)}</span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-slate-900 leading-snug">
                        {info.judul}
                      </h3>
                      <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                        {isExpanded ? info.isi : info.ringkasan}
                      </p>
                    </div>
                    <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                      <span className="text-xs text-slate-500 truncate">{info.penulis}</span>
                      <button
                        type="button"
                        onClick={() => toggleInfoExpand(info.id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-navy-800 hover:text-navy-950 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <span>{isExpanded ? 'Tutup' : 'Baca Lengkap'}</span>
                        {isExpanded ? (
                          <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Bagian B: Kemitraan Sekolah */}
        <section aria-labelledby="heading-kemitraan">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-slate-200">
            <div>
              <p className="text-xs font-semibold text-emerald-700 tracking-wide">
                Bagian B · Jejaring Kolaborasi
              </p>
              <h2
                id="heading-kemitraan"
                className="font-display text-2xl font-bold text-navy-900 mt-1 flex items-center gap-2.5"
              >
                <Handshake className="w-6 h-6 text-navy-800 shrink-0" aria-hidden="true" />
                <span>{pageContent.sectionBTitle}</span>
              </h2>
            </div>
            <p className="text-sm text-slate-600">{pageContent.sectionBSubtitle}</p>
          </div>

          {publishedKemitraan.length === 0 ? (
            <div className="mt-6 rounded-xl border border-slate-200 bg-white p-8 text-center">
              <p className="text-sm text-slate-600">
                Belum ada data kemitraan sekolah yang dipublikasikan.
              </p>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {publishedKemitraan.map((mitra) => (
                <article
                  key={mitra.id}
                  className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-2">
                      <span className="font-mono tabular-nums text-slate-500">{mitra.id}</span>
                      <span className="tabular-nums">{formatTanggalIndonesia(mitra.tanggal)}</span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-navy-900 leading-snug">
                      {mitra.namaMitra}
                    </h3>
                    <p className="mt-1 text-sm font-medium text-emerald-800">
                      {mitra.bidangKerjaSama}
                    </p>
                    <p className="mt-3 text-sm text-slate-600 leading-relaxed">{mitra.deskripsi}</p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Bagian C: Aduan Siswa yang Dipublish */}
        <section aria-labelledby="heading-aduan-publik">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-slate-200">
            <div>
              <p className="text-xs font-semibold text-emerald-700 tracking-wide">
                Bagian C · Transparansi Aspirasi
              </p>
              <h2
                id="heading-aduan-publik"
                className="font-display text-2xl font-bold text-navy-900 mt-1 flex items-center gap-2.5"
              >
                <MessageSquare className="w-6 h-6 text-navy-800 shrink-0" aria-hidden="true" />
                <span>{pageContent.sectionCTitle}</span>
              </h2>
              <p className="text-sm text-slate-600 mt-1">{pageContent.sectionCSubtitle}</p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setGlobalMaskNames((prev) => !prev);
                  setRevealedNames({});
                }}
                className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer whitespace-nowrap"
              >
                {globalMaskNames ? (
                  <>
                    <Eye className="w-3.5 h-3.5 text-navy-800" aria-hidden="true" />
                    <span>Tampilkan Semua Nama</span>
                  </>
                ) : (
                  <>
                    <EyeOff className="w-3.5 h-3.5 text-slate-600" aria-hidden="true" />
                    <span>Samarkan Semua Nama</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Filter Toolbar */}
          <div className="mt-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl p-3.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 shrink-0">
              <Filter className="w-4 h-4 text-navy-800" aria-hidden="true" />
              <span>Filter Aspirasi Publik:</span>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={filterKategori}
                onChange={(e) => setFilterKategori(e.target.value as KategoriAduan | 'Semua')}
                aria-label="Filter berdasarkan kategori aduan"
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-medium text-slate-800 focus:outline-2 focus:outline-navy-900"
              >
                <option value="Semua">Semua Kategori</option>
                {KATEGORI_LIST.map((kat) => (
                  <option key={kat} value={kat}>
                    {kat}
                  </option>
                ))}
              </select>

              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as StatusTindakLanjut | 'Semua')}
                aria-label="Filter berdasarkan status tindak lanjut"
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-medium text-slate-800 focus:outline-2 focus:outline-navy-900"
              >
                <option value="Semua">Semua Status</option>
                {STATUS_LIST.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>

              {(filterKategori !== 'Semua' || filterStatus !== 'Semua') && (
                <button
                  type="button"
                  onClick={() => {
                    setFilterKategori('Semua');
                    setFilterStatus('Semua');
                  }}
                  className="px-3 py-1.5 text-xs font-medium text-navy-800 hover:underline cursor-pointer"
                >
                  Reset Filter
                </button>
              )}
            </div>
          </div>

          {filteredPublishedAduan.length === 0 ? (
            <div className="mt-6 rounded-xl border border-slate-200 bg-white p-10 text-center">
              <p className="text-sm font-medium text-slate-700">
                Tidak ada aduan terverifikasi &amp; dipublish yang cocok dengan filter saat ini.
              </p>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
              {filteredPublishedAduan.map((aduan) => {
                const isMasked = isNameMaskedForCard(aduan.id);
                const shownName = isMasked ? maskStudentName(aduan.namaSiswa) : aduan.namaSiswa;

                return (
                  <article
                    key={aduan.id}
                    className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between gap-5"
                  >
                    <div className="space-y-4">
                      {/* Card Header */}
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                            <span className="font-mono font-semibold text-navy-900 tabular-nums">
                              {aduan.id}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">
                              {formatTanggalIndonesia(aduan.tanggal)}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-medium text-slate-700">
                              {aduan.kategori}
                              {aduan.kategori === 'Perundungan' && aduan.peranPerundungan
                                ? ` (${aduan.peranPerundungan})`
                                : ''}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-slate-800 font-medium">
                            <span>{shownName}</span>
                            <span className="text-slate-400" aria-hidden="true">
                              ·
                            </span>
                            <span className="text-slate-600">{aduan.kelas}</span>
                            <button
                              type="button"
                              onClick={() => toggleCardName(aduan.id)}
                              className="text-xs text-navy-700 hover:text-navy-950 underline underline-offset-2 cursor-pointer ml-1"
                              title={isMasked ? 'Tampilkan nama lengkap' : 'Samarkan nama'}
                            >
                              {isMasked ? 'Tampilkan penuh' : 'Samarkan'}
                            </button>
                          </div>
                        </div>

                        <StatusBadge status={aduan.statusTindakLanjut} size="sm" />
                      </div>

                      {/* Isi Aduan */}
                      <div>
                        <p className="text-xs font-semibold text-slate-500 mb-1">Isi Aduan Siswa</p>
                        <p className="text-sm text-slate-800 leading-relaxed">{aduan.isiAduan}</p>
                      </div>

                      {/* Attachment indicator */}
                      {aduan.lampiran && (
                        <div className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg bg-slate-50 border border-slate-200/80 text-xs text-slate-600">
                          <div className="flex items-center gap-2 min-w-0">
                            <Paperclip className="w-3.5 h-3.5 text-slate-500 shrink-0" aria-hidden="true" />
                            <span className="truncate">{aduan.lampiran.fileName}</span>
                          </div>
                          {aduan.lampiran.previewDataUrl && (
                            <button
                              type="button"
                              onClick={() =>
                                setPreviewImage({
                                  url: aduan.lampiran!.previewDataUrl!,
                                  name: aduan.lampiran!.fileName,
                                })
                              }
                              className="text-navy-800 font-semibold hover:underline shrink-0 cursor-pointer"
                            >
                              Lihat Foto
                            </button>
                          )}
                        </div>
                      )}

                      {/* Kalimat Saran Admin */}
                      <div className="pt-3 border-t border-slate-100 space-y-2">
                        <p className="text-xs font-semibold text-emerald-800">
                          Tanggapan &amp; Kalimat Saran Resmi Sekolah
                        </p>
                        <p className="text-sm text-slate-700 leading-relaxed">
                          {aduan.kalimatSaran || 'Aduan telah diverifikasi dan dicatat oleh pihak sekolah.'}
                        </p>

                        {/* Alasan wajib tampil jika status Belum Dapat Dilakukan */}
                        {aduan.statusTindakLanjut === 'Belum Dapat Dilakukan' &&
                          aduan.alasanBelumDapatDilakukan && (
                            <div className="mt-2 rounded-lg bg-rose-50 border border-rose-200 p-3">
                              <p className="text-xs font-semibold text-rose-800">
                                Alasan Belum Dapat Dilakukan
                              </p>
                              <p className="text-xs text-rose-900 mt-1 leading-relaxed">
                                {aduan.alasanBelumDapatDilakukan}
                              </p>
                            </div>
                          )}
                      </div>
                    </div>

                    {/* Card Footer Action */}
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                      <span className="text-xs text-slate-500 flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Laporan Resmi PDF</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDownloadPdf(aduan)}
                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Download PDF</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Image Preview Lightbox */}
      {previewImage && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4"
          onClick={() => setPreviewImage(null)}
        >
          <div
            className="bg-white rounded-xl max-w-2xl w-full overflow-hidden border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-900 truncate">{previewImage.name}</p>
              <button
                type="button"
                onClick={() => setPreviewImage(null)}
                className="text-xs font-semibold text-slate-600 hover:text-slate-900 px-2 py-1 cursor-pointer"
              >
                Tutup
              </button>
            </div>
            <div className="p-4 bg-slate-100 flex justify-center">
              <img
                src={previewImage.url}
                alt={previewImage.name}
                referrerPolicy="no-referrer"
                className="max-h-[70vh] object-contain rounded"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
