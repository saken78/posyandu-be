import type { BalitaRow } from "../balita/balita.model.js";
import type { DewasaRow } from "../dewasa/dewasa.model.js";
import type { IbuHamilRow } from "../ibu_hamil/ibu_hamil.model.js";
import type { LansiaRow } from "../lansia/lansia.model.js";
import type { PraSekolahRow } from "../pra_sekolah/pra_sekolah.model.js";
import type { RemajaRow } from "../remaja/remaja.model.js";
import type { WargaRow } from "../warga/warga.model.js";

export function angkaNullable(value: unknown): number | null {
  if (value === null || value === undefined) {
    return null;
  }
  const result = Number(value);
  return Number.isFinite(result) ? result : null;
}

export function angka(value: unknown): number {
  if (value === null || value === undefined || value === "") {
    throw new Error("angka(): nilai kosong tidak diizinkan");
  }
  const result = Number(value);
  if (!Number.isFinite(result)) {
    throw new Error(`angka(): bukan angka valid (${String(value)})`);
  }
  return result;
}

// DATE -> YYYY-MM-DD
export function toDateOnly(value: Date | string): string {
  if (typeof value === "string") {
    return value.slice(0, 10);
  }
  return value.toISOString().slice(0, 10);
}

// DATETIME -> ISO 8601
export function toISOString(value: Date | string): string {
  const date = value instanceof Date ? value : new Date(value);
  return date.toISOString();
}

export function praSekolahMap(row: PraSekolahRow) {
  return {
    id: row.id,
    warga_id: row.warga_id,
    tanggal_survey: toISOString(row.tanggal_survey),
    periode_survey: row.periode_survey,
    tipe_kunjungan: row.tipe_kunjungan,
    berat_badan: angka(row.berat_badan),
    tinggi_badan: angka(row.tinggi_badan),
    lika: angka(row.lika),
    kategori_lika: row.kategori_lika,
    lingkar_perut: angka(row.lingkar_perut),
    nilai_imt: angka(row.nilai_imt),
    keterangan_imt: row.keterangan_imt,
    warga: {
      id: row.warga__id,
      nik: row.warga__nik,
      nama: row.warga__nama,
      jenis_kelamin: row.warga__jenis_kelamin,
      tanggal_lahir: toDateOnly(row.warga__tanggal_lahir),
      kategori: row.warga__kategori,
    },
  };
}

export function dewasaMap(row: DewasaRow) {
  return {
    id: row.id,
    warga_id: row.warga_id,
    tanggal_survey: toISOString(row.tanggal_survey),
    periode_survey: row.periode_survey,
    tipe_kunjungan: row.tipe_kunjungan,
    berat_badan: angka(row.berat_badan),
    tinggi_badan: angka(row.tinggi_badan),
    lila: angka(row.lila),
    kategori_lila: row.kategori_lila,
    lingkar_perut: angka(row.lingkar_perut),
    nilai_imt: angka(row.nilai_imt),
    keterangan_imt: row.keterangan_imt,
    warga: {
      id: row.warga__id,
      nik: row.warga__nik,
      nama: row.warga__nama,
      jenis_kelamin: row.warga__jenis_kelamin,
      tanggal_lahir: toDateOnly(row.warga__tanggal_lahir),
      kategori: row.warga__kategori,
    },
  };
}

export function remajaMap(row: RemajaRow) {
  return {
    id: row.id,
    warga_id: row.warga_id,
    tanggal_survey: toISOString(row.tanggal_survey),
    periode_survey: row.periode_survey,
    tipe_kunjungan: row.tipe_kunjungan,
    berat_badan: angka(row.berat_badan),
    tinggi_badan: angka(row.tinggi_badan),
    lila: angka(row.lila),
    kategori_lila: row.kategori_lila,
    lingkar_perut: angka(row.lingkar_perut),
    nilai_imt: angka(row.nilai_imt),
    keterangan_imt: row.keterangan_imt,
    warga: {
      id: row.warga__id,
      nik: row.warga__nik,
      nama: row.warga__nama,
      jenis_kelamin: row.warga__jenis_kelamin,
      tanggal_lahir: toDateOnly(row.warga__tanggal_lahir),
      kategori: row.warga__kategori,
    },
  };
}

export function lansiaMap(row: LansiaRow) {
  return {
    id: row.id,
    warga_id: row.warga_id,
    tanggal_survey: toISOString(row.tanggal_survey),
    periode_survey: row.periode_survey,
    tipe_kunjungan: row.tipe_kunjungan,
    berat_badan: angka(row.berat_badan),
    tinggi_badan: angka(row.tinggi_badan),
    lila: angka(row.lila),
    kategori_lila: row.kategori_lila,
    lingkar_perut: angka(row.lingkar_perut),
    nilai_imt: angka(row.nilai_imt),
    keterangan_imt: row.keterangan_imt,
    warga: {
      id: row.warga__id,
      nik: row.warga__nik,
      nama: row.warga__nama,
      jenis_kelamin: row.warga__jenis_kelamin,
      tanggal_lahir: toDateOnly(row.warga__tanggal_lahir),
      kategori: row.warga__kategori,
    },
  };
}

export function ibuHamilMap(row: IbuHamilRow) {
  return {
    id: row.id,
    warga_id: row.warga_id,
    tanggal_survey: toISOString(row.tanggal_survey),
    periode_survey: row.periode_survey,
    tipe_kunjungan: row.tipe_kunjungan,
    berat_badan: angka(row.berat_badan),
    tinggi_badan: angka(row.tinggi_badan),
    lila: angka(row.lila),
    kategori_lila: row.kategori_lila,
    usia_kandungan: angka(row.usia_kandungan),
    diastolic: angka(row.diastolic),
    systolic: angka(row.systolic),
    warga: {
      id: row.warga__id,
      nik: row.warga__nik,
      nama: row.warga__nama,
      jenis_kelamin: row.warga__jenis_kelamin,
      tanggal_lahir: toDateOnly(row.warga__tanggal_lahir),
      kategori: row.warga__kategori,
    },
  };
}

export function wargaMap(row: WargaRow) {
  return {
    id: row.id,
    no_kk: row.no_kk,
    nik: row.nik,
    nama: row.nama,
    jenis_kelamin: row.jenis_kelamin,
    tanggal_lahir: toDateOnly(row.tanggal_lahir),
    kategori: row.kategori,
    alamat_ktp: row.alamat_ktp,
    alamat_tinggal: row.alamat_tinggal,
    golongan_darah: row.golongan_darah,
    anak_ke: angkaNullable(row.anak_ke),
    bb_lahir: angka(row.bb_lahir),
    pb_lahir: angka(row.pb_lahir),
  };
}

export function balitaMap(row: BalitaRow) {
  return {
    id: row.id,
    warga_id: row.warga_id,
    tanggal_survey: toISOString(row.tanggal_survey),
    periode_survey: row.periode_survey,
    tipe_kunjungan: row.tipe_kunjungan,
    usia_bulan: row.usia_bulan,
    bb_terkini: angka(row.bb_terkini),
    pb_terkini: angka(row.pb_terkini),
    lika: angka(row.lika),
    lila: angka(row.lila),
    kategori_lika: row.kategori_lika,
    kategori_lila: row.kategori_lila,
    warga: {
      id: row.warga__id,
      nik: row.warga__nik,
      nama: row.warga__nama,
      jenis_kelamin: row.warga__jenis_kelamin,
      tanggal_lahir: toDateOnly(row.warga__tanggal_lahir),
      kategori: row.warga__kategori,
    },
  };
}
