<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Ringkasan proyek

ProgramStudi-IT (nama folder: `web-prodi`) — landing page publik + dashboard admin untuk sebuah Program Studi. Next.js App Router, satu repo untuk dua "dunia" visual berbeda total (lihat bagian Sistem Desain). Branch kerja harian: `backend`. Jangan asumsikan isi branch `main`/`frontend`/`v.1` sama dengan `backend`.

## Stack & versi — jangan asumsikan versi lain dari training data

- Next.js `16.4.5` (App Router), React `19.3.0`.
- Prisma `7.10.1` + `@prisma/client` `7.10.1` + `@prisma/adapter-pg` `7.10.1` — dikunci **exact** (tanpa `^`) di `package.json`. JANGAN upgrade ke Prisma 8 (masih release candidate) tanpa diminta eksplisit.
- `schema.prisma` pakai `generator client { provider = "prisma-client", output = "./generated" }` — hasil generate ada di `prisma/generated`, BUKAN re-export lewat paket `@prisma/client` biasa. Import client dari path generated itu.
- Supabase dipakai **HANYA** untuk Storage (bucket `images`, `documents`, keduanya public-read). Supabase Auth **TIDAK** dipakai.
- Auth kustom: `bcryptjs` (bukan `bcrypt` native — sengaja, karena masalah native build di Vercel) + JWT (`jose`) + kolom `session_version` di `tbl_profiles` untuk revoke sesi. `requirePermission()` / `requirePermissionPage()` dipakai untuk tiap server action/API route mutasi — SELALU query ulang ke DB, jangan percaya isi token untuk keputusan izin. Versi `Page` redirect beda dari versi non-Page: belum login → `/login`, sudah login tapi tidak berhak → `/dashboard`.
- Login admin pakai `username` (dipaksa huruf kecil semua), bukan email.
- Tailwind CSS v4 — konfigurasi lewat `@theme` di `src/app/globals.css`, **bukan** `tailwind.config.js` terpisah.
- shadcn/ui: style `base-nova`, base color `neutral`, `cssVariables: true`, ikon dari `lucide-react`.
- `pnpm@12.18.0` — SELALU pakai `pnpm`, jangan `npm install`/`yarn add`.

## Perintah

```bash
pnpm dev
pnpm build
pnpm typecheck      # next typegen && tsc --noEmit
pnpm lint
pnpm lint:fix
pnpm check          # typecheck + lint — jalankan ini sebelum menganggap tugas selesai
```

Setelah mengubah `schema.prisma`:

```bash
pnpm prisma format
pnpm prisma migrate dev --name <nama_migrasi_deskriptif>
pnpm prisma generate
pnpm typecheck
```

`DATABASE_URL` = koneksi pooled Supabase (port 6543), dipakai runtime lewat driver adapter di `lib/prisma.ts`. `DIRECT_URL` = koneksi direct (port 5432), khusus migrate/seed lewat `prisma.config.ts`. Jangan tertukar.

## Pola arsitektur yang sudah dikunci — jangan dirancang ulang tanpa diminta eksplisit

- Tambah & edit di dashboard pakai `href` + `<Link>`, **BUKAN** callback `onEdit`/`router.push` — supaya bisa di-prefetch/dibuka tab baru.
- List CRUD modul dashboard tidak pakai `DataTable` HTML — pakai 1 komponen reusable `ManagedList` (search + filter + pagination + confirm-delete + `renderCard(row)`).
- Kartu dashboard pakai 1 komponen dasar `DashboardCard` dengan slot opsional `footerInfo` (atribusi) & `footerActions` (tombol Edit/Hapus) — bukan komponen kartu terpisah per modul.
- Tabel yang punya halaman dashboard dapat kolom `created_by_id` / `updated_by` (nullable FK → `tbl_profiles`, `onDelete: SetNull`). Tampilan: **satu** baris atribusi saja — "Dibuat oleh X" (belum pernah diedit) atau "Diubah terakhir oleh X" (sudah) — tidak pernah dua-duanya sekaligus.
- Pola FK nullable + kolom snapshot nama (mis. `actor_nama`/`actor_username` di activity log, `ttd_mitra` di kerja sama) dipakai tiap kali data sumber bisa hilang (akun/dosen dihapus) tapi tampilan tetap harus menunjukkan nama historisnya.
- Activity log: tabel generik `tbl_activity_log` + enum `ActivityAction` (create, update, delete, login, login_failed, logout, error, forbidden). `logActivity()` **HANYA** dipanggil di titik mutasi final — anti-spam, bukan di tiap render/draft.
- Semua toggle/switch UI pakai komponen shadcn yang sudah ada — jangan bikin custom.

## Keamanan

- `.env.local.example` isinya **harus** placeholder/dummy. JANGAN pernah commit nilai asli (sudah pernah kejadian — lihat histori).
- Jangan tambah dependency baru untuk hal yang sudah tercover stack di atas (ORM lain, auth provider lain, dsb.) tanpa konfirmasi eksplisit dari pemilik repo.
- Cek dulu struktur project sebenarnya (file/kode yang sudah ada) sebelum menulis kode baru — jangan menebak dari memori/ringkasan lama.

---

## Sistem Desain

### Arah & nada

Dua tema dengan kepribadian berbeda dalam satu codebase — **jangan disamakan**, semua token ada di `src/app/globals.css`, scoped lewat class:

| | `.theme-landing` (publik) | `.theme-dashboard` (admin, scoped lewat `.dash-bg`/`.dash-portal`) |
|---|---|---|
| Nuansa | Gelap, aksen biru-langit pastel (`--c-lilac` ≈ `#87ceeb`/`#8bd3f2`) | Gelap pekat navy (`--c-plum: #05080f`) + aksen cyan terang menyala (`--c-lilac: #38e1ff`) + efek glow |
| Heading | Serif Newsreader (`--font-heading`) | Sans tunggal — Inter, override lewat `--font-dash-sans` (dashboard sengaja **tidak** pakai serif) |
| Efek dekoratif | `.glitch`, `.scanlines`, `.bg-grid`, `.float`, `.sway` — dipakai **terbatas** di hero | `.glow` (border berputar), gradient radial glow di `.dash-bg` |
| Zoom | Normal | Global `html:has(.dash-bg) { font-size: 93% }` |

Aturan lintas tema:
- Semua warna lewat CSS variable (scoped per `.theme-*`). **Jangan** tulis hex/rgb baru langsung di komponen JSX/CSS — kalau butuh warna baru, tambah variable di `globals.css` dulu dan jelaskan alasannya di commit.
- Radius sudah ada skalanya (`--radius-sm` … `--radius-4xl`, basis `--radius: 0.875rem`). Pakai itu — jangan `rounded-[Npx]` manual.
- Jangan tambah efek dekoratif baru (gradient/glow/animasi) di luar yang sudah ada tanpa diminta.

### Tipografi

Empat peran font sudah dipilih dan final secara desain — **jangan ganti font tanpa diminta eksplisit**:

| Peran | Font | Variable CSS | Dipakai di |
|---|---|---|---|
| Sans / body / UI | Geist Sans | `--font-sans` (landing); dashboard override ke Inter Variable lewat `--font-dash-sans` | Body text, label, tombol, navigasi |
| Heading / display | Newsreader Variable (serif) | `--font-heading` → `--font-display` | `h1`–`h4` otomatis via `@layer base` (landing). Dashboard override ke Inter |
| Lead / pengantar | Gelasio Variable (serif) | `--font-lead` | Paragraf pembuka/lead — landing saja |
| Mono | Geist Mono | `--font-mono` | Label "eyebrow", kode (mis. kode mata kuliah), data tabular, timestamp |

Skala ukuran (basis 16px = `1rem`, rasio web ±1.125–1.2 — **bukan** rasio cetak 1.25/1.414, karena ini layar bukan pamflet):

| Token | Ukuran | Line-height | Tracking | Font | Pemakaian |
|---|---|---|---|---|---|
| `display` | 3rem–3.75rem (48–60px) | 1.05 | −0.02em | heading | Hero landing saja |
| `h1` | 2.25rem (36px) | 1.15 | −0.02em | heading | Judul halaman |
| `h2` | 1.875rem (30px) | 1.2 | −0.01em | heading | Judul seksi |
| `h3` | 1.5rem (24px) | 1.25 | −0.01em | heading | Sub-seksi, judul kartu besar |
| `h4` | 1.25rem (20px) | 1.3 | 0 | heading | Judul kartu, label grup form |
| `lead` | 1.125rem (18px) | 1.6 | 0 | lead (Gelasio) | Paragraf pembuka landing |
| `body` | 1rem (16px) | 1.6 | 0 | sans | Teks isi, form, tabel |
| `body-sm` | 0.875rem (14px) | 1.5 | 0 | sans | Teks sekunder, caption panjang, dashboard dense UI |
| `caption` | 0.75rem (12px) | 1.4 | 0.05em (uppercase) | mono | Label eyebrow, metadata, timestamp |

Catatan penting:
- Dashboard **sudah** di-zoom 93% secara global — jangan bikin skala terpisah untuk dashboard, biarkan zoom itu yang mengecilkan semuanya proporsional.
- Line-height 1.5–1.6 **wajib** untuk body/paragraf (ini juga standar aksesibilitas WCAG 1.4.8, minimal 1.5). Heading boleh lebih rapat (1.05–1.3) karena cuma 1–2 baris.
- Blok teks panjang (paragraf, lead) dibatasi `max-w-prose` (±65–75 karakter per baris) — jangan biarkan body text melebar penuh container di layar lebar.

### Spacing (grid 8pt, basis 4px untuk half-step)

- Skala: `4, 8, 12, 16, 24, 32, 48, 64, 96` px — ini juga skala default Tailwind (`1, 2, 3, 4, 6, 8, 12, 16, 24`). Jangan pakai nilai sembarang (`p-[13px]`, `mt-[22px]`).
- Dalam komponen (padding kartu, gap antar field form): **16px atau 24px**.
- Antar komponen sejenis (antar kartu dalam grid/list): **16px**.
- Antar seksi halaman: **48–64px** desktop, **32–48px** mobile.
- Antar paragraf: 1 line-height penuh — pakai `space-y-*` Tailwind, bukan margin manual tiap elemen.

### Anti-slop — larangan konkret

Proyek ini **sudah** punya identitas visual sendiri (bukan template Tailwind generik) — jadi aturan di sini soal **konsistensi dengan yang sudah ada**, bukan menghindari "AI-look" dari nol:

- Jangan bikin komponen kartu/list/panel baru kalau `DashboardCard` / `ManagedList` / `BerkasPanel` sudah bisa dipakai ulang — cek dulu komponen yang ada.
- Jangan tambah gradient/glow/efek dekoratif baru di luar `.glow`/`.bg-grid`/`.glitch` dkk. tanpa diminta.
- Jangan tulis warna hex/rgb baru inline di komponen — selalu lewat CSS variable tema.
- Jangan campur lebih dari 2 family font dalam satu tampilan (lihat tabel peran font di atas).
- Jangan pakai lebih dari 3 ukuran font berbeda dalam satu komponen/kartu kecil — pakai token skala di atas.
- Jangan tambah badge/ikon/section dekoratif yang tidak membawa informasi baru.
- Judul seksi tidak pakai prefix teknis palsu seperti `// 01 — OVERVIEW` kecuali itu memang pola yang sudah dipakai di landing.

## Konvensi Git

- Kerja di branch `backend` kecuali diminta lain.
- Pesan commit singkat, deskriptif, boleh bahasa Indonesia, prefix jenis perubahan opsional (`feat:`, `fix:`, `chore:`) — tidak wajib Conventional Commits penuh.