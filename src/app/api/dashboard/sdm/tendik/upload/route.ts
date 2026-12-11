import { isTendikFotoInUse } from "@/database/tendik"
import { createImageUploadHandlers } from "@/lib/image-upload-handlers"
import { TENDIK_FOTO_FOLDER } from "@/types"

const handlers = createImageUploadHandlers({
  permission: "sdm:manage",
  folder: TENDIK_FOTO_FOLDER,
  route: "/api/dashboard/sdm/tendik/upload",
  isInUse: isTendikFotoInUse,
})

export const POST = handlers.POST
export const DELETE = handlers.DELETE