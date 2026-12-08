import z from "zod";
import type { Prisma } from "../generated/client.js";
import { periksa_pra_sekolah_tipe_kunjungan } from "../generated/enums.js";

export const CreatePeriksaPraSekolahSchema = z.object({
  tanggal_survey: z.coerce.date(),
  periode_survey: z.string(),
  tipe_kunjungan: z.enum(["Datang_Langsung", "Kunjungan_Rumah"]),
  berat_badan: z.coerce.number().positive().finite(),
  tinggi_badan: z.coerce.number().positive().finite(),
  lika: z.coerce.number().positive(),
  lingkar_perut: z.coerce.number().positive(),
});

export type CreatePeriksaPraSekolahRequest = z.infer<
  typeof CreatePeriksaPraSekolahSchema
>;

export const SearchPeriksaPraSekolahSchema = z.object({
  q: z.string().trim().optional(),
  tipe: z.enum(periksa_pra_sekolah_tipe_kunjungan).optional(),
  take: z.coerce.number().int().min(1).max(100).default(10),
  page: z.coerce.number().int().min(1).default(1),
});

export type SearchPeriksaPraSekolahRequest = z.infer<
  typeof SearchPeriksaPraSekolahSchema
>;

export type PraSekolahRow = {
  id: string;
  warga_id: string;
  tanggal_survey: Date;
  periode_survey: string;
  tipe_kunjungan: "Datang_Langsung" | "Kunjungan_Rumah";
  berat_badan: Prisma.Decimal;
  tinggi_badan: Prisma.Decimal;
  lika: Prisma.Decimal;
  kategori_lika: string;
  lingkar_perut: Prisma.Decimal;
  nilai_imt: Prisma.Decimal;
  keterangan_imt: string;
  warga__id: string;
  warga__nik: string;
  warga__nama: string;
  warga__jenis_kelamin: "L" | "P";
  warga__tanggal_lahir: Date;
  warga__kategori: string;
};

export type GetAllTotal = {
  total: number;
};

export type PraSekolahItem = {
  id: string;
  warga_id: string;
  tanggal_survey: string;
  periode_survey: string;
  tipe_kunjungan: "Datang_Langsung" | "Kunjungan_Rumah";
  berat_badan: number;
  tinggi_badan: number;
  lika: number;
  kategori_lika: string;
  lingkar_perut: number;
  nilai_imt: number;
  keterangan_imt: string;
  warga: {
    id: string;
    nik: string;
    nama: string;
    jenis_kelamin: "L" | "P";
    tanggal_lahir: string;
    kategori: string;
  };
};
