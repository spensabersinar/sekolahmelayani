import { ChangeEvent, FormEvent, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Database,
  Download,
  Edit3,
  Eye,
  EyeOff,
  FileEdit,
  Handshake,
  KeyRound,
  Lock,
  LogOut,
  Megaphone,
  Paperclip,
  Plus,
  RotateCcw,
  Save,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  AdminAccount,
  AdminRole,
  AdminSubTab,
  AduanItem,
  InformasiItem,
  KemitraanItem,
  KategoriAduan,
  PageContentConfig,
  PeranPerundungan,
  StatusTindakLanjut,
} from '../types';
import {
  DEFAULT_PAGE_CONTENT,
  KATEGORI_LIST,
  KELAS_SMP_GROUPS,
  STATUS_LIST,
} from '../data/initialData';
import { formatFileSize, formatTanggalIndonesia } from '../utils/storage';
import { generateAduanPdf } from '../utils/pdfGenerator';
import { StatusBadge } from './StatusBadge';

interface AdminPanelPageProps {
  currentAdmin: AdminAccount | null;
  adminAccounts: AdminAccount[];
  onLogin: (username: string, password: string) => { ok: boolean; error?: string };
  onLogout: () => void;
  aduanList: AduanItem[];
  kemitraanList: KemitraanItem[];
  informasiList: InformasiItem[];
  pageContent: PageContentConfig;
  onUpdateAduan: (updated: AduanItem) => void;
  onDeleteAduan: (id: string) => void;
  onUpsertKemitraan: (item: KemitraanItem) => void;
  onDeleteKemitraan: (id: string) => void;
  onUpsertInformasi: (item: InformasiItem) => void;
  onDeleteInformasi: (id: string) => void;
  onUpdatePageContent: (config: PageContentConfig) => void;
  onUpsertAdminAccount: (account: AdminAccount) => void;
  onDeleteAdminAccount: (id: string) => void;
  onResetDatabases: () => void;
  onNotify: (message: string, type?: 'success' | 'error') => void;
}

export function AdminPanelPage({
  currentAdmin,
  adminAccounts,
  onLogin,
  onLogout,
  aduanList,
  kemitraanList,
  informasiList,
  pageContent,
  onUpdateAduan,
  onDeleteAduan,
  onUpsertKemitraan,
  onDeleteKemitraan,
  onUpsertInformasi,
  onDeleteInformasi,
  onUpdatePageContent,
  onUpsertAdminAccount,
  onDeleteAdminAccount,
  onResetDatabases,
  onNotify,
}: AdminPanelPageProps) {
  // Login Gate State
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginError, setLoginError] = useState('');

  const [activeSubTab, setActiveSubTab] = useState<AdminSubTab>('aduan');

  // Sub-Tab A Filters
  const [searchAduan, setSearchAduan] = useState('');
  const [filterKategori, setFilterKategori] = useState<KategoriAduan | 'Semua'>('Semua');
  const [filterStatus, setFilterStatus] = useState<StatusTindakLanjut | 'Semua'>('Semua');

  // Modal State for Aduan Edit, Verification & Follow-Up
  const [editingAduan, setEditingAduan] = useState<AduanItem | null>(null);
  const [formNama, setFormNama] = useState('');
  const [formKelas, setFormKelas] = useState('');
  const [formKategori, setFormKategori] = useState<KategoriAduan>('Pembelajaran');
  const [formPeran, setFormPeran] = useState<PeranPerundungan | ''>('');
  const [formIsiAduan, setFormIsiAduan] = useState('');
  const [formVerified, setFormVerified] = useState(false);
  const [formStatus, setFormStatus] = useState<StatusTindakLanjut>('Kami Mendengar');
  const [formSaran, setFormSaran] = useState('');
  const [formAlasan, setFormAlasan] = useState('');
  const [formPublished, setFormPublished] = useState(false);
  const [modalError, setModalError] = useState('');

  // Modal State for Kemitraan
  const [editingMitra, setEditingMitra] = useState<KemitraanItem | null>(null);
  const [isMitraModalOpen, setIsMitraModalOpen] = useState(false);
  const [mitraNama, setMitraNama] = useState('');
  const [mitraBidang, setMitraBidang] = useState('');
  const [mitraDeskripsi, setMitraDeskripsi] = useState('');
  const [mitraTanggal, setMitraTanggal] = useState('');
  const [mitraPublished, setMitraPublished] = useState(true);
  const [mitraError, setMitraError] = useState('');

  // Modal State for Informasi Sekolah
  const [editingInfo, setEditingInfo] = useState<InformasiItem | null>(null);
  const [isInfoModalOpen, setIsInfoModalOpen] = useState(false);
  const [infoJudul, setInfoJudul] = useState('');
  const [infoKategori, setInfoKategori] = useState('');
  const [infoRingkasan, setInfoRingkasan] = useState('');
  const [infoIsi, setInfoIsi] = useState('');
  const [infoTanggal, setInfoTanggal] = useState('');
  const [infoPenulis, setInfoPenulis] = useState('');
  const [infoPublished, setInfoPublished] = useState(true);
  const [infoError, setInfoError] = useState('');

  // Sub-Tab D: Page Content Editor Draft
  const [draftPageContent, setDraftPageContent] = useState<PageContentConfig>(pageContent);

  // Sub-Tab E: Own Password & Profile Update
  const [myNama, setMyNama] = useState(currentAdmin?.namaLengkap || '');
  const [myUsername, setMyUsername] = useState(currentAdmin?.username || '');
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');

  // Sub-Tab E: Admin Account Modal (Super Admin Only)
  const [editingAccount, setEditingAccount] = useState<AdminAccount | null>(null);
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [accNama, setAccNama] = useState('');
  const [accUsername, setAccUsername] = useState('');
  const [accPassword, setAccPassword] = useState('');
  const [accRole, setAccRole] = useState<AdminRole>('Admin');
  const [accActive, setAccActive] = useState(true);
  const [accError, setAccError] = useState('');

  // Confirm Dialog State (Delete or Reset)
  const [confirmAction, setConfirmAction] = useState<{
    title: string;
    description: string;
    confirmLabel: string;
    onConfirm: () => void;
  } | null>(null);

  const filteredAduan = useMemo(() => {
    const q = searchAduan.trim().toLowerCase();
    return aduanList.filter((item) => {
      const matchKat = filterKategori === 'Semua' || item.kategori === filterKategori;
      const matchStat = filterStatus === 'Semua' || item.statusTindakLanjut === filterStatus;
      const matchQuery =
        !q ||
        item.id.toLowerCase().includes(q) ||
        item.namaSiswa.toLowerCase().includes(q) ||
        item.kelas.toLowerCase().includes(q) ||
        item.isiAduan.toLowerCase().includes(q);
      return matchKat && matchStat && matchQuery;
    });
  }, [aduanList, searchAduan, filterKategori, filterStatus]);

  const handleLoginSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!loginPassword.trim()) {
      setLoginError('Kata sandi wajib diisi.');
      return;
    }
    const result = onLogin(loginUsername, loginPassword);
    if (result.ok) {
      setLoginError('');
      setLoginUsername('');
      setLoginPassword('');
      setDraftPageContent(pageContent);
    } else {
      setLoginError(result.error || 'Username atau kata sandi tidak sesuai.');
    }
  };

  // --- Aduan Modal Handlers ---
  const openAduanModal = (aduan: AduanItem) => {
    setEditingAduan(aduan);
    setFormNama(aduan.namaSiswa);
    setFormKelas(aduan.kelas);
    setFormKategori(aduan.kategori);
    setFormPeran(aduan.peranPerundungan || '');
    setFormIsiAduan(aduan.isiAduan);
    setFormVerified(aduan.isVerified);
    setFormStatus(aduan.statusTindakLanjut);
    setFormSaran(aduan.kalimatSaran);
    setFormAlasan(aduan.alasanBelumDapatDilakukan);
    setFormPublished(aduan.isPublished);
    setModalError('');
  };

  const handleSaveAduanModal = (e: FormEvent) => {
    e.preventDefault();
    if (!editingAduan) return;

    if (!formNama.trim() || !formKelas.trim() || !formIsiAduan.trim()) {
      setModalError('Nama siswa, kelas, dan isi aduan tidak boleh kosong.');
      return;
    }

    if (formKategori === 'Perundungan' && !formPeran) {
      setModalError('Untuk kategori Perundungan, pilih posisi pelapor (Korban atau Saksi/Teman).');
      return;
    }

    if (formStatus === 'Belum Dapat Dilakukan' && !formAlasan.trim()) {
      setModalError(
        'Alasan Belum Dapat Dilakukan wajib diisi ketika status tindak lanjut adalah "Belum Dapat Dilakukan".'
      );
      return;
    }

    if (formVerified && !formSaran.trim()) {
      setModalError('Mohon isi Kalimat Saran / Tanggapan Resmi untuk siswa.');
      return;
    }

    const updated: AduanItem = {
      ...editingAduan,
      namaSiswa: formNama.trim(),
      kelas: formKelas.trim(),
      kategori: formKategori,
      peranPerundungan: formKategori === 'Perundungan' && formPeran ? formPeran : undefined,
      isiAduan: formIsiAduan.trim(),
      isVerified: formVerified,
      statusTindakLanjut: formStatus,
      kalimatSaran: formSaran.trim(),
      alasanBelumDapatDilakukan:
        formStatus === 'Belum Dapat Dilakukan' ? formAlasan.trim() : '',
      isPublished: formVerified ? formPublished : false,
      updatedAt: new Date().toISOString().slice(0, 10),
    };

    onUpdateAduan(updated);
    setEditingAduan(null);
    onNotify(`Data aduan ${updated.id} berhasil diperbarui.`, 'success');
  };

  // --- Kemitraan Modal Handlers ---
  const openNewMitraModal = () => {
    setEditingMitra(null);
    setMitraNama('');
    setMitraBidang('');
    setMitraDeskripsi('');
    setMitraTanggal(new Date().toISOString().slice(0, 10));
    setMitraPublished(true);
    setMitraError('');
    setIsMitraModalOpen(true);
  };

  const openEditMitraModal = (item: KemitraanItem) => {
    setEditingMitra(item);
    setMitraNama(item.namaMitra);
    setMitraBidang(item.bidangKerjaSama);
    setMitraDeskripsi(item.deskripsi);
    setMitraTanggal(item.tanggal);
    setMitraPublished(item.isPublished);
    setMitraError('');
    setIsMitraModalOpen(true);
  };

  const handleSaveMitra = (e: FormEvent) => {
    e.preventDefault();
    if (!mitraNama.trim() || !mitraBidang.trim() || !mitraDeskripsi.trim()) {
      setMitraError('Nama Mitra, Bidang Kerja Sama, dan Deskripsi wajib diisi.');
      return;
    }

    const id =
      editingMitra?.id ||
      `MIT-2026-${String(kemitraanList.length + 1).padStart(3, '0')}`;

    onUpsertKemitraan({
      id,
      namaMitra: mitraNama.trim(),
      bidangKerjaSama: mitraBidang.trim(),
      deskripsi: mitraDeskripsi.trim(),
      tanggal: mitraTanggal || new Date().toISOString().slice(0, 10),
      isPublished: mitraPublished,
    });

    setIsMitraModalOpen(false);
    onNotify(
      editingMitra ? `Data kemitraan ${id} diperbarui.` : `Kemitraan baru ${id} ditambahkan.`,
      'success'
    );
  };

  // --- Informasi Modal Handlers ---
  const openNewInfoModal = () => {
    setEditingInfo(null);
    setInfoJudul('');
    setInfoKategori('Layanan Sekolah');
    setInfoRingkasan('');
    setInfoIsi('');
    setInfoTanggal(new Date().toISOString().slice(0, 10));
    setInfoPenulis(currentAdmin?.namaLengkap || 'Tim Manajemen Sekolah');
    setInfoPublished(true);
    setInfoError('');
    setIsInfoModalOpen(true);
  };

  const openEditInfoModal = (item: InformasiItem) => {
    setEditingInfo(item);
    setInfoJudul(item.judul);
    setInfoKategori(item.kategori);
    setInfoRingkasan(item.ringkasan);
    setInfoIsi(item.isi);
    setInfoTanggal(item.tanggal);
    setInfoPenulis(item.penulis);
    setInfoPublished(item.isPublished);
    setInfoError('');
    setIsInfoModalOpen(true);
  };

  const handleSaveInfo = (e: FormEvent) => {
    e.preventDefault();
    if (!infoJudul.trim() || !infoIsi.trim()) {
      setInfoError('Judul Pengumuman dan Isi Informasi wajib diisi.');
      return;
    }

    const id =
      editingInfo?.id || `INF-2026-${String(informasiList.length + 1).padStart(3, '0')}`;

    onUpsertInformasi({
      id,
      judul: infoJudul.trim(),
      kategori: infoKategori.trim() || 'Umum',
      ringkasan: infoRingkasan.trim() || infoIsi.trim().slice(0, 130) + '...',
      isi: infoIsi.trim(),
      tanggal: infoTanggal || new Date().toISOString().slice(0, 10),
      penulis: infoPenulis.trim() || 'Admin Sekolah',
      isPublished: infoPublished,
    });

    setIsInfoModalOpen(false);
    onNotify(
      editingInfo ? `Informasi ${id} diperbarui.` : `Informasi baru ${id} ditambahkan.`,
      'success'
    );
  };

  // --- Page Content Handlers ---
  const handleHeroImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) return;
      const img = new Image();
      img.onload = () => {
        const maxWidth = 1280;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          setDraftPageContent((prev) => ({ ...prev, heroImageUrl: result }));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        setDraftPageContent((prev) => ({
          ...prev,
          heroImageUrl: canvas.toDataURL('image/jpeg', 0.85),
        }));
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  };

  const handleSavePageContent = (e: FormEvent) => {
    e.preventDefault();
    onUpdatePageContent(draftPageContent);
    onNotify('Perubahan konten seluruh halaman berhasil disimpan.', 'success');
  };

  // --- Own Profile & Password Handler ---
  const handleSaveOwnSecurity = (e: FormEvent) => {
    e.preventDefault();
    if (!currentAdmin) return;

    const targetNama = myNama.trim() || currentAdmin.namaLengkap;
    const targetUsername = myUsername.trim() || currentAdmin.username;

    const duplicateUsername = adminAccounts.some(
      (acc) => acc.id !== currentAdmin.id && acc.username.toLowerCase() === targetUsername.toLowerCase()
    );
    if (duplicateUsername) {
      setPasswordError('Username sudah digunakan oleh akun admin lain.');
      return;
    }

    let finalPassword = currentAdmin.password;
    if (oldPassword || newPassword || confirmNewPassword) {
      if (oldPassword !== currentAdmin.password) {
        setPasswordError('Kata sandi lama tidak sesuai.');
        return;
      }
      if (newPassword.length < 4) {
        setPasswordError('Kata sandi baru minimal 4 karakter.');
        return;
      }
      if (newPassword !== confirmNewPassword) {
        setPasswordError('Konfirmasi kata sandi baru tidak cocok.');
        return;
      }
      finalPassword = newPassword;
    }

    onUpsertAdminAccount({
      ...currentAdmin,
      namaLengkap: targetNama,
      username: targetUsername,
      password: finalPassword,
    });

    setOldPassword('');
    setNewPassword('');
    setConfirmNewPassword('');
    setPasswordError('');
    onNotify('Profil dan kata sandi akun Anda berhasil diperbarui.', 'success');
  };

  // --- Super Admin: Manage Other Admin Accounts ---
  const openNewAccountModal = () => {
    setEditingAccount(null);
    setAccNama('');
    setAccUsername('');
    setAccPassword('');
    setAccRole('Admin');
    setAccActive(true);
    setAccError('');
    setIsAccountModalOpen(true);
  };

  const openEditAccountModal = (acc: AdminAccount) => {
    setEditingAccount(acc);
    setAccNama(acc.namaLengkap);
    setAccUsername(acc.username);
    setAccPassword(acc.password);
    setAccRole(acc.role);
    setAccActive(acc.isActive);
    setAccError('');
    setIsAccountModalOpen(true);
  };

  const handleSaveAccountModal = (e: FormEvent) => {
    e.preventDefault();
    if (!accNama.trim() || !accUsername.trim() || !accPassword.trim()) {
      setAccError('Nama lengkap, username, dan kata sandi wajib diisi.');
      return;
    }
    if (accPassword.length < 4) {
      setAccError('Kata sandi minimal 4 karakter.');
      return;
    }

    const duplicate = adminAccounts.some(
      (a) =>
        a.id !== editingAccount?.id &&
        a.username.toLowerCase() === accUsername.trim().toLowerCase()
    );
    if (duplicate) {
      setAccError('Username sudah terdaftar. Gunakan username lain.');
      return;
    }

    // Prevent disabling or demoting the last active Super Admin
    if (editingAccount && editingAccount.role === 'Super Admin') {
      const otherActiveSuperAdmins = adminAccounts.filter(
        (a) => a.id !== editingAccount.id && a.role === 'Super Admin' && a.isActive
      );
      if (otherActiveSuperAdmins.length === 0 && (accRole !== 'Super Admin' || !accActive)) {
        setAccError('Harus ada minimal satu Super Admin aktif dalam sistem.');
        return;
      }
    }

    const id =
      editingAccount?.id ||
      `ADM-${String(adminAccounts.length + 1).padStart(3, '0')}`;

    onUpsertAdminAccount({
      id,
      namaLengkap: accNama.trim(),
      username: accUsername.trim(),
      password: accPassword,
      role: accRole,
      isActive: accActive,
      createdAt: editingAccount?.createdAt || new Date().toISOString().slice(0, 10),
    });

    setIsAccountModalOpen(false);
    onNotify(
      editingAccount
        ? `Akun ${accUsername.trim()} berhasil diperbarui.`
        : `Akun admin baru ${accUsername.trim()} berhasil dibuat.`,
      'success'
    );
  };

  // --- Clean Login Gate (No PIN hints / No demo bypass) ---
  if (!currentAdmin) {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
          <div className="space-y-2 text-center">
            <div className="w-12 h-12 rounded-xl bg-navy-50 border border-navy-100 flex items-center justify-center mx-auto text-navy-900">
              <Lock className="w-6 h-6" aria-hidden="true" />
            </div>
            <h1 className="font-display text-2xl font-extrabold text-navy-900">
              Masuk Panel Super Admin
            </h1>
            <p className="text-sm text-slate-600">
              Akses khusus pengelola untuk memverifikasi aduan, memperbarui halaman, dan mengelola
              akun admin.
            </p>
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="adminUsername"
                className="block text-sm font-semibold text-slate-800 mb-1.5"
              >
                Username Akun
              </label>
              <input
                id="adminUsername"
                type="text"
                autoComplete="username"
                value={loginUsername}
                onChange={(e) => setLoginUsername(e.target.value)}
                placeholder="Username (opsional untuk akses utama)"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-2 focus:outline-navy-900"
              />
            </div>

            <div>
              <label
                htmlFor="adminPassword"
                className="block text-sm font-semibold text-slate-800 mb-1.5"
              >
                Kata Sandi
              </label>
              <div className="relative">
                <KeyRound
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="adminPassword"
                  type={showLoginPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Masukkan kata sandi"
                  className="w-full pl-10 pr-10 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-2 focus:outline-navy-900"
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPassword((prev) => !prev)}
                  aria-label={showLoginPassword ? 'Sembunyikan sandi' : 'Lihat sandi'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {loginError && <p className="mt-1.5 text-xs text-rose-600 font-medium">{loginError}</p>}
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Masuk Panel Admin
            </button>
          </form>
        </div>
      </div>
    );
  }

  const isSuperAdmin = currentAdmin.role === 'Super Admin';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Admin Top Toolbar */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-emerald-700 font-semibold">
            <UserCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              {currentAdmin.namaLengkap} · {currentAdmin.role} (@{currentAdmin.username})
            </span>
          </div>
          <h1 className="font-display text-2xl font-extrabold text-navy-900 mt-1">
            Panel {currentAdmin.role} &amp; Pengelolaan Portal
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setMyNama(currentAdmin.namaLengkap);
              setMyUsername(currentAdmin.username);
              setActiveSubTab('akun');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-navy-900 cursor-pointer whitespace-nowrap"
          >
            <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Ganti Sandi &amp; Akun</span>
          </button>

          <button
            type="button"
            onClick={() =>
              setConfirmAction({
                title: 'Reset Data Konten ke Kondisi Awal?',
                description:
                  'Data aduan, kemitraan, informasi sekolah, dan teks halaman akan dikembalikan ke data awal. Akun admin yang Anda buat tetap aman tersimpan.',
                confirmLabel: 'Ya, Reset Data Konten',
                onConfirm: () => {
                  onResetDatabases();
                  setDraftPageContent(DEFAULT_PAGE_CONTENT);
                  setConfirmAction(null);
                  onNotify('Database konten dikembalikan ke kondisi awal.', 'success');
                },
              })
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset Konten</span>
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-xs font-semibold text-rose-800 cursor-pointer whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Keluar</span>
          </button>
        </div>
      </div>

      {/* Sub-Tabs Navigation */}
      <div
        className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-slate-200/75 border border-slate-200 w-fit"
        role="tablist"
        aria-label="Sub-Tab Pengelolaan"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeSubTab === 'aduan'}
          onClick={() => setActiveSubTab('aduan')}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            activeSubTab === 'aduan'
              ? 'bg-navy-900 text-white shadow-sm'
              : 'text-slate-700 hover:text-navy-900'
          }`}
        >
          <Database className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Aduan Siswa ({aduanList.length})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeSubTab === 'kemitraan'}
          onClick={() => setActiveSubTab('kemitraan')}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            activeSubTab === 'kemitraan'
              ? 'bg-navy-900 text-white shadow-sm'
              : 'text-slate-700 hover:text-navy-900'
          }`}
        >
          <Handshake className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Kemitraan ({kemitraanList.length})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeSubTab === 'informasi'}
          onClick={() => setActiveSubTab('informasi')}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            activeSubTab === 'informasi'
              ? 'bg-navy-900 text-white shadow-sm'
              : 'text-slate-700 hover:text-navy-900'
          }`}
        >
          <Megaphone className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Informasi Sekolah ({informasiList.length})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeSubTab === 'halaman'}
          onClick={() => {
            setDraftPageContent(pageContent);
            setActiveSubTab('halaman');
          }}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            activeSubTab === 'halaman'
              ? 'bg-navy-900 text-white shadow-sm'
              : 'text-slate-700 hover:text-navy-900'
          }`}
        >
          <FileEdit className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Edit Konten Halaman</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeSubTab === 'akun'}
          onClick={() => {
            setMyNama(currentAdmin.namaLengkap);
            setMyUsername(currentAdmin.username);
            setActiveSubTab('akun');
          }}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            activeSubTab === 'akun'
              ? 'bg-navy-900 text-white shadow-sm'
              : 'text-slate-700 hover:text-navy-900'
          }`}
        >
          <Users className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            {isSuperAdmin ? `Kelola Admin (${adminAccounts.length})` : 'Sandi & Profil'}
          </span>
        </button>
      </div>

      {/* SUB-TAB A: DATABASE & VERIFIKASI ADUAN SISWA */}
      {activeSubTab === 'aduan' && (
        <section className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchAduan}
                onChange={(e) => setSearchAduan(e.target.value)}
                placeholder="Cari Nomor Aduan, nama siswa, kelas, atau isi aduan..."
                aria-label="Cari aduan di database"
                className="w-full pl-9 pr-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm focus:outline-2 focus:outline-navy-900"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={filterKategori}
                onChange={(e) => setFilterKategori(e.target.value as KategoriAduan | 'Semua')}
                aria-label="Filter kategori aduan"
                className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-xs font-medium text-slate-800"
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
                aria-label="Filter status tindak lanjut"
                className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-xs font-medium text-slate-800"
              >
                <option value="Semua">Semua Status</option>
                {STATUS_LIST.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full text-left border-collapse">
                <thead>
                  <tr className="bg-navy-900 text-white text-xs font-semibold">
                    <th className="px-4 py-3.5 whitespace-nowrap">Nomor Aduan (PK)</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Tanggal</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Nama &amp; Kelas</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Kategori</th>
                    <th className="px-4 py-3.5 min-w-[220px]">Isi Aduan &amp; Lampiran</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Verifikasi</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Status Tindak Lanjut</th>
                    <th className="px-4 py-3.5 min-w-[200px]">Kalimat Saran &amp; Alasan</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Publish</th>
                    <th className="px-4 py-3.5 whitespace-nowrap text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs">
                  {filteredAduan.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="px-4 py-10 text-center text-slate-500 text-sm">
                        Tidak ada data aduan yang sesuai dengan pencarian atau filter.
                      </td>
                    </tr>
                  ) : (
                    filteredAduan.map((aduan) => (
                      <tr key={aduan.id} className="hover:bg-slate-50/80 align-top">
                        <td className="px-4 py-3.5 font-mono font-semibold text-navy-900 whitespace-nowrap tabular-nums">
                          {aduan.id}
                        </td>
                        <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap tabular-nums">
                          {formatTanggalIndonesia(aduan.tanggal)}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <p className="font-semibold text-slate-900">{aduan.namaSiswa}</p>
                          <p className="text-slate-500">Kelas {aduan.kelas}</p>
                        </td>
                        <td className="px-4 py-3.5 text-slate-700 font-medium whitespace-nowrap">
                          <span>{aduan.kategori}</span>
                          {aduan.kategori === 'Perundungan' && aduan.peranPerundungan && (
                            <span className="block text-[11px] font-normal text-amber-800 mt-0.5">
                              Sebagai {aduan.peranPerundungan}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-slate-700 max-w-xs">
                          <p className="line-clamp-3 leading-relaxed">{aduan.isiAduan}</p>
                          {aduan.lampiran && (
                            <div className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-navy-800 font-medium">
                              <Paperclip className="w-3 h-3 shrink-0" aria-hidden="true" />
                              <span className="truncate max-w-[180px]">{aduan.lampiran.fileName}</span>
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          {aduan.isVerified ? (
                            <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold">
                              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Terverifikasi</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-amber-50 border border-amber-200 text-amber-800 font-semibold">
                              <span>Belum Verifikasi</span>
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <StatusBadge status={aduan.statusTindakLanjut} size="sm" />
                        </td>
                        <td className="px-4 py-3.5 text-slate-700 max-w-xs">
                          {aduan.kalimatSaran ? (
                            <p className="line-clamp-2 leading-relaxed">{aduan.kalimatSaran}</p>
                          ) : (
                            <span className="text-slate-400 italic">Belum ada tanggapan</span>
                          )}
                          {aduan.statusTindakLanjut === 'Belum Dapat Dilakukan' &&
                            aduan.alasanBelumDapatDilakukan && (
                              <p className="mt-1 text-[11px] text-rose-700 line-clamp-2">
                                <strong>Alasan:</strong> {aduan.alasanBelumDapatDilakukan}
                              </p>
                            )}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          {aduan.isPublished ? (
                            <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Published</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-slate-500">
                              <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Privat</span>
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openAduanModal(aduan)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-navy-900 hover:bg-navy-800 text-white font-semibold cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Edit &amp; Proses</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const res = generateAduanPdf(aduan, { maskName: false });
                                if (res.ok) onNotify(`PDF ${aduan.id} diunduh.`, 'success');
                                else onNotify(res.error || 'Gagal mengunduh PDF.', 'error');
                              }}
                              title="Download PDF"
                              aria-label={`Unduh PDF ${aduan.id}`}
                              className="p-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer"
                            >
                              <Download className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmAction({
                                  title: `Hapus Aduan ${aduan.id}?`,
                                  description: `Data aduan dari ${aduan.namaSiswa} (${aduan.kelas}) akan dihapus permanen dari database.`,
                                  confirmLabel: 'Hapus Aduan',
                                  onConfirm: () => {
                                    onDeleteAduan(aduan.id);
                                    setConfirmAction(null);
                                    onNotify(`Aduan ${aduan.id} dihapus.`, 'success');
                                  },
                                })
                              }
                              title="Hapus Aduan"
                              aria-label={`Hapus ${aduan.id}`}
                              className="p-1.5 rounded-md border border-rose-200 bg-white hover:bg-rose-50 text-rose-700 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* SUB-TAB B: DATABASE KEMITRAAN SEKOLAH */}
      {activeSubTab === 'kemitraan' && (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl p-4">
            <div>
              <h2 className="font-display text-base font-bold text-navy-900">
                Database Kemitraan Sekolah
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Mitra dengan status <strong>Published = Aktif</strong> otomatis tampil pada Halaman
                Informasi (Bagian B).
              </p>
            </div>
            <button
              type="button"
              onClick={openNewMitraModal}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold cursor-pointer whitespace-nowrap self-start sm:self-center"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Tambah Mitra Baru</span>
            </button>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full text-left border-collapse">
                <thead>
                  <tr className="bg-navy-900 text-white text-xs font-semibold">
                    <th className="px-4 py-3.5 whitespace-nowrap">Kode</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Nama Mitra</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Bidang Kerja Sama</th>
                    <th className="px-4 py-3.5 min-w-[240px]">Deskripsi</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Tanggal</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Status Publish</th>
                    <th className="px-4 py-3.5 whitespace-nowrap text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs">
                  {kemitraanList.map((mitra) => (
                    <tr key={mitra.id} className="hover:bg-slate-50/80 align-top">
                      <td className="px-4 py-3.5 font-mono font-semibold text-navy-900 whitespace-nowrap tabular-nums">
                        {mitra.id}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-slate-900">
                        {mitra.namaMitra}
                      </td>
                      <td className="px-4 py-3.5 text-emerald-800 font-medium">
                        {mitra.bidangKerjaSama}
                      </td>
                      <td className="px-4 py-3.5 text-slate-600 max-w-sm leading-relaxed">
                        {mitra.deskripsi}
                      </td>
                      <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap tabular-nums">
                        {formatTanggalIndonesia(mitra.tanggal)}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            onUpsertKemitraan({ ...mitra, isPublished: !mitra.isPublished });
                            onNotify(
                              `Status publish mitra "${mitra.namaMitra}" diubah menjadi ${
                                !mitra.isPublished ? 'Published' : 'Draft'
                              }.`,
                              'success'
                            );
                          }}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border font-semibold cursor-pointer ${
                            mitra.isPublished
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                              : 'bg-slate-100 border-slate-200 text-slate-600'
                          }`}
                        >
                          {mitra.isPublished ? (
                            <>
                              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Published</span>
                            </>
                          ) : (
                            <>
                              <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Draft</span>
                            </>
                          )}
                        </button>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditMitraModal(mitra)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 font-semibold cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmAction({
                                title: `Hapus Mitra ${mitra.namaMitra}?`,
                                description: 'Data kemitraan ini akan dihapus permanen.',
                                confirmLabel: 'Hapus Mitra',
                                onConfirm: () => {
                                  onDeleteKemitraan(mitra.id);
                                  setConfirmAction(null);
                                  onNotify('Data kemitraan dihapus.', 'success');
                                },
                              })
                            }
                            aria-label={`Hapus ${mitra.namaMitra}`}
                            className="p-1.5 rounded-md border border-rose-200 bg-white hover:bg-rose-50 text-rose-700 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* SUB-TAB C: DATABASE INFORMASI SEKOLAH */}
      {activeSubTab === 'informasi' && (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl p-4">
            <div>
              <h2 className="font-display text-base font-bold text-navy-900">
                Database Informasi &amp; Pengumuman Sekolah
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Pengumuman dengan status <strong>Published = Aktif</strong> langsung tampil pada
                Halaman Informasi (Bagian A).
              </p>
            </div>
            <button
              type="button"
              onClick={openNewInfoModal}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold cursor-pointer whitespace-nowrap self-start sm:self-center"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Tambah Pengumuman</span>
            </button>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full text-left border-collapse">
                <thead>
                  <tr className="bg-navy-900 text-white text-xs font-semibold">
                    <th className="px-4 py-3.5 whitespace-nowrap">Kode</th>
                    <th className="px-4 py-3.5 min-w-[220px]">Judul &amp; Ringkasan</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Topik</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Penulis / Unit</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Tanggal</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Status Publish</th>
                    <th className="px-4 py-3.5 whitespace-nowrap text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs">
                  {informasiList.map((info) => (
                    <tr key={info.id} className="hover:bg-slate-50/80 align-top">
                      <td className="px-4 py-3.5 font-mono font-semibold text-navy-900 whitespace-nowrap tabular-nums">
                        {info.id}
                      </td>
                      <td className="px-4 py-3.5 max-w-md">
                        <p className="font-semibold text-slate-900">{info.judul}</p>
                        <p className="text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                          {info.ringkasan}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-navy-800 font-medium whitespace-nowrap">
                        {info.kategori}
                      </td>
                      <td className="px-4 py-3.5 text-slate-600">{info.penulis}</td>
                      <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap tabular-nums">
                        {formatTanggalIndonesia(info.tanggal)}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            onUpsertInformasi({ ...info, isPublished: !info.isPublished });
                            onNotify(
                              `Pengumuman "${info.judul}" diubah menjadi ${
                                !info.isPublished ? 'Published' : 'Draft'
                              }.`,
                              'success'
                            );
                          }}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border font-semibold cursor-pointer ${
                            info.isPublished
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                              : 'bg-slate-100 border-slate-200 text-slate-600'
                          }`}
                        >
                          {info.isPublished ? (
                            <>
                              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Published</span>
                            </>
                          ) : (
                            <>
                              <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Draft</span>
                            </>
                          )}
                        </button>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditInfoModal(info)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 font-semibold cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmAction({
                                title: `Hapus Informasi ${info.id}?`,
                                description: `Pengumuman "${info.judul}" akan dihapus permanen.`,
                                confirmLabel: 'Hapus Informasi',
                                onConfirm: () => {
                                  onDeleteInformasi(info.id);
                                  setConfirmAction(null);
                                  onNotify('Informasi sekolah dihapus.', 'success');
                                },
                              })
                            }
                            aria-label={`Hapus ${info.judul}`}
                            className="p-1.5 rounded-md border border-rose-200 bg-white hover:bg-rose-50 text-rose-700 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* SUB-TAB D: EDIT KONTEN SETIAP HALAMAN */}
      {activeSubTab === 'halaman' && (
        <form onSubmit={handleSavePageContent} className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-bold text-navy-900">
                Editor Konten &amp; Teks Setiap Halaman
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Perbarui judul, deskripsi, gambar sampul, dan pesan di Header, Halaman Informasi,
                Formulir Aduan, serta Cek Status Aduan.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setDraftPageContent(DEFAULT_PAGE_CONTENT);
                  onUpdatePageContent(DEFAULT_PAGE_CONTENT);
                  onNotify('Konten halaman dikembalikan ke teks standar.', 'success');
                }}
                className="px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Pulihkan Default
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold cursor-pointer"
              >
                <Save className="w-4 h-4" aria-hidden="true" />
                <span>Simpan Semua Halaman</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Card 1: Identitas Header & Footer */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
              <h3 className="font-display text-base font-bold text-navy-900 pb-2 border-b border-slate-100">
                1. Navigasi Atas &amp; Footer Umum
              </h3>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Brand / Sekolah di Header
                </label>
                <input
                  type="text"
                  value={draftPageContent.brandTitle}
                  onChange={(e) =>
                    setDraftPageContent((p) => ({ ...p, brandTitle: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Label Tombol Aksi Utama (Kanan Atas)
                </label>
                <input
                  type="text"
                  value={draftPageContent.navCtaLabel}
                  onChange={(e) =>
                    setDraftPageContent((p) => ({ ...p, navCtaLabel: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Teks Footer Bawah
                </label>
                <input
                  type="text"
                  value={draftPageContent.footerText}
                  onChange={(e) =>
                    setDraftPageContent((p) => ({ ...p, footerText: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>

            {/* Card 2: Halaman Informasi — Hero */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
              <h3 className="font-display text-base font-bold text-navy-900 pb-2 border-b border-slate-100">
                2. Halaman Informasi — Spanduk Utama (Hero)
              </h3>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Sub-label Atas (Kicker)
                </label>
                <input
                  type="text"
                  value={draftPageContent.heroKicker}
                  onChange={(e) =>
                    setDraftPageContent((p) => ({ ...p, heroKicker: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Judul Utama Hero
                </label>
                <input
                  type="text"
                  value={draftPageContent.heroTitle}
                  onChange={(e) =>
                    setDraftPageContent((p) => ({ ...p, heroTitle: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Deskripsi Pengantar Hero
                </label>
                <textarea
                  rows={3}
                  value={draftPageContent.heroSubtitle}
                  onChange={(e) =>
                    setDraftPageContent((p) => ({ ...p, heroSubtitle: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Keterangan Foto Hero
                  </label>
                  <input
                    type="text"
                    value={draftPageContent.heroImageCaption}
                    onChange={(e) =>
                      setDraftPageContent((p) => ({ ...p, heroImageCaption: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="heroUploadInput"
                    className="inline-flex items-center justify-center gap-2 w-full px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-navy-900 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Ganti Foto Hero</span>
                    <input
                      id="heroUploadInput"
                      type="file"
                      accept="image/*"
                      onChange={handleHeroImageUpload}
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* Card 3: Halaman Informasi — Judul Bagian A, B, C */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
              <h3 className="font-display text-base font-bold text-navy-900 pb-2 border-b border-slate-100">
                3. Halaman Informasi — Judul Bagian A, B &amp; C
              </h3>
              <div className="grid grid-cols-1 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Judul Bagian A (Informasi Sekolah)
                  </label>
                  <input
                    type="text"
                    value={draftPageContent.sectionATitle}
                    onChange={(e) =>
                      setDraftPageContent((p) => ({ ...p, sectionATitle: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Keterangan Bagian A
                  </label>
                  <input
                    type="text"
                    value={draftPageContent.sectionASubtitle}
                    onChange={(e) =>
                      setDraftPageContent((p) => ({ ...p, sectionASubtitle: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Judul Bagian B (Kemitraan Sekolah)
                  </label>
                  <input
                    type="text"
                    value={draftPageContent.sectionBTitle}
                    onChange={(e) =>
                      setDraftPageContent((p) => ({ ...p, sectionBTitle: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Keterangan Bagian B
                  </label>
                  <input
                    type="text"
                    value={draftPageContent.sectionBSubtitle}
                    onChange={(e) =>
                      setDraftPageContent((p) => ({ ...p, sectionBSubtitle: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Judul Bagian C (Aduan Dipublish)
                  </label>
                  <input
                    type="text"
                    value={draftPageContent.sectionCTitle}
                    onChange={(e) =>
                      setDraftPageContent((p) => ({ ...p, sectionCTitle: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Keterangan Bagian C
                  </label>
                  <input
                    type="text"
                    value={draftPageContent.sectionCSubtitle}
                    onChange={(e) =>
                      setDraftPageContent((p) => ({ ...p, sectionCSubtitle: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Card 4: Halaman Formulir Aduan & Halaman Cek Status */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
              <h3 className="font-display text-base font-bold text-navy-900 pb-2 border-b border-slate-100">
                4. Halaman Formulir Aduan &amp; Cek Status Aduan
              </h3>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Judul Halaman Formulir Aduan
                </label>
                <input
                  type="text"
                  value={draftPageContent.formTitle}
                  onChange={(e) =>
                    setDraftPageContent((p) => ({ ...p, formTitle: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Deskripsi Halaman Formulir Aduan
                </label>
                <textarea
                  rows={2}
                  value={draftPageContent.formDescription}
                  onChange={(e) =>
                    setDraftPageContent((p) => ({ ...p, formDescription: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Catatan Kaki Formulir Aduan
                </label>
                <input
                  type="text"
                  value={draftPageContent.formSubmitNote}
                  onChange={(e) =>
                    setDraftPageContent((p) => ({ ...p, formSubmitNote: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div className="pt-2 border-t border-slate-100">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Judul Halaman Cek Status Aduan
                </label>
                <input
                  type="text"
                  value={draftPageContent.statusTitle}
                  onChange={(e) =>
                    setDraftPageContent((p) => ({ ...p, statusTitle: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Deskripsi Halaman Cek Status
                </label>
                <textarea
                  rows={2}
                  value={draftPageContent.statusDescription}
                  onChange={(e) =>
                    setDraftPageContent((p) => ({ ...p, statusDescription: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Pesan Saat Aduan Belum Diverifikasi Admin
                </label>
                <input
                  type="text"
                  value={draftPageContent.statusPendingMessage}
                  onChange={(e) =>
                    setDraftPageContent((p) => ({ ...p, statusPendingMessage: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>
          </div>
        </form>
      )}

      {/* SUB-TAB E: AKUN, GANTI SANDI & SUPER ADMIN */}
      {activeSubTab === 'akun' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Own Account & Password Update */}
          <form
            onSubmit={handleSaveOwnSecurity}
            className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 space-y-4"
          >
            <div>
              <h2 className="font-display text-base font-bold text-navy-900">
                Profil &amp; Ganti Kata Sandi Saya
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Perbarui nama tampilan, username, atau ganti kata sandi akun Anda.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nama Lengkap
              </label>
              <input
                type="text"
                value={myNama}
                onChange={(e) => setMyNama(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Username</label>
              <input
                type="text"
                value={myUsername}
                onChange={(e) => setMyUsername(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
              />
            </div>

            <div className="pt-3 border-t border-slate-100 space-y-3">
              <p className="text-xs font-bold text-slate-700">
                Ubah Kata Sandi <span className="font-normal text-slate-500">(opsional)</span>
              </p>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Kata Sandi Saat Ini
                </label>
                <input
                  type="password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  placeholder="Kosongkan jika tidak mengubah sandi"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Kata Sandi Baru
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimal 4 karakter"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Konfirmasi Kata Sandi Baru
                </label>
                <input
                  type="password"
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>

            {passwordError && (
              <p className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                {passwordError}
              </p>
            )}

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold cursor-pointer"
            >
              <Save className="w-4 h-4" aria-hidden="true" />
              <span>Simpan Profil &amp; Sandi</span>
            </button>
          </form>

          {/* Super Admin Account Directory */}
          <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-base font-bold text-navy-900">
                  Manajemen Akun Admin Lainnya
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  {isSuperAdmin
                    ? 'Sebagai Super Admin, Anda dapat membuat, mengedit, menonaktifkan, atau menghapus akun admin lainnya.'
                    : 'Hanya Super Admin yang dapat menambah atau mengubah akun admin lain.'}
                </p>
              </div>
              {isSuperAdmin && (
                <button
                  type="button"
                  onClick={openNewAccountModal}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold cursor-pointer whitespace-nowrap self-start sm:self-center"
                >
                  <UserPlus className="w-4 h-4" aria-hidden="true" />
                  <span>Buat Akun Admin</span>
                </button>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-700">
                    <th className="px-4 py-3">Nama &amp; Username</th>
                    <th className="px-4 py-3">Peran</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs">
                  {adminAccounts.map((acc) => {
                    const isSelf = acc.id === currentAdmin.id;
                    return (
                      <tr key={acc.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3.5">
                          <p className="font-semibold text-slate-900">
                            {acc.namaLengkap}{' '}
                            {isSelf && (
                              <span className="text-[11px] font-medium text-emerald-700">
                                (Anda)
                              </span>
                            )}
                          </p>
                          <p className="font-mono text-slate-500">@{acc.username}</p>
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded border font-semibold ${
                              acc.role === 'Super Admin'
                                ? 'bg-navy-50 border-navy-100 text-navy-900'
                                : 'bg-slate-100 border-slate-200 text-slate-700'
                            }`}
                          >
                            {acc.role}
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          {acc.isActive ? (
                            <span className="text-emerald-700 font-semibold">Aktif</span>
                          ) : (
                            <span className="text-slate-400 font-medium">Nonaktif</span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-right whitespace-nowrap">
                          {isSuperAdmin ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => openEditAccountModal(acc)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 font-semibold cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Edit</span>
                              </button>
                              {!isSelf && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setConfirmAction({
                                      title: `Hapus Akun ${acc.username}?`,
                                      description: `Akun ${acc.namaLengkap} (@${acc.username}) tidak akan dapat mengakses Panel Admin lagi.`,
                                      confirmLabel: 'Hapus Akun',
                                      onConfirm: () => {
                                        onDeleteAdminAccount(acc.id);
                                        setConfirmAction(null);
                                        onNotify(`Akun ${acc.username} dihapus.`, 'success');
                                      },
                                    })
                                  }
                                  aria-label={`Hapus akun ${acc.username}`}
                                  className="p-1.5 rounded-md border border-rose-200 bg-white hover:bg-rose-50 text-rose-700 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                </button>
                              )}
                            </div>
                          ) : (
                            <span className="text-slate-400">-</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* MODAL: EDIT, VERIFIKASI & TINDAK LANJUT ADUAN */}
      {editingAduan && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/65 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-aduan-title"
        >
          <div className="bg-white rounded-xl border border-slate-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-navy-900 text-white px-6 py-4 flex items-center justify-between gap-4 z-10">
              <div>
                <p className="text-xs text-amber-300 font-mono font-semibold tabular-nums">
                  {editingAduan.id} · {formatTanggalIndonesia(editingAduan.tanggal)}
                </p>
                <h2 id="modal-aduan-title" className="font-display text-lg font-bold">
                  Edit, Verifikasi &amp; Tindak Lanjut Aduan
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setEditingAduan(null)}
                aria-label="Tutup modal"
                className="p-1.5 rounded-lg hover:bg-white/15 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveAduanModal} className="p-6 space-y-5">
              {/* Editable Student Complaint Fields */}
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-3">
                <p className="text-xs font-bold text-navy-900">Data Aduan (Dapat Diedit Admin)</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Nama Siswa
                    </label>
                    <input
                      type="text"
                      value={formNama}
                      onChange={(e) => setFormNama(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Kelas</label>
                    <select
                      value={formKelas}
                      onChange={(e) => setFormKelas(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                    >
                      {!KELAS_SMP_GROUPS.some((g) => g.options.includes(formKelas)) && formKelas && (
                        <option value={formKelas}>{formKelas}</option>
                      )}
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
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Kategori Aduan
                    </label>
                    <select
                      value={formKategori}
                      onChange={(e) => {
                        const next = e.target.value as KategoriAduan;
                        setFormKategori(next);
                        if (next !== 'Perundungan') setFormPeran('');
                      }}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                    >
                      {KATEGORI_LIST.map((kat) => (
                        <option key={kat} value={kat}>
                          {kat}
                        </option>
                      ))}
                    </select>
                  </div>

                  {formKategori === 'Perundungan' && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Posisi Pelapor
                      </label>
                      <select
                        value={formPeran}
                        onChange={(e) => setFormPeran(e.target.value as PeranPerundungan | '')}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                      >
                        <option value="">-- Pilih Posisi --</option>
                        <option value="Korban">Sebagai Korban</option>
                        <option value="Saksi atau Teman">Sebagai Saksi atau Teman</option>
                      </select>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Isi Saran / Masukan / Aduan
                  </label>
                  <textarea
                    rows={3}
                    value={formIsiAduan}
                    onChange={(e) => setFormIsiAduan(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                  />
                </div>

                {editingAduan.lampiran && (
                  <div className="pt-2 border-t border-slate-200 space-y-2">
                    <p className="text-xs text-slate-600 flex items-center gap-1.5">
                      <Paperclip className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {editingAduan.lampiran.fileName} (
                        {formatFileSize(editingAduan.lampiran.fileSize)})
                      </span>
                    </p>
                    {editingAduan.lampiran.previewDataUrl && (
                      <img
                        src={editingAduan.lampiran.previewDataUrl}
                        alt={editingAduan.lampiran.fileName}
                        className="max-h-44 rounded border border-slate-200 object-contain bg-white"
                      />
                    )}
                  </div>
                )}
              </div>

              {/* 1. Checkbox Verifikasi Aduan */}
              <label className="flex items-start gap-3 p-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formVerified}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setFormVerified(checked);
                    if (!checked) setFormPublished(false);
                  }}
                  className="mt-0.5 w-4 h-4 accent-navy-900 rounded cursor-pointer"
                />
                <div>
                  <span className="block text-sm font-bold text-navy-900">Verifikasi Aduan</span>
                  <span className="block text-xs text-slate-600 mt-0.5">
                    Wajib dicentang agar status tindak lanjut dan tanggapan resmi Admin dapat
                    dibaca oleh siswa di halaman Cek Status Aduan.
                  </span>
                </div>
              </label>

              {/* 2. Status Tindak Lanjut */}
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-2">
                  Status Tindak Lanjut <span className="text-rose-600">*</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {STATUS_LIST.map((statusOption) => {
                    const selected = formStatus === statusOption;
                    return (
                      <label
                        key={statusOption}
                        className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg border text-sm font-medium cursor-pointer transition-colors ${
                          selected
                            ? 'border-navy-900 bg-navy-50 text-navy-900 font-semibold'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="radio"
                          name="statusTindakLanjut"
                          value={statusOption}
                          checked={selected}
                          onChange={() => setFormStatus(statusOption)}
                          className="accent-navy-900 cursor-pointer"
                        />
                        <span>{statusOption}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* 3. Conditional Input: Alasan Belum Dapat Dilakukan */}
              {formStatus === 'Belum Dapat Dilakukan' && (
                <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-4 space-y-2">
                  <label htmlFor="alasanInput" className="block text-sm font-bold text-rose-900">
                    Alasan Belum Dapat Dilakukan <span className="text-rose-600">*</span>
                  </label>
                  <p className="text-xs text-rose-800">
                    Wajib diisi secara manual oleh Admin agar siswa memahami alasan objektif
                    sekolah.
                  </p>
                  <textarea
                    id="alasanInput"
                    rows={3}
                    value={formAlasan}
                    onChange={(e) => setFormAlasan(e.target.value)}
                    placeholder="Tuliskan alasan kebijakan, kendala anggaran, atau pertimbangan keamanan..."
                    className="w-full px-3.5 py-2.5 rounded-lg border border-rose-300 bg-white text-sm text-slate-900 focus:outline-2 focus:outline-rose-700"
                    required
                  />
                </div>
              )}

              {/* 4. Kalimat Saran / Tanggapan untuk Siswa */}
              <div>
                <label
                  htmlFor="saranInput"
                  className="block text-sm font-semibold text-slate-800 mb-1.5"
                >
                  Kalimat Saran / Tanggapan untuk Siswa{' '}
                  {formVerified && <span className="text-rose-600">*</span>}
                </label>
                <textarea
                  id="saranInput"
                  rows={4}
                  value={formSaran}
                  onChange={(e) => setFormSaran(e.target.value)}
                  placeholder="Ketik tanggapan resmi, apresiasi, atau langkah tindak lanjut yang dapat dibaca siswa..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-2 focus:outline-navy-900"
                />
              </div>

              {/* 5. Publish ke Portal Publik */}
              <label
                className={`flex items-start gap-3 p-4 rounded-xl border ${
                  formVerified
                    ? 'border-slate-200 bg-white hover:bg-slate-50 cursor-pointer'
                    : 'border-slate-200 bg-slate-100 opacity-60 cursor-not-allowed'
                }`}
              >
                <input
                  type="checkbox"
                  checked={formPublished}
                  disabled={!formVerified}
                  onChange={(e) => setFormPublished(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-emerald-600 rounded cursor-pointer disabled:cursor-not-allowed"
                />
                <div>
                  <span className="block text-sm font-bold text-slate-900">
                    Publish ke Halaman Informasi Publik (Bagian C)
                  </span>
                  <span className="block text-xs text-slate-600 mt-0.5">
                    Hanya aduan yang sudah diverifikasi yang dapat ditampilkan di Portal Publik
                    sebagai bentuk transparansi sekolah.
                  </span>
                </div>
              </label>

              {modalError && (
                <p className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3.5 py-2.5">
                  {modalError}
                </p>
              )}

              <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingAduan(null)}
                  className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>Simpan Perubahan</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: KEMITRAAN SEKOLAH */}
      {isMitraModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/65 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-xl border border-slate-200 max-w-lg w-full overflow-hidden">
            <div className="bg-navy-900 text-white px-6 py-4 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">
                {editingMitra ? 'Edit Kemitraan Sekolah' : 'Tambah Kemitraan Baru'}
              </h2>
              <button
                type="button"
                onClick={() => setIsMitraModalOpen(false)}
                className="p-1 rounded hover:bg-white/15 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveMitra} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Mitra *
                </label>
                <input
                  type="text"
                  value={mitraNama}
                  onChange={(e) => setMitraNama(e.target.value)}
                  placeholder="Contoh: Politeknik Negeri"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Bidang Kerja Sama *
                </label>
                <input
                  type="text"
                  value={mitraBidang}
                  onChange={(e) => setMitraBidang(e.target.value)}
                  placeholder="Contoh: Riset & Pembinaan Olimpiade Sains"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Deskripsi Kerja Sama *
                </label>
                <textarea
                  rows={3}
                  value={mitraDeskripsi}
                  onChange={(e) => setMitraDeskripsi(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-4 items-center">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Tanggal
                  </label>
                  <input
                    type="date"
                    value={mitraTanggal}
                    onChange={(e) => setMitraTanggal(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-800 pt-5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={mitraPublished}
                    onChange={(e) => setMitraPublished(e.target.checked)}
                    className="w-4 h-4 accent-emerald-600"
                  />
                  <span>Publish ke Portal Publik</span>
                </label>
              </div>
              {mitraError && <p className="text-xs text-rose-600 font-medium">{mitraError}</p>}
              <div className="pt-2 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsMitraModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold cursor-pointer"
                >
                  Simpan Kemitraan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: INFORMASI SEKOLAH */}
      {isInfoModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/65 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-xl border border-slate-200 max-w-xl w-full overflow-hidden">
            <div className="bg-navy-900 text-white px-6 py-4 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">
                {editingInfo ? 'Edit Informasi Sekolah' : 'Tambah Pengumuman Sekolah'}
              </h2>
              <button
                type="button"
                onClick={() => setIsInfoModalOpen(false)}
                className="p-1 rounded hover:bg-white/15 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveInfo} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Judul Pengumuman *
                </label>
                <input
                  type="text"
                  value={infoJudul}
                  onChange={(e) => setInfoJudul(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Topik / Bidang
                  </label>
                  <input
                    type="text"
                    value={infoKategori}
                    onChange={(e) => setInfoKategori(e.target.value)}
                    placeholder="Contoh: Kurikulum, Sarpras"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Penulis / Unit
                  </label>
                  <input
                    type="text"
                    value={infoPenulis}
                    onChange={(e) => setInfoPenulis(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Ringkasan Singkat
                </label>
                <input
                  type="text"
                  value={infoRingkasan}
                  onChange={(e) => setInfoRingkasan(e.target.value)}
                  placeholder="Ringkasan 1-2 kalimat yang tampil pada kartu pengumuman..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Isi Lengkap Pengumuman *
                </label>
                <textarea
                  rows={4}
                  value={infoIsi}
                  onChange={(e) => setInfoIsi(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-4 items-center">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Tanggal
                  </label>
                  <input
                    type="date"
                    value={infoTanggal}
                    onChange={(e) => setInfoTanggal(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-800 pt-5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={infoPublished}
                    onChange={(e) => setInfoPublished(e.target.checked)}
                    className="w-4 h-4 accent-emerald-600"
                  />
                  <span>Publish ke Portal Publik</span>
                </label>
              </div>
              {infoError && <p className="text-xs text-rose-600 font-medium">{infoError}</p>}
              <div className="pt-2 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsInfoModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold cursor-pointer"
                >
                  Simpan Informasi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: BUAT / EDIT AKUN ADMIN (SUPER ADMIN) */}
      {isAccountModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/65 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-xl border border-slate-200 max-w-md w-full overflow-hidden">
            <div className="bg-navy-900 text-white px-6 py-4 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">
                {editingAccount ? 'Edit Akun Admin' : 'Buat Akun Admin Baru'}
              </h2>
              <button
                type="button"
                onClick={() => setIsAccountModalOpen(false)}
                className="p-1 rounded hover:bg-white/15 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveAccountModal} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Lengkap *
                </label>
                <input
                  type="text"
                  value={accNama}
                  onChange={(e) => setAccNama(e.target.value)}
                  placeholder="Contoh: Ibu Sari (Guru BK)"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Username Login *
                </label>
                <input
                  type="text"
                  value={accUsername}
                  onChange={(e) => setAccUsername(e.target.value)}
                  placeholder="Contoh: gurubk"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Kata Sandi *
                </label>
                <input
                  type="text"
                  value={accPassword}
                  onChange={(e) => setAccPassword(e.target.value)}
                  placeholder="Minimal 4 karakter"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-4 items-center">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Peran</label>
                  <select
                    value={accRole}
                    onChange={(e) => setAccRole(e.target.value as AdminRole)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  >
                    <option value="Admin">Admin</option>
                    <option value="Super Admin">Super Admin</option>
                  </select>
                </div>
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-800 pt-5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={accActive}
                    onChange={(e) => setAccActive(e.target.checked)}
                    className="w-4 h-4 accent-emerald-600"
                  />
                  <span>Akun Aktif</span>
                </label>
              </div>
              {accError && <p className="text-xs text-rose-600 font-medium">{accError}</p>}
              <div className="pt-2 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsAccountModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold cursor-pointer"
                >
                  {editingAccount ? 'Simpan Akun' : 'Buat Akun'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CONFIRMATION MODAL (Delete / Reset) */}
      {confirmAction && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/65 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-xl border border-slate-200 max-w-md w-full p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900">{confirmAction.title}</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{confirmAction.description}</p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={confirmAction.onConfirm}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
              >
                {confirmAction.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
