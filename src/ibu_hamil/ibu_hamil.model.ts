import z from "zod";
import { periksa_ibu_hamil_tipe_kunjungan } from "../generated/enums.js";
import type { Prisma } from "../generated/client.js";

export const CreatePeriksaIbuHamilSchema = z.object({
  tanggal_survey: z.coerce.date(),
  periode_survey: z.string(),
  tipe_kunjungan: z.enum(["Datang_Langsung", "Kunjungan_Rumah"]),
  berat_badan: z.coerce.number().positive().finite(),
  tinggi_badan: z.coerce.number().positive().finite(),
  lila: z.coerce.number().positive(),
  usia_kandungan: z.number().positive(),
  systolic: z.number().positive(),
  diastolic: z.number().positive(),
});

export type CreatePeriksaIbuHamilRequest = z.infer<
  typeof CreatePeriksaIbuHamilSchema
>;

export const SearchPeriksaIbuHamilSchema = z.object({
  q: z.string().trim().optional(),
  tipe: z.enum(periksa_ibu_hamil_tipe_kunjungan).optional(),
  take: z.coerce.number().int().min(1).max(100).default(10),
  page: z.coerce.number().int().min(1).default(1),
});

export type SearchPeriksaIbuHamilQuery = z.infer<
  typeof SearchPeriksaIbuHamilSchema
>;

export type IbuHamilRow = {
  id: string;
  warga_id: string;
  tanggal_survey: Date;
  periode_survey: string;
  tipe_kunjungan: "Datang_Langsung" | "Kunjungan_Rumah";
  berat_badan: Prisma.Decimal;
  tinggi_badan: Prisma.Decimal;
  lila: Prisma.Decimal;
  kategori_lila: string;
  usia_kandungan: number;
  diastolic: number;
  systolic: number;
  warga__id: string;
  warga__nik: string;
  warga__nama: string;
  warga__jenis_kelamin: "L" | "P";
  warga__tanggal_lahir: Date;
  warga__kategori: string;
};

export type TotalRow = {
  total: number;
};
