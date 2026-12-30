import { HttpException, HttpStatus, Inject, Injectable } from "@nestjs/common";
import { WINSTON_MODULE_PROVIDER } from "nest-winston";
import type { Logger } from "winston";
import type { wargaUpdateInput } from "../generated/models.js";
import { prisma } from "../lib/prisma.js";
import type {
  CreateWargaRequest,
  SearchWargaQuery,
  UpdateWargaRequest,
  WargaResponse,
  WargaSearchResponse,
} from "./warga.model.js";
import { WargaQuery } from "./warga.query.js";

@Injectable()
export class WargaService {
  constructor(
    @Inject(WINSTON_MODULE_PROVIDER) private logger: Logger,
    private readonly wargaQuery: WargaQuery,
  ) {}

  async create(request: CreateWargaRequest): Promise<WargaResponse> {
    this.logger.info("WargaService-create: executed ...");
    const exist = await prisma.warga.findUnique({
      where: {
        nik: request.nik,
      },
    });

    if (exist) {
      throw new HttpException("NIK already exist", HttpStatus.CONFLICT);
    }

    if (request.kategori === "Ibu_Hamil" && request.jenis_kelamin === "L") {
      throw new HttpException(
        "Jenis Kelamin harus perempuan",
        HttpStatus.CONFLICT,
      );
    }

    if (request.kategori === "Balita") {
      const birthDate = request.tanggal_lahir;
      const today = new Date();

      let totalMonths =
        (today.getFullYear() - birthDate.getFullYear()) * 12 +
        (today.getMonth() - birthDate.getMonth());

      if (today.getDate() < birthDate.getDate()) {
        totalMonths--;
      }

      if (totalMonths < 0 || totalMonths > 59) {
        throw new HttpException(
          "Usia sudah melebihi masa balita, Ubah kategori anda !!!",
          HttpStatus.CONFLICT,
        );
      }
    }

    const data = await prisma.warga.create({
      data: {
        no_kk: request.no_kk,
        nik: request.nik,
        nama: request.nama,
        jenis_kelamin: request.jenis_kelamin,
        tanggal_lahir: request.tanggal_lahir,
        alamat_ktp: request.alamat_ktp,
        alamat_tinggal: request.alamat_tinggal,
        kategori: request.kategori,
        golongan_darah: request.golongan_darah ?? null,
        anak_ke: request.anak_ke ?? null,
        bb_lahir: request.bb_lahir,
        pb_lahir: request.pb_lahir,
      },
    });

    return data;
  }

  async getByNIK(nik: string): Promise<WargaResponse> {
    this.logger.info("WargaService-getByNIK: executed ...");
    const data = await prisma.warga.findUnique({
      where: {
        nik: nik,
      },
    });
    if (!data) {
      throw new HttpException("Warga tidak ditemukan", HttpStatus.NOT_FOUND);
    }
    return data;
  }

  async search(query: SearchWargaQuery): Promise<WargaSearchResponse> {
    this.logger.info("WargaService-search: executed ...");
    const offset = (query.page - 1) * query.take;
    const result = await this.wargaQuery.QuerySearchWarga(query, offset);

    return {
      data: result.data,
      page: query.page,
      take: query.take,
      total: result.total,
    };
  }

  async updateWarga(nik: string, request: UpdateWargaRequest) {
    const exist = await prisma.warga.findUnique({
      where: {
        nik: nik,
      },
    });
    if (!exist) {
      throw new HttpException("Warga tidak ditemukan", HttpStatus.NOT_FOUND);
    }

    const payload: wargaUpdateInput = {};
    if (request.nama !== undefined) {
      payload.nama = request.nama;
    }
    if (request.alamat_ktp !== undefined) {
      payload.alamat_ktp = request.alamat_ktp;
    }
    if (request.alamat_tinggal !== undefined) {
      payload.alamat_tinggal = request.alamat_tinggal;
    }
    if (request.kategori !== undefined) {
      if (exist.jenis_kelamin === "L" && request.kategori === "Ibu_Hamil") {
        throw new HttpException(
          "Periksa Kembali Kategori dan Jenis Kelamin",
          HttpStatus.BAD_REQUEST,
        );
      }
      payload.kategori = request.kategori;
    }
    if (request.golongan_darah !== undefined) {
      payload.golongan_darah = request.golongan_darah;
    }
    if (request.anak_ke !== undefined) {
      payload.anak_ke = request.anak_ke;
    }
    if (request.bb_lahir !== undefined) {
      payload.bb_lahir = request.bb_lahir;
    }
    if (request.pb_lahir !== undefined) {
      payload.pb_lahir = request.pb_lahir;
    }

    const data = await prisma.warga.update({
      where: {
        nik: nik,
      },
      data: payload,
    });

    return data;
  }

  async deleteWarga(id: string): Promise<{ message: string }> {
    this.logger.info("WargaService-deletWarga: executed ...");
    const exist = await prisma.warga.findUnique({
      where: {
        id: id,
      },
    });

    if (!exist) {
      throw new HttpException(
        "Data warga tidak ditemukan",
        HttpStatus.NOT_FOUND,
      );
    }

    await prisma.warga.delete({
      where: {
        id: id,
      },
    });

    return {
      message: "Data warga berhasil dihapus",
    };
  }
}
