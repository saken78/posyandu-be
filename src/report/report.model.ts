import { z } from "zod";

export const ReportKategoriSchema = z.enum([
  "Ibu_Hamil",
  "Balita",
  "Anak_Pra_Sekolah",
  "Usia_Sekolah___Remaja",
  "Usia_Dewasa",
  "Lansia",
]);

export const ReportTipeKunjunganSchema = z.enum([
  "Datang_Langsung",
  "Kunjungan_Rumah",
]);

export const ReportQuerySchema = z
  .object({
    kategori: ReportKategoriSchema.optional(),
    periode_survey: z.string().trim().min(1).optional(),
    tanggal_dari: z.coerce.date().optional(),
    tanggal_sampai: z.coerce.date().optional(),
    tipe_kunjungan: ReportTipeKunjunganSchema.optional(),
    q: z.string().trim().optional(),
  })
  .refine(
    (value) =>
      !value.tanggal_dari ||
      !value.tanggal_sampai ||
      value.tanggal_dari <= value.tanggal_sampai,
    { message: "tanggal_dari must be on or before tanggal_sampai" },
  );

export type ReportKategori = z.infer<typeof ReportKategoriSchema>;
export type ReportModelQuery = z.infer<typeof ReportQuerySchema>;

export type ReportRow = {
  kategori: string;
  nama: string;
  nik: string;
  no_kk: string;
  jenis_kelamin: string;
  tanggal_lahir: string;
  alamat_tinggal: string;
  tanggal_survey: string;
  periode_survey: string;
  tipe_kunjungan: string;
  usia_bulan: number | null;
  bb_terkini: number | null;
  pb_terkini: number | null;
  berat_badan: number | null;
  tinggi_badan: number | null;
  lika: number | null;
  lila: number | null;
  lingkar_perut: number | null;
  nilai_imt: number | null;
  keterangan_imt: string | null;
  kategori_lika: string | null;
  kategori_lila: string | null;
  usia_kandungan: number | null;
  systolic: number | null;
  diastolic: number | null;
  kb: string | null;
};

export type ReportSummary = {
  total_warga: number;
  total_pemeriksaan: number;
  per_kategori: Record<string, number>;
};

export type ReportDataset = {
  filter: ReportModelQuery;
  generated_at: Date;
  generated_by: string | null;
  summary: ReportSummary;
  rowsByKategori: Record<string, ReportRow[]>;
};

export type RenderedReport = {
  filename: string;
  contentType: string;
  buffer: Buffer;
};
