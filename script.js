// ====================================================
//  SISTEM INVENTARIS BARANG BERBASIS LOCALSTORAGE
//  FITUR: LOGIN, REGISTER, PROFIL, BARANG, TRANSAKSI, LAPORAN
// ====================================================

// ======================
// DATA DASAR
// ======================
let barang = JSON.parse(localStorage.getItem("barang")) || [];
let transaksi = JSON.parse(localStorage.getItem("transaksi")) || [];
let users = JSON.parse(localStorage.getItem("users")) || [];
let currentUser = JSON.parse(localStorage.getItem("currentUser"));

// ======================
// LOGIN / REGISTER PAGE
// ======================
if (document.getElementById("formLogin")) {
  document.getElementById("formLogin").addEventListener("submit", (e) => {
    e.preventDefault();
    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value.trim();

    const user = users.find((u) => u.email === email && u.password === password);
    if (!user) return alert("Email atau password salah!");

    localStorage.setItem("currentUser", JSON.stringify(user));
    window.location.href = "index.html";
  });
}

if (document.getElementById("formRegister")) {
  document.getElementById("formRegister").addEventListener("submit", (e) => {
    e.preventDefault();
    const nama = document.getElementById("regName").value.trim();
    const email = document.getElementById("regEmail").value.trim();
    const password = document.getElementById("regPassword").value.trim();

    if (users.find((u) => u.email === email)) {
      return alert("Email sudah terdaftar!");
    }

    const newUser = { nama, email, password, photo: "https://via.placeholder.com/100" };
    users.push(newUser);
    localStorage.setItem("users", JSON.stringify(users));
    alert("Registrasi berhasil! Silakan login.");
    window.location.href = "login.html";
  });
}

// ======================
// CEK LOGIN (KHUSUS HALAMAN DASHBOARD)
// ======================
if (document.getElementById("pageDashboard")) {
  if (!currentUser) {
    window.location.href = "login.html";
  }
}

// ======================
// FUNGSI UTILITAS
// ======================
function simpanData() {
  localStorage.setItem("barang", JSON.stringify(barang));
  localStorage.setItem("transaksi", JSON.stringify(transaksi));
}

function formatRupiah(angka) {
  return "Rp " + angka.toLocaleString("id-ID");
}

function updateStatistik() {
  const totalJenis = barang.length;
  const totalStok = barang.reduce((a, b) => a + b.stok, 0);
  const totalNilai = barang.reduce((a, b) => a + b.stok * b.harga, 0);

  document.getElementById("dashJenis").textContent = totalJenis;
  document.getElementById("dashStok").textContent = totalStok;
  document.getElementById("dashNilai").textContent = formatRupiah(totalNilai);
}

// ======================
// PROFIL USER
// ======================
function tampilProfil() {
  const nama = document.getElementById("profileName");
  const foto = document.getElementById("profilePic");
  if (nama) nama.textContent = currentUser?.nama || "User";
  if (foto && currentUser?.photo) foto.src = currentUser.photo;
}

// Modal update profil
function updateProfile(e) {
  e.preventDefault();
  const name = document.getElementById("editName").value.trim();
  const file = document.getElementById("editPic").files[0];
  const users = JSON.parse(localStorage.getItem("users")) || [];

  const simpanUser = (photoData) => {
    const updatedUser = { ...currentUser, nama: name, photo: photoData || currentUser.photo };
    localStorage.setItem("currentUser", JSON.stringify(updatedUser));

    const idx = users.findIndex((u) => u.email === currentUser.email);
    if (idx !== -1) users[idx] = updatedUser;
    localStorage.setItem("users", JSON.stringify(users));

    alert("Profil diperbarui!");
    location.reload();
  };

  if (file) {
    const reader = new FileReader();
    reader.onload = (e) => simpanUser(e.target.result);
    reader.readAsDataURL(file);
  } else {
    simpanUser();
  }
}

// ======================
// NAVIGASI HALAMAN
// ======================
const pages = {
  dashboard: document.getElementById("pageDashboard"),
  barang: document.getElementById("pageBarang"),
  transaksi: document.getElementById("pageTransaksi"),
  laporan: document.getElementById("pageLaporan"),
};

if (document.querySelectorAll("#sidebar .nav-link").length) {
  document.querySelectorAll("#sidebar .nav-link").forEach((link) => {
    link.addEventListener("click", () => {
      document.querySelectorAll("#sidebar .nav-link").forEach((l) => l.classList.remove("active"));
      link.classList.add("active");

      Object.values(pages).forEach((p) => p.classList.add("d-none"));
      if (link.id === "navDashboard") tampilDashboard();
      if (link.id === "navBarang") tampilBarang();
      if (link.id === "navTransaksi") tampilTransaksi();
      if (link.id === "navLaporan") tampilLaporan();
    });
  });
}

if (document.getElementById("btnLogout")) {
  document.getElementById("btnLogout").onclick = () => {
    localStorage.removeItem("currentUser");
    window.location.href = "login.html";
  };
}

// ======================
// DASHBOARD
// ======================
function tampilDashboard() {
  Object.values(pages).forEach((p) => p.classList.add("d-none"));
  pages.dashboard.classList.remove("d-none");
  updateStatistik();

  const tbody = document.getElementById("tbodyTransaksi");
  let list = transaksi.slice(-5).reverse();
  tbody.innerHTML = list
    .map(
      (t, i) =>
        `<tr><td>${i + 1}</td><td>${t.tanggal}</td><td>${t.kode}</td><td>${t.nama}</td><td>${t.jenis}</td><td>${t.jumlah}</td></tr>`
    )
    .join("");

  const ctx = document.getElementById("chartKategori");
  const kategori = [...new Set(barang.map((b) => b.kategori))];
  const stokKategori = kategori.map((k) =>
    barang.filter((b) => b.kategori === k).reduce((a, b) => a + b.stok, 0)
  );

  new Chart(ctx, {
    type: "bar",
    data: {
      labels: kategori,
      datasets: [
        {
          label: "Stok per Kategori",
          data: stokKategori,
          backgroundColor: "#4e73df",
        },
      ],
    },
    options: { responsive: true, maintainAspectRatio: false },
  });
}

// ======================
// DATA BARANG
// ======================
function tampilBarang() {
  Object.values(pages).forEach((p) => p.classList.add("d-none"));
  pages.barang.classList.remove("d-none");

  const tbody = document.getElementById("tbodyBarang");
  tbody.innerHTML = barang
    .map(
      (b, i) => `
    <tr>
      <td>${b.kode}</td>
      <td>${b.nama}</td>
      <td>${b.kategori}</td>
      <td>${b.stok}</td>
      <td>${formatRupiah(b.harga)}</td>
      <td>
        <button class="btn btn-sm btn-warning" onclick="editBarang(${i})"><i class="bi bi-pencil"></i></button>
        <button class="btn btn-sm btn-danger" onclick="hapusBarang(${i})"><i class="bi bi-trash"></i></button>
      </td>
    </tr>`
    )
    .join("");
}

function editBarang(i) {
  const b = barang[i];
  const nama = prompt("Nama Barang:", b.nama);
  const kategori = prompt("Kategori:", b.kategori);
  const stok = parseInt(prompt("Stok:", b.stok), 10);
  const harga = parseInt(prompt("Harga:", b.harga), 10);
  barang[i] = { ...b, nama, kategori, stok, harga };
  simpanData();
  tampilBarang();
}

function hapusBarang(i) {
  if (confirm("Yakin hapus barang ini?")) {
    barang.splice(i, 1);
    simpanData();
    tampilBarang();
  }
}

// ======================
// TRANSAKSI
// ======================
function tampilTransaksi() {
  Object.values(pages).forEach((p) => p.classList.add("d-none"));
  pages.transaksi.classList.remove("d-none");

  document.getElementById("tbodyTrans").innerHTML = transaksi
    .map(
      (t) =>
        `<tr><td>${t.tanggal}</td><td>${t.kode}</td><td>${t.nama}</td><td>${t.jenis}</td><td>${t.jumlah}</td></tr>`
    )
    .join("");
}

function tambahTransaksi(jenis) {
  const kode = prompt("Kode Barang:");
  const item = barang.find((b) => b.kode === kode);
  if (!item) return alert("Barang tidak ditemukan!");
  const jumlah = parseInt(prompt(`Jumlah ${jenis}:`), 10);
  if (!jumlah) return;

  if (jenis === "Keluar" && item.stok < jumlah) return alert("Stok tidak cukup!");

  item.stok += jenis === "Masuk" ? jumlah : -jumlah;
  transaksi.push({
    tanggal: new Date().toLocaleDateString("id-ID"),
    kode: item.kode,
    nama: item.nama,
    jenis,
    jumlah,
  });
  simpanData();
  tampilTransaksi();
}

// ======================
// LAPORAN
// ======================
function tampilLaporan() {
  Object.values(pages).forEach((p) => p.classList.add("d-none"));
  pages.laporan.classList.remove("d-none");

  document.getElementById("btnCetakPDF").onclick = () => {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    doc.setFontSize(14);
    doc.text("Laporan Inventaris Barang", 10, 10);
    doc.setFontSize(10);
    let y = 20;
    barang.forEach((b, i) => {
      doc.text(
        `${i + 1}. ${b.nama} (${b.kode}) - ${b.kategori} - Stok: ${b.stok} - ${formatRupiah(b.harga)}`,
        10,
        y
      );
      y += 6;
    });
    y += 10;
    doc.text("Transaksi:", 10, y);
    y += 6;
    transaksi.forEach((t, i) => {
      doc.text(
        `${i + 1}. ${t.tanggal} - ${t.kode} - ${t.nama} (${t.jenis}: ${t.jumlah})`,
        10,
        y
      );
      y += 6;
    });
    doc.save("laporan_inventaris.pdf");
  };
}

// ======================
// INISIALISASI
// ======================
window.onload = () => {
  if (document.getElementById("pageDashboard")) {
    tampilProfil();
    tampilDashboard();
  }
};