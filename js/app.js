const STORAGE_KEY = "seminarhub_peserta_absen01_v1";
const DATA_URL = "data/seminars.json";
const FALLBACK_IMAGE = "images/hero-tech.jpg";

// State array utama untuk menampung data seminar & peserta
let seminarsData = [];
let participants = loadParticipantsFromStorage();

// --- FUNGSI UTILITAS & VALIDASI ---
function loadParticipantsFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [
        {
          id: Date.now() - 1000,
          fullName: "Abdul Aziz",
          email: "abdul.aziz@example.com",
          phone: "081234567890",
          seminar: "Modern Frontend Architecture & Web Performance",
          mode: "Hadir di Lokasi",
          notes: "Siap mengikuti sesi tanya jawab"
        }
      ];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error("Gagal membaca localStorage:", err);
    return [];
  }
}

function saveParticipantsToStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(participants));
}

function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  return emailRegex.test(email.trim());
}

function isValidPhone(phone) {
  const cleaned = phone.replace(/[\s-]/g, "");
  const phoneRegex = /^(\+62|62|0)8[1-9][0-9]{7,11}$/;
  return phoneRegex.test(cleaned);
}

function clearFieldError(inputEl, errorEl) {
  inputEl.classList.remove("input-invalid");
  errorEl.textContent = "";
}

function setFieldError(inputEl, errorEl, message) {
  inputEl.classList.add("input-invalid");
  errorEl.textContent = message;
}

// --- RENDER SEMINAR & DROPDOWN (MENGGUNAKAN PERULANGAN + BREAK/CONTINUE) ---
function renderSeminars(filterStatus = "ALL") {
  const listContainer = document.getElementById("seminarList");
  const selectEl = document.getElementById("seminarSelect");
  listContainer.innerHTML = "";

  // Isi ulang dropdown pilihan seminar
  selectEl.innerHTML = '<option value="">-- Pilih Agenda --</option>';

  for (let i = 0; i < seminarsData.length; i++) {
    const item = seminarsData[i];

    // Tambahkan opsi ke dropdown hanya jika kuota > 0
    if (item.kuotaTersisa > 0) {
      const opt = document.createElement("option");
      opt.value = item.judul;
      opt.textContent = `${item.judul} (${item.status} - Sisa ${item.kuotaTersisa} kursi)`;
      selectEl.appendChild(opt);
    }

    // Lewati item jika tidak sesuai filter (contoh penggunaan continue)
    if (filterStatus !== "ALL" && item.status !== filterStatus) {
      continue;
    }

    // Contoh penggunaan break jika batas maksimal tampilan tercapai
    if (listContainer.children.length >= 20) {
      break;
    }

    let badgeClass = "badge-tersedia";
    if (item.status === "Hampir Penuh") {
      badgeClass = "badge-hampir-penuh";
    } else if (item.status === "Penuh") {
      badgeClass = "badge-penuh";
    }

    const imageSrc = item.gambar || FALLBACK_IMAGE;

    const article = document.createElement("article");
    article.className = "seminar-card";
    article.innerHTML = `
      <img
        src="${imageSrc}"
        alt="${item.judul}"
        class="seminar-thumb"
        onerror="this.onerror=null;this.src='${FALLBACK_IMAGE}';"
      />
      <div class="seminar-body">
        <div>
          <div class="badge-row">
            <span class="badge badge-type">${item.tipe}</span>
            <span class="badge ${badgeClass}">${item.status}</span>
          </div>
          <h3>${item.judul}</h3>
          <div class="seminar-details">
            <span><strong>Jadwal:</strong> ${item.tanggal} (${item.waktu})</span>
            <span><strong>Narasumber:</strong> ${item.narasumber}</span>
            <span><strong>Lokasi:</strong> ${item.lokasi}</span>
            <span><strong>Sisa Kuota:</strong> ${item.kuotaTersisa} peserta</span>
          </div>
        </div>
        <button
          type="button"
          class="btn btn-outline btn-pilih-seminar"
          data-judul="${item.judul}"
          ${item.kuotaTersisa === 0 ? "disabled" : ""}
        >
          ${item.kuotaTersisa === 0 ? "Kuota Penuh" : "Pilih Agenda Ini"}
        </button>
      </div>
    `;
    listContainer.appendChild(article);
  }

  if (listContainer.children.length === 0) {
    listContainer.innerHTML = `<p class="empty-row">Tidak ada jadwal seminar dengan status "${filterStatus}".</p>`;
  }
}

// --- RENDER TABEL PESERTA ---
function renderParticipants(keyword = "") {
  const tbody = document.getElementById("participantBody");
  const countEl = document.getElementById("participantCount");
  const notesContainer = $("#dynamicNotesContainer");

  tbody.innerHTML = "";
  notesContainer.empty();

  const normalizedKey = keyword.trim().toLowerCase();
  let visibleCount = 0;

  participants.forEach((p) => {
    const matchName = p.fullName.toLowerCase().includes(normalizedKey);
    const matchEmail = p.email.toLowerCase().includes(normalizedKey);

    if (normalizedKey && !matchName && !matchEmail) {
      return;
    }

    visibleCount++;
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${visibleCount}</td>
      <td>${p.fullName}</td>
      <td>${p.email}</td>
      <td>${p.phone}</td>
      <td>${p.seminar}</td>
      <td>${p.mode}</td>
      <td>
        <button type="button" class="btn btn-delete btn-hapus-peserta" data-id="${p.id}">
          Hapus
        </button>
      </td>
    `;
    tbody.appendChild(tr);

    // Tambahkan catatan peserta secara dinamis dengan jQuery .append()
    if (p.notes && p.notes.trim() !== "") {
      notesContainer.append(
        `<div class="note-pill"><strong>${p.fullName}</strong> (${p.seminar}): "${p.notes}"</div>`
      );
    }
  });

  countEl.textContent = String(visibleCount);

  if (visibleCount === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="empty-row">Belum ada data peserta yang ditampilkan.</td></tr>`;
  }
}

// --- VANILLA JS DOM & EVENT LISTENERS ---
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("registrationForm");
  const nameInput = document.getElementById("fullName");
  const emailInput = document.getElementById("email");
  const phoneInput = document.getElementById("phone");
  const seminarSelect = document.getElementById("seminarSelect");
  const modeSelect = document.getElementById("attendanceMode");
  const notesInput = document.getElementById("notes");

  const errName = document.getElementById("errName");
  const errEmail = document.getElementById("errEmail");
  const errPhone = document.getElementById("errPhone");
  const errSeminar = document.getElementById("errSeminar");
  const errMode = document.getElementById("errMode");

  const searchInput = document.getElementById("searchParticipant");
  const filterStatusSelect = document.getElementById("filterStatus");
  const clearAllBtn = document.getElementById("btnClearAll");

  renderParticipants();

  // Validasi real-time saat mengetik / mengubah input
  nameInput.addEventListener("input", () => {
    if (nameInput.value.trim().length >= 3) {
      clearFieldError(nameInput, errName);
    }
  });

  emailInput.addEventListener("input", () => {
    if (isValidEmail(emailInput.value)) {
      clearFieldError(emailInput, errEmail);
    }
  });

  phoneInput.addEventListener("input", () => {
    if (isValidPhone(phoneInput.value)) {
      clearFieldError(phoneInput, errPhone);
    }
  });

  seminarSelect.addEventListener("change", () => {
    if (seminarSelect.value !== "") {
      clearFieldError(seminarSelect, errSeminar);
    }
  });

  modeSelect.addEventListener("change", () => {
    if (modeSelect.value !== "") {
      clearFieldError(modeSelect, errMode);
    }
  });

  // Submit form dengan validasi spesifik
  form.addEventListener("submit", (event) => {
    event.preventDefault();

    let isValid = true;
    const fullName = nameInput.value.trim();
    const email = emailInput.value.trim();
    const phone = phoneInput.value.trim();
    const seminar = seminarSelect.value;
    const mode = modeSelect.value;
    const notes = notesInput.value.trim();

    if (fullName.length < 3) {
      setFieldError(nameInput, errName, "Nama lengkap wajib diisi minimal 3 karakter.");
      isValid = false;
    } else {
      clearFieldError(nameInput, errName);
    }

    if (!email) {
      setFieldError(emailInput, errEmail, "Alamat email wajib diisi.");
      isValid = false;
    } else if (!isValidEmail(email)) {
      setFieldError(emailInput, errEmail, "Format email tidak valid (contoh: nama@domain.com).");
      isValid = false;
    } else {
      clearFieldError(emailInput, errEmail);
    }

    if (!phone) {
      setFieldError(phoneInput, errPhone, "Nomor telepon wajib diisi.");
      isValid = false;
    } else if (!isValidPhone(phone)) {
      setFieldError(phoneInput, errPhone, "Gunakan nomor HP Indonesia valid (contoh: 081234567890).");
      isValid = false;
    } else {
      clearFieldError(phoneInput, errPhone);
    }

    if (!seminar) {
      setFieldError(seminarSelect, errSeminar, "Silakan pilih seminar atau webinar terlebih dahulu.");
      isValid = false;
    } else {
      clearFieldError(seminarSelect, errSeminar);
    }

    if (!mode) {
      setFieldError(modeSelect, errMode, "Silakan pilih mode kehadiran.");
      isValid = false;
    } else {
      clearFieldError(modeSelect, errMode);
    }

    const feedbackEl = $("#formFeedback");

    if (!isValid) {
      feedbackEl
        .removeClass("feedback-success")
        .addClass("feedback-error")
        .html("Pendaftaran gagal diproses. Periksa kembali kolom yang ditandai merah.")
        .stop(true, true)
        .slideDown(220);
      return;
    }

    const newParticipant = {
      id: Date.now(),
      fullName,
      email,
      phone,
      seminar,
      mode,
      notes
    };

    participants.push(newParticipant);
    saveParticipantsToStorage();
    renderParticipants(searchInput.value);

    form.reset();
    feedbackEl
      .removeClass("feedback-error")
      .addClass("feedback-success")
      .html(`Pendaftaran berhasil! <strong>${fullName}</strong> terdaftar pada <em>${seminar}</em>.`)
      .stop(true, true)
      .slideDown(250);
  });

  // Hapus satu peserta menggunakan delegasi event pada tbody
  document.getElementById("participantBody").addEventListener("click", (e) => {
    const target = e.target;
    if (target.classList.contains("btn-hapus-peserta")) {
      const idToRemove = Number(target.dataset.id);
      participants = participants.filter((item) => item.id !== idToRemove);
      saveParticipantsToStorage();
      renderParticipants(searchInput.value);
    }
  });

  // Hapus semua peserta
  clearAllBtn.addEventListener("click", () => {
    if (participants.length === 0) return;
    participants = [];
    saveParticipantsToStorage();
    renderParticipants(searchInput.value);
  });

  // Pencarian & filter jadwal
  searchInput.addEventListener("input", () => {
    renderParticipants(searchInput.value);
  });

  filterStatusSelect.addEventListener("change", () => {
    renderSeminars(filterStatusSelect.value);
  });
});

// --- JQUERY INTERACTION, EFFECTS & AJAX ---
$(function () {
  // 1. Toggle menu navigasi mobile dengan .slideToggle()
  $("#btnToggleNav").on("click", function () {
    $("#mainNav").toggleClass("is-open").stop(true, true).slideToggle(200);
  });

  // 2. Efek tampilan .fadeToggle() untuk kotak panduan
  $("#btnHighlightInfo").on("click", function () {
    $("#infoBox").stop(true, true).fadeToggle(250);
  });

  // 3. Event jQuery .focus() dan .keyup() pada input nama
  $("#fullName")
    .on("focus", function () {
      $(this).attr("data-focused", "true");
    })
    .on("keyup", function () {
      const val = $(this).val().trim();
      if (val.length > 0 && val.length < 3) {
        $("#errName").text("Ketik minimal 3 karakter...");
      }
    });

  // 4. Event .on() untuk tombol dinamis "Pilih Agenda Ini" pada kartu seminar
  $(document).on("click", ".btn-pilih-seminar", function () {
    const judulTerpilih = $(this).data("judul");
    $("#seminarSelect").val(judulTerpilih).trigger("change");
    $("html, body").animate(
      {
        scrollTop: $("#pendaftaran").offset().top - 80
      },
      350
    );
  });

  // Efek hover kartu menggunakan .on()
  $(document).on("mouseenter", ".seminar-card", function () {
    $(this).addClass("is-highlighted");
  });

  $(document).on("mouseleave", ".seminar-card", function () {
    $(this).removeClass("is-highlighted");
  });

  // 5. AJAX menggunakan $.ajax() untuk mengambil data/seminars.json
  function fetchSeminarsAjax() {
    const statusBox = $("#ajaxStatus");
    statusBox
      .removeClass("status-success status-error")
      .addClass("status-info")
      .text("Memuat data jadwal seminar dan webinar via AJAX...");

    $.ajax({
      url: DATA_URL,
      method: "GET",
      dataType: "json",
      cache: false,
      success: function (data) {
        seminarsData = Array.isArray(data) ? data : [];
        renderSeminars($("#filterStatus").val());
        statusBox
          .removeClass("status-info status-error")
          .addClass("status-success")
          .text(`Berhasil memuat ${seminarsData.length} jadwal seminar & webinar secara asinkron.`);
      },
      error: function (_xhr, status) {
        $("#seminarList").html(
          `<p class="empty-row">Gagal memuat <code>data/seminars.json</code> (${status}). Pastikan dijalankan melalui web server lokal atau GitHub Pages.</p>`
        );
        statusBox
          .removeClass("status-info status-success")
          .addClass("status-error")
          .text("Terjadi kesalahan saat mengambil data jadwal (AJAX Error).");
      }
    });
  }

  $("#btnReloadAjax").on("click", function () {
    fetchSeminarsAjax();
  });

  // Muat data awal saat halaman siap
  fetchSeminarsAjax();
});