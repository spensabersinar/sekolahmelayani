export type KategoriAduan =
  | 'Pembelajaran'
  | 'Fasilitas'
  | 'Kegiatan Siswa'
  | 'Perundungan'
  | 'Lain-lain';

export type PeranPerundungan = 'Korban' | 'Saksi atau Teman';

export type StatusTindakLanjut =
  | 'Kami Mendengar'
  | 'Kami Melakukan'
  | 'Sedang Proses'
  | 'Belum Dapat Dilakukan';

export interface LampiranAduan {
  fileName: string;
  fileType: string;
  fileSize: number;
  previewDataUrl?: string; // Stored for images so preview & PDF work persistently
}

export interface AduanItem {
  id: string; // Primary Key: ADU-2026-0001
  tanggal: string; // ISO date string YYYY-MM-DD
  namaSiswa: string;
  kelas: string;
  kategori: KategoriAduan;
  peranPerundungan?: PeranPerundungan;
  isiAduan: string;
  lampiran?: LampiranAduan;
  isVerified: boolean;
  statusTindakLanjut: StatusTindakLanjut;
  kalimatSaran: string;
  alasanBelumDapatDilakukan: string;
  isPublished: boolean;
  updatedAt?: string;
}

export interface KemitraanItem {
  id: string;
  namaMitra: string;
  bidangKerjaSama: string;
  deskripsi: string;
  tanggal: string; // YYYY-MM-DD
  isPublished: boolean;
}

export interface InformasiItem {
  id: string;
  judul: string;
  kategori: string;
  ringkasan: string;
  isi: string;
  tanggal: string; // YYYY-MM-DD
  penulis: string;
  isPublished: boolean;
}

export type AdminRole = 'Super Admin' | 'Admin';

export interface AdminAccount {
  id: string;
  username: string;
  namaLengkap: string;
  password: string;
  role: AdminRole;
  isActive: boolean;
  createdAt: string;
}

export interface PageContentConfig {
  // Header & Footer
  brandTitle: string;
  navCtaLabel: string;
  footerText: string;

  // Halaman Informasi (Portal Publik)
  heroKicker: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImageUrl: string;
  heroImageCaption: string;
  sectionATitle: string;
  sectionASubtitle: string;
  sectionBTitle: string;
  sectionBSubtitle: string;
  sectionCTitle: string;
  sectionCSubtitle: string;

  // Halaman Formulir Aduan Siswa
  formKicker: string;
  formTitle: string;
  formDescription: string;
  formSubmitNote: string;

  // Halaman Cek Status Aduan
  statusKicker: string;
  statusTitle: string;
  statusDescription: string;
  statusPendingMessage: string;
}

export type ActiveMenu = 'informasi' | 'formulir' | 'cek-status' | 'admin';
export type AdminSubTab = 'aduan' | 'kemitraan' | 'informasi' | 'halaman' | 'akun';
