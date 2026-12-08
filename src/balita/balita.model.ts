import z from "zod";
import type { Prisma } from "../generated/client.js";
import { periksa_balita_tipe_kunjungan } from "../generated/enums.js";

export const CreatePeriksaBalitaSchema = z.object({
  tanggal_survey: z.coerce.date(),
  periode_survey: z.string(),
  tipe_kunjungan: z.enum(["Datang_Langsung", "Kunjungan_Rumah"]),
  usia_bulan: z.coerce.number().int(),
  bb_terkini: z.coerce.number().positive(),
  pb_terkini: z.coerce.number().positive(),
  lika: z.coerce.number().positive(),
  lila: z.coerce.number().positive(),
});

export type CreatePeriksaBalitaRequest = z.infer<
  typeof CreatePeriksaBalitaSchema
>;

export const SearchPeriksaBalitaSchema = z.object({
  q: z.string().trim().optional(),
  tipe: z.enum(periksa_balita_tipe_kunjungan).optional(),
  // from: z.coerce.date().optional(),
  // to: z.coerce.date().optional(),
  take: z.coerce.number().int().min(1).max(100).default(10),
  page: z.coerce.number().int().min(1).default(1),
});

export type SearchPeriksaBalitaQuery = z.infer<
  typeof SearchPeriksaBalitaSchema
>;

export type BalitaRow = {
  id: string;
  warga_id: string;
  tanggal_survey: Date;
  periode_survey: string;
  tipe_kunjungan: "Datang_Langsung" | "Kunjungan_Rumah";
  usia_bulan: number;
  bb_terkini: Prisma.Decimal;
  pb_terkini: Prisma.Decimal;
  lika: Prisma.Decimal;
  lila: Prisma.Decimal;
  kategori_lika: string;
  kategori_lila: string;
  warga__id: string;
  warga__nik: string;
  warga__nama: string;
  warga__jenis_kelamin: "L" | "P";
  warga__tanggal_lahir: Date;
  warga__kategori: string;
};

export type BalitaItem = {
  id: string;
  warga_id: string;
  tanggal_survey: string;
  periode_survey: string;
  tipe_kunjungan: periksa_balita_tipe_kunjungan;
  usia_bulan: number;
  bb_terkini: number;
  pb_terkini: number;
  lika: number;
  lila: number;
  kategori_lika: string;
  kategori_lila: string;
  warga: {
    id: string;
    nik: string;
    nama: string;
    jenis_kelamin: "L" | "P";
    tanggal_lahir: string;
    kategori: string;
  };
};

export type GetAllTotal = {
  total: number;
};
