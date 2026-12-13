// GANTI nomor di bawah dengan nomor WhatsApp admin LYFY dalam format internasional.
const ADMIN_WHATSAPP = "628XXXXXXXXXX";

const prices = { Reguler: 3500, Mid: 4000, Flash: 5500 };
const form = document.getElementById("orderForm");
const packageInput = document.getElementById("package");
const weightInput = document.getElementById("weight");
const estimatePrice = document.getElementById("estimatePrice");
const estimateDetail = document.getElementById("estimateDetail");
const pickupRadios = document.querySelectorAll('input[name="pickup"]');
const addressField = document.getElementById("addressField");
const scheduleField = document.getElementById("scheduleField");

function selectedValue(name) {
  return document.querySelector(`input[name="${name}"]:checked`).value;
}
function updateEstimate() {
  const packageName = packageInput.value;
  const ironing = selectedValue("ironing") === "Cuci + setrika";
  const weight = Number(weightInput.value);
  const rate = prices[packageName] + (ironing ? 500 : 0);
  if (weight > 0) {
    estimatePrice.textContent = "Rp" + (rate * weight).toLocaleString("id-ID");
    estimateDetail.textContent = `${packageName} · ${ironing ? "Cuci + setrika" : "Cuci saja"} · ${weight} kg · Rp${rate.toLocaleString("id-ID")}/kg`;
  } else {
    estimatePrice.textContent = "Belum dihitung";
    estimateDetail.textContent = `Tarif Rp${rate.toLocaleString("id-ID")}/kg · Masukkan perkiraan berat`;
  }
}
function updatePickupFields() {
  const pickup = selectedValue("pickup");
  addressField.style.display = pickup === "Jemput ke rumah" ? "block" : "none";
  scheduleField.querySelector("label").textContent =
    pickup === "Jemput ke rumah" ? "Tanggal penjemputan" : "Tanggal rencana mengantar";
}
[packageInput, weightInput].forEach(el => el.addEventListener("input", updateEstimate));
document.querySelectorAll('input[name="ironing"]').forEach(el => el.addEventListener("change", updateEstimate));
pickupRadios.forEach(el => el.addEventListener("change", updatePickupFields));

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (ADMIN_WHATSAPP.includes("X")) {
    alert("Nomor WhatsApp admin belum diatur. Buka file app.js dan ganti 628XXXXXXXXXX dengan nomor admin LYFY.");
    return;
  }
  const data = new FormData(form);
  const packageName = data.get("package");
  const ironing = data.get("ironing");
  const weight = Number(data.get("weight") || 0);
  const rate = prices[packageName] + (ironing === "Cuci + setrika" ? 500 : 0);
  const estimate = weight > 0 ? `Rp${(rate * weight).toLocaleString("id-ID")}` : "Menunggu penimbangan";
  const pickup = data.get("pickup");
  const lines = [
    "*PESANAN BARU — LYFY LAUNDRY*",
    "",
    `Nama: ${data.get("name")}`,
    `WhatsApp pelanggan: ${data.get("phone")}`,
    `Paket: ${packageName}`,
    `Pengerjaan: ${ironing}`,
    `Tarif: Rp${rate.toLocaleString("id-ID")}/kg`,
    `Perkiraan berat: ${weight > 0 ? weight + " kg" : "Belum diketahui"}`,
    `Estimasi biaya: ${estimate}`,
    `Pengambilan: ${pickup}`,
    `Alamat: ${pickup === "Jemput ke rumah" ? (data.get("address") || "-") : "Antar sendiri"}`,
    `Jadwal: ${data.get("schedule") || "Belum ditentukan"}`,
    `Pembayaran: ${data.get("payment")}`,
    `Catatan: ${data.get("notes") || "-"}`,
    "",
    "Mohon konfirmasi pesanan dan ketersediaan jadwal. Terima kasih."
  ];
  const url = `https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent(lines.join("\n"))}`;
  window.open(url, "_blank", "noopener");
});

document.getElementById("year").textContent = new Date().getFullYear();
updateEstimate();
updatePickupFields();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js").catch(err => console.error("Service worker gagal:", err));
  });
}
