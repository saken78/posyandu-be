import z from "zod";
import { warga_kategori } from "../generated/enums.js";
import type { Prisma } from "../generated/client.js";

export const CreateWargaSchema = z.object({
  no_kk: z.string().min(1),
  nik: z.string().min(1),
  nama: z.string().min(1),
  jenis_kelamin: z.enum(["L", "P"]),
  tanggal_lahir: z.coerce.date(),
  alamat_ktp: z.string(),
  alamat_tinggal: z.string(),
  kategori: z.enum(warga_kategori),
  golongan_darah: z.string().optional(),
  anak_ke: z.coerce.number().int().optional(),
  bb_lahir: z.coerce.number().positive(),
  pb_lahir: z.coerce.number().positive(),
});

export type CreateWargaRequest = z.infer<typeof CreateWargaSchema>;

export const UpdateWargaSchema = z.object({
  nama: z.string().min(1).optional(),
  alamat_ktp: z.string().optional(),
  alamat_tinggal: z.string().optional(),
  kategori: z.enum(warga_kategori).optional(),
  golongan_darah: z.string().optional().optional(),
  anak_ke: z.coerce.number().int().optional(),
  bb_lahir: z.coerce.number().positive().optional(),
  pb_lahir: z.coerce.number().positive().optional(),
});

export type UpdateWargaRequest = z.infer<typeof UpdateWargaSchema>;

export const SearchWargaSchema = z.object({
  q: z.string().trim(),
  take: z.coerce.number().int().min(1).max(100).default(10),
  page: z.coerce.number().int().min(1).default(1),
});

export type SearchWargaQuery = z.infer<typeof SearchWargaSchema>;

export class WargaResponse {
  id!: string;
  no_kk!: string;
  nik!: string;
  nama!: string;
  jenis_kelamin!: "L" | "P";
  tanggal_lahir!: Date;
  alamat_ktp!: string;
  alamat_tinggal!: string;
  bb_lahir!: Prisma.Decimal | number;
  pb_lahir!: Prisma.Decimal | number;
  golongan_darah?: string | null;
  anak_ke?: number | null;
  kategori!: warga_kategori;
  created_at?: Date | null;
}

export class WargaRow {
  id!: string;
  no_kk!: string;
  nik!: string;
  nama!: string;
  jenis_kelamin!: "L" | "P";
  tanggal_lahir!: Date;
  alamat_ktp!: string;
  alamat_tinggal!: string;
  kategori!: warga_kategori;
  golongan_darah!: string | null;
  anak_ke!: number | null;
  bb_lahir!: Prisma.Decimal | number;
  pb_lahir!: Prisma.Decimal | number;
}

export type WargaItem = {
  id: string;
  no_kk: string;
  nik: string;
  nama: string;
  jenis_kelamin: "L" | "P";
  tanggal_lahir: string;
  kategori: warga_kategori;
  alamat_ktp: string;
  alamat_tinggal: string;
  golongan_darah: string | null;
  anak_ke: number | null;
  bb_lahir: number;
  pb_lahir: number;
};

export type WargaSearchResponse = {
  data: WargaItem[];
  page: number;
  take: number;
  total: number;
};

export type TotalRow = {
  total: number;
};
