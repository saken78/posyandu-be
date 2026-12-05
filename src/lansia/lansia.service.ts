import { HttpException, HttpStatus, Injectable } from "@nestjs/common";
import { hitungIMT } from "../lib/imt.js";
import { prisma } from "../lib/prisma.js";
import { hitungLILA } from "../lib/ukur.js";
import type { CreatePeriksaLansiaRequest } from "./lansia.model.js";

@Injectable()
export class LansiaService {
  constructor() {}

  async createScreening(nik: string, request: CreatePeriksaLansiaRequest) {
    const warga = await prisma.warga.findUnique({
      where: {
        nik: nik,
        kategori: "Lansia",
      },
    });

    if (!warga) {
      throw new HttpException("warga tidak ditemuakan", HttpStatus.NOT_FOUND);
    }

    const imt = hitungIMT({
      berat: request.berat_badan,
      tinggiCm: request.tinggi_badan,
      tanggalLahir: warga.tanggal_lahir,
      tanggalUkur: request.tanggal_survey,
      jenisKelamin: warga.jenis_kelamin,
      kategori: "Lansia",
    });

    const lila = hitungLILA({
      nilaiCm: request.lila,
      kategori: "Lansia",
      jenisKelamin: warga.jenis_kelamin,
    });

    const data = await prisma.periksa_lansia.create({
      data: {
        warga_id: warga.id,
        tanggal_survey: request.tanggal_survey,
        periode_survey: request.periode_survey ?? null,
        tipe_kunjungan: request.tipe_kunjungan ?? null,
        berat_badan: request.berat_badan,
        tinggi_badan: request.tinggi_badan,
        lila: request.lila ?? null,
        kategori_lila: lila.kategori,
        lingkar_perut: request.lingkar_perut ?? null,
        nilai_imt: imt.imt,
        keterangan_imt: imt.keterangan,
      },
    });

    return data;
  }
}
