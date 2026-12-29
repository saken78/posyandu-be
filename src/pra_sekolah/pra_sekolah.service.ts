import { HttpException, HttpStatus, Inject, Injectable } from "@nestjs/common";
import { WINSTON_MODULE_PROVIDER } from "nest-winston";
import type { Logger } from "winston";
import { angka, praSekolahMap } from "../lib/helper.js";
import { hitungIMT } from "../lib/imt.js";
import { prisma } from "../lib/prisma.js";
import { hitungLIKA, hitungUmurBulan } from "../lib/ukur.js";
import type {
  CreatePeriksaPraSekolahRequest,
  GetAllTotal,
  PraSekolahRow,
  SearchPeriksaPraSekolahRequest,
} from "./pra_sekolah.model.js";

@Injectable()
export class PraSekolahService {
  constructor(
    @Inject(WINSTON_MODULE_PROVIDER)
    private logger: Logger,
  ) {}

  async getAll(query: SearchPeriksaPraSekolahRequest) {
    this.logger.info("PraSekolahService-getAll: executed ...");
    const offset = (query.page - 1) * query.take;
    let data_raw: PraSekolahRow[] = [];
    let total_raw: GetAllTotal[] = [];
    if (query.q && query.tipe) {
      data_raw = await prisma.$queryRaw<PraSekolahRow[]>`
        select
            pp.id,
            pp.warga_id,
            pp.tanggal_survey,
            pp.periode_survey,
            pp.tipe_kunjungan,
            pp.berat_badan,
            pp.tinggi_badan,
            pp.lika,
            pp.kategori_lika,
            pp.lingkar_perut,
            pp.nilai_imt,
            pp.keterangan_imt,
            w.id AS warga__id,
            w.nik AS warga__nik,
            w.nama AS warga__nama,
            w.jenis_kelamin AS warga__jenis_kelamin,
            w.tanggal_lahir AS warga__tanggal_lahir,
            w.kategori AS warga__kategori
        from
            periksa_pra_sekolah as pp
            inner join warga as w on w.id = pp.warga_id
        where (
              w.nama LIKE CONCAT('%', ${query.q}, '%')
              OR w.nik LIKE CONCAT('%', ${query.q}, '%')
              )
            AND pp.tipe_kunjungan = ${query.tipe}
        ORDER BY pp.tanggal_survey
        limit ${query.take} offset ${offset};`;

      total_raw = await prisma.$queryRaw<GetAllTotal[]>`
        select COUNT(*) as total
        from
            periksa_pra_sekolah as pp
            inner join warga as w on w.id = pp.warga_id
        where (
              w.nama LIKE CONCAT('%', ${query.q}, '%')
              OR w.nik LIKE CONCAT('%', ${query.q}, '%')
              )
            AND pp.tipe_kunjungan = ${query.tipe}
      `;
    } else if (!query.q && query.tipe) {
      data_raw = await prisma.$queryRaw<PraSekolahRow[]>`
        select
            pp.id,
            pp.warga_id,
            pp.tanggal_survey,
            pp.periode_survey,
            pp.tipe_kunjungan,
            pp.berat_badan,
            pp.tinggi_badan,
            pp.lika,
            pp.kategori_lika,
            pp.lingkar_perut,
            pp.nilai_imt,
            pp.keterangan_imt,
            w.id AS warga__id,
            w.nik AS warga__nik,
            w.nama AS warga__nama,
            w.jenis_kelamin AS warga__jenis_kelamin,
            w.tanggal_lahir AS warga__tanggal_lahir,
            w.kategori AS warga__kategori
        from
            periksa_pra_sekolah as pp
            inner join warga as w on w.id = pp.warga_id
        where
            pp.tipe_kunjungan = ${query.tipe}
        ORDER BY pp.tanggal_survey
        limit ${query.take} offset ${offset};`;

      total_raw = await prisma.$queryRaw<GetAllTotal[]>`
        select COUNT(*) as total
        from
            periksa_pra_sekolah as pp
            inner join warga as w on w.id = pp.warga_id
        where
            pp.tipe_kunjungan = ${query.tipe}
      `;
    } else if (query.q && !query.tipe) {
      data_raw = await prisma.$queryRaw<PraSekolahRow[]>`
        select
            pp.id,
            pp.warga_id,
            pp.tanggal_survey,
            pp.periode_survey,
            pp.tipe_kunjungan,
            pp.berat_badan,
            pp.tinggi_badan,
            pp.lika,
            pp.kategori_lika,
            pp.lingkar_perut,
            pp.nilai_imt,
            pp.keterangan_imt,
            w.id AS warga__id,
            w.nik AS warga__nik,
            w.nama AS warga__nama,
            w.jenis_kelamin AS warga__jenis_kelamin,
            w.tanggal_lahir AS warga__tanggal_lahir,
            w.kategori AS warga__kategori
        from
            periksa_pra_sekolah as pp
            inner join warga as w on w.id = pp.warga_id
        where
            w.nama LIKE CONCAT('%', ${query.q}, '%')
            OR w.nik LIKE CONCAT('%', ${query.q}, '%')
        ORDER BY pp.tanggal_survey
        limit ${query.take} offset ${offset};`;

      total_raw = await prisma.$queryRaw<GetAllTotal[]>`
        select COUNT(*) as total
        from
            periksa_pra_sekolah as pp
            inner join warga as w on w.id = pp.warga_id
        where
            w.nama LIKE CONCAT('%', ${query.q}, '%')
            OR w.nik LIKE CONCAT('%', ${query.q}, '%')
      `;
    } else if (!query.q && !query.tipe) {
      data_raw = await prisma.$queryRaw<PraSekolahRow[]>`
        select
            pp.id,
            pp.warga_id,
            pp.tanggal_survey,
            pp.periode_survey,
            pp.tipe_kunjungan,
            pp.berat_badan,
            pp.tinggi_badan,
            pp.lika,
            pp.kategori_lika,
            pp.lingkar_perut,
            pp.nilai_imt,
            pp.keterangan_imt,
            w.id AS warga__id,
            w.nik AS warga__nik,
            w.nama AS warga__nama,
            w.jenis_kelamin AS warga__jenis_kelamin,
            w.tanggal_lahir AS warga__tanggal_lahir,
            w.kategori AS warga__kategori
        from
            periksa_pra_sekolah as pp
            inner join warga as w on w.id = pp.warga_id
        ORDER BY pp.tanggal_survey
        limit ${query.take} offset ${offset};`;

      total_raw = await prisma.$queryRaw<GetAllTotal[]>`
        select COUNT(*) as total
        from
            periksa_pra_sekolah as pp
            inner join warga as w on w.id = pp.warga_id;
    `;
    }

    const total = Number(total_raw[0]?.total ?? 0);
    const data = data_raw.map((row: PraSekolahRow) => praSekolahMap(row));

    // if (data.length === 0) {
    //   throw new HttpException(
    //     "Data Anak Pra sekolah masih kosong",
    //     HttpStatus.NOT_FOUND,
    //   );
    // }

    return {
      data: data,
      page: query.page,
      take: query.take,
      total: total,
    };
  }

  async getByNIK(nik: string) {
    this.logger.info("PraSekolahService-getByNIK: executed ...");
    const data = await prisma.$queryRaw<PraSekolahRow[]>`
      select
          pp.id,
          pp.warga_id,
          pp.tanggal_survey,
          pp.periode_survey,
          pp.tipe_kunjungan,
          pp.berat_badan,
          pp.tinggi_badan,
          pp.lika,
          pp.lingkar_perut,
          pp.nilai_imt,
          pp.keterangan_imt,
          w.id AS warga__id,
          w.nik AS warga__nik,
          w.nama AS warga__nama,
          w.jenis_kelamin AS warga__jenis_kelamin,
          w.tanggal_lahir AS warga__tanggal_lahir,
          w.kategori AS warga__kategori
      from
          periksa_pra_sekolah as pp
          inner join warga as w on w.id = pp.warga_id
      where
          w.nik = ${nik}
      ORDER BY pp.tanggal_survey desc;`;

    if (data.length === 0) {
      throw new HttpException(
        "Data Pra sekolah masih kosong",
        HttpStatus.NOT_FOUND,
      );
    }

    const row = data[0];
    return {
      id: row?.id,
      warga_id: row?.warga__id,
      tanggal_survey: row?.tanggal_survey,
      periode_survey: row?.periode_survey,
      tipe_kunjungan: row?.tipe_kunjungan,
      berat_badan: angka(row?.berat_badan),
      tinggi_badan: angka(row?.tinggi_badan),
      lika: angka(row?.lika),
      warga: {
        id: row?.warga__id,
        nik: row?.warga__nik,
        nama: row?.warga__nama,
        jenis_kelamin: row?.warga__jenis_kelamin,
        tanggal_lahir: row?.warga__tanggal_lahir.toISOString().slice(0, 10),
        kategori: row?.warga__kategori,
      },
    };
  }

  async createScreening(nik: string, request: CreatePeriksaPraSekolahRequest) {
    this.logger.info("PraSekolahService-create: executed ...");
    const warga = await prisma.warga.findUnique({
      where: {
        nik: nik,
        kategori: "Anak_Pra_Sekolah",
      },
      include: {
        periksa_pra_sekolah: {
          orderBy: {
            tanggal_survey: "desc",
          },
        },
      },
    });

    if (!warga) {
      throw new HttpException("Warga tidak ditemukan", HttpStatus.NOT_FOUND);
    }

    const imt = hitungIMT({
      berat: request.berat_badan,
      tinggiCm: request.tinggi_badan,
      tanggalLahir: warga.tanggal_lahir,
      tanggalUkur: request.tanggal_survey,
      jenisKelamin: warga.jenis_kelamin,
      kategori: "Anak_Pra_Sekolah",
    });

    const umurBulan = hitungUmurBulan(
      warga.tanggal_lahir,
      request.tanggal_survey,
    );

    const lika = hitungLIKA({
      nilaiCm: request.lika,
      jenisKelamin: warga.jenis_kelamin,
      umurBulan,
    });

    const kategoriLika = lika.kategori;
    if (kategoriLika === null) {
      throw new HttpException(
        "Kategori LIKA tidak dapat dihitung",
        HttpStatus.BAD_REQUEST,
      );
    }

    const data = await prisma.periksa_pra_sekolah.create({
      data: {
        warga_id: warga.id,
        tanggal_survey: request.tanggal_survey,
        periode_survey: request.periode_survey,
        tipe_kunjungan: request.tipe_kunjungan,
        berat_badan: request.berat_badan,
        tinggi_badan: request.tinggi_badan,
        lika: request.lika,
        kategori_lika: kategoriLika,
        lingkar_perut: request.lingkar_perut,
        nilai_imt: imt.imt,
        keterangan_imt: imt.keterangan,
      },
    });

    return data;
  }

  async deleteScreening(id: string): Promise<{ message: string }> {
    this.logger.info("PraSekolahService-deleteScreening: executed ...");
    const exist = await prisma.periksa_pra_sekolah.findUnique({
      where: {
        id: id,
      },
    });

    if (!exist) {
      throw new HttpException(
        "Data screening pra sekolah tidak ditemukan",
        HttpStatus.NOT_FOUND,
      );
    }

    await prisma.periksa_pra_sekolah.delete({
      where: {
        id: id,
      },
    });

    return { message: "Screening pra sekolah berhasil dihapus" };
  }
}
