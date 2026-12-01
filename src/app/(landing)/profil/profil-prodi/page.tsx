import type { Metadata } from "next";

import { getProgramProfile } from "@/data/profile";

import { PageHeader } from "@/components/landing/page-header";
import { Sambutan } from "@/components/landing/profil/profile-prodi/sambutan";
import { Sejarah } from "@/components/landing/profil/profile-prodi/sejarah";
import { VisiMisi } from "@/components/landing/profil/profile-prodi/visi-misi";
import { Tujuan } from "@/components/landing/profil/profile-prodi/tujuan";
import { ProfilLulusan } from "@/components/landing/profil/profile-prodi/profil-lulusan";
import { Identitas } from "@/components/landing/profil/profile-prodi/identitas";
import { Cta } from "@/components/landing/home/cta";

export const metadata: Metadata = {
  title: "Profil Prodi",
  description:
    "Sejarah, visi misi, profil lulusan, dan identitas Program Studi Teknik Informatika Universitas Islam Balitar.",
};

export default async function ProfilPage() {
  const profile = await getProgramProfile();

  return (
    <>
      <PageHeader
        title="Profil Program Studi"
        description="Sejarah, arah pendidikan, dan profil lulusan Teknik Informatika."
      />

      <Sambutan data={profile.sambutan} />
      <Sejarah items={profile.sejarah} />

      <VisiMisi data={profile.visiMisi} />
      <Tujuan items={profile.tujuan} />
      <ProfilLulusan items={profile.profilLulusan} />
      <Identitas items={profile.identitas} />

      <Cta />
    </>
  );
}