
```
web-prodi
├─ AGENTS.md
├─ components.json
├─ docs
│  └─ kabar-block-editor.md
├─ eslint.config.mjs
├─ next.config.ts
├─ package.json
├─ pnpm-lock.yaml
├─ pnpm-workspace.yaml
├─ prisma
│  ├─ generated
│  │  ├─ browser.ts
│  │  ├─ client.ts
│  │  ├─ commonInputTypes.ts
│  │  ├─ enums.ts
│  │  ├─ internal
│  │  │  ├─ class.ts
│  │  │  ├─ prismaNamespace.ts
│  │  │  └─ prismaNamespaceBrowser.ts
│  │  ├─ models
│  │  │  ├─ tbl_activity_log.ts
│  │  │  ├─ tbl_agenda.ts
│  │  │  ├─ tbl_agenda_jadwal.ts
│  │  │  ├─ tbl_alumni.ts
│  │  │  ├─ tbl_bentuk_kegiatan.ts
│  │  │  ├─ tbl_dokumen.ts
│  │  │  ├─ tbl_dosen.ts
│  │  │  ├─ tbl_fasilitas.ts
│  │  │  ├─ tbl_fasilitas_alat.ts
│  │  │  ├─ tbl_fasilitas_berkas.ts
│  │  │  ├─ tbl_hki.ts
│  │  │  ├─ tbl_jadwal.ts
│  │  │  ├─ tbl_jalur_pendaftaran.ts
│  │  │  ├─ tbl_kabar.ts
│  │  │  ├─ tbl_kerja_sama.ts
│  │  │  ├─ tbl_kerja_sama_berkas.ts
│  │  │  ├─ tbl_kerja_sama_kegiatan.ts
│  │  │  ├─ tbl_kerja_sama_kode_gagal.ts
│  │  │  ├─ tbl_kerja_sama_kode_unduh.ts
│  │  │  ├─ tbl_kurikulum.ts
│  │  │  ├─ tbl_langkah_mbkm.ts
│  │  │  ├─ tbl_langkah_pendaftaran.ts
│  │  │  ├─ tbl_mata_kuliah.ts
│  │  │  ├─ tbl_mitra.ts
│  │  │  ├─ tbl_pengaturan_halaman.ts
│  │  │  ├─ tbl_periode_akademik.ts
│  │  │  ├─ tbl_prestasi.ts
│  │  │  ├─ tbl_profiles.ts
│  │  │  ├─ tbl_profil_prodi.ts
│  │  │  ├─ tbl_ref_bentuk.ts
│  │  │  ├─ tbl_ref_kategori_fasilitas.ts
│  │  │  ├─ tbl_ref_kategori_mitra.ts
│  │  │  ├─ tbl_riset.ts
│  │  │  ├─ tbl_struktur_posisi.ts
│  │  │  ├─ tbl_struktur_tupoksi.ts
│  │  │  ├─ tbl_tanggal_penting.ts
│  │  │  └─ tbl_tendik.ts
│  │  └─ models.ts
│  ├─ migrations
│  │  ├─ 20261108090640_init
│  │  │  └─ migration.sql
│  │  ├─ 20261108112355_add_tbl_profiles
│  │  │  └─ migration.sql
│  │  ├─ 20261108142246_rename_email_to_username
│  │  │  └─ migration.sql
│  │  ├─ 20261112045720_add_activity_log_and_kabar_authorship
│  │  │  └─ migration.sql
│  │  ├─ 20261112054837_add_activity_log
│  │  │  └─ migration.sql
│  │  ├─ 20261114064409_kabar_content_editor
│  │  │  └─ migration.sql
│  │  ├─ 20261114140425_add_dosen_attribution
│  │  │  └─ migration.sql
│  │  ├─ 20261115045345_link_sambutan_ke_dosen
│  │  │  └─ migration.sql
│  │  ├─ 20261116000000_derive_sambutan_from_kaprodi
│  │  │  └─ migration.sql
│  │  ├─ 20261116024614_add_struktur_organisasi
│  │  │  └─ migration.sql
│  │  ├─ 20261119083039_struktur_tandai_kaprodi
│  │  │  └─ migration.sql
│  │  ├─ 20261122080911_struktur_jalur_dan_hapus_fleksibel
│  │  │  └─ migration.sql
│  │  ├─ 20261122141013_struktur_layout_otomatis
│  │  │  └─ migration.sql
│  │  ├─ 20261123000000_struktur_level
│  │  │  └─ migration.sql
│  │  ├─ 20261123124125_struktur_jarak_kosong
│  │  │  └─ migration.sql
│  │  ├─ 20261127041721_kerja_sama_tiga_lapis
│  │  │  └─ migration.sql
│  │  ├─ 20261127234039_kode_unduh_pratinjau
│  │  │  └─ migration.sql
│  │  ├─ 20261128065027_fasilitas_berkas_kolom
│  │  │  └─ migration.sql
│  │  ├─ 20261201083157_tbl_event
│  │  │  └─ migration.sql
│  │  ├─ 20261201101627_tambah_jalur_pendaftaran
│  │  │  └─ migration.sql
│  │  ├─ 20261201113725_rename_event_ke_agenda
│  │  │  └─ migration.sql
│  │  ├─ 20261201115304_migrasi_agenda
│  │  │  └─ migration.sql
│  │  ├─ 20261201121455_struktur_agenda_baru
│  │  │  └─ migration.sql
│  │  ├─ 20261211082359_add_tendik_audit
│  │  │  └─ migration.sql
│  │  ├─ 20261211115357_tambah_periode_kurikulum_jadwal_kalender
│  │  │  └─ migration.sql
│  │  ├─ 20261212010941_revisi_riset_hki
│  │  │  └─ migration.sql
│  │  ├─ 20261212103923_add_nuptk_make_nidn_optional
│  │  │  └─ migration.sql
│  │  ├─ 20261212141719_tambah_urutan_riset
│  │  │  └─ migration.sql
│  │  └─ migration_lock.toml
│  ├─ schema.prisma
│  └─ seed.ts
├─ prisma.config.ts
├─ public
│  ├─ banner
│  │  ├─ default.jpg
│  │  └─ kerjasama.jpg
│  ├─ file.svg
│  ├─ globe.svg
│  ├─ next.svg
│  ├─ vercel.svg
│  └─ window.svg
├─ README.md
├─ src
│  ├─ app
│  │  ├─ (auth)
│  │  │  ├─ layout.tsx
│  │  │  └─ login
│  │  │     └─ page.tsx
│  │  ├─ (landing)
│  │  │  ├─ cari
│  │  │  │  └─ page.tsx
│  │  │  ├─ fasilitas
│  │  │  │  ├─ gedung
│  │  │  │  │  └─ page.tsx
│  │  │  │  ├─ laboratorium
│  │  │  │  │  └─ page.tsx
│  │  │  │  ├─ perpustakaan
│  │  │  │  │  └─ page.tsx
│  │  │  │  ├─ ruang-kelas
│  │  │  │  │  └─ page.tsx
│  │  │  │  └─ sarana-administrasi
│  │  │  │     └─ page.tsx
│  │  │  ├─ informasi
│  │  │  │  ├─ event
│  │  │  │  │  ├─ page.tsx
│  │  │  │  │  └─ [slug]
│  │  │  │  │     └─ page.tsx
│  │  │  │  ├─ kabar
│  │  │  │  │  ├─ page.tsx
│  │  │  │  │  └─ [slug]
│  │  │  │  │     └─ page.tsx
│  │  │  │  ├─ kontak
│  │  │  │  │  └─ page.tsx
│  │  │  │  └─ pendaftaran
│  │  │  │     └─ page.tsx
│  │  │  ├─ layout.tsx
│  │  │  ├─ mahasiswa
│  │  │  │  ├─ alumni
│  │  │  │  │  └─ page.tsx
│  │  │  │  ├─ organisasi
│  │  │  │  │  └─ page.tsx
│  │  │  │  └─ prestasi
│  │  │  │     └─ page.tsx
│  │  │  ├─ page.tsx
│  │  │  ├─ pendidikan
│  │  │  │  ├─ jadwal
│  │  │  │  │  └─ page.tsx
│  │  │  │  ├─ kalender
│  │  │  │  │  └─ page.tsx
│  │  │  │  ├─ kurikulum
│  │  │  │  │  └─ page.tsx
│  │  │  │  └─ mbkm
│  │  │  │     └─ page.tsx
│  │  │  ├─ profil
│  │  │  │  ├─ kerja-sama
│  │  │  │  │  └─ page.tsx
│  │  │  │  ├─ profil-prodi
│  │  │  │  │  └─ page.tsx
│  │  │  │  └─ struktur-organisasi
│  │  │  │     └─ page.tsx
│  │  │  ├─ riset
│  │  │  │  ├─ hki
│  │  │  │  │  └─ page.tsx
│  │  │  │  ├─ penelitian
│  │  │  │  │  └─ page.tsx
│  │  │  │  └─ pengabdian
│  │  │  │     └─ page.tsx
│  │  │  └─ sdm
│  │  │     ├─ dosen
│  │  │     │  ├─ page.tsx
│  │  │     │  └─ [slug]
│  │  │     │     └─ page.tsx
│  │  │     └─ tendik
│  │  │        ├─ page.tsx
│  │  │        └─ [slug]
│  │  │           └─ page.tsx
│  │  ├─ api
│  │  │  ├─ auth
│  │  │  │  ├─ login
│  │  │  │  │  └─ route.ts
│  │  │  │  └─ logout
│  │  │  │     └─ route.ts
│  │  │  └─ dashboard
│  │  │     ├─ agenda
│  │  │     │  ├─ route.ts
│  │  │     │  ├─ upload
│  │  │     │  │  └─ route.ts
│  │  │     │  └─ [id]
│  │  │     │     └─ route.ts
│  │  │     ├─ akun
│  │  │     │  ├─ password
│  │  │     │  │  └─ route.ts
│  │  │     │  ├─ route.ts
│  │  │     │  └─ upload
│  │  │     │     └─ route.ts
│  │  │     ├─ fasilitas
│  │  │     │  ├─ alat
│  │  │     │  │  ├─ route.ts
│  │  │     │  │  └─ [id]
│  │  │     │  │     └─ route.ts
│  │  │     │  ├─ berkas
│  │  │     │  │  ├─ route.ts
│  │  │     │  │  └─ [id]
│  │  │     │  │     └─ route.ts
│  │  │     │  ├─ gedung
│  │  │     │  │  └─ route.ts
│  │  │     │  ├─ kategori
│  │  │     │  │  ├─ route.ts
│  │  │     │  │  └─ [id]
│  │  │     │  │     └─ route.ts
│  │  │     │  ├─ route.ts
│  │  │     │  ├─ upload
│  │  │     │  │  └─ route.ts
│  │  │     │  ├─ upload-dokumen
│  │  │     │  │  └─ route.ts
│  │  │     │  ├─ upload-galeri
│  │  │     │  │  └─ route.ts
│  │  │     │  └─ [id]
│  │  │     │     └─ route.ts
│  │  │     ├─ jadwal
│  │  │     │  ├─ route.ts
│  │  │     │  └─ [id]
│  │  │     │     └─ route.ts
│  │  │     ├─ kabar
│  │  │     │  ├─ route.ts
│  │  │     │  ├─ upload
│  │  │     │  │  └─ route.ts
│  │  │     │  └─ [id]
│  │  │     │     └─ route.ts
│  │  │     ├─ kerja-sama
│  │  │     │  ├─ berkas
│  │  │     │  │  ├─ route.ts
│  │  │     │  │  ├─ upload
│  │  │     │  │  │  └─ route.ts
│  │  │     │  │  └─ [id]
│  │  │     │  │     ├─ route.ts
│  │  │     │  │     ├─ unduh
│  │  │     │  │     │  └─ route.ts
│  │  │     │  │     └─ utama
│  │  │     │  │        └─ route.ts
│  │  │     │  ├─ kegiatan
│  │  │     │  │  ├─ route.ts
│  │  │     │  │  └─ [id]
│  │  │     │  │     └─ route.ts
│  │  │     │  ├─ kode
│  │  │     │  │  └─ [id]
│  │  │     │  │     └─ cabut
│  │  │     │  │        └─ route.ts
│  │  │     │  ├─ mitra
│  │  │     │  │  ├─ route.ts
│  │  │     │  │  ├─ upload
│  │  │     │  │  │  └─ route.ts
│  │  │     │  │  └─ [id]
│  │  │     │  │     └─ route.ts
│  │  │     │  ├─ naskah
│  │  │     │  │  ├─ opsi
│  │  │     │  │  │  └─ route.ts
│  │  │     │  │  ├─ route.ts
│  │  │     │  │  ├─ upload-preview
│  │  │     │  │  │  └─ route.ts
│  │  │     │  │  └─ [id]
│  │  │     │  │     ├─ kode
│  │  │     │  │     │  └─ route.ts
│  │  │     │  │     └─ route.ts
│  │  │     │  ├─ referensi
│  │  │     │  │  ├─ bentuk
│  │  │     │  │  │  ├─ route.ts
│  │  │     │  │  │  └─ [id]
│  │  │     │  │  │     └─ route.ts
│  │  │     │  │  └─ kategori
│  │  │     │  │     ├─ route.ts
│  │  │     │  │     └─ [id]
│  │  │     │  │        └─ route.ts
│  │  │     │  └─ unduh
│  │  │     │     └─ route.ts
│  │  │     ├─ kurikulum
│  │  │     │  ├─ route.ts
│  │  │     │  └─ [id]
│  │  │     │     └─ route.ts
│  │  │     ├─ pendaftaran
│  │  │     │  ├─ jalur
│  │  │     │  │  ├─ route.ts
│  │  │     │  │  └─ [id]
│  │  │     │  │     └─ route.ts
│  │  │     │  └─ langkah
│  │  │     │     ├─ route.ts
│  │  │     │     └─ [id]
│  │  │     │        └─ route.ts
│  │  │     ├─ penelitian
│  │  │     │  ├─ route.ts
│  │  │     │  ├─ urutan
│  │  │     │  │  └─ route.ts
│  │  │     │  └─ [id]
│  │  │     │     └─ route.ts
│  │  │     ├─ pengabdian
│  │  │     │  ├─ route.ts
│  │  │     │  ├─ urutan
│  │  │     │  │  └─ route.ts
│  │  │     │  └─ [id]
│  │  │     │     └─ route.ts
│  │  │     ├─ pengguna
│  │  │     │  ├─ route.ts
│  │  │     │  └─ [id]
│  │  │     │     ├─ reset-password
│  │  │     │     │  └─ route.ts
│  │  │     │     └─ route.ts
│  │  │     ├─ periode-akademik
│  │  │     │  ├─ route.ts
│  │  │     │  └─ [id]
│  │  │     │     ├─ aktifkan
│  │  │     │     │  └─ route.ts
│  │  │     │     └─ route.ts
│  │  │     ├─ profil
│  │  │     │  └─ route.ts
│  │  │     ├─ sdm
│  │  │     │  ├─ dosen
│  │  │     │  │  ├─ route.ts
│  │  │     │  │  ├─ upload
│  │  │     │  │  │  └─ route.ts
│  │  │     │  │  └─ [id]
│  │  │     │  │     └─ route.ts
│  │  │     │  └─ tendik
│  │  │     │     ├─ route.ts
│  │  │     │     ├─ upload
│  │  │     │     │  └─ route.ts
│  │  │     │     └─ [id]
│  │  │     │        └─ route.ts
│  │  │     └─ struktur
│  │  │        └─ route.ts
│  │  ├─ dashboard
│  │  │  ├─ agenda
│  │  │  │  ├─ page.tsx
│  │  │  │  ├─ tambah
│  │  │  │  │  └─ page.tsx
│  │  │  │  └─ [id]
│  │  │  │     └─ edit
│  │  │  │        └─ page.tsx
│  │  │  ├─ fasilitas
│  │  │  │  ├─ page.tsx
│  │  │  │  ├─ tambah
│  │  │  │  │  └─ page.tsx
│  │  │  │  └─ [id]
│  │  │  │     ├─ edit
│  │  │  │     │  └─ page.tsx
│  │  │  │     └─ page.tsx
│  │  │  ├─ jadwal
│  │  │  │  └─ page.tsx
│  │  │  ├─ kabar
│  │  │  │  ├─ page.tsx
│  │  │  │  ├─ tambah
│  │  │  │  │  └─ page.tsx
│  │  │  │  └─ [id]
│  │  │  │     └─ edit
│  │  │  │        └─ page.tsx
│  │  │  ├─ kerja-sama
│  │  │  │  ├─ kegiatan
│  │  │  │  │  ├─ page.tsx
│  │  │  │  │  ├─ tambah
│  │  │  │  │  │  └─ page.tsx
│  │  │  │  │  └─ [id]
│  │  │  │  │     └─ edit
│  │  │  │  │        └─ page.tsx
│  │  │  │  ├─ mitra
│  │  │  │  │  ├─ page.tsx
│  │  │  │  │  ├─ tambah
│  │  │  │  │  │  └─ page.tsx
│  │  │  │  │  └─ [id]
│  │  │  │  │     └─ edit
│  │  │  │  │        └─ page.tsx
│  │  │  │  ├─ naskah
│  │  │  │  │  ├─ page.tsx
│  │  │  │  │  ├─ tambah
│  │  │  │  │  │  └─ page.tsx
│  │  │  │  │  └─ [id]
│  │  │  │  │     └─ edit
│  │  │  │  │        └─ page.tsx
│  │  │  │  ├─ page.tsx
│  │  │  │  └─ referensi
│  │  │  │     └─ page.tsx
│  │  │  ├─ kurikulum
│  │  │  │  └─ page.tsx
│  │  │  ├─ layout.tsx
│  │  │  ├─ page.tsx
│  │  │  ├─ pendaftaran
│  │  │  │  └─ page.tsx
│  │  │  ├─ penelitian
│  │  │  │  ├─ page.tsx
│  │  │  │  ├─ tambah
│  │  │  │  │  └─ page.tsx
│  │  │  │  └─ [id]
│  │  │  │     └─ edit
│  │  │  │        └─ page.tsx
│  │  │  ├─ pengguna
│  │  │  │  └─ page.tsx
│  │  │  ├─ periode-akademik
│  │  │  │  └─ page.tsx
│  │  │  ├─ profil
│  │  │  │  └─ page.tsx
│  │  │  ├─ sdm
│  │  │  │  └─ dosen
│  │  │  │     ├─ page.tsx
│  │  │  │     ├─ tambah
│  │  │  │     │  └─ page.tsx
│  │  │  │     └─ [id]
│  │  │  │        └─ edit
│  │  │  │           └─ page.tsx
│  │  │  ├─ struktur
│  │  │  │  └─ page.tsx
│  │  │  └─ tendik
│  │  │     ├─ page.tsx
│  │  │     ├─ tambah
│  │  │     │  └─ page.tsx
│  │  │     └─ [id]
│  │  │        └─ edit
│  │  │           └─ page.tsx
│  │  ├─ favicon.ico
│  │  ├─ globals.css
│  │  └─ layout.tsx
│  ├─ components
│  │  ├─ auth
│  │  │  └─ login-form.tsx
│  │  ├─ dashboard
│  │  │  ├─ agenda
│  │  │  │  ├─ agenda-card.tsx
│  │  │  │  ├─ agenda-form.tsx
│  │  │  │  └─ agenda-list-view.tsx
│  │  │  ├─ akun
│  │  │  │  └─ akun-dialog.tsx
│  │  │  ├─ app-sidebar.tsx
│  │  │  ├─ fasilitas
│  │  │  │  ├─ fasilitas-detail-view.tsx
│  │  │  │  ├─ fasilitas-form.tsx
│  │  │  │  ├─ fasilitas-list-view.tsx
│  │  │  │  └─ kategori-manager-dialog.tsx
│  │  │  ├─ jadwal
│  │  │  │  ├─ jadwal-form-dialog.tsx
│  │  │  │  ├─ jadwal-table.tsx
│  │  │  │  └─ mata-kuliah-combobox.tsx
│  │  │  ├─ kabar
│  │  │  │  ├─ kabar-form.tsx
│  │  │  │  └─ kabar-list-view.tsx
│  │  │  ├─ kerja-sama
│  │  │  │  ├─ back-to-overview.tsx
│  │  │  │  ├─ kegiatan
│  │  │  │  │  ├─ kegiatan-card.tsx
│  │  │  │  │  ├─ kegiatan-form.tsx
│  │  │  │  │  └─ kegiatan-list-view.tsx
│  │  │  │  ├─ kode
│  │  │  │  │  ├─ buat-kode-dialog.tsx
│  │  │  │  │  └─ kode-unduh-table.tsx
│  │  │  │  ├─ mitra
│  │  │  │  │  ├─ mitra-card.tsx
│  │  │  │  │  ├─ mitra-form.tsx
│  │  │  │  │  └─ mitra-list-view.tsx
│  │  │  │  ├─ naskah
│  │  │  │  │  ├─ bentuk-checklist.tsx
│  │  │  │  │  ├─ kelola-berkas-kode.tsx
│  │  │  │  │  ├─ naskah-card.tsx
│  │  │  │  │  ├─ naskah-form-fields.tsx
│  │  │  │  │  ├─ naskah-form.tsx
│  │  │  │  │  ├─ naskah-list-view.tsx
│  │  │  │  │  ├─ rencana-berkas.tsx
│  │  │  │  │  └─ tambah-naskah-wizard.tsx
│  │  │  │  ├─ overview-tabs.tsx
│  │  │  │  ├─ referensi
│  │  │  │  │  ├─ bentuk-manager.tsx
│  │  │  │  │  └─ kategori-mitra-manager.tsx
│  │  │  │  └─ shared
│  │  │  │     └─ berkas-panel.tsx
│  │  │  ├─ kurikulum
│  │  │  │  ├─ kurikulum-card.tsx
│  │  │  │  ├─ kurikulum-form-dialog.tsx
│  │  │  │  ├─ kurikulum-section.tsx
│  │  │  │  └─ mata-kuliah-row.tsx
│  │  │  ├─ nav-main.tsx
│  │  │  ├─ nav-user.tsx
│  │  │  ├─ pendaftaran
│  │  │  │  ├─ jalur-card.tsx
│  │  │  │  ├─ jalur-form-dialog.tsx
│  │  │  │  ├─ jalur-section.tsx
│  │  │  │  ├─ langkah-card.tsx
│  │  │  │  ├─ langkah-form-dialog.tsx
│  │  │  │  └─ langkah-section.tsx
│  │  │  ├─ penelitian
│  │  │  │  ├─ columns.tsx
│  │  │  │  ├─ data-table-features.ts
│  │  │  │  ├─ data-table.tsx
│  │  │  │  ├─ penelitian-form.tsx
│  │  │  │  ├─ penelitian-list-view.tsx
│  │  │  │  └─ row-drag-handle.tsx
│  │  │  ├─ pengguna
│  │  │  │  ├─ pengguna-form-dialog.tsx
│  │  │  │  ├─ pengguna-table.tsx
│  │  │  │  └─ reset-password-dialog.tsx
│  │  │  ├─ periode-akademik
│  │  │  │  ├─ periode-akademik-form-dialog.tsx
│  │  │  │  └─ periode-akademik-table.tsx
│  │  │  ├─ profil
│  │  │  │  ├─ ketua-prodi-preview.tsx
│  │  │  │  └─ profil-form.tsx
│  │  │  ├─ sdm
│  │  │  │  ├─ dosen-form.tsx
│  │  │  │  └─ dosen-list-view.tsx
│  │  │  ├─ shared
│  │  │  │  ├─ confirm-dialog.tsx
│  │  │  │  ├─ dosen-combobox.tsx
│  │  │  │  ├─ form-field.tsx
│  │  │  │  ├─ resource-card
│  │  │  │  │  ├─ card-footer-row.tsx
│  │  │  │  │  ├─ resource-card-media.tsx
│  │  │  │  │  └─ resource-card.tsx
│  │  │  │  ├─ resource-list.tsx
│  │  │  │  ├─ stat-card.tsx
│  │  │  │  └─ tag-input.tsx
│  │  │  ├─ struktur
│  │  │  │  ├─ posisi-dialog.tsx
│  │  │  │  ├─ struktur-board.tsx
│  │  │  │  ├─ tupoksi-card.tsx
│  │  │  │  └─ tupoksi-section.tsx
│  │  │  └─ tendik
│  │  │     ├─ tendik-form.tsx
│  │  │     └─ tendik-list-view.tsx
│  │  ├─ landing
│  │  │  ├─ dokumen-list.tsx
│  │  │  ├─ fasilitas
│  │  │  │  ├─ card.tsx
│  │  │  │  └─ grid.tsx
│  │  │  ├─ footer.tsx
│  │  │  ├─ header.tsx
│  │  │  ├─ home
│  │  │  │  ├─ count-up.tsx
│  │  │  │  ├─ cta.tsx
│  │  │  │  ├─ faq.tsx
│  │  │  │  ├─ focus-areas.tsx
│  │  │  │  ├─ hero.tsx
│  │  │  │  ├─ latest-news.tsx
│  │  │  │  └─ stats.tsx
│  │  │  ├─ informasi
│  │  │  │  ├─ contact-form.tsx
│  │  │  │  ├─ event
│  │  │  │  │  ├─ card.tsx
│  │  │  │  │  ├─ detail.tsx
│  │  │  │  │  ├─ list-skeleton.tsx
│  │  │  │  │  └─ list.tsx
│  │  │  │  ├─ filter.tsx
│  │  │  │  └─ kabar
│  │  │  │     ├─ card.tsx
│  │  │  │     ├─ detail.tsx
│  │  │  │     ├─ list-skeleton.tsx
│  │  │  │     └─ list.tsx
│  │  │  ├─ mahasiswa
│  │  │  │  ├─ alumni
│  │  │  │  │  ├─ summary.tsx
│  │  │  │  │  └─ table.tsx
│  │  │  │  └─ prestasi
│  │  │  │     ├─ card.tsx
│  │  │  │     ├─ filter.tsx
│  │  │  │     └─ list.tsx
│  │  │  ├─ mobile-nav.tsx
│  │  │  ├─ page-banner.tsx
│  │  │  ├─ page-breadcrumb.tsx
│  │  │  ├─ page-header.tsx
│  │  │  ├─ pendidikan
│  │  │  │  ├─ jadwal
│  │  │  │  │  └─ day-schedule.tsx
│  │  │  │  ├─ kalender
│  │  │  │  │  └─ tanggal-penting.tsx
│  │  │  │  ├─ kurikulum
│  │  │  │  │  └─ semester-table.tsx
│  │  │  │  └─ mbkm
│  │  │  │     ├─ bentuk-kegiatan.tsx
│  │  │  │     ├─ langkah-list.tsx
│  │  │  │     └─ mitra-preview.tsx
│  │  │  ├─ profil
│  │  │  │  ├─ kerja-sama
│  │  │  │  │  ├─ card.tsx
│  │  │  │  │  ├─ detail-sheet.tsx
│  │  │  │  │  ├─ filter.tsx
│  │  │  │  │  ├─ intro.tsx
│  │  │  │  │  ├─ list.tsx
│  │  │  │  │  ├─ pagination.tsx
│  │  │  │  │  └─ particles.tsx
│  │  │  │  ├─ organisasi
│  │  │  │  │  └─ tupoksi-list.tsx
│  │  │  │  └─ profile-prodi
│  │  │  │     ├─ identitas.tsx
│  │  │  │     ├─ profil-lulusan.tsx
│  │  │  │     ├─ sambutan.tsx
│  │  │  │     ├─ sejarah.tsx
│  │  │  │     ├─ tujuan.tsx
│  │  │  │     └─ visi-misi.tsx
│  │  │  ├─ reveal.tsx
│  │  │  ├─ riset
│  │  │  │  ├─ hki-table.tsx
│  │  │  │  └─ riset-table.tsx
│  │  │  ├─ sdm
│  │  │  │  ├─ dosen
│  │  │  │  │  ├─ dosen-card.tsx
│  │  │  │  │  └─ dosen-detail.tsx
│  │  │  │  └─ tendik
│  │  │  │     ├─ tendik-card.tsx
│  │  │  │     └─ tendik-detail.tsx
│  │  │  ├─ search-page.tsx
│  │  │  ├─ section-heading.tsx
│  │  │  └─ typography.ts
│  │  ├─ nav-projects.tsx
│  │  ├─ shared
│  │  │  └─ struktur
│  │  │     ├─ posisi-node.tsx
│  │  │     └─ struktur-canvas.tsx
│  │  ├─ team-switcher.tsx
│  │  ├─ theme-toggle.tsx
│  │  └─ ui
│  │     ├─ alert-dialog.tsx
│  │     ├─ avatar.tsx
│  │     ├─ badge.tsx
│  │     ├─ breadcrumb.tsx
│  │     ├─ button.tsx
│  │     ├─ card.tsx
│  │     ├─ checkbox.tsx
│  │     ├─ collapsible.tsx
│  │     ├─ combobox.tsx
│  │     ├─ dialog.tsx
│  │     ├─ dropdown-menu.tsx
│  │     ├─ input-group.tsx
│  │     ├─ input.tsx
│  │     ├─ label.tsx
│  │     ├─ pagination.tsx
│  │     ├─ scroll-area.tsx
│  │     ├─ select.tsx
│  │     ├─ separator.tsx
│  │     ├─ sheet.tsx
│  │     ├─ sidebar.tsx
│  │     ├─ skeleton.tsx
│  │     ├─ table.tsx
│  │     ├─ tabs.tsx
│  │     ├─ textarea.tsx
│  │     └─ tooltip.tsx
│  ├─ config
│  │  ├─ auth.ts
│  │  ├─ dashboard-nav.ts
│  │  ├─ faq.ts
│  │  ├─ focus-areas.ts
│  │  ├─ nav-icons.ts
│  │  ├─ organisasi-mahasiswa.ts
│  │  ├─ site.ts
│  │  ├─ stats.ts
│  │  └─ structural-roles.ts
│  ├─ data
│  │  ├─ alumni.ts
│  │  ├─ dosen.ts
│  │  ├─ event.ts
│  │  ├─ fasilitas.ts
│  │  ├─ hki.ts
│  │  ├─ jadwal.ts
│  │  ├─ kabar.ts
│  │  ├─ kalender.ts
│  │  ├─ kerja-sama.ts
│  │  ├─ kurikulum.ts
│  │  ├─ mbkm.ts
│  │  ├─ pendaftaran.ts
│  │  ├─ penelitian.ts
│  │  ├─ pengabdian.ts
│  │  ├─ prestasi.ts
│  │  ├─ profile.ts
│  │  ├─ stats.ts
│  │  └─ tendik.ts
│  ├─ database
│  │  ├─ agenda.ts
│  │  ├─ akun.ts
│  │  ├─ dosen.ts
│  │  ├─ fasilitas
│  │  │  ├─ alat.ts
│  │  │  ├─ berkas.ts
│  │  │  ├─ enums.ts
│  │  │  ├─ fasilitas.ts
│  │  │  ├─ index.ts
│  │  │  ├─ publik.ts
│  │  │  ├─ referensi.ts
│  │  │  └─ shared.ts
│  │  ├─ jadwal.ts
│  │  ├─ kabar.ts
│  │  ├─ kerja-sama
│  │  │  ├─ berkas.ts
│  │  │  ├─ enums.ts
│  │  │  ├─ index.ts
│  │  │  ├─ kegiatan.ts
│  │  │  ├─ kode-unduh.ts
│  │  │  ├─ mitra.ts
│  │  │  ├─ naskah.ts
│  │  │  ├─ publik-builder.ts
│  │  │  ├─ publik.ts
│  │  │  ├─ referensi.ts
│  │  │  └─ shared.ts
│  │  ├─ kurikulum.ts
│  │  ├─ pendaftaran.ts
│  │  ├─ pengguna.ts
│  │  ├─ periode-akademik.ts
│  │  ├─ profil.ts
│  │  ├─ riset.ts
│  │  ├─ struktur.ts
│  │  └─ tendik.ts
│  ├─ hooks
│  │  ├─ auth
│  │  │  ├─ use-login.ts
│  │  │  └─ use-logout.ts
│  │  ├─ dashboard
│  │  │  ├─ agenda
│  │  │  │  ├─ use-agenda-form.ts
│  │  │  │  └─ use-agenda-list.ts
│  │  │  ├─ akun
│  │  │  │  ├─ use-akun-password.ts
│  │  │  │  └─ use-akun-profil.ts
│  │  │  ├─ fasilitas
│  │  │  │  ├─ use-fasilitas-alat.ts
│  │  │  │  ├─ use-fasilitas-berkas.ts
│  │  │  │  ├─ use-fasilitas-form.ts
│  │  │  │  ├─ use-fasilitas-list.ts
│  │  │  │  ├─ use-gedung-ringkas.ts
│  │  │  │  └─ use-kategori-fasilitas.ts
│  │  │  ├─ jadwal
│  │  │  │  ├─ use-jadwal-form.ts
│  │  │  │  └─ use-jadwal-list.ts
│  │  │  ├─ kabar
│  │  │  │  ├─ use-kabar-form.ts
│  │  │  │  └─ use-kabar-list.ts
│  │  │  ├─ kerja-sama
│  │  │  │  ├─ api.ts
│  │  │  │  ├─ use-berkas.ts
│  │  │  │  ├─ use-kegiatan-form.ts
│  │  │  │  ├─ use-kegiatan-list.ts
│  │  │  │  ├─ use-kode-unduh.ts
│  │  │  │  ├─ use-mitra-form.ts
│  │  │  │  ├─ use-mitra-list.ts
│  │  │  │  ├─ use-naskah-form.ts
│  │  │  │  ├─ use-naskah-list.ts
│  │  │  │  ├─ use-naskah-opsi.ts
│  │  │  │  ├─ use-referensi.ts
│  │  │  │  └─ use-semua-kode-unduh.ts
│  │  │  ├─ kurikulum
│  │  │  │  ├─ use-kurikulum-form.ts
│  │  │  │  └─ use-kurikulum-list.ts
│  │  │  ├─ pendaftaran
│  │  │  │  ├─ use-jalur-form.ts
│  │  │  │  ├─ use-jalur-list.ts
│  │  │  │  ├─ use-langkah-form.ts
│  │  │  │  └─ use-langkah-list.ts
│  │  │  ├─ pengguna
│  │  │  │  ├─ use-pengguna-form.ts
│  │  │  │  └─ use-pengguna-list.ts
│  │  │  ├─ periode-akademik
│  │  │  │  ├─ use-periode-akademik-form.ts
│  │  │  │  └─ use-periode-akademik-list.ts
│  │  │  ├─ profil
│  │  │  │  └─ use-profil-form.ts
│  │  │  ├─ riset
│  │  │  │  ├─ api.ts
│  │  │  │  ├─ use-penelitian-form.ts
│  │  │  │  ├─ use-penelitian-list.ts
│  │  │  │  └─ use-pengabdian-list.ts
│  │  │  ├─ sdm
│  │  │  │  ├─ use-dosen-form.ts
│  │  │  │  ├─ use-dosen-list.ts
│  │  │  │  ├─ use-tendik-form.ts
│  │  │  │  └─ use-tendik-list.ts
│  │  │  └─ struktur
│  │  │     └─ use-struktur-board.ts
│  │  ├─ use-mobile.ts
│  │  ├─ use-pagination.ts
│  │  └─ use-table-filter.ts
│  ├─ lan-types
│  │  ├─ alumni.ts
│  │  ├─ auth.ts
│  │  ├─ dokumen.ts
│  │  ├─ dosen.ts
│  │  ├─ event.ts
│  │  ├─ fasilitas.ts
│  │  ├─ hki.ts
│  │  ├─ index.ts
│  │  ├─ jadwal.ts
│  │  ├─ kabar.ts
│  │  ├─ kalender.ts
│  │  ├─ kerja-sama.ts
│  │  ├─ kurikulum.ts
│  │  ├─ mbkm.ts
│  │  ├─ navigation.ts
│  │  ├─ pendaftaran.ts
│  │  ├─ prestasi.ts
│  │  ├─ profile.ts
│  │  ├─ riset.ts
│  │  ├─ site.ts
│  │  ├─ stats.ts
│  │  └─ tendik.ts
│  ├─ lib
│  │  ├─ activity-log.ts
│  │  ├─ api-response.ts
│  │  ├─ auth.ts
│  │  ├─ authorship.ts
│  │  ├─ ids.ts
│  │  ├─ image-upload-handlers.ts
│  │  ├─ initials.ts
│  │  ├─ kerja-sama-kode.ts
│  │  ├─ kerja-sama-status.ts
│  │  ├─ kerja-sama-storage.ts
│  │  ├─ nav.ts
│  │  ├─ permissions.ts
│  │  ├─ prisma.ts
│  │  ├─ session.ts
│  │  ├─ slug.ts
│  │  ├─ storage.ts
│  │  ├─ struktur-tree.ts
│  │  └─ utils.ts
│  ├─ proxy.ts
│  └─ types
│     ├─ agenda.ts
│     ├─ akun.ts
│     ├─ alumni.ts
│     ├─ auth.ts
│     ├─ dokumen.ts
│     ├─ dosen.ts
│     ├─ fasilitas.ts
│     ├─ hki.ts
│     ├─ index.ts
│     ├─ jadwal.ts
│     ├─ kabar.ts
│     ├─ kalender.ts
│     ├─ kerja-sama.ts
│     ├─ kurikulum.ts
│     ├─ mbkm.ts
│     ├─ navigation.ts
│     ├─ pendaftaran.ts
│     ├─ pengguna.ts
│     ├─ periode-akademik.ts
│     ├─ prestasi.ts
│     ├─ profil.ts
│     ├─ riset.ts
│     ├─ shared-schema.ts
│     ├─ site.ts
│     ├─ stats.ts
│     ├─ struktur.ts
│     └─ tendik.ts
└─ tsconfig.json

```