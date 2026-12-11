import type { ReactNode } from "react"
import type { LucideIcon } from "lucide-react"
import { UserIcon } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { getInitials } from "@/lib/initials"

type CardFooterRowProps = {
  label: ReactNode
  icon?: LucideIcon
  /** Kalau diisi, tampil sebagai foto profil (dengan fallback inisial), menggantikan ikon generic. */
  avatar?: { nama: string; foto: string | null }
  actions?: ReactNode
}

export function CardFooterRow({ label, icon: Icon = UserIcon, avatar, actions }: CardFooterRowProps) {
  return (
    <div className="flex items-center justify-between gap-2 border-t px-(--card-spacing) py-2.5">
      <div className="flex min-w-0 items-center gap-2">
        {avatar ? (
          <Avatar className="size-5 shrink-0">
            {avatar.foto && <AvatarImage src={avatar.foto} alt={avatar.nama} />}
            <AvatarFallback className="text-[9px]">{getInitials(avatar.nama)}</AvatarFallback>
          </Avatar>
        ) : (
          <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <Icon className="size-3" />
          </span>
        )}
        <span className="truncate text-xs text-muted-foreground">{label}</span>
      </div>
      {actions && <div className="flex shrink-0 items-center">{actions}</div>}
    </div>
  )
}