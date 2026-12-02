import type { Metadata } from "next";

import { getKerjaSama } from "@/data/kerja-sama";
import { PageHeader } from "@/components/landing/page-header";
import { KerjaSamaList } from "@/components/landing/profil/kerja-sama/list";

export const metadata: Metadata = {
  title: "Kerja Sama",
  description:
    "Mitra kerja sama Program Studi Teknik Informatika Universitas Islam Balitar dari dunia usaha, perguruan tinggi, pemerintah, organisasi profesi, dan media.",
};

export default async function KerjaSamaPage() {
  const mitra = await getKerjaSama();

  return (
    <>
      <PageHeader
        title="Kerja Sama"
        description="Program studi menjalin kerja sama lintas sektor, dari dunia usaha, perguruan tinggi, pemerintah, organisasi profesi, hingga media, untuk memperkaya pengalaman belajar mahasiswa."
      />

      <section className="mx-auto max-w-6xl px-4 pt-10 pb-10 sm:px-6 sm:pt-14 md:pb-14">
        <KerjaSamaList data={mitra} />
      </section>
    </>
  );
}
