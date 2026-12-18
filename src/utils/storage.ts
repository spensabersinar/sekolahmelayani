import { AdminAccount, AduanItem, InformasiItem, KemitraanItem, PageContentConfig } from '../types';
import {
  DEFAULT_PAGE_CONTENT,
  INITIAL_ADMINS,
  INITIAL_ADUAN,
  INITIAL_INFORMASI,
  INITIAL_KEMITRAAN,
} from '../data/initialData';

const KEYS = {
  ADUAN: 'sekolah_melayani_aduan_v1',
  KEMITRAAN: 'sekolah_melayani_kemitraan_v1',
  INFORMASI: 'sekolah_melayani_informasi_v1',
  COUNTER: 'sekolah_melayani_aduan_counter_v1',
  ADMINS: 'sekolah_melayani_admins_v1',
  PAGE_CONTENT: 'sekolah_melayani_page_content_v1',
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error('Gagal menyimpan ke localStorage:', err);
  }
}

export function loadAduanList(): AduanItem[] {
  const existing = safeRead<AduanItem[] | null>(KEYS.ADUAN, null);
  if (!existing) {
    safeWrite(KEYS.ADUAN, INITIAL_ADUAN);
    safeWrite(KEYS.COUNTER, INITIAL_ADUAN.length);
    return INITIAL_ADUAN;
  }
  return existing.map((item) => {
    if ((item.kategori as string) === 'Hubungan Sosial') {
      return { ...item, kategori: 'Perundungan' };
    }
    return item;
  });
}

export function saveAduanList(list: AduanItem[]): void {
  safeWrite(KEYS.ADUAN, list);
}

export function getNextAduanPrimaryKey(currentList: AduanItem[]): string {
  const storedCounter = safeRead<number>(KEYS.COUNTER, 0);
  // Also scan existing IDs so counter never collides
  const maxFromIds = currentList.reduce((max, item) => {
    const match = item.id.match(/ADU-\d{4}-(\d+)/);
    if (!match) return max;
    const num = parseInt(match[1], 10);
    return Number.isNaN(num) ? max : Math.max(max, num);
  }, 0);
  const nextNumber = Math.max(storedCounter, maxFromIds) + 1;
  safeWrite(KEYS.COUNTER, nextNumber);
  return `ADU-2026-${String(nextNumber).padStart(4, '0')}`;
}

export function peekNextAduanPrimaryKey(currentList: AduanItem[]): string {
  const storedCounter = safeRead<number>(KEYS.COUNTER, 0);
  const maxFromIds = currentList.reduce((max, item) => {
    const match = item.id.match(/ADU-\d{4}-(\d+)/);
    if (!match) return max;
    const num = parseInt(match[1], 10);
    return Number.isNaN(num) ? max : Math.max(max, num);
  }, 0);
  const nextNumber = Math.max(storedCounter, maxFromIds) + 1;
  return `ADU-2026-${String(nextNumber).padStart(4, '0')}`;
}

export function loadKemitraanList(): KemitraanItem[] {
  const existing = safeRead<KemitraanItem[] | null>(KEYS.KEMITRAAN, null);
  if (!existing) {
    safeWrite(KEYS.KEMITRAAN, INITIAL_KEMITRAAN);
    return INITIAL_KEMITRAAN;
  }
  return existing;
}

export function saveKemitraanList(list: KemitraanItem[]): void {
  safeWrite(KEYS.KEMITRAAN, list);
}

export function loadInformasiList(): InformasiItem[] {
  const existing = safeRead<InformasiItem[] | null>(KEYS.INFORMASI, null);
  if (!existing) {
    safeWrite(KEYS.INFORMASI, INITIAL_INFORMASI);
    return INITIAL_INFORMASI;
  }
  return existing;
}

export function saveInformasiList(list: InformasiItem[]): void {
  safeWrite(KEYS.INFORMASI, list);
}

export function loadAdminAccounts(): AdminAccount[] {
  const existing = safeRead<AdminAccount[] | null>(KEYS.ADMINS, null);
  if (!existing || existing.length === 0) {
    safeWrite(KEYS.ADMINS, INITIAL_ADMINS);
    return INITIAL_ADMINS;
  }
  return existing;
}

export function saveAdminAccounts(list: AdminAccount[]): void {
  safeWrite(KEYS.ADMINS, list);
}

export function loadPageContent(): PageContentConfig {
  const existing = safeRead<Partial<PageContentConfig> | null>(KEYS.PAGE_CONTENT, null);
  if (!existing) {
    safeWrite(KEYS.PAGE_CONTENT, DEFAULT_PAGE_CONTENT);
    return DEFAULT_PAGE_CONTENT;
  }
  return { ...DEFAULT_PAGE_CONTENT, ...existing };
}

export function savePageContent(config: PageContentConfig): void {
  safeWrite(KEYS.PAGE_CONTENT, config);
}

export function resetAllDatabases(): {
  aduan: AduanItem[];
  kemitraan: KemitraanItem[];
  informasi: InformasiItem[];
  pageContent: PageContentConfig;
} {
  safeWrite(KEYS.ADUAN, INITIAL_ADUAN);
  safeWrite(KEYS.COUNTER, INITIAL_ADUAN.length);
  safeWrite(KEYS.KEMITRAAN, INITIAL_KEMITRAAN);
  safeWrite(KEYS.INFORMASI, INITIAL_INFORMASI);
  safeWrite(KEYS.PAGE_CONTENT, DEFAULT_PAGE_CONTENT);
  return {
    aduan: INITIAL_ADUAN,
    kemitraan: INITIAL_KEMITRAAN,
    informasi: INITIAL_INFORMASI,
    pageContent: DEFAULT_PAGE_CONTENT,
  };
}

export function formatTanggalIndonesia(dateStr: string): string {
  if (!dateStr) return '-';
  const parsed = new Date(dateStr + 'T00:00:00');
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function maskStudentName(name: string): string {
  if (!name) return 'Siswa';
  return name
    .trim()
    .split(/\s+/)
    .map((part) => {
      if (part.length <= 1) return part;
      if (part.length === 2) return `${part[0]}*`;
      return `${part[0]}${'*'.repeat(Math.min(part.length - 1, 5))}`;
    })
    .join(' ');
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
