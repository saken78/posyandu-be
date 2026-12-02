import z from "zod";
import { periksa_remaja_tipe_kunjungan } from "../generated/enums.js";

export const CreatePeriksaRemajaSchema = z.object({
  tanggal_survey: z.coerce.date(),
  periode_survey: z.string(),
  tipe_kunjungan: z.enum(["Datang_Langsung", "Kunjungan_Rumah"]),
  berat_badan: z.coerce.number().positive().finite(),
  tinggi_badan: z.coerce.number().positive().finite(),
  lila: z.coerce.number().optional(),
  lingkar_perut: z.coerce.number().optional(),
});

export type CreatePeriksaRemajaRequest = z.infer<
  typeof CreatePeriksaRemajaSchema
>;

export const SearchPeriksaRemajaSchema = z.object({
  q: z.string().trim().optional(),
  tipe: z.enum(periksa_remaja_tipe_kunjungan).optional(),
  take: z.coerce.number().int().min(1).max(100).default(10),
  page: z.coerce.number().int().min(1).default(1),
});

export type SearchPeriksaRemajaQuery = z.infer<
  typeof SearchPeriksaRemajaSchema
>;
