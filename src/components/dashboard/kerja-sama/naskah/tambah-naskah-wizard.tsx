"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { Button, buttonVariants } from "@/components/ui/button";
import Link from "next/link";
import { useNaskahForm } from "@/hooks/dashboard/kerja-sama/use-naskah-form";
import { useNaskahOpsi } from "@/hooks/dashboard/kerja-sama/use-naskah-opsi";
import { useMitraList } from "@/hooks/dashboard/kerja-sama/use-mitra-list";
import { useDosenList } from "@/hooks/dashboard/sdm/use-dosen-list";
import { useBerkas } from "@/hooks/dashboard/kerja-sama/use-berkas";
import { INDUK_NASKAH, type NaskahAdmin } from "@/types";

import { NaskahFormFields } from "./naskah-form-fields";
import { RencanaBerkasKode, type ItemRencana } from "./rencana-berkas";

type Langkah = "data" | "berkas";

/**
 * Eksekusi FINAL setelah "Kirim" diklik dan naskah berhasil dibuat: upload tiap
 * item rencana satu-satu ke naskah yang BARU SAJA punya id asli. Mount sekali,
 * jalan sekali -- komponen ini yang memegang koneksi ke API (lewat useBerkas
 * asli), bukan RencanaBerkasKode. Kode unduh tidak dibuat di sini -- itu diatur
 * belakangan lewat ikon berkas di kartu naskah.
 */
function KomitTahapAkhir({
  naskahId,
  rencana,
  onSelesai,
}: {
  naskahId: string;
  rencana: ItemRencana[];
  onSelesai: () => void;
}) {
  const { tambahFile, tambahTautan } = useBerkas({ induk: "naskah", id: naskahId }, []);
  const [selesai, setSelesai] = useState(0);
  const [gagal, setGagal] = useState<string | null>(null);

  useEffect(() => {
    let batal = false;
    (async () => {
      for (const item of rencana) {
        if (batal) return;
        const ok =
          item.kind === "file"
            ? await tambahFile({ file: item.file, jenis: item.jenis, label: item.label, utama: item.utama })
            : await tambahTautan({ tautan: item.tautan, jenis: item.jenis, label: item.label });
        if (!ok) {
          setGagal(
            `Naskah sudah tersimpan, tapi berkas "${item.label}" gagal diunggah. Buka naskahnya lewat ikon berkas untuk coba lagi.`,
          );
          setTimeout(onSelesai, 2000);
          return;
        }
        if (!batal) setSelesai((n) => n + 1);
      }
      onSelesai();
    })();
    return () => {
      batal = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex flex-col items-center gap-2 py-10 text-center">
      <p className="text-sm font-medium">
        {gagal ? "Selesai dengan catatan" : `Menyimpan berkas ${selesai}/${rencana.length}...`}
      </p>
      {gagal && <p className="max-w-sm text-xs text-destructive">{gagal}</p>}
    </div>
  );
}

export function TambahNaskahWizard({ mitraIdAwal }: { mitraIdAwal?: string }) {
  const router = useRouter();
  const [langkah, setLangkah] = useState<Langkah>("data");
  const [naskahDibuat, setNaskahDibuat] = useState<NaskahAdmin | null>(null);
  const [rencana, setRencana] = useState<ItemRencana[]>([]);

  const form = useNaskahForm({
    mitraId: mitraIdAwal,
    onCreated: (naskah) => setNaskahDibuat(naskah),
  });
  const { values, errorMessage, isSubmitting, submit } = form;

  const { data: mitraList, isLoading: mitraLoading } = useMitraList();
  const { data: naskahOpsi } = useNaskahOpsi(values.mitraId);
  const { data: dosenList } = useDosenList();

  // Validasi ringan di sisi klien buat tombol "Lanjut" -- cuma mengecek field
  // yang WAJIB (sama seperti tanda * di NaskahFormFields / naskahInputSchema).
  // Validasi lengkap (format, keunikan nomor, dst.) tetap di server saat submit;
  // ini cuma mencegah orang lanjut ke Langkah 2 padahal field wajibnya kosong.
  const bisaLanjut =
    values.mitraId.trim() !== "" &&
    values.judul.trim() !== "" &&
    values.mulai.trim() !== "" &&
    (!INDUK_NASKAH[values.jenis].required || values.indukId.trim() !== "") &&
    (!values.berakhir || values.berakhir >= values.mulai);

  // Kalau Kirim gagal (error dari server), balik ke Langkah 1 supaya pesan
  // errornya kelihatan di konteks field yang salah -- bukan nyangkut di Langkah 2.
  // Dicek langsung dari hasil submit(), BUKAN lewat useEffect yang "mengintip"
  // state -- manggil setState di dalam effect buat ngikutin state lain bikin
  // render berantai dan sekarang dilarang linter (react-hooks/set-state-in-effect).
  async function handleKirim() {
    const berhasil = await submit();
    if (!berhasil) setLangkah("data");
  }

  if (naskahDibuat) {
    return (
      <KomitTahapAkhir
        naskahId={naskahDibuat.id}
        rencana={rencana}
        onSelesai={() => {
          router.push("/dashboard/kerja-sama/naskah");
          router.refresh();
        }}
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-center gap-3 text-xs">
        <span
          className={`flex items-center gap-1.5 rounded-full px-3 py-1 font-medium ${
            langkah === "data" ? "bg-lime/15 text-lime" : "bg-muted text-muted-foreground"
          }`}
        >
          <span className="flex size-4 items-center justify-center rounded-full bg-background/50 text-[10px]">1</span>
          Data Naskah
        </span>
        <span className="h-px w-6 bg-border" />
        <span
          className={`flex items-center gap-1.5 rounded-full px-3 py-1 font-medium ${
            langkah === "berkas" ? "bg-lime/15 text-lime" : "bg-muted text-muted-foreground"
          }`}
        >
          <span className="flex size-4 items-center justify-center rounded-full bg-background/50 text-[10px]">2</span>
          Kelola Berkas
        </span>
      </div>

      {errorMessage && (
        <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {errorMessage}
        </p>
      )}

      {langkah === "data" ? (
        <>
          <NaskahFormFields form={form} mitraList={mitraList} mitraLoading={mitraLoading} naskahOpsi={naskahOpsi} dosenList={dosenList} />
          <div className="flex items-center justify-between gap-2">
            <Link href="/dashboard/kerja-sama/naskah" className={buttonVariants({ variant: "outline" })}>
              Batal
            </Link>
            <div className="flex flex-col items-end gap-1">
              {!bisaLanjut && (
                <p className="text-xs text-muted-foreground">Lengkapi dulu field bertanda wajib (*) di atas.</p>
              )}
              <Button type="button" disabled={!bisaLanjut} onClick={() => setLangkah("berkas")}>
                Lanjut
              </Button>
            </div>
          </div>
        </>
      ) : (
        <>
          <section className="space-y-4 rounded-2xl border bg-card p-5">
            <div>
              <h2 className="font-heading text-sm font-semibold">Kelola Berkas</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Semuanya opsional dan belum tersimpan -- baru benar-benar diunggah begitu kamu klik Kirim.
              </p>
            </div>
            <RencanaBerkasKode rencana={rencana} onUbahRencana={setRencana} />
          </section>

          <div className="flex items-center justify-between gap-2">
            <Button type="button" variant="outline" onClick={() => setLangkah("data")}>
              Sebelumnya
            </Button>
            <Button type="button" disabled={isSubmitting} onClick={handleKirim}>
              {isSubmitting ? "Mengirim..." : "Kirim"}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}