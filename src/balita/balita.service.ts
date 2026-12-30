import { HttpException, HttpStatus, Inject, Injectable } from "@nestjs/common";
import { WINSTON_MODULE_PROVIDER } from "nest-winston";
import type { Logger } from "winston";
import { prisma } from "../lib/prisma.js";
import { hitungLIKA, hitungLILA, hitungUmurBulan } from "../lib/ukur.js";
import {
  type CreatePeriksaBalitaRequest,
  type SearchPeriksaBalitaQuery,
} from "./balita.model.js";
import { BalitaQuery } from "./balita.query.js";

@Injectable()
export class BalitaService {
  constructor(
    @Inject(WINSTON_MODULE_PROVIDER)
    private logger: Logger,
    private readonly balitaQuery: BalitaQuery,
  ) {}

  async getAll(query: SearchPeriksaBalitaQuery) {
    this.logger.info("BalitaService-getAll: executed ...");
    const offset = (query.page - 1) * query.take;
    const result = await this.balitaQuery.GetAll(query, offset);

    return {
      data: result.data,
      page: query.page,
      take: query.take,
      total: result.total,
    };
  }

  async getByNIK(nik: string) {
    this.logger.info("BalitaService-getByNIK: executed ...");
    const data = await prisma.warga.findUnique({
      where: {
        nik: nik,
        kategori: "Balita",
      },
      include: {
        periksa_balita: {
          orderBy: {
            tanggal_survey: "desc",
          },
        },
      },
    });
    if (!data) {
      throw new HttpException("Data Balita masih kosong", HttpStatus.NOT_FOUND);
    }
    return data;
  }

  async createScreening(nik: string, request: CreatePeriksaBalitaRequest) {
    this.logger.info("BalitaService-getByScreening: executed ...");
    const warga = await prisma.warga.findUnique({
      where: {
        nik: nik,
        kategori: "Balita",
      },
    });

    if (!warga) {
      throw new HttpException(
        "Warga bukan kategori Balita",
        HttpStatus.NOT_FOUND,
      );
    }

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

    const lila = hitungLILA({
      nilaiCm: request.lila,
      kategori: "Balita",
    });

    const kategoriLila = lila.kategori;
    if (kategoriLila === null) {
      throw new HttpException(
        "Kategori LILA tidak dapat dihitung",
        HttpStatus.BAD_REQUEST,
      );
    }

    const data = await prisma.periksa_balita.create({
      data: {
        warga_id: warga.id,
        tanggal_survey: request.tanggal_survey,
        periode_survey: request.periode_survey,
        tipe_kunjungan: request.tipe_kunjungan,
        usia_bulan: umurBulan,
        bb_terkini: request.bb_terkini,
        pb_terkini: request.pb_terkini,
        lika: request.lika,
        lila: request.lila,
        kategori_lika: kategoriLika,
        kategori_lila: kategoriLila,
      },
    });

    return data;
  }

  async deleteScreening(id: string): Promise<{ message: string }> {
    this.logger.info("BalitaService-deleteScreening: executed ...");
    const exist = await prisma.periksa_balita.findUnique({
      where: {
        id: id,
      },
    });

    if (!exist) {
      throw new HttpException(
        "Data screening balita tidak ditemukan",
        HttpStatus.NOT_FOUND,
      );
    }

    await prisma.periksa_balita.delete({
      where: {
        id: id,
      },
    });

    return { message: "Screening balita berhasil dihapus" };
  }
}
