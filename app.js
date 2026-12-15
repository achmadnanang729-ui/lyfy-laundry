// GANTI nomor di bawah dengan nomor WhatsApp admin LYFY dalam format internasional.
const ADMIN_WHATSAPP = "6289515491026";

const prices = { Reguler: 3500, Mid: 4000, Flash: 5500 };
const form = document.getElementById("orderForm");
const packageInput = document.getElementById("package");
const weightInput = document.getElementById("weight");
const estimatePrice = document.getElementById("estimatePrice");
const estimateDetail = document.getElementById("estimateDetail");
const pickupRadios = document.querySelectorAll('input[name="pickup"]');
const addressField = document.getElementById("addressField");
const scheduleField = document.getElementById("scheduleField");
// PROFIL PELANGGAN LYFY
const nameInput = document.getElementById("name");
const phoneInput = document.getElementById("phone");
const addressInput = document.getElementById("address");

// Memuat profil pelanggan tersimpan
const savedProfile = JSON.parse(
  localStorage.getItem("lyfyCustomerProfile") || "{}"
);

if (nameInput && savedProfile.name) {
  nameInput.value = savedProfile.name;
}

if (phoneInput && savedProfile.phone) {
  phoneInput.value = savedProfile.phone;
}

if (addressInput && savedProfile.address) {
  addressInput.value = savedProfile.address;
}

// MENYIMPAN PROFIL PELANGGAN OTOMATIS
function saveCustomerProfile() {
  const profile = {
    name: nameInput.value,
    phone: phoneInput.value,
    address: addressInput.value
  };

  localStorage.setItem(
    "lyfyCustomerProfile",
    JSON.stringify(profile)
  );
}

[nameInput, phoneInput, addressInput].forEach(input => {
  if (input) {
    input.addEventListener("input", saveCustomerProfile);
  }
});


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

// PETA DAN GPS PELANGGAN LYFY
const mapElement = document.getElementById("locationMap");
const gpsButton = document.getElementById("getLocationBtn");
const saveLocationButton = document.getElementById("saveLocationBtn");
const locationStatus = document.getElementById("locationStatus");

const distanceInfo = document.getElementById("distanceInfo");

const LYFY_LAT = -6.940825;
const LYFY_LNG = 112.0917;

// MENGHITUNG JARAK PERJALANAN KE LYFY
async function calculateDistance(lat, lng) {
  if (!distanceInfo) return;

  distanceInfo.textContent = "Sedang menghitung jarak ke LYFY Laundry...";

  try {
    const url =
      `https://router.project-osrm.org/route/v1/driving/${lng},${lat};${LYFY_LNG},${LYFY_LAT}?overview=false`;

    const response = await fetch(url);
    const data = await response.json();

    if (data.code !== "Ok" || !data.routes.length) {
      throw new Error("Rute tidak ditemukan");
    }

    const distanceKm = data.routes[0].distance / 1000;

    let message = "";

    if (distanceKm <= 2) {
      message = "Gratis antar-jemput.";
    } else if (distanceKm <= 5) {
      message = "Gratis antar-jemput dengan minimal 3 kg.";
    } else {
      message = "Di luar jangkauan gratis. Silakan konfirmasi biaya.";
    }

    distanceInfo.textContent =
      `Jarak perjalanan ke LYFY: ${distanceKm.toFixed(2)} km. ${message}`;

  } catch (error) {
    distanceInfo.textContent =
      "Jarak belum dapat dihitung. Silakan coba kembali.";
  }
}


let customerMap = null;
let customerMarker = null;
let selectedLocation = null;

if (mapElement && window.L) {
  customerMap = L.map("locationMap").setView([-6.9, 112.05], 13);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "&copy; OpenStreetMap"
  }).addTo(customerMap);

  function setCustomerLocation(lat, lng) {
    selectedLocation = { lat, lng };
    calculateDistance(lat, lng);
    getAddressFromCoordinates(lat, lng);
    
// MEMBACA ALAMAT DARI KOORDINAT GPS

async function getAddressFromCoordinates(lat, lng) {
  const addressInput = document.getElementById("address");

  if (!addressInput) return;

  addressInput.placeholder = "Sedang mencari alamat lengkap...";

  try {
    const url =
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1&accept-language=id`;

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("Gagal mengambil alamat");
    }

    const data = await response.json();
    const a = data.address || {};

    const wilayah = [
      a.road || a.pedestrian || a.residential,
      a.neighbourhood || a.hamlet || a.village || a.suburb,
      a.city_district || a.district || a.county,
      a.city || a.town || a.regency,
      a.state,
      a.postcode
    ].filter(Boolean);

    const alamatUnik = [...new Set(wilayah)];

    addressInput.value = alamatUnik.join(", ");
    saveCustomerProfile();
    
    addressInput.placeholder =
      "Tambahkan RT/RW dan patokan rumah Anda.";

  } catch (error) {
    addressInput.placeholder =
      "Alamat gagal ditemukan. Silakan isi manual.";
  }
}



    if (!customerMarker) {
      customerMarker = L.marker([lat, lng], {
        draggable: true
      }).addTo(customerMap);

      customerMarker.on("dragend", function () {
        const point = customerMarker.getLatLng();
        selectedLocation = {
          lat: point.lat,
          lng: point.lng
        };
        locationStatus.textContent = "Titik lokasi berhasil digeser.";
      });
    } else {
      customerMarker.setLatLng([lat, lng]);
    }

    customerMap.setView([lat, lng], 17);
  }

  customerMap.on("click", function (event) {
    setCustomerLocation(event.latlng.lat, event.latlng.lng);
    locationStatus.textContent = "Titik lokasi dipilih. Tekan Gunakan Titik Ini.";
  });

  gpsButton.addEventListener("click", function () {
    if (!navigator.geolocation) {
      locationStatus.textContent = "HP atau browser tidak mendukung GPS.";
      return;
    }

    locationStatus.textContent = "Sedang mencari lokasi Anda...";

    navigator.geolocation.getCurrentPosition(
      function (position) {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;

        setCustomerLocation(lat, lng);
        locationStatus.textContent = "Lokasi GPS ditemukan. Periksa titik pada peta.";
      },
      function (error) {
        locationStatus.textContent =
          "Lokasi gagal ditemukan. Periksa izin GPS dan aktifkan lokasi HP.";
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0
      }
    );
  });

  saveLocationButton.addEventListener("click", function () {
    if (!selectedLocation) {
      locationStatus.textContent = "Pilih lokasi GPS atau titik pada peta dahulu.";
      return;
    }

    localStorage.setItem(
      "lyfyCustomerLocation",
      JSON.stringify(selectedLocation)
    );

    locationStatus.textContent = "Koordinat lokasi berhasil disimpan.";
  });
  // MEMUAT LOKASI PELANGGAN YANG TERSIMPAN
const savedLocation = localStorage.getItem("lyfyCustomerLocation");

if (savedLocation) {
  try {
    const location = JSON.parse(savedLocation);

    setCustomerLocation(location.lat, location.lng);

    locationStatus.textContent =
      "Lokasi tersimpan berhasil dimuat.";
  } catch (error) {
    console.error("Lokasi tersimpan tidak dapat dibaca:", error);
  }
}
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
