import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import {
  ActiveMenu,
  AdminAccount,
  AduanItem,
  InformasiItem,
  KemitraanItem,
  KategoriAduan,
  LampiranAduan,
  PageContentConfig,
  PeranPerundungan,
} from './types';
import {
  getNextAduanPrimaryKey,
  loadAdminAccounts,
  loadAduanList,
  loadInformasiList,
  loadKemitraanList,
  loadPageContent,
  resetAllDatabases,
  saveAdminAccounts,
  saveAduanList,
  saveInformasiList,
  saveKemitraanList,
  savePageContent,
} from './utils/storage';
import { TopNav } from './components/TopNav';
import { InformasiPage } from './components/InformasiPage';
import { FormulirAduanPage } from './components/FormulirAduanPage';
import { CekStatusPage } from './components/CekStatusPage';
import { AdminPanelPage } from './components/AdminPanelPage';

interface ToastState {
  id: number;
  message: string;
  type: 'success' | 'error';
}

export default function App() {
  const [activeMenu, setActiveMenu] = useState<ActiveMenu>('informasi');
  const [cekStatusInitialId, setCekStatusInitialId] = useState<string>('');

  const [aduanList, setAduanList] = useState<AduanItem[]>(() => loadAduanList());
  const [kemitraanList, setKemitraanList] = useState<KemitraanItem[]>(() => loadKemitraanList());
  const [informasiList, setInformasiList] = useState<InformasiItem[]>(() => loadInformasiList());
  const [pageContent, setPageContent] = useState<PageContentConfig>(() => loadPageContent());
  const [adminAccounts, setAdminAccounts] = useState<AdminAccount[]>(() => loadAdminAccounts());

  const [loggedInAdminId, setLoggedInAdminId] = useState<string | null>(() => {
    try {
      return sessionStorage.getItem('sekolah_melayani_admin_id');
    } catch {
      return null;
    }
  });

  const [toast, setToast] = useState<ToastState | null>(null);

  const currentAdmin = useMemo(
    () => adminAccounts.find((acc) => acc.id === loggedInAdminId && acc.isActive) || null,
    [adminAccounts, loggedInAdminId]
  );

  useEffect(() => {
    saveAduanList(aduanList);
  }, [aduanList]);

  useEffect(() => {
    saveKemitraanList(kemitraanList);
  }, [kemitraanList]);

  useEffect(() => {
    saveInformasiList(informasiList);
  }, [informasiList]);

  useEffect(() => {
    savePageContent(pageContent);
  }, [pageContent]);

  useEffect(() => {
    saveAdminAccounts(adminAccounts);
  }, [adminAccounts]);

  const showNotify = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    const id = Date.now();
    setToast({ id, message, type });
    setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 4200);
  }, []);

  const handleSubmitAduan = (payload: {
    namaSiswa: string;
    kelas: string;
    kategori: KategoriAduan;
    peranPerundungan?: PeranPerundungan;
    isiAduan: string;
    lampiran?: LampiranAduan;
  }): AduanItem => {
    const newId = getNextAduanPrimaryKey(aduanList);
    const created: AduanItem = {
      id: newId,
      tanggal: new Date().toISOString().slice(0, 10),
      namaSiswa: payload.namaSiswa,
      kelas: payload.kelas,
      kategori: payload.kategori,
      peranPerundungan:
        payload.kategori === 'Perundungan' ? payload.peranPerundungan : undefined,
      isiAduan: payload.isiAduan,
      lampiran: payload.lampiran,
      isVerified: false,
      statusTindakLanjut: 'Kami Mendengar',
      kalimatSaran: '',
      alasanBelumDapatDilakukan: '',
      isPublished: false,
    };

    setAduanList((prev) => [created, ...prev]);
    return created;
  };

  const handleUpdateAduan = (updated: AduanItem) => {
    setAduanList((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
  };

  const handleDeleteAduan = (id: string) => {
    setAduanList((prev) => prev.filter((item) => item.id !== id));
  };

  const handleUpsertKemitraan = (item: KemitraanItem) => {
    setKemitraanList((prev) => {
      const exists = prev.some((m) => m.id === item.id);
      if (exists) {
        return prev.map((m) => (m.id === item.id ? item : m));
      }
      return [item, ...prev];
    });
  };

  const handleDeleteKemitraan = (id: string) => {
    setKemitraanList((prev) => prev.filter((m) => m.id !== id));
  };

  const handleUpsertInformasi = (item: InformasiItem) => {
    setInformasiList((prev) => {
      const exists = prev.some((i) => i.id === item.id);
      if (exists) {
        return prev.map((i) => (i.id === item.id ? item : i));
      }
      return [item, ...prev];
    });
  };

  const handleDeleteInformasi = (id: string) => {
    setInformasiList((prev) => prev.filter((i) => i.id !== id));
  };

  const handleUpsertAdminAccount = (account: AdminAccount) => {
    setAdminAccounts((prev) => {
      const exists = prev.some((a) => a.id === account.id);
      if (exists) {
        return prev.map((a) => (a.id === account.id ? account : a));
      }
      return [...prev, account];
    });
  };

  const handleDeleteAdminAccount = (id: string) => {
    setAdminAccounts((prev) => prev.filter((a) => a.id !== id));
  };

  const handleResetDatabases = () => {
    const fresh = resetAllDatabases();
    setAduanList(fresh.aduan);
    setKemitraanList(fresh.kemitraan);
    setInformasiList(fresh.informasi);
    setPageContent(fresh.pageContent);
  };

  const handleGoToCekStatus = (aduanId: string) => {
    setCekStatusInitialId(aduanId);
    setActiveMenu('cek-status');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAdminLogin = (username: string, password: string): { ok: boolean; error?: string } => {
    const cleanUser = username.trim().toLowerCase();
    const matched = cleanUser
      ? adminAccounts.find(
          (acc) =>
            acc.isActive &&
            acc.username.toLowerCase() === cleanUser &&
            acc.password === password
        )
      : adminAccounts.find(
          (acc) => acc.isActive && acc.role === 'Super Admin' && acc.password === password
        ) || adminAccounts.find((acc) => acc.isActive && acc.password === password);

    if (!matched) {
      return { ok: false, error: 'Username atau kata sandi tidak sesuai.' };
    }

    setLoggedInAdminId(matched.id);
    try {
      sessionStorage.setItem('sekolah_melayani_admin_id', matched.id);
    } catch {
      // ignore storage errors
    }
    showNotify(`Selamat datang, ${matched.namaLengkap}.`, 'success');
    return { ok: true };
  };

  const handleAdminLogout = () => {
    setLoggedInAdminId(null);
    try {
      sessionStorage.removeItem('sekolah_melayani_admin_id');
    } catch {
      // ignore storage errors
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopNav
        activeMenu={activeMenu}
        onNavigate={setActiveMenu}
        brandTitle={pageContent.brandTitle}
        navCtaLabel={pageContent.navCtaLabel}
      />

      <main className="flex-1">
        {activeMenu === 'informasi' && (
          <InformasiPage
            aduanList={aduanList}
            kemitraanList={kemitraanList}
            informasiList={informasiList}
            pageContent={pageContent}
            onNavigate={setActiveMenu}
            onNotify={showNotify}
          />
        )}

        {activeMenu === 'formulir' && (
          <FormulirAduanPage
            aduanList={aduanList}
            pageContent={pageContent}
            onSubmitAduan={handleSubmitAduan}
            onGoToCekStatus={handleGoToCekStatus}
            onNotify={showNotify}
          />
        )}

        {activeMenu === 'cek-status' && (
          <CekStatusPage
            aduanList={aduanList}
            pageContent={pageContent}
            initialSearchId={cekStatusInitialId}
            onNotify={showNotify}
          />
        )}

        {activeMenu === 'admin' && (
          <AdminPanelPage
            currentAdmin={currentAdmin}
            adminAccounts={adminAccounts}
            onLogin={handleAdminLogin}
            onLogout={handleAdminLogout}
            aduanList={aduanList}
            kemitraanList={kemitraanList}
            informasiList={informasiList}
            pageContent={pageContent}
            onUpdateAduan={handleUpdateAduan}
            onDeleteAduan={handleDeleteAduan}
            onUpsertKemitraan={handleUpsertKemitraan}
            onDeleteKemitraan={handleDeleteKemitraan}
            onUpsertInformasi={handleUpsertInformasi}
            onDeleteInformasi={handleDeleteInformasi}
            onUpdatePageContent={setPageContent}
            onUpsertAdminAccount={handleUpsertAdminAccount}
            onDeleteAdminAccount={handleDeleteAdminAccount}
            onResetDatabases={handleResetDatabases}
            onNotify={showNotify}
          />
        )}
      </main>

      {/* Clean Quiet Footer */}
      <footer className="bg-white border-t border-slate-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p className="font-medium text-slate-700">{pageContent.footerText}</p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => {
                setActiveMenu('informasi');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-navy-900 cursor-pointer"
            >
              Portal Informasi
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveMenu('formulir');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-navy-900 cursor-pointer"
            >
              Formulir Aduan
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveMenu('cek-status');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-navy-900 cursor-pointer"
            >
              Cek Status
            </button>
          </div>
        </div>
      </footer>

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 right-5 z-50 max-w-sm rounded-xl border px-4 py-3 shadow-lg flex items-start gap-3 ${
            toast.type === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-900'
              : 'bg-navy-900 border-navy-800 text-white'
          }`}
        >
          {toast.type === 'error' ? (
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
          )}
          <p className="text-xs sm:text-sm font-medium leading-snug">{toast.message}</p>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Tutup notifikasi"
            className="opacity-75 hover:opacity-100 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
