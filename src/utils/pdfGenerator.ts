import { AduanItem } from '../types';
import { formatTanggalIndonesia, maskStudentName } from './storage';

interface JsPDFWindow extends Window {
  jspdf?: {
    jsPDF: new (options?: { orientation?: string; unit?: string; format?: string }) => {
      setFillColor: (r: number, g: number, b: number) => void;
      setDrawColor: (r: number, g: number, b: number) => void;
      setTextColor: (r: number, g: number, b: number) => void;
      setFont: (fontName: string, fontStyle?: string) => void;
      setFontSize: (size: number) => void;
      rect: (x: number, y: number, w: number, h: number, style?: string) => void;
      roundedRect: (x: number, y: number, w: number, h: number, rx: number, ry: number, style?: string) => void;
      line: (x1: number, y1: number, x2: number, y2: number) => void;
      text: (text: string | string[], x: number, y: number, options?: Record<string, unknown>) => void;
      splitTextToSize: (text: string, maxWidth: number) => string[];
      addImage: (imageData: string, format: string, x: number, y: number, w: number, h: number) => void;
      addPage: () => void;
      save: (filename: string) => void;
      internal: {
        pageSize: {
          getWidth: () => number;
          getHeight: () => number;
        };
      };
    };
  };
}

export interface PdfGenerateOptions {
  maskName?: boolean;
}

export function generateAduanPdf(aduan: AduanItem, options: PdfGenerateOptions = {}): { ok: boolean; error?: string } {
  const win = window as unknown as JsPDFWindow;
  const JsPDFConstructor = win.jspdf?.jsPDF;

  if (!JsPDFConstructor) {
    return {
      ok: false,
      error: 'Library jsPDF sedang dimuat atau tidak tersedia. Periksa koneksi internet Anda lalu coba lagi.',
    };
  }

  try {
    const doc = new JsPDFConstructor({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 16;
    const contentWidth = pageWidth - margin * 2;

    // Header Banner (Navy #0F2A4A)
    doc.setFillColor(15, 42, 74);
    doc.rect(0, 0, pageWidth, 34, 'F');

    // Accent strip (Soft Gold #FACC15)
    doc.setFillColor(250, 204, 21);
    doc.rect(0, 34, pageWidth, 2, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.text('SUARA SISWA DIDENGAR DAN DITINDAKLANJUTI', margin, 14);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('Laporan Resmi Layanan Aspirasi & Informasi — Sekolah Melayani', margin, 21);
    doc.setFontSize(8.5);
    doc.setTextColor(203, 213, 225);
    doc.text(`Dokumen Resmi · Nomor Registrasi: ${aduan.id}`, margin, 28);

    let y = 46;

    // Summary Box
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(margin, y, contentWidth, 42, 2, 2, 'FD');

    const displayName = options.maskName ? maskStudentName(aduan.namaSiswa) : aduan.namaSiswa;
    const verificationLabel = aduan.isVerified ? 'Terverifikasi Admin' : 'Menunggu Verifikasi Admin';

    const leftX = margin + 5;
    const rightX = margin + contentWidth / 2 + 4;

    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'bold');
    doc.text('NOMOR ADUAN (PRIMARY KEY)', leftX, y + 7);
    doc.text('TANGGAL MASUK', rightX, y + 7);

    doc.setFontSize(10.5);
    doc.setTextColor(15, 42, 74);
    doc.text(aduan.id, leftX, y + 13);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(30, 41, 59);
    doc.text(formatTanggalIndonesia(aduan.tanggal), rightX, y + 13);

    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'bold');
    doc.text('IDENTITAS SISWA', leftX, y + 22);
    doc.text('KATEGORI ADUAN', rightX, y + 22);

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(30, 41, 59);
    doc.text(`${displayName} (${aduan.kelas})`, leftX, y + 28);
    const kategoriDisplay =
      aduan.kategori === 'Perundungan' && aduan.peranPerundungan
        ? `${aduan.kategori} (${aduan.peranPerundungan})`
        : aduan.kategori;
    doc.text(kategoriDisplay, rightX, y + 28);

    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'bold');
    doc.text('STATUS VERIFIKASI', leftX, y + 35);
    doc.text('STATUS TINDAK LANJUT', rightX, y + 35);

    doc.setFontSize(9.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(aduan.isVerified ? 5 : 180, aduan.isVerified ? 150 : 83, aduan.isVerified ? 105 : 9);
    doc.text(verificationLabel, leftX, y + 40);

    doc.setTextColor(15, 42, 74);
    doc.text(aduan.isVerified ? aduan.statusTindakLanjut : 'Belum Ditentukan', rightX, y + 40);

    y += 52;

    const ensureSpace = (needed: number) => {
      if (y + needed > pageHeight - 24) {
        doc.addPage();
        y = 20;
      }
    };

    const drawSection = (title: string, body: string, accentRgb?: [number, number, number]) => {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      if (accentRgb) {
        doc.setTextColor(accentRgb[0], accentRgb[1], accentRgb[2]);
      } else {
        doc.setTextColor(15, 42, 74);
      }
      const lines = doc.splitTextToSize(body || '-', contentWidth - 8);
      const boxHeight = Math.max(16, lines.length * 5.2 + 10);
      ensureSpace(boxHeight + 12);

      doc.text(title, margin, y);
      y += 3;

      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(203, 213, 225);
      doc.roundedRect(margin, y, contentWidth, boxHeight, 1.5, 1.5, 'FD');

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(30, 41, 59);
      doc.text(lines, margin + 4, y + 7);
      y += boxHeight + 8;
    };

    drawSection('1. Saran / Masukan / Aduan Siswa', aduan.isiAduan);

    if (aduan.lampiran) {
      const attachmentText = `Nama Berkas: ${aduan.lampiran.fileName} (${aduan.lampiran.fileType || 'dokumen'})`;
      drawSection('2. Lampiran Bukti Dokumen', attachmentText);

      if (aduan.lampiran.previewDataUrl && aduan.lampiran.previewDataUrl.startsWith('data:image/')) {
        ensureSpace(58);
        try {
          const imgFormat = aduan.lampiran.previewDataUrl.includes('image/png') ? 'PNG' : 'JPEG';
          doc.addImage(aduan.lampiran.previewDataUrl, imgFormat, margin, y, 70, 48);
          y += 54;
        } catch {
          // Ignore image embed errors gracefully
        }
      }
    }

    if (aduan.isVerified) {
      drawSection(
        aduan.lampiran ? '3. Kalimat Saran / Tanggapan Resmi Admin' : '2. Kalimat Saran / Tanggapan Resmi Admin',
        aduan.kalimatSaran || 'Aduan telah diverifikasi dan dicatat oleh tim layanan sekolah.',
        [5, 150, 105]
      );

      if (aduan.statusTindakLanjut === 'Belum Dapat Dilakukan') {
        drawSection(
          'Alasan Belum Dapat Dilakukan',
          aduan.alasanBelumDapatDilakukan || 'Belum ada keterangan tambahan.',
          [185, 28, 28]
        );
      }
    } else {
      drawSection(
        aduan.lampiran ? '3. Status Tanggapan' : '2. Status Tanggapan',
        'Menunggu Verifikasi Admin — Pesan tanggapan resmi belum tersedia.'
      );
    }

    // Footer
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, pageHeight - 16, pageWidth - margin, pageHeight - 16);
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    const printedAt = new Date().toLocaleString('id-ID');
    doc.text(`Dicetak dari Portal Sekolah Melayani pada ${printedAt}`, margin, pageHeight - 10);
    doc.text(`Kode Referensi: ${aduan.id}`, pageWidth - margin, pageHeight - 10, { align: 'right' });

    doc.save(`Laporan-Aduan-${aduan.id}.pdf`);
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Gagal membuat file PDF.',
    };
  }
}
