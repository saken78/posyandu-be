import { HttpException, HttpStatus, Injectable } from "@nestjs/common";
import { Prisma } from "../generated/client.js";
import { angkaNullable, toDateOnly } from "../lib/helper.js";
import { prisma } from "../lib/prisma.js";
import type {
  ReportKategori,
  ReportModelQuery,
  ReportRow,
} from "./report.model.js";

const MAX_ROWS_PER_KATEGORI = 10_000;

const KONFIG_KATEGORI: Record<
  ReportKategori,
  { table: string; columns: readonly string[] }
> = {
  Balita: {
    table: "periksa_balita",
    columns: [
      "usia_bulan",
      "bb_terkini",
      "pb_terkini",
      "lika",
      "lila",
      "kategori_lika",
      "kategori_lila",
    ],
  },
  Anak_Pra_Sekolah: {
    table: "periksa_pra_sekolah",
    columns: [
      "berat_badan",
      "tinggi_badan",
      "lika",
      "kategori_lika",
      "lingkar_perut",
      "nilai_imt",
      "keterangan_imt",
    ],
  },
  Usia_Sekolah___Remaja: {
    table: "periksa_remaja",
    columns: [
      "berat_badan",
      "tinggi_badan",
      "lila",
      "kategori_lila",
      "lingkar_perut",
      "nilai_imt",
      "keterangan_imt",
    ],
  },
  Usia_Dewasa: {
    table: "periksa_dewasa",
    columns: [
      "berat_badan",
      "tinggi_badan",
      "lila",
      "kategori_lila",
      "lingkar_perut",
      "nilai_imt",
      "keterangan_imt",
      "kb",
    ],
  },
  Lansia: {
    table: "periksa_lansia",
    columns: [
      "berat_badan",
      "tinggi_badan",
      "lila",
      "kategori_lila",
      "lingkar_perut",
      "nilai_imt",
      "keterangan_imt",
    ],
  },
  Ibu_Hamil: {
    table: "periksa_ibu_hamil",
    columns: [
      "berat_badan",
      "tinggi_badan",
      "lila",
      "kategori_lila",
      "usia_kandungan",
      "systolic",
      "diastolic",
    ],
  },
};

const SEMUA_KOLOM_UKUR = [
  "usia_bulan",
  "bb_terkini",
  "pb_terkini",
  "berat_badan",
  "tinggi_badan",
  "lika",
  "lila",
  "lingkar_perut",
  "nilai_imt",
  "keterangan_imt",
  "kategori_lika",
  "kategori_lila",
  "usia_kandungan",
  "systolic",
  "diastolic",
  "kb",
] as const;

function buildSelectUkur(columns: readonly string[]): string {
  return SEMUA_KOLOM_UKUR.map((col) =>
    columns.includes(col) ? `p.${col} AS ${col}` : `NULL AS ${col}`,
  ).join(",\n    ");
}

function teks(value: unknown): string {
  return value === null || value === undefined ? "" : String(value);
}

function teksNullable(value: unknown): string | null {
  return value === null || value === undefined ? null : String(value);
}

function tanggalOnly(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (value instanceof Date) return toDateOnly(value);
  return toDateOnly(String(value));
}

function mapRow(raw: Record<string, unknown>): ReportRow {
  return {
    kategori: teks(raw["kategori"]),
    nama: teks(raw["nama"]),
    nik: teks(raw["nik"]),
    no_kk: teks(raw["no_kk"]),
    jenis_kelamin: teks(raw["jenis_kelamin"]),
    tanggal_lahir: tanggalOnly(raw["tanggal_lahir"]),
    alamat_tinggal: teks(raw["alamat_tinggal"]),
    tanggal_survey: tanggalOnly(raw["tanggal_survey"]),
    periode_survey: teks(raw["periode_survey"]),
    tipe_kunjungan: teks(raw["tipe_kunjungan"]),
    usia_bulan: angkaNullable(raw["usia_bulan"]),
    bb_terkini: angkaNullable(raw["bb_terkini"]),
    pb_terkini: angkaNullable(raw["pb_terkini"]),
    berat_badan: angkaNullable(raw["berat_badan"]),
    tinggi_badan: angkaNullable(raw["tinggi_badan"]),
    lika: angkaNullable(raw["lika"]),
    lila: angkaNullable(raw["lila"]),
    lingkar_perut: angkaNullable(raw["lingkar_perut"]),
    nilai_imt: angkaNullable(raw["nilai_imt"]),
    keterangan_imt: teksNullable(raw["keterangan_imt"]),
    kategori_lika: teksNullable(raw["kategori_lika"]),
    kategori_lila: teksNullable(raw["kategori_lila"]),
    usia_kandungan: angkaNullable(raw["usia_kandungan"]),
    systolic: angkaNullable(raw["systolic"]),
    diastolic: angkaNullable(raw["diastolic"]),
    kb: teksNullable(raw["kb"]),
  };
}

@Injectable()
export class ReportQuery {
  async collectByKategori(
    query: ReportModelQuery,
  ): Promise<Record<string, ReportRow[]>> {
    const daftarKategori: ReportKategori[] = query.kategori
      ? [query.kategori]
      : (Object.keys(KONFIG_KATEGORI) as ReportKategori[]);

    const hasil: Record<string, ReportRow[]> = {};

    for (const kategori of daftarKategori) {
      const config = KONFIG_KATEGORI[kategori];
      const selectUkur = buildSelectUkur(config.columns);

      const conditions: Prisma.Sql[] = [Prisma.sql`w.kategori = ${kategori}`];

      if (query.periode_survey) {
        conditions.push(Prisma.sql`p.periode_survey = ${query.periode_survey}`);
      }
      if (query.tanggal_dari) {
        conditions.push(
          Prisma.sql`p.tanggal_survey >= ${toDateOnly(query.tanggal_dari)}`,
        );
      }
      if (query.tanggal_sampai) {
        conditions.push(
          Prisma.sql`p.tanggal_survey <= ${toDateOnly(query.tanggal_sampai)}`,
        );
      }
      if (query.tipe_kunjungan) {
        conditions.push(Prisma.sql`p.tipe_kunjungan = ${query.tipe_kunjungan}`);
      }
      if (query.q) {
        conditions.push(Prisma.sql`(
          w.nama LIKE CONCAT("%", ${query.q}, "%")
          OR w.nik LIKE CONCAT("%", ${query.q}, "%")
          OR w.no_kk LIKE CONCAT("%", ${query.q}, "%")
        )`);
      }

      const where = Prisma.sql`WHERE ${Prisma.join(conditions, " AND ")}`;

      const sql = Prisma.sql`
        SELECT
          ${Prisma.raw(selectUkur)},
          w.nama AS nama,
          w.nik AS nik,
          w.no_kk AS no_kk,
          w.jenis_kelamin AS jenis_kelamin,
          w.tanggal_lahir AS tanggal_lahir,
          w.alamat_tinggal AS alamat_tinggal,
          w.kategori AS kategori,
          p.tanggal_survey AS tanggal_survey,
          p.periode_survey AS periode_survey,
          p.tipe_kunjungan AS tipe_kunjungan
        FROM ${Prisma.raw(config.table)} p
        INNER JOIN warga w ON w.id = p.warga_id
        ${where}
        ORDER BY p.tanggal_survey DESC, p.id DESC
        LIMIT ${MAX_ROWS_PER_KATEGORI}
      `;

      const rawRows =
        await prisma.$queryRaw<Array<Record<string, unknown>>>(sql);

      if (rawRows.length >= MAX_ROWS_PER_KATEGORI) {
        throw new HttpException(
          `Laporan kategori ${kategori} melebihi batas ${MAX_ROWS_PER_KATEGORI} baris; persempit filter`,
          HttpStatus.PAYLOAD_TOO_LARGE,
        );
      }

      hasil[kategori] = rawRows.map(mapRow);
    }

    return hasil;
  }
}
