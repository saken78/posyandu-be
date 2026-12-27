import { Injectable } from "@nestjs/common";
import { wargaMap } from "../lib/helper.js";
import { prisma } from "../lib/prisma.js";
import type { SearchWargaQuery, TotalRow, WargaRow } from "./warga.model.js";

@Injectable()
export class WargaQuery {
  constructor() {}

  async QuerySearchWarga(query: SearchWargaQuery, offset: number) {
    const data_raw = await prisma.$queryRaw<WargaRow[]>`
        SELECT
            w.id, w.no_kk, w.nik, w.nama,
            w.jenis_kelamin, w.tanggal_lahir,
            w.kategori, w.golongan_darah, w.anak_ke,
            w.bb_lahir, w.pb_lahir, w.alamat_ktp, w.alamat_tinggal
        FROM warga as w
        where (
                w.nama like CONCAT("%", ${query.q}, "%")
                or w.nik like concat("%", ${query.q}, "%")
                or w.no_kk like CONCAT("%", ${query.q}, "%")
        )
        ORDER BY w.created_at DESC
        LIMIT ${query.take}
        OFFSET ${offset};`;

    const total_raw = await prisma.$queryRaw<TotalRow[]>`
        select COUNT(*) as total
        from warga as w
        where (
                w.nama like CONCAT("%", ${query.q}, "%")
                or w.nik like concat("%", ${query.q}, "%")
                or w.no_kk like CONCAT("%", ${query.q}, "%")
        );`;
    const data = data_raw.map((row: WargaRow) => wargaMap(row));
    const total = Number(total_raw[0]?.total ?? 0);

    return {
      data: data,
      total: total,
    };
  }
}
