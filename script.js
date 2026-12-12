// Kunci penyimpanan data transaksi di localStorage browser
const KUNCI_PENYIMPANAN = "dompetin_transaksi";

// Mengambil elemen HTML yang dibutuhkan
const elTotalPemasukan = document.getElementById("total-pemasukan");
const elTotalPengeluaran = document.getElementById("total-pengeluaran");
const elSisaSaldo = document.getElementById("sisa-saldo");
const formTransaksi = document.getElementById("form-transaksi");
const inputKeterangan = document.getElementById("input-keterangan");
const inputNominal = document.getElementById("input-nominal");
const inputJenis = document.getElementById("input-jenis");
const inputTanggal = document.getElementById("input-tanggal");
const tabelRiwayat = document.getElementById("tabel-riwayat");

// Variabel utama untuk menyimpan daftar transaksi di memori
let daftarTransaksi = muatDataDariStorage();

// Fungsi untuk memuat data transaksi dari localStorage dengan aman
function muatDataDariStorage() {
  try {
    const dataTersimpan = localStorage.getItem(KUNCI_PENYIMPANAN);
    if (!dataTersimpan) {
      return [];
    }
    const hasilParse = JSON.parse(dataTersimpan);
    return Array.isArray(hasilParse) ? hasilParse : [];
  } catch (error) {
    console.error("Gagal membaca data dari localStorage:", error);
    return [];
  }
}

// Fungsi untuk menyimpan daftar transaksi ke localStorage
function simpanDataKeStorage() {
  localStorage.setItem(KUNCI_PENYIMPANAN, JSON.stringify(daftarTransaksi));
}

// Fungsi untuk mendapatkan tanggal hari ini dalam format YYYY-MM-DD sesuai waktu lokal
function dapatkanTanggalHariIni() {
  const sekarang = new Date();
  const tahun = sekarang.getFullYear();
  const bulan = String(sekarang.getMonth() + 1).padStart(2, "0");
  const hari = String(sekarang.getDate()).padStart(2, "0");
  return `${tahun}-${bulan}-${hari}`;
}

// Fungsi untuk memformat angka menjadi format mata uang Rupiah
function formatRupiah(angka) {
  const isNegatif = angka < 0;
  const nilaiAbsolut = Math.abs(angka);
  const hasilFormat = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(nilaiAbsolut);

  return isNegatif ? `-${hasilFormat}` : hasilFormat;
}

// Fungsi untuk memformat tanggal YYYY-MM-DD menjadi format Indonesia (contoh: 12 Des 2026)
function formatTanggalIndonesia(tanggalString) {
  const bagian = tanggalString.split("-");
  if (bagian.length !== 3) {
    return tanggalString;
  }

  const tanggalObjek = new Date(
    Number(bagian[0]),
    Number(bagian[1]) - 1,
    Number(bagian[2])
  );

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }).format(tanggalObjek);
}

// Fungsi untuk menghitung dan memperbarui kartu ringkasan keuangan
function perbaruiRingkasan() {
  let totalPemasukan = 0;
  let totalPengeluaran = 0;

  daftarTransaksi.forEach((item) => {
    if (item.jenis === "pemasukan") {
      totalPemasukan += item.nominal;
    } else if (item.jenis === "pengeluaran") {
      totalPengeluaran += item.nominal;
    }
  });

  const sisaSaldo = totalPemasukan - totalPengeluaran;

  elTotalPemasukan.textContent = formatRupiah(totalPemasukan);
  elTotalPengeluaran.textContent = formatRupiah(totalPengeluaran);
  elSisaSaldo.textContent = formatRupiah(sisaSaldo);

  // Mengubah warna teks saldo menjadi merah jika saldo minus
  elSisaSaldo.classList.toggle("teks-merah", sisaSaldo < 0);
  elSisaSaldo.classList.toggle("teks-biru", sisaSaldo >= 0);
}

// Fungsi untuk menampilkan seluruh data transaksi ke dalam tabel riwayat
function renderTabelRiwayat() {
  tabelRiwayat.innerHTML = "";

  // Menampilkan pesan khusus jika belum ada transaksi
  if (daftarTransaksi.length === 0) {
    const barisKosong = document.createElement("tr");
    const selKosong = document.createElement("td");
    selKosong.colSpan = 5;
    selKosong.className = "baris-kosong";
    selKosong.textContent = "Belum ada transaksi tercatat.";
    barisKosong.appendChild(selKosong);
    tabelRiwayat.appendChild(barisKosong);
    return;
  }

  // Mengurutkan transaksi dari tanggal terbaru ke terlama
  const dataTerurut = [...daftarTransaksi].sort((a, b) => {
    if (b.tanggal !== a.tanggal) {
      return b.tanggal.localeCompare(a.tanggal);
    }
    return b.id - a.id;
  });

  // Membuat baris tabel secara aman menggunakan elemen DOM
  dataTerurut.forEach((transaksi) => {
    const baris = document.createElement("tr");

    // Kolom tanggal
    const selTanggal = document.createElement("td");
    selTanggal.textContent = formatTanggalIndonesia(transaksi.tanggal);

    // Kolom keterangan
    const selKeterangan = document.createElement("td");
    selKeterangan.textContent = transaksi.keterangan;

    // Kolom jenis transaksi dengan badge warna
    const selJenis = document.createElement("td");
    const badge = document.createElement("span");
    const isPemasukan = transaksi.jenis === "pemasukan";
    badge.className = `badge ${isPemasukan ? "badge-pemasukan" : "badge-pengeluaran"}`;
    badge.textContent = isPemasukan ? "Pemasukan" : "Pengeluaran";
    selJenis.appendChild(badge);

    // Kolom nominal dengan tanda plus atau minus
    const selNominal = document.createElement("td");
    selNominal.className = isPemasukan ? "nominal-pemasukan" : "nominal-pengeluaran";
    selNominal.textContent = `${isPemasukan ? "+" : "-"} ${formatRupiah(transaksi.nominal)}`;

    // Kolom aksi berisi tombol hapus
    const selAksi = document.createElement("td");
    const tombolHapus = document.createElement("button");
    tombolHapus.type = "button";
    tombolHapus.className = "btn-hapus";
    tombolHapus.textContent = "Hapus";
    tombolHapus.dataset.id = String(transaksi.id);
    selAksi.appendChild(tombolHapus);

    baris.append(selTanggal, selKeterangan, selJenis, selNominal, selAksi);
    tabelRiwayat.appendChild(baris);
  });
}

// Fungsi untuk menangani penambahan transaksi baru dari formulir
function tambahTransaksi(event) {
  event.preventDefault();

  const keterangan = inputKeterangan.value.trim();
  const nominal = Number(inputNominal.value);
  const jenis = inputJenis.value;
  const tanggal = inputTanggal.value;

  // Validasi sederhana agar data yang disimpan selalu valid
  if (!keterangan || !Number.isFinite(nominal) || nominal <= 0 || !tanggal) {
    return;
  }

  const transaksiBaru = {
    id: Date.now(),
    keterangan,
    nominal,
    jenis,
    tanggal
  };

  daftarTransaksi.push(transaksiBaru);
  simpanDataKeStorage();
  perbaruiRingkasan();
  renderTabelRiwayat();

  // Mengosongkan formulir dan mengembalikan tanggal ke hari ini
  formTransaksi.reset();
  inputTanggal.value = dapatkanTanggalHariIni();
  inputKeterangan.focus();
}

// Fungsi untuk menghapus transaksi berdasarkan ID
function hapusTransaksi(idTransaksi) {
  daftarTransaksi = daftarTransaksi.filter((item) => item.id !== idTransaksi);
  simpanDataKeStorage();
  perbaruiRingkasan();
  renderTabelRiwayat();
}

// Mendengarkan pengiriman formulir transaksi
formTransaksi.addEventListener("submit", tambahTransaksi);

// Mendengarkan klik tombol hapus pada tabel menggunakan event delegation
tabelRiwayat.addEventListener("click", (event) => {
  const tombolTarget = event.target.closest(".btn-hapus");
  if (!tombolTarget) {
    return;
  }

  const idTransaksi = Number(tombolTarget.dataset.id);
  hapusTransaksi(idTransaksi);
});

// Inisialisasi aplikasi saat halaman pertama kali dimuat
function inisialisasiAplikasi() {
  inputTanggal.value = dapatkanTanggalHariIni();
  perbaruiRingkasan();
  renderTabelRiwayat();
}

inisialisasiAplikasi();