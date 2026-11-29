import { apiResponse, handleApiError } from "@/lib/api-response"
import { requireAdmin } from "@/lib/auth"
import { hasValidImageSignature } from "@/lib/image-upload-handlers"
import { deleteFile, uploadFile } from "@/lib/storage"
import { isAkunFotoInUse } from "@/database/akun"
import { AKUN_FOTO_FOLDER } from "@/types"

const ROUTE = "/api/dashboard/akun/upload"
const PATH_PATTERN = new RegExp(`^${AKUN_FOTO_FOLDER}/[A-Za-z0-9._-]+$`)
const SIGNATURE_CHECKED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"])

export async function POST(request: Request) {
  try {
    await requireAdmin()

    let formData: FormData
    try {
      formData = await request.formData()
    } catch {
      return apiResponse({ success: false, message: "Format request tidak valid." }, 400)
    }

    const file = formData.get("file")
    if (!(file instanceof File)) {
      return apiResponse({ success: false, message: "Pilih gambar terlebih dahulu." }, 400)
    }

    if (SIGNATURE_CHECKED_TYPES.has(file.type.toLowerCase()) && !(await hasValidImageSignature(file))) {
      return apiResponse({ success: false, message: "Isi file tidak sesuai dengan format gambarnya." }, 400)
    }

    const uploaded = await uploadFile("images", file, { folder: AKUN_FOTO_FOLDER })
    if (!uploaded.success) {
      return apiResponse({ success: false, message: uploaded.error }, 400)
    }

    return apiResponse({ success: true, data: { path: uploaded.path, url: uploaded.url } }, 201)
  } catch (error) {
    return handleApiError(error, `${ROUTE} [POST]`)
  }
}

export async function DELETE(request: Request) {
  try {
    await requireAdmin()

    let body: unknown
    try {
      body = await request.json()
    } catch {
      return apiResponse({ success: false, message: "Format request tidak valid." }, 400)
    }

    const path = typeof body === "object" && body !== null && "path" in body ? (body as { path?: unknown }).path : undefined
    if (typeof path !== "string" || !PATH_PATTERN.test(path)) {
      return apiResponse({ success: false, message: "Path file tidak valid." }, 400)
    }

    if (await isAkunFotoInUse(path)) {
      return apiResponse({ success: false, message: "File ini sedang dipakai dan tidak bisa dihapus." }, 409)
    }

    const result = await deleteFile("images", path)
    if (!result.success) {
      return apiResponse({ success: false, message: result.error }, 400)
    }

    return apiResponse({ success: true })
  } catch (error) {
    return handleApiError(error, `${ROUTE} [DELETE]`)
  }
}