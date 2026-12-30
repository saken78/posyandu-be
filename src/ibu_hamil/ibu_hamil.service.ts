import { HttpException, HttpStatus, Injectable } from "@nestjs/common";
import type {
  CreatePeriksaIbuHamilRequest,
  IbuHamilRow,
  SearchPeriksaIbuHamilQuery,
  TotalRow,
} from "./ibu_hamil.model.js";
import { prisma } from "../lib/prisma.js";
import { hitungLILA } from "../lib/ukur.js";
import { ibuHamilMap } from "../lib/helper.js";

@Injectable()
export class IbuHamilService {
  constructor() {}

  async createScreening(nik: string, request: CreatePeriksaIbuHamilRequest) {
    const warga = await prisma.warga.findUnique({
      where: {
        nik: nik,
        kategori: "Ibu_Hamil",
      },
    });

    if (!warga) {
      throw new HttpException(
        "Warga bukan kategori Ibu hamil",
        HttpStatus.NOT_FOUND,
      );
    }

    const lila = hitungLILA({
      kategori: "Ibu_Hamil",
      nilaiCm: request.lila,
      jenisKelamin: "P",
    });

    const kategoriLila = lila.kategori;
    if (kategoriLila === null) {
      throw new HttpException(
        "Kategori LILA tidak dapat dihitung",
        HttpStatus.BAD_REQUEST,
      );
    }

    const data = await prisma.periksa_ibu_hamil.create({
      data: {
        warga_id: warga.id,
        tanggal_survey: request.tanggal_survey,
        periode_survey: request.periode_survey,
        tipe_kunjungan: request.tipe_kunjungan,
        berat_badan: request.berat_badan,
        tinggi_badan: request.tinggi_badan,
        lila: request.lila,
        kategori_lila: kategoriLila,
        usia_kandungan: request.usia_kandungan,
        systolic: request.systolic,
        diastolic: request.diastolic,
      },
    });

    return data;
  }

  async getAll(query: SearchPeriksaIbuHamilQuery) {
    const offset = (query.page - 1) * query.take;
    let data_raw: IbuHamilRow[] = [];
    let total_raw: TotalRow[] = [];

    if (query.q && query.tipe) {
      data_raw = await prisma.$queryRaw<IbuHamilRow[]>`
      SELECT
          p.id,
          p.warga_id,
          p.tanggal_survey,
          p.periode_survey,
          p.tipe_kunjungan,
          p.berat_badan,
          p.tinggi_badan,
          p.lila,
          p.kategori_lila,
          p.usia_kandungan,
          p.diastolic,
          p.systolic,
          w.id AS warga__id,
          w.nik AS warga__nik,
          w.nama AS warga__nama,
          w.jenis_kelamin AS warga__jenis_kelamin,
          w.tanggal_lahir AS warga__tanggal_lahir,
          w.kategori AS warga__kategori
      FROM periksa_ibu_hamil as p
          INNER JOIN warga w ON w.id = p.warga_id
          where (w.nama like CONCAT ("%", ${query.q}, "%") or
                 w.nik like concat ("%", ${query.q}, "%") )
          and p.tipe_kunjungan = ${query.tipe}
      ORDER BY p.tanggal_survey DESC, p.id DESC
      LIMIT ${query.take}
      OFFSET ${offset}`;

      total_raw = await prisma.$queryRaw<TotalRow[]>`
      SELECT COUNT(*) AS total
      FROM periksa_ibu_hamil p
      INNER JOIN warga w ON w.id = p.warga_id
      where (w.nama like CONCAT ("%", ${query.q}, "%") or
                 w.nik like concat ("%", ${query.q}, "%") )
          and p.tipe_kunjungan = ${query.tipe}`;
    } else if (!query.q && query.tipe) {
      data_raw = await prisma.$queryRaw<IbuHamilRow[]>`
      SELECT
          p.id,
          p.warga_id,
          p.tanggal_survey,
          p.periode_survey,
          p.tipe_kunjungan,
          p.berat_badan,
          p.tinggi_badan,
          p.lila,
          p.kategori_lila,
          p.usia_kandungan,
          p.diastolic,
          p.systolic,
          w.id AS warga__id,
          w.nik AS warga__nik,
          w.nama AS warga__nama,
          w.jenis_kelamin AS warga__jenis_kelamin,
          w.tanggal_lahir AS warga__tanggal_lahir,
          w.kategori AS warga__kategori
      FROM periksa_ibu_hamil as p
          INNER JOIN warga w ON w.id = p.warga_id
      where
          p.tipe_kunjungan = ${query.tipe}
      ORDER BY p.tanggal_survey DESC, p.id DESC
      LIMIT ${query.take}
      OFFSET ${offset}`;

      total_raw = await prisma.$queryRaw<TotalRow[]>`
      SELECT COUNT(*) AS total
      FROM periksa_ibu_hamil p
      INNER JOIN warga w ON w.id = p.warga_id
      where
          p.tipe_kunjungan = ${query.tipe}`;
    } else if (query.q && !query.tipe) {
      data_raw = await prisma.$queryRaw<IbuHamilRow[]>`
      SELECT
          p.id,
          p.warga_id,
          p.tanggal_survey,
          p.periode_survey,
          p.tipe_kunjungan,
          p.berat_badan,
          p.tinggi_badan,
          p.lila,
          p.kategori_lila,
          p.usia_kandungan,
          p.diastolic,
          p.systolic,
          w.id AS warga__id,
          w.nik AS warga__nik,
          w.nama AS warga__nama,
          w.jenis_kelamin AS warga__jenis_kelamin,
          w.tanggal_lahir AS warga__tanggal_lahir,
          w.kategori AS warga__kategori
      FROM periksa_ibu_hamil as p
          INNER JOIN warga w ON w.id = p.warga_id
      where (
          w.nama like CONCAT("%", ${query.q}, "%")
          or w.nik like concat("%", ${query.q}, "%")
      )
      ORDER BY p.tanggal_survey DESC, p.id DESC
      LIMIT ${query.take}
      OFFSET ${offset}`;

      total_raw = await prisma.$queryRaw<TotalRow[]>`
      SELECT COUNT(*) AS total
      FROM periksa_ibu_hamil p
      INNER JOIN warga w ON w.id = p.warga_id
      where (
          w.nama like CONCAT("%", ${query.q}, "%")
          or w.nik like concat("%", ${query.q}, "%")
      )`;
    } else if (!query.q && !query.tipe) {
      data_raw = await prisma.$queryRaw<IbuHamilRow[]>`
      SELECT
          p.id,
          p.warga_id,
          p.tanggal_survey,
          p.periode_survey,
          p.tipe_kunjungan,
          p.berat_badan,
          p.tinggi_badan,
          p.lila,
          p.kategori_lila,
          p.usia_kandungan,
          p.diastolic,
          p.systolic,
          w.id AS warga__id,
          w.nik AS warga__nik,
          w.nama AS warga__nama,
          w.jenis_kelamin AS warga__jenis_kelamin,
          w.tanggal_lahir AS warga__tanggal_lahir,
          w.kategori AS warga__kategori
      FROM periksa_ibu_hamil as p
          INNER JOIN warga w ON w.id = p.warga_id
      ORDER BY p.tanggal_survey DESC, p.id DESC
      LIMIT ${query.take}
      OFFSET ${offset}`;

      total_raw = await prisma.$queryRaw<TotalRow[]>`
      SELECT COUNT(*) AS total
      FROM periksa_ibu_hamil p
      INNER JOIN warga w ON w.id = p.warga_id`;
    }

    const data = data_raw.map((row: IbuHamilRow) => ibuHamilMap(row));
    const total = Number(total_raw[0]?.total ?? 0);

    // if (data.length === 0) {
    //   throw new HttpException(
    //     "Data Ibu hamil masih kosong",
    //     HttpStatus.NOT_FOUND,
    //   );
    // }

    return {
      data: data,
      total: total,
      take: query.take,
      page: query.page,
    };
  }

  async deleteScreening(id: string): Promise<{ message: string }> {
    const exist = await prisma.periksa_ibu_hamil.findUnique({
      where: {
        id: id,
      },
    });

    if (!exist) {
      throw new HttpException(
        "Data screening Ibu hamil tidak di temukan",
        HttpStatus.NOT_FOUND,
      );
    }

    await prisma.periksa_ibu_hamil.delete({
      where: {
        id: id,
      },
    });

    return {
      message: "Screening Ibu hamil berhasil dihapus",
    };
  }
}
