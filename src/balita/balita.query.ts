import { HttpException, HttpStatus, Injectable } from "@nestjs/common";
import { balitaMap } from "../lib/helper.js";
import { prisma } from "../lib/prisma.js";
import type {
  BalitaRow,
  GetAllTotal,
  SearchPeriksaBalitaQuery,
} from "./balita.model.js";

@Injectable()
export class BalitaQuery {
  constructor() {}

  async GetAll(query: SearchPeriksaBalitaQuery, offset: number) {
    let data_raw: BalitaRow[] = [];
    let total_raw: GetAllTotal[] = [];

    if (query.q && query.tipe) {
      data_raw = await prisma.$queryRaw<BalitaRow[]>`
      SELECT
          p.id,
          p.warga_id,
          p.tanggal_survey,
          p.periode_survey,
          p.tipe_kunjungan,
          p.usia_bulan,
          p.bb_terkini,
          p.pb_terkini,
          p.lika,
          p.lila,
          p.kategori_lika,
          p.kategori_lila,
          w.id AS warga__id,
          w.nik AS warga__nik,
          w.nama AS warga__nama,
          w.jenis_kelamin AS warga__jenis_kelamin,
          w.tanggal_lahir AS warga__tanggal_lahir,
          w.kategori AS warga__kategori
      FROM periksa_balita p
          INNER JOIN warga w ON w.id = p.warga_id
          where (w.nama  like CONCAT ("%", ${query.q}, "%") or
                 w.nik like concat ("%", ${query.q}, "%") )
          and p.tipe_kunjungan = ${query.tipe}
      ORDER BY p.tanggal_survey DESC, p.id DESC
      LIMIT ${query.take}
      OFFSET ${offset}`;

      total_raw = await prisma.$queryRaw<GetAllTotal[]>`
      SELECT COUNT(*) AS total
      FROM periksa_balita p
      INNER JOIN warga w ON w.id = p.warga_id
      where (w.nama  like CONCAT ("%", ${query.q}, "%") or
                 w.nik like concat ("%", ${query.q}, "%") )
          and p.tipe_kunjungan = ${query.tipe}`;
    } else if (!query.q && query.tipe) {
      data_raw = await prisma.$queryRaw<BalitaRow[]>`
      SELECT
          p.id,
          p.warga_id,
          p.tanggal_survey,
          p.periode_survey,
          p.tipe_kunjungan,
          p.usia_bulan,
          p.bb_terkini,
          p.pb_terkini,
          p.lika,
          p.lila,
          p.kategori_lika,
          p.kategori_lila,
          w.id AS warga__id,
          w.nik AS warga__nik,
          w.nama AS warga__nama,
          w.jenis_kelamin AS warga__jenis_kelamin,
          w.tanggal_lahir AS warga__tanggal_lahir,
          w.kategori AS warga__kategori
      FROM periksa_balita p
          INNER JOIN warga w ON w.id = p.warga_id
          where p.tipe_kunjungan = ${query.tipe}
      ORDER BY p.tanggal_survey DESC, p.id DESC
      LIMIT ${query.take}
      OFFSET ${offset}`;

      total_raw = await prisma.$queryRaw<GetAllTotal[]>`
      SELECT COUNT(*) AS total
      FROM periksa_balita p
      INNER JOIN warga w ON w.id = p.warga_id
      where p.tipe_kunjungan = ${query.tipe}`;
    } else if (!query.tipe && query.q) {
      data_raw = await prisma.$queryRaw<BalitaRow[]>`
      SELECT
          p.id,
          p.warga_id,
          p.tanggal_survey,
          p.periode_survey,
          p.tipe_kunjungan,
          p.usia_bulan,
          p.bb_terkini,
          p.pb_terkini,
          p.lika,
          p.lila,
          p.kategori_lika,
          p.kategori_lila,
          w.id AS warga__id,
          w.nik AS warga__nik,
          w.nama AS warga__nama,
          w.jenis_kelamin AS warga__jenis_kelamin,
          w.tanggal_lahir AS warga__tanggal_lahir,
          w.kategori AS warga__kategori
      FROM periksa_balita p
          INNER JOIN warga w ON w.id = p.warga_id
      where
            w.nama like CONCAT("%", ${query.q}, "%")
            or w.nik like concat("%", ${query.q}, "%")
      ORDER BY p.tanggal_survey DESC, p.id DESC
      LIMIT ${query.take}
      OFFSET ${offset}`;

      total_raw = await prisma.$queryRaw<GetAllTotal[]>`
      SELECT COUNT(*) AS total
      FROM periksa_balita p
      INNER JOIN warga w ON w.id = p.warga_id
      where w.nama  like CONCAT ("%", ${query.q}, "%") or
            w.nik like concat ("%", ${query.q}, "%")`;
    } else if (!query.q && !query.tipe) {
      data_raw = await prisma.$queryRaw<BalitaRow[]>`
      SELECT
          p.id,
          p.warga_id,
          p.tanggal_survey,
          p.periode_survey,
          p.tipe_kunjungan,
          p.usia_bulan,
          p.bb_terkini,
          p.pb_terkini,
          p.lika,
          p.lila,
          p.kategori_lika,
          p.kategori_lila,
          w.id AS warga__id,
          w.nik AS warga__nik,
          w.nama AS warga__nama,
          w.jenis_kelamin AS warga__jenis_kelamin,
          w.tanggal_lahir AS warga__tanggal_lahir,
          w.kategori AS warga__kategori
      FROM periksa_balita p
          INNER JOIN warga w ON w.id = p.warga_id
      ORDER BY p.tanggal_survey DESC, p.id DESC
      LIMIT ${query.take}
      OFFSET ${offset}`;

      total_raw = await prisma.$queryRaw<GetAllTotal[]>`
      SELECT COUNT(*) AS total
      FROM periksa_balita p
      INNER JOIN warga w ON w.id = p.warga_id`;
    }

    const total = Number(total_raw[0]?.total ?? 0);
    const data = data_raw.map((row: BalitaRow) => balitaMap(row));

    if (data.length === 0) {
      throw new HttpException("Data Balita masih kosong", HttpStatus.NOT_FOUND);
    }

    return {
      data: data,
      total: total,
    };
  }
}
