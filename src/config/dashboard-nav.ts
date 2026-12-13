import {
  BookOpenIcon,
  BookUserIcon,
  BriefcaseIcon,
  Building2Icon,
  CalendarClockIcon,
  CalendarDaysIcon,
  CalendarIcon,
  CalendarRangeIcon,
  ClipboardListIcon,
  FlaskConicalIcon,
  HandshakeIcon,
  HeartHandshakeIcon,
  LayoutDashboardIcon,
  NetworkIcon,
  NewspaperIcon,
  RouteIcon,
  SettingsIcon,
  ShieldCheckIcon,
  TrophyIcon,
  UserCheckIcon,
  UserCogIcon,
  UserRoundIcon,
  UsersRoundIcon,
} from "lucide-react"
import type { NavGroup } from "@/types"

export const navGroups: NavGroup[] = [
  {
    label: "Utama",
    items: [{ title: "Ringkasan", url: "/dashboard", icon: LayoutDashboardIcon }],
  },
  {
    label: "Lembaga",
    items: [
      { title: "Profil", url: "/dashboard/profil", icon: BookUserIcon, permission: "profil:manage" },
      { title: "Struktur", url: "/dashboard/struktur", icon: NetworkIcon, permission: "struktur:manage" },
      { title: "Kerja Sama", url: "/dashboard/kerja-sama", icon: HandshakeIcon, permission: "kerja-sama:manage" },
      { title: "Fasilitas", url: "/dashboard/fasilitas", icon: Building2Icon, permission: "fasilitas:manage" },
    ],
  },
  {
    label: "Informasi",
    items: [
      { title: "Kabar", url: "/dashboard/kabar", icon: NewspaperIcon, permission: "berita:manage" },
      { title: "Agenda", url: "/dashboard/agenda", icon: CalendarDaysIcon, permission: "agenda:manage" },
      { title: "Pendaftaran", url: "/dashboard/pendaftaran", icon: ClipboardListIcon, permission: "pendaftaran:manage" },
    ],
  },
  {
    label: "Pendidikan",
    items: [
      {
        title: "Periode Akademik",
        url: "/dashboard/periode-akademik",
        icon: CalendarRangeIcon,
        permission: "pendidikan:manage",
      },
      { title: "Jadwal", url: "/dashboard/jadwal", icon: CalendarClockIcon, permission: "pendidikan:manage" },
      { title: "Kalender", url: "/dashboard/kalender", icon: CalendarIcon, permission: "pendidikan:manage" },
      { title: "Kurikulum", url: "/dashboard/kurikulum", icon: BookOpenIcon, permission: "pendidikan:manage" },
      { title: "MBKM", url: "/dashboard/mbkm", icon: RouteIcon, permission: "pendidikan:manage" },
    ],
  },
  {
    label: "Modal Manusia",
    items: [
      { title: "Dosen", url: "/dashboard/sdm/dosen", icon: UserRoundIcon, permission: "sdm:manage" },
      { title: "Tenaga Kependidikan", url: "/dashboard/tendik", icon: BriefcaseIcon, permission: "sdm:manage" },
    ],
  },
  {
    label: "Riset",
    items: [
      { title: "Penelitian", url: "/dashboard/penelitian", icon: FlaskConicalIcon, permission: "penelitian:manage" },
      { title: "Pengabdian", url: "/dashboard/pengabdian", icon: HeartHandshakeIcon, permission: "penelitian:manage" },
      { title: "HKI", url: "/dashboard/hki", icon: ShieldCheckIcon, permission: "penelitian:manage" },
    ],
  },
  {
    label: "Mahasiswa",
    items: [
      { title: "Prestasi", url: "/dashboard/mahasiswa/prestasi", icon: TrophyIcon, permission: "mahasiswa:manage" },
      { title: "Alumni", url: "/dashboard/mahasiswa/alumni", icon: UserCheckIcon, permission: "mahasiswa:manage" },
      { title: "Himaprodi", url: "/dashboard/mahasiswa/himaprodi", icon: UsersRoundIcon, permission: "mahasiswa:manage" },
    ],
  },
  {
    label: "Sistem",
    items: [
      { title: "Pengguna", url: "/dashboard/pengguna", icon: UserCogIcon, permission: "pengguna:manage" },
      { title: "Pengaturan", url: "/dashboard/pengaturan", icon: SettingsIcon, permission: "pengaturan:manage" },
    ],
  },
]