"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { hitungStatusKode } from "@/lib/kerja-sama-kode";
import type { KodeUnduhAdmin, NaskahAdmin } from "@/types";

import { KERJA_SAMA_API, kerjaSamaFetch } from "./api";

export type KodeUnduhGabungan = KodeUnduhAdmin & {
  naskahId: string;
  naskahJudul: string;
  mitraNama: string;
};

const POLLING_MS = 15_000;

export function useSemuaKodeUnduh(naskahList: NaskahAdmin[]) {
  const naskahBisaDiunduh = useMemo(() => naskahList.filter((n) => n.bisaDiunduh), [naskahList]);
  const kunciNaskah = naskahBisaDiunduh.map((n) => n.id).join(",");

  const [data, setData] = useState<KodeUnduhGabungan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [sekarang, setSekarang] = useState(() => Date.now());

  // Sama polanya kayak use-kode-unduh.ts: setState ada di dalam closure .then()
  // (bukan async/await), jadi aman dipanggil langsung dari efek mount.
  const muatInti = useCallback(
    (diam: boolean) => {
      return Promise.all(
        naskahBisaDiunduh.map((naskah) =>
          kerjaSamaFetch<KodeUnduhAdmin[]>(`${KERJA_SAMA_API}/naskah/${naskah.id}/kode`).then(
            (result) => {
              if (!result.ok) return [] as KodeUnduhGabungan[];
              return result.data.map((kode) => ({
                ...kode,
                naskahId: naskah.id,
                naskahJudul: naskah.judul,
                mitraNama: naskah.mitraNama,
              }));
            },
          ),
        ),
      ).then((hasil) => {
        setData(hasil.flat());
        if (!diam) {
          setErrorMessage(null);
          setIsLoading(false);
        }
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [kunciNaskah],
  );

  const muat = useCallback(
    (diam: boolean) => {
      if (!diam) setIsLoading(true);
      return muatInti(diam);
    },
    [muatInti],
  );

  useEffect(() => {
    muatInti(false);
  }, [muatInti]);

  const items = useMemo(
    () =>
      data
        .map((kode) => {
          const hitung = hitungStatusKode(
            {
              dipakaiPertamaPada: kode.dipakaiPertamaPada ? new Date(kode.dipakaiPertamaPada) : null,
              dicabutPada: kode.dicabutPada ? new Date(kode.dicabutPada) : null,
            },
            new Date(sekarang),
          );
          return { ...kode, status: hitung.status, sisaDetik: hitung.sisaDetik };
        })
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [data, sekarang],
  );

  const adaMasaUnduh = items.some((k) => k.status === "Dalam Masa Unduh");
  const adaKodeBerjalan = items.some((k) => k.status === "Aktif" || k.status === "Dalam Masa Unduh");

  useEffect(() => {
    if (!adaMasaUnduh) return;
    const timer = setInterval(() => setSekarang(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [adaMasaUnduh]);

  useEffect(() => {
    if (!adaKodeBerjalan) return;
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") muat(true);
    }, POLLING_MS);
    return () => clearInterval(timer);
  }, [adaKodeBerjalan, muat]);

  async function cabut(id: string) {
    setErrorMessage(null);
    const result = await kerjaSamaFetch<KodeUnduhAdmin>(`${KERJA_SAMA_API}/kode/${id}/cabut`, {
      method: "POST",
    });
    if (!result.ok) {
      setErrorMessage(result.message);
      return false;
    }
    setData((prev) => prev.map((item) => (item.id === id ? { ...item, ...result.data } : item)));
    return true;
  }

  return { items, isLoading, errorMessage, cabut, refresh: () => muat(false) };
}