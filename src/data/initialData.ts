import {
  AdminAccount,
  AduanItem,
  InformasiItem,
  KemitraanItem,
  KategoriAduan,
  PageContentConfig,
  StatusTindakLanjut,
} from '../types';

export const KATEGORI_LIST: KategoriAduan[] = [
  'Pembelajaran',
  'Fasilitas',
  'Kegiatan Siswa',
  'Perundungan',
  'Lain-lain',
];

export const KELAS_SMP_GROUPS: { label: string; options: string[] }[] = [
  {
    label: 'Kelas 7',
    options: ['7A', '7B', '7C', '7D', '7E', '7F', '7G', '7H', '7I'],
  },
  {
    label: 'Kelas 8',
    options: ['8A', '8B', '8C', '8D', '8E', '8F', '8G', '8H', '8I'],
  },
  {
    label: 'Kelas 9',
    options: ['9A', '9B', '9C', '9D', '9E', '9F', '9G', '9H', '9I'],
  },
];

export const STATUS_LIST: StatusTindakLanjut[] = [
  'Kami Mendengar',
  'Kami Melakukan',
  'Sedang Proses',
  'Belum Dapat Dilakukan',
];

export const INITIAL_ADUAN: AduanItem[] = [
  {
    id: 'ADU-2026-0001',
    tanggal: '2026-11-18',
    namaSiswa: 'Raka Pratama',
    kelas: '8B',
    kategori: 'Fasilitas',
    isiAduan:
      'Pendingin ruangan (AC) di ruang kelas 8B bagian belakang kurang dingin dan proyektor LCD sering berkedip saat jam pelajaran siang, sehingga mengganggu konsentrasi belajar.',
    lampiran: {
      fileName: 'foto_proyektor_8b.jpg',
      fileType: 'image/jpeg',
      fileSize: 245760,
    },
    isVerified: true,
    statusTindakLanjut: 'Kami Melakukan',
    kalimatSaran:
      'Terima kasih atas laporan yang konstruktif. Tim Sarana dan Prasarana telah membersihkan filter AC serta mengganti kabel HDMI dan lampu proyektor pada 20 November 2026. Mohon perwakilan kelas melapor ke piket sarpras jika kendala muncul kembali.',
    alasanBelumDapatDilakukan: '',
    isPublished: true,
    updatedAt: '2026-11-21',
  },
  {
    id: 'ADU-2026-0002',
    tanggal: '2026-11-25',
    namaSiswa: 'Nadia Kusuma Wardani',
    kelas: '9A',
    kategori: 'Pembelajaran',
    isiAduan:
      'Kami berharap sekolah dapat menyediakan sesi klinik belajar tambahan sepulang sekolah untuk pendalaman materi literasi dan penalaran matematika menjelang ujian akhir jenjang SMP.',
    isVerified: true,
    statusTindakLanjut: 'Sedang Proses',
    kalimatSaran:
      'Aspirasi sangat relevan dengan kebutuhan siswa kelas 9. Bidang Kurikulum bersama MGMP sekolah sedang menyusun jadwal klinik belajar dua kali sepekan yang akan dimulai awal semester mendatang.',
    alasanBelumDapatDilakukan: '',
    isPublished: true,
    updatedAt: '2026-11-28',
  },
  {
    id: 'ADU-2026-0003',
    tanggal: '2026-12-02',
    namaSiswa: 'Dimas Arya Saputra',
    kelas: '7D',
    kategori: 'Kegiatan Siswa',
    isiAduan:
      'Mengusulkan penyelenggaraan Pekan Literasi dan Ekspo Karya Siswa antar kelas setelah penilaian akhir semester agar ruang ekspresi seni, esai, dan inovasi teknologi siswa semakin hidup.',
    isVerified: true,
    statusTindakLanjut: 'Kami Mendengar',
    kalimatSaran:
      'Gagasan yang sangat positif untuk menumbuhkan budaya literasi dan kreativitas. Usulan ini telah dicatat oleh Wakil Kepala Bidang Kesiswaan untuk dibahas dalam rapat koordinasi program OSIS dan MPK bulan ini.',
    alasanBelumDapatDilakukan: '',
    isPublished: true,
    updatedAt: '2026-12-04',
  },
  {
    id: 'ADU-2026-0004',
    tanggal: '2026-12-06',
    namaSiswa: 'Alya Putri Maharani',
    kelas: '8F',
    kategori: 'Fasilitas',
    isiAduan:
      'Mohon pertimbangan pemasangan mesin penjual otomatis (vending machine) minuman kemasan botol di selasar lantai 2 agar siswa lebih mudah membeli minuman saat pergantian jam.',
    isVerified: true,
    statusTindakLanjut: 'Belum Dapat Dilakukan',
    kalimatSaran:
      'Kami mengapresiasi masukan terkait kemudahan akses minuman bagi siswa. Sebagai solusi sehat dan ramah lingkungan, sekolah mengoptimalkan stasiun isi ulang air minum gratis di setiap lantai serta mempercepat layanan antrean di Koperasi Siswa.',
    alasanBelumDapatDilakukan:
      'Sekolah saat ini menerapkan program Adiwiyata pengurangan sampah plastik sekali pakai serta kebijakan kantin sehat tanpa minuman berpemanis berlebih dalam kemasan botol plastik.',
    isPublished: true,
    updatedAt: '2026-12-08',
  },
  {
    id: 'ADU-2026-0005',
    tanggal: '2026-12-10',
    namaSiswa: 'Bima Satrio Nugroho',
    kelas: '8C',
    kategori: 'Perundungan',
    peranPerundungan: 'Saksi atau Teman',
    isiAduan:
      'Saya melihat teman sekelas beberapa kali mendapat ejekan berulang di area koridor belakang saat jam istirahat sehingga terlihat murung dan enggan keluar kelas. Mohon pendampingan dan mediasi dari Guru BK.',
    isVerified: true,
    statusTindakLanjut: 'Sedang Proses',
    kalimatSaran:
      'Terima kasih atas kepedulian dan keberanian Anda melapor sebagai saksi/teman. Laporan telah ditangani secara rahasia oleh Tim Pencegahan dan Penanganan Kekerasan (TPPK) serta Guru BK untuk pendampingan siswa terkait.',
    alasanBelumDapatDilakukan: '',
    isPublished: false,
    updatedAt: '2026-12-12',
  },
  {
    id: 'ADU-2026-0006',
    tanggal: '2026-12-15',
    namaSiswa: 'Siti Rahma Azzahra',
    kelas: '7A',
    kategori: 'Lain-lain',
    isiAduan:
      'Apakah jam layanan baca dan peminjaman di perpustakaan sekolah dapat diperpanjang hingga pukul 16.30 WIB pada hari Senin sampai Kamis bagi siswa yang menunggu jemputan atau mengerjakan tugas kelompok?',
    lampiran: {
      fileName: 'jadwal_kunjungan_perpus.pdf',
      fileType: 'application/pdf',
      fileSize: 184320,
    },
    isVerified: false,
    statusTindakLanjut: 'Kami Mendengar',
    kalimatSaran: '',
    alasanBelumDapatDilakukan: '',
    isPublished: false,
  },
];

export const INITIAL_KEMITRAAN: KemitraanItem[] = [
  {
    id: 'MIT-2026-001',
    namaMitra: 'Politeknik Negeri & Lab STEM Nusantara',
    bidangKerjaSama: 'Riset Terapan & Ekstrakurikuler Robotika',
    deskripsi:
      'Pendampingan praktikum mikrokontroler, pelatihan karya ilmiah remaja, serta akses kunjungan laboratorium rekayasa bagi siswa kelas X dan XI.',
    tanggal: '2026-09-14',
    isPublished: true,
  },
  {
    id: 'MIT-2026-002',
    namaMitra: 'Puskesmas Melati & Dinas Kesehatan Kota',
    bidangKerjaSama: 'Sekolah Sehat, Gizi & Konseling Remaja',
    deskripsi:
      'Pemeriksaan kesehatan berkala, edukasi kesehatan mental remaja bersama psikolog klinis, serta pendampingan kader Usaha Kesehatan Sekolah (UKS).',
    tanggal: '2026-10-03',
    isPublished: true,
  },
  {
    id: 'MIT-2026-003',
    namaMitra: 'Perpustakaan Daerah & Komunitas Baca Cendekia',
    bidangKerjaSama: 'Gerakan Literasi Digital & Kurasi Koleksi',
    deskripsi:
      'Integrasi akses ribuan e-book akademik, lokakarya penulisan esai ilmiah, dan rotasi 400 judul buku bacaan baru setiap semester.',
    tanggal: '2026-11-08',
    isPublished: true,
  },
  {
    id: 'MIT-2026-004',
    namaMitra: 'Unit Edukasi Bank Pembangunan Daerah',
    bidangKerjaSama: 'Literasi Keuangan & Tabungan Pelajar',
    deskripsi:
      'Program pembiasaan menabung nontunai untuk koperasi siswa dan seminar pengelolaan keuangan pelajar (masih tahap finalisasi MoU).',
    tanggal: '2026-12-11',
    isPublished: false,
  },
];

export const INITIAL_INFORMASI: InformasiItem[] = [
  {
    id: 'INF-2026-001',
    judul: 'Pembukaan Kanal Aspirasi Siswa Terpadu & Transparansi Tindak Lanjut',
    kategori: 'Layanan Sekolah',
    ringkasan:
      'Setiap masukan siswa kini tercatat dengan nomor registrasi unik dan dapat dipantau secara real-time melalui portal resmi sekolah.',
    isi: 'Dalam rangka mewujudkan budaya Sekolah Melayani yang partisipatif, seluruh siswa dapat menyampaikan saran, masukan pembelajaran, fasilitas, maupun kegiatan melalui Formulir Aduan Siswa. Setiap laporan akan diverifikasi maksimal 2x24 jam kerja dan disertai tanggapan resmi dari tim terkait.',
    tanggal: '2026-11-15',
    penulis: 'Wakil Kepala Sekolah Bidang Kesiswaan',
    isPublished: true,
  },
  {
    id: 'INF-2026-002',
    judul: 'Pemeliharaan Rutin Proyektor Kelas & Penambahan Stasiun Air Minum Gratis',
    kategori: 'Sarana Prasarana',
    ringkasan:
      'Tindak lanjut langsung atas aspirasi siswa terkait kenyamanan ruang belajar dan pengurangan plastik sekali pakai di lingkungan sekolah.',
    isi: 'Tim Sarana Prasarana telah menyelesaikan pengecekan 24 unit proyektor kelas serta menambah 3 titik dispenser air minum siap konsumsi (reverse osmosis) di gedung timur, barat, dan area olahraga. Siswa diimbau membawa botol minum isi ulang (tumbler) setiap hari.',
    tanggal: '2026-12-01',
    penulis: 'Tim Sarana & Prasarana',
    isPublished: true,
  },
  {
    id: 'INF-2026-003',
    judul: 'Jadwal Pendaftaran Klinik Belajar Persiapan Asesmen & Seleksi PTN',
    kategori: 'Kurikulum',
    ringkasan:
      'Program pendampingan akademik terbuka untuk seluruh siswa kelas XII mulai awal bulan Januari.',
    isi: 'Menjawab aspirasi siswa kelas XII, Bidang Kurikulum membuka pendaftaran kelompok belajar terarah untuk mata uji literasi bahasa, penalaran matematika, dan bimbingan pemilihan jurusan bersama guru BK. Pendaftaran dilakukan melalui wali kelas masing-masing.',
    tanggal: '2026-12-12',
    penulis: 'Bidang Kurikulum & Bimbingan Konseling',
    isPublished: true,
  },
  {
    id: 'INF-2026-004',
    judul: 'Draf Pedoman Tata Tertib Pekan Karya Siswa Semester Genap',
    kategori: 'Kesiswaan',
    ringkasan:
      'Konsep awal kegiatan Pekan Literasi dan Ekspo Karya yang sedang ditinjau bersama pengurus OSIS.',
    isi: 'Dokumen pedoman kegiatan ini masih bersifat draf internal dan akan dipublikasikan setelah rapat finalisasi bersama seluruh pembina ekstrakurikuler.',
    tanggal: '2026-12-16',
    penulis: 'Pembina OSIS',
    isPublished: false,
  },
];

export const INITIAL_ADMINS: AdminAccount[] = [
  {
    id: 'ADM-001',
    username: 'superadmin',
    namaLengkap: 'Super Admin Sekolah Melayani',
    password: 'spensa1967',
    role: 'Super Admin',
    isActive: true,
    createdAt: '2026-11-01',
  },
];

export const DEFAULT_PAGE_CONTENT: PageContentConfig = {
  brandTitle: 'Sekolah Melayani',
  navCtaLabel: 'Sampaikan Aspirasi',
  footerText: 'Suara Siswa Didengar dan Ditindaklanjuti dalam Sekolah Melayani',

  heroKicker: 'Layanan Aspirasi & Keterbukaan Informasi Sekolah',
  heroTitle: 'Suara Siswa Didengar dan Ditindaklanjuti dalam Sekolah Melayani',
  heroSubtitle:
    'Wadah resmi bagi seluruh peserta didik untuk menyampaikan saran, kritik membangun, dan aspirasi sekolah secara aman, terverifikasi, serta dapat dipantau tindak lanjutnya hingga tuntas.',
  heroImageUrl: '/src/assets/images/hero_sekolah_melayani_1797564625231.jpg',
  heroImageCaption:
    'Setiap aspirasi memperoleh Nomor Registrasi unik untuk pemantauan transparan.',

  sectionATitle: 'Informasi & Pengumuman Sekolah',
  sectionASubtitle:
    'Pembaruan kebijakan, agenda kurikulum, dan tindak lanjut fasilitas dari Admin Sekolah.',
  sectionBTitle: 'Kemitraan Sekolah',
  sectionBSubtitle:
    'Daftar lembaga mitra yang berkolaborasi mendukung layanan pendidikan dan pengembangan siswa.',
  sectionCTitle: 'Aduan Siswa yang Dipublish',
  sectionCSubtitle:
    'Laporan aspirasi siswa yang telah diverifikasi dan dipublikasikan secara transparan.',

  formKicker: 'Kanal Penyampaian Aspirasi Resmi',
  formTitle: 'Formulir Aduan & Masukan Siswa',
  formDescription:
    'Sampaikan saran, pengaduan fasilitas, masukan pembelajaran, maupun usulan kegiatan siswa. Sistem akan menerbitkan Nomor Aduan unik secara otomatis sebagai bukti dan kunci pelacakan.',
  formSubmitNote:
    'Data tersimpan di sistem sekolah dan ditinjau oleh Admin sebelum ditanggapi.',

  statusKicker: 'Penerimaan Pesan & Tindak Lanjut Resmi',
  statusTitle: 'Cek Status Aduan Siswa',
  statusDescription:
    'Masukkan Nomor Aduan (Primary Key) yang Anda peroleh saat pengiriman untuk membaca status tindak lanjut serta tanggapan resmi dari pihak sekolah.',
  statusPendingMessage:
    'Menunggu Verifikasi Admin — Pesan tanggapan belum tersedia.',
};
