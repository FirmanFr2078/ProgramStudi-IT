// Satu helper fetch untuk semua hook riset (penelitian & pengabdian), supaya
// tiap hook tidak mengulang boilerplate (headers, parse JSON, baca pesan
// error). Pola respons API-nya sama dengan modul lain:
// { success, data?, message?, errors? }.

// Bukan "/api/dashboard/riset/penelitian" lagi -- route API-nya sudah flat,
// nggak dikelompokkan di bawah "riset" (sama kayak halaman dashboard-nya).
export const PENELITIAN_API = "/api/dashboard/penelitian"
export const PENGABDIAN_API = "/api/dashboard/pengabdian"

export type FieldErrors = Record<string, string[] | undefined>

export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; message: string; errors?: FieldErrors }

type Options = {
  method?: "GET" | "POST" | "PATCH" | "DELETE"
  json?: unknown
}

export async function risetFetch<T = undefined>(
  url: string,
  { method = "GET", json }: Options = {},
): Promise<ApiResult<T>> {
  try {
    const response = await fetch(url, {
      method,
      credentials: "include",
      headers: json !== undefined ? { "Content-Type": "application/json" } : undefined,
      body: json !== undefined ? JSON.stringify(json) : undefined,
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