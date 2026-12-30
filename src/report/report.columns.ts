import type { ReportRow } from "./report.model.js";

export type Kolom = {
  key: keyof ReportRow;
  header: string;
  width: number;
  numFmt?: string;
};

const KOLOM_WARGA: Kolom[] = [
  { key: "nama", header: "Nama", width: 26 },
  { key: "nik", header: "NIK", width: 22 },
  { key: "no_kk", header: "No. KK", width: 22 },
  { key: "jenis_kelamin", header: "L/P", width: 8 },
  { key: "tanggal_lahir", header: "Tgl Lahir", width: 14 },
  { key: "tanggal_survey", header: "Tgl Survey", width: 14 },
  { key: "periode_survey", header: "Periode", width: 12 },
  { key: "tipe_kunjungan", header: "Tipe Kunjungan", width: 18 },
];

const KOLOM_UKUR_IMT: Kolom[] = [
  { key: "berat_badan", header: "BB (kg)", width: 10, numFmt: "0.00" },
  { key: "tinggi_badan", header: "TB (cm)", width: 10, numFmt: "0.00" },
  {
    key: "lingkar_perut",
    header: "Lingkar Perut (cm)",
    width: 16,
    numFmt: "0.00",
  },
  { key: "nilai_imt", header: "IMT", width: 9, numFmt: "0.00" },
  { key: "keterangan_imt", header: "Ket. IMT", width: 18 },
];

export const KOLOM_PER_KATEGORI: Record<string, Kolom[]> = {
  Balita: [
    ...KOLOM_WARGA,
    { key: "usia_bulan", header: "Usia (bln)", width: 10 },
    { key: "bb_terkini", header: "BB (kg)", width: 10, numFmt: "0.00" },
    { key: "pb_terkini", header: "PB (cm)", width: 10, numFmt: "0.00" },
    { key: "lika", header: "LIKA (cm)", width: 11, numFmt: "0.00" },
    { key: "lila", header: "LILA (cm)", width: 11, numFmt: "0.00" },
    { key: "kategori_lika", header: "Kat. LIKA", width: 16 },
    { key: "kategori_lila", header: "Kat. LILA", width: 16 },
  ],
  Anak_Pra_Sekolah: [
    ...KOLOM_WARGA,
    ...KOLOM_UKUR_IMT,
    { key: "lika", header: "LIKA (cm)", width: 11, numFmt: "0.00" },
    { key: "kategori_lika", header: "Kat. LIKA", width: 16 },
  ],
  Usia_Sekolah___Remaja: [
    ...KOLOM_WARGA,
    ...KOLOM_UKUR_IMT,
    { key: "lila", header: "LILA (cm)", width: 11, numFmt: "0.00" },
    { key: "kategori_lila", header: "Kat. LILA", width: 16 },
  ],
  Usia_Dewasa: [
    ...KOLOM_WARGA,
    ...KOLOM_UKUR_IMT,
    { key: "lila", header: "LILA (cm)", width: 11, numFmt: "0.00" },
    { key: "kategori_lila", header: "Kat. LILA", width: 16 },
    { key: "kb", header: "KB", width: 14 },
  ],
  Lansia: [
    ...KOLOM_WARGA,
    ...KOLOM_UKUR_IMT,
    { key: "lila", header: "LILA (cm)", width: 11, numFmt: "0.00" },
    { key: "kategori_lila", header: "Kat. LILA", width: 16 },
  ],
  Ibu_Hamil: [
    ...KOLOM_WARGA,
    { key: "berat_badan", header: "BB (kg)", width: 10, numFmt: "0.00" },
    { key: "tinggi_badan", header: "TB (cm)", width: 10, numFmt: "0.00" },
    { key: "lila", header: "LILA (cm)", width: 11, numFmt: "0.00" },
    { key: "kategori_lila", header: "Kat. LILA", width: 16 },
    { key: "usia_kandungan", header: "Usia Kandungan", width: 16 },
    { key: "systolic", header: "Sistolic", width: 11 },
    { key: "diastolic", header: "Diastolic", width: 11 },
  ],
};

export function formatCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return "-";
  if (typeof value === "number") {
    return Number.isInteger(value) ? String(value) : value.toFixed(2);
  }
  return value === "" ? "-" : value;
}
