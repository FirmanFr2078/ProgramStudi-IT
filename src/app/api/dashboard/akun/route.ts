import { apiResponse, handleApiError } from "@/lib/api-response"
import { requireAdmin } from "@/lib/auth"
import { getAkunSelf, updateAkunProfil } from "@/database/akun"
import { akunProfilSchema } from "@/types"

const ROUTE = "/api/dashboard/akun"

// Sengaja requireAdmin() polos, BUKAN requirePermission() -- data akun
// sendiri boleh diubah siapa pun yang login, tidak digerbangi permission modul.
export async function GET() {
  try {
    const user = await requireAdmin()
    const data = await getAkunSelf(user.id)
    return apiResponse({ success: true, data })
  } catch (error) {
    return handleApiError(error, `${ROUTE} [GET]`)
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await requireAdmin()

    let body: unknown
    try {
      body = await request.json()
    } catch {
      return apiResponse({ success: false, message: "Format request tidak valid." }, 400)
    }

    const parsed = akunProfilSchema.safeParse(body)
    if (!parsed.success) {
      return apiResponse({ success: false, errors: parsed.error.flatten().fieldErrors }, 400)
    }

    const data = await updateAkunProfil(user, parsed.data)
    return apiResponse({ success: true, data })
  } catch (error) {
    return handleApiError(error, `${ROUTE} [PATCH]`)
  }
}