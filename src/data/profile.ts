import { getProfilProdiFormData } from "@/database/profil"
import type { ProgramProfile } from "@/lan-types"

// Kontrolnya ada di dashboard > Profil (src/app/dashboard/profil).
// Satu baris tbl_profil_prodi dipakai bareng Visi, Misi, Tujuan, Profil
// Lulusan, dan Identitas; Kaprodi diambil terpisah dari tbl_dosen (lihat
// komentar getKetuaProgramStudi di database/profil.ts).
export async function getProgramProfile(): Promise<ProgramProfile> {
  const { profil, ketuaProdi } = await getProfilProdiFormData()

  return {
    sambutan: {
      nama: ketuaProdi?.nama ?? "Ketua Program Studi",
      jabatan: ketuaProdi?.jabatanStruktural ?? "Ketua Program Studi Teknik Informatika",
      foto: ketuaProdi?.foto ?? null,
      isi: profil?.sambutanIsi ?? [],
    },
    sejarah: profil?.sejarah ?? [],
    visiMisi: {
      visi: profil?.visi ?? "",
      misi: profil?.misi ?? [],
    },
    tujuan: profil?.tujuan ?? [],
    profilLulusan: profil?.profilLulusan ?? [],
    identitas: profil?.identitas ?? [],
  }
}