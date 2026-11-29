import { AppSidebar } from "@/components/dashboard/app-sidebar"
import { Separator } from "@/components/ui/separator"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { requireAdminPage } from "@/lib/auth"
import { getPublicUrl } from "@/lib/storage"
import type { SessionUser } from "@/types"

// foto di tbl_profiles disimpan sebagai PATH bucket "images" (lihat komentar
// di schema.prisma), bukan URL siap pakai -- sama kayak resolveFoto() yang
// dipakai modul lain (dosen, fasilitas, dst). Tanpa ini, foto hasil upload
// (termasuk dari dialog Akun) tidak akan tampil di nav-user.
function resolveFoto(path: string | null): string | undefined {
  if (!path) return undefined
  if (/^https?:\/\//i.test(path)) return path
  return getPublicUrl("images", path) ?? undefined
}

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const authUser = await requireAdminPage()

  const user: SessionUser = {
    name: authUser.nama,
    username: authUser.username,
    email: authUser.email,
    role: authUser.role,
    avatar: resolveFoto(authUser.foto),
  }

  return (
    <div className="theme-dashboard dash-bg">
      <SidebarProvider>
        <AppSidebar user={user} />
        <SidebarInset className="bg-transparent!">
          <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
            <SidebarTrigger className="-ml-1 text-(--shell-muted) hover:text-white" />
            <Separator
              orientation="vertical"
              className="mr-2 data-vertical:h-4 data-vertical:self-auto"
            />
            <span className="text-sm text-(--shell-muted)">Dashboard Prodi</span>
          </header>
          <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">{children}</div>
        </SidebarInset>
      </SidebarProvider>
    </div>
  )
}