import { requirePermission } from "@/lib/auth"
import { apiResponse, handleApiError } from "@/lib/api-response"
import { reorderRiset, RisetJenisMismatchError } from "@/database/riset"
import { risetReorderSchema } from "@/types"

const ROUTE = "/api/dashboard/riset/pengabdian/urutan"
const JENIS = "Pengabdian" as const

export async function PATCH(request: Request) {
  try {
    const user = await requirePermission("penelitian:manage")

    let body: unknown
    try {
      body = await request.json()
    } catch {
      return apiResponse({ success: false, message: "Format request tidak valid." }, 400)
    }

    const parsed = risetReorderSchema.safeParse(body)
    if (!parsed.success) {
      return apiResponse({ success: false, errors: parsed.error.flatten().fieldErrors }, 400)
    }

    const ids = parsed.data.ids.map((id) => BigInt(id))
    await reorderRiset(JENIS, ids, user)

    return apiResponse({ success: true })
  } catch (error) {
    if (error instanceof RisetJenisMismatchError) {
      return apiResponse({ success: false, message: error.message }, 400)
    }
    return handleApiError(error, `${ROUTE} [PATCH]`)
  }
}