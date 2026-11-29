import type { Metadata } from "next";

import { getProgramProfile } from "@/data/profile";

import { PageHeader } from "@/components/landing/page-header";
import { Reveal } from "@/components/landing/reveal";
import { SectionHeading } from "@/components/landing/section-heading";
import { Sambutan } from "@/components/landing/profil/profile-prodi/sambutan";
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

      <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 md:py-16">
        <Reveal>
          <SectionHeading title="Perjalanan kami" />
        </Reveal>
        <Reveal delay={100} className="mt-6 flex flex-col gap-4 border-l-2 border-border pl-5">
          {profile.sejarah.map((p, i) => (
            <p
              key={i}
              className="text-sm leading-relaxed text-muted-foreground sm:text-base"
            >
              {p}
            </p>
          ))}
        </Reveal>
      </section>

      <VisiMisi data={profile.visiMisi} />
      <Tujuan items={profile.tujuan} />
      <ProfilLulusan items={profile.profilLulusan} />
      <Identitas items={profile.identitas} />

      <Cta />
    </>
  );
}