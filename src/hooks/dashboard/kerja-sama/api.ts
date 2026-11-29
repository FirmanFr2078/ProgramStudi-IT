// Satu helper fetch untuk semua hook kerja sama, supaya tiap hook tidak mengulang
// boilerplate (headers, parse JSON, baca pesan error). Pola respons API-nya sama
// dengan modul lain: { success, data?, message?, errors? }.

export const KERJA_SAMA_API = "/api/dashboard/kerja-sama"

export const KERJA_SAMA_URL = {
  mitra: "/dashboard/kerja-sama/mitra",
  naskah: "/dashboard/kerja-sama/naskah",
  kegiatan: "/dashboard/kerja-sama/kegiatan",
  referensi: "/dashboard/kerja-sama/referensi",
} as const

export type FieldErrors = Record<string, string[] | undefined>

export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; message: string; errors?: FieldErrors }

type Options = {
  method?: "GET" | "POST" | "PATCH" | "DELETE"
  /** Body JSON; Content-Type dipasang otomatis. */
  json?: unknown
  /** Body mentah (mis. FormData); jangan set Content-Type sendiri. */
  body?: BodyInit
}

export async function kerjaSamaFetch<T = undefined>(
  url: string,
  { method = "GET", json, body }: Options = {},
): Promise<ApiResult<T>> {
  try {
    const response = await fetch(url, {
      method,
      credentials: "include",
      headers: json !== undefined ? { "Content-Type": "application/json" } : undefined,
      body: json !== undefined ? JSON.stringify(json) : body,
    })

    let result: {
      success?: boolean
      data?: T
      message?: string
      errors?: FieldErrors
    } | null = null
    try {
      result = await response.json()
    } catch {
      result = null // respons bukan JSON (mis. halaman 404/500 bawaan)
    }

    if (!response.ok || !result?.success) {
      return {
        ok: false,
        message:
          result?.message ??
          (result?.errors
            ? "Periksa kembali isian yang ditandai."
            : `Permintaan gagal (${response.status}).`),
        errors: result?.errors,
      }
    }

    return { ok: true, data: result.data as T }
  } catch {
    return { ok: false, message: "Tidak dapat terhubung ke server." }
  }
}

/** Isian form opsional "" -> null untuk payload API. */
export const orNull = (value: string) => value.trim() || null