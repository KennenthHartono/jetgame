# Jet Senja

Game tempur pesawat jet 3D yang jalan langsung di browser. Dibuat dengan three.js, tanpa gambar, model 3D, atau berkas audio dari luar: semua pesawat, pulau, langit, efek, suara, dan musiknya dihasilkan dari kode.

**Main di sini:** https://kennenthhartono.github.io/jetgame/

![Misi Selat Senja](docs/senja.jpg)

| | |
|---|---|
| ![Konvoi Fajar](docs/fajar.jpg) | ![Gerbang Karang](docs/siang.jpg) |
| ![Mata Badai](docs/badai.jpg) | ![Pengawal Malam](docs/malam.jpg) |

![Benteng Bara](docs/bara.jpg)

## Isi

- **6 misi** dengan suasana berbeda: senja, fajar, siang, badai, malam, dan gunung api. Tiap misi punya tiga bintang.
- **Mode tanpa akhir** dengan bos tiap lima gelombang.
- **Hangar**: 3 jet, 6 warna, dan 5 jenis upgrade yang dibeli dengan kredit.
- **9 jenis musuh**, termasuk jagoan yang membawa rudal, helikopter, peluncur rudal di laut, dan dua bos.
- **Latihan** di misi pertama, tiga tingkat kesulitan, dan musik yang ikut tegang saat bertempur.
- **12 teknik grafis** yang bisa dinyalakan dan dimatikan sambil terbang.

## Kontrol

| Aksi | Keyboard dan mouse | Gamepad | Sentuh |
|---|---|---|---|
| Mengarahkan | Mouse / WASD | Stik kiri | Geser jari |
| Menembak | Klik kiri / Spasi | RT / A | Otomatis |
| Rudal | Klik kanan / F | X | Tombol Rudal |
| Boost | Shift | LT | Tombol Boost |
| Berguling (kebal sesaat) | Q / E | LB / RB | Tombol Guling |
| Fokus (waktu melambat) | R | Y | Tombol Fokus |
| Jeda | P / Esc | Start | Tombol Jeda |

Tombol `1` sampai `=` mengganti teknik grafis. `H` menyembunyikan HUD.

## 12 teknik grafis

Procedural noise, normal map, roughness map, ambient occlusion, HDRI sky (dihitung dari kode), soft shadows, planar reflection, subsurface scattering, particles, volumetric light, motion blur, dan color grade. Buka **12 teknik grafis** di menu untuk melihat bedanya, atau putar demo otomatisnya.

## Menjalankan sendiri

Tidak perlu build. Karena memakai modul JavaScript, bukanya lewat server lokal, bukan klik dua kali:

```bash
python -m http.server 8000
```

Lalu buka http://localhost:8000.

## Struktur

| Berkas | Isi |
|---|---|
| `js/data.js` | Misi, jet, upgrade, kesulitan. Mulai dari sini untuk menyetel permainan |
| `js/game.js` | Logika permainan: pemain, musuh, peluru, bos, alur misi |
| `js/world.js` | Langit, medan, laut, cuaca, dan 6 suasana |
| `js/craft.js` | Pembuat pesawat, kapal, dan bangunan |
| `js/fx.js` | Partikel, ledakan, puing, gelombang kejut |
| `js/post.js` | Pasca-proses dan pengatur kualitas otomatis |
| `js/audio.js` | Efek suara dan musik |
| `js/ui.js` | Menu, HUD, dan masukan |
| `js/core.js` | Util, noise, tekstur, dan uniform bersama |

## Kredit

Memakai [three.js](https://threejs.org) r170 (lisensi MIT, lihat `vendor/THREE-LICENSE.txt`) dan huruf Saira Semi Condensed dari Google Fonts.
