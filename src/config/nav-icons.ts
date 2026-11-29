import {
  BookOpenIcon,
  BriefcaseIcon,
  Building2Icon,
  CalendarClockIcon,
  CalendarDaysIcon,
  CircleIcon,
  ClipboardListIcon,
  FlaskConicalIcon,
  GraduationCapIcon,
  HandshakeIcon,
  HeartHandshakeIcon,
  LibraryIcon,
  MailIcon,
  MonitorIcon,
  NetworkIcon,
  NewspaperIcon,
  PresentationIcon,
  RocketIcon,
  SchoolIcon,
  ScrollTextIcon,
  TicketIcon,
  TrophyIcon,
  UserPlusIcon,
  UserRoundIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react"

/**
 * Ikon submenu header, dikunci lewat href-nya.
 * Halaman baru yang belum didaftarkan di sini otomatis memakai `fallbackNavIcon`.
 */
export const navIcons: Record<string, LucideIcon> = {
  // Profil
  "/profil/profil-prodi": SchoolIcon,
  "/profil/struktur-organisasi": NetworkIcon,
  "/profil/kerja-sama": HandshakeIcon,
  // SDM
  "/sdm/dosen": UserRoundIcon,
  "/sdm/tendik": BriefcaseIcon,
  // Pendidikan
  "/pendidikan/jadwal": CalendarClockIcon,
  "/pendidikan/kalender": CalendarDaysIcon,
  "/pendidikan/kurikulum": BookOpenIcon,
  "/pendidikan/mbkm": RocketIcon,
  // Riset
  "/riset/penelitian": FlaskConicalIcon,
  "/riset/pengabdian": HeartHandshakeIcon,
  "/riset/hki": ScrollTextIcon,
  // Mahasiswa
  "/mahasiswa/prestasi": TrophyIcon,
  "/mahasiswa/organisasi": UsersIcon,
  "/mahasiswa/alumni": GraduationCapIcon,
  // Fasilitas
  "/fasilitas/laboratorium": MonitorIcon,
  "/fasilitas/ruang-kelas": PresentationIcon,
  "/fasilitas/gedung": Building2Icon,
  "/fasilitas/perpustakaan": LibraryIcon,
  "/fasilitas/sarana-administrasi": ClipboardListIcon,
  // Informasi
  "/informasi/kabar": NewspaperIcon,
  "/informasi/event": TicketIcon,
  "/informasi/pendaftaran": UserPlusIcon,
  "/informasi/kontak": MailIcon,
}

export const fallbackNavIcon: LucideIcon = CircleIcon