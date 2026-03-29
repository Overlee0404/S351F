/**
 * Library Borrowing System - Frontend
 */
const API = "/api";

// ---------- i18n (English / Traditional Chinese - Hong Kong) ----------
const i18n = {
  en: {
    nav: { library: "Library", dashboard: "Dashboard", books: "Books", members: "Members", borrow: "Borrow", borrowings: "Borrowings" },
    books: { title: "Title", author: "Author", available: "Available", addBook: "Add Book", editBook: "Edit Book", searchPlaceholder: "Search books...", titleRequired: "Title *", authorRequired: "Author *", copies: "Copies", noBooks: "No books found. Add one to get started.", left: "left" },
    members: { name: "Name", email: "Email", phone: "Phone", addMember: "Add Member", editMember: "Edit Member", searchPlaceholder: "Search members...", nameRequired: "Name *", emailRequired: "Email *", noMembers: "No members found. Add one to get started." },
    borrow: { title: "Borrow a Book", book: "Book", member: "Member", dueDays: "Due in (days)", selectBook: "Select a book", selectMember: "Select a member", selectBoth: "Please select a book and a member.", borrowedSuccess: "Book borrowed. Due:", failedBorrow: "Failed to borrow" },
    borrowings: { active: "Active", overdue: "Overdue", all: "All", borrowed: "Borrowed", due: "Due", status: "Status", action: "Action", returned: "Returned", return: "Return", noMatch: "No borrowings match the filter." },
    stats: { booksTitles: "Books (titles)", totalCopies: "Total copies", available: "Available", members: "Members", activeBorrowings: "Active borrowings", overdue: "Overdue", failedStats: "Failed to load stats" },
    common: { actions: "Actions", cancel: "Cancel", save: "Save", edit: "Edit", delete: "Delete", error: "Error", deleteBookConfirm: "Delete this book?", deleteMemberConfirm: "Delete this member?", failedSaveBook: "Failed to save book", failedDelete: "Failed to delete", failedSaveMember: "Failed to save member", failedReturn: "Failed to return", unknownError: "Unknown error" },
  },
  "zh-HK": {
    nav: { library: "圖書館", dashboard: "儀表板", books: "圖書", members: "會員", borrow: "借閱", borrowings: "借閱記錄" },
    books: { title: "書名", author: "作者", available: "可借", addBook: "新增圖書", editBook: "編輯圖書", searchPlaceholder: "搜尋圖書…", titleRequired: "書名 *", authorRequired: "作者 *", copies: "冊數", noBooks: "找不到圖書，請先新增。", left: "可借" },
    members: { name: "姓名", email: "電子郵件", phone: "電話", addMember: "新增會員", editMember: "編輯會員", searchPlaceholder: "搜尋會員…", nameRequired: "姓名 *", emailRequired: "電子郵件 *", noMembers: "找不到會員，請先新增。" },
    borrow: { title: "借閱圖書", book: "圖書", member: "會員", dueDays: "到期天數", selectBook: "請選擇圖書", selectMember: "請選擇會員", selectBoth: "請選擇圖書與會員。", borrowedSuccess: "借閱成功，到期日：", failedBorrow: "借閱失敗" },
    borrowings: { active: "借出中", overdue: "逾期", all: "全部", borrowed: "借出日期", due: "到期日", status: "狀態", action: "操作", returned: "已歸還", return: "歸還", noMatch: "沒有符合條件的借閱記錄。" },
    stats: { booksTitles: "圖書（書名數）", totalCopies: "總冊數", available: "可借", members: "會員", activeBorrowings: "借出中", overdue: "逾期", failedStats: "無法載入統計" },
    common: { actions: "操作", cancel: "取消", save: "儲存", edit: "編輯", delete: "刪除", error: "錯誤", deleteBookConfirm: "確定要刪除此圖書嗎？", deleteMemberConfirm: "確定要刪除此會員嗎？", failedSaveBook: "儲存圖書失敗", failedDelete: "刪除失敗", failedSaveMember: "儲存會員失敗", failedReturn: "歸還失敗", unknownError: "未知錯誤" },
  },
};

let currentLang = localStorage.getItem("library-lang") || "en";
if (currentLang === "zh-TW") currentLang = "zh-HK"; // migrate to Hong Kong
if (!i18n[currentLang]) currentLang = "en";

function t(key) {
  const parts = key.split(".");
  let v = i18n[currentLang];
  for (const p of parts) v = v && v[p];
  if (v != null) return v;
  v = parts.reduce((o, p) => o && o[p], i18n.en);
  return v != null ? v : key;
}

function setLang(lang) {
  if (!i18n[lang]) return;
  currentLang = lang;
  localStorage.setItem("library-lang", lang);
  document.documentElement.lang = lang === "zh-HK" ? "zh-Hant-HK" : "en";
  document.querySelector("title").textContent = lang === "zh-HK" ? "圖書館借閱系統" : "Library Borrowing System";
  applyLang();
  document.querySelectorAll(".lang-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.lang === lang);
  });
  if (document.getElementById("page-dashboard").classList.contains("active")) loadDashboard();
  else if (document.getElementById("page-books").classList.contains("active")) loadBooks(document.getElementById("books-search").value.trim());
  else if (document.getElementById("page-members").classList.contains("active")) loadMembers(document.getElementById("members-search").value.trim());
  else if (document.getElementById("page-borrow").classList.contains("active")) loadBorrowForm();
  else if (document.getElementById("page-borrowings").classList.contains("active")) loadBorrowings();
}

function applyLang() {
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (key) el.textContent = t(key);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const key = el.getAttribute("data-i18n-placeholder");
    if (key) el.placeholder = t(key);
  });
}

document.querySelectorAll(".lang-btn").forEach((btn) => {
  btn.addEventListener("click", () => setLang(btn.dataset.lang));
});

// Theme (light / dark)
function setTheme(theme) {
  if (theme !== "light" && theme !== "dark") return;
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("library-theme", theme);
  document.querySelectorAll(".theme-btn").forEach((b) => b.classList.toggle("active", b.dataset.theme === theme));
}

const savedTheme = localStorage.getItem("library-theme") || "dark";
setTheme(savedTheme);

document.querySelectorAll(".theme-btn").forEach((btn) => {
  btn.addEventListener("click", () => setTheme(btn.dataset.theme));
});

function get(path) {
  return fetch(API + path).then((r) => {
    if (!r.ok) return r.json().then((d) => Promise.reject(d));
    return r.json();
  });
}

function post(path, body) {
  return fetch(API + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).then((r) => {
    const data = r.json().then((d) => d).catch(() => ({}));
    if (!r.ok) return data.then((d) => Promise.reject(d));
    return data;
  });
}

function put(path, body) {
  return fetch(API + path, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).then((r) => {
    if (!r.ok) return r.json().then((d) => Promise.reject(d));
    return r.json();
  });
}

function del(path) {
  return fetch(API + path, { method: "DELETE" }).then((r) => {
    if (!r.ok) return r.json().then((d) => Promise.reject(d));
    return r.json();
  });
}

// Navigation
document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const page = btn.dataset.page;
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".page").forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById("page-" + page).classList.add("active");
    if (page === "dashboard") loadDashboard();
    if (page === "books") loadBooks();
    if (page === "members") loadMembers();
    if (page === "borrow") loadBorrowForm();
    if (page === "borrowings") loadBorrowings();
  });
});

// Dashboard
function loadDashboard() {
  get("/stats")
    .then((s) => {
      document.getElementById("stats-grid").innerHTML = `
        <div class="stat-card"><h4>${t("stats.booksTitles")}</h4><div class="value">${s.total_books}</div></div>
        <div class="stat-card"><h4>${t("stats.totalCopies")}</h4><div class="value">${s.total_copies}</div></div>
        <div class="stat-card success"><h4>${t("stats.available")}</h4><div class="value">${s.copies_available}</div></div>
        <div class="stat-card"><h4>${t("stats.members")}</h4><div class="value">${s.total_members}</div></div>
        <div class="stat-card"><h4>${t("stats.activeBorrowings")}</h4><div class="value">${s.active_borrowings}</div></div>
        <div class="stat-card ${s.overdue_count > 0 ? "danger" : ""}"><h4>${t("stats.overdue")}</h4><div class="value">${s.overdue_count}</div></div>
      `;
    })
    .catch((e) => {
      document.getElementById("stats-grid").innerHTML = `<p class="empty">${t("stats.failedStats")}: ${e.error || t("common.unknownError")}</p>`;
    });
}

// Books
function loadBooks(q = "") {
  const path = q ? "/books?q=" + encodeURIComponent(q) : "/books";
  get(path)
    .then((books) => {
      const tbody = document.getElementById("books-tbody");
      if (!books.length) {
        tbody.innerHTML = `<tr><td colspan='5' class='empty'>${t("books.noBooks")}</td></tr>`;
        return;
      }
      tbody.innerHTML = books
        .map(
          (b) => `
        <tr>
          <td>${escapeHtml(b.title)}</td>
          <td>${escapeHtml(b.author)}</td>
          <td>${escapeHtml(b.isbn || "—")}</td>
          <td>${b.copies_available} / ${b.copies_total}</td>
          <td class="actions">
            <button type="button" class="btn btn-sm btn-primary" data-edit-book='${JSON.stringify(b)}'>${t("common.edit")}</button>
            <button type="button" class="btn btn-sm btn-danger" data-delete-book="${b.id}">${t("common.delete")}</button>
          </td>
        </tr>
      `
        )
        .join("");
      tbody.querySelectorAll("[data-edit-book]").forEach((el) => {
        el.addEventListener("click", () => openBookModal(JSON.parse(el.dataset.editBook)));
      });
      tbody.querySelectorAll("[data-delete-book]").forEach((el) => {
        el.addEventListener("click", () => deleteBook(Number(el.dataset.deleteBook)));
      });
    })
    .catch((e) => {
      document.getElementById("books-tbody").innerHTML = `<tr><td colspan='5' class='empty'>${t("common.error")}: ${e.error || t("common.unknownError")}</td></tr>`;
    });
}

document.getElementById("books-search").addEventListener("input", (e) => {
  loadBooks(e.target.value.trim());
});

document.getElementById("book-add-btn").addEventListener("click", () => openBookModal(null));

function openBookModal(book) {
  document.getElementById("modal-book-title").textContent = book ? t("books.editBook") : t("books.addBook");
  document.getElementById("book-id").value = book ? book.id : "";
  document.getElementById("book-title").value = book ? book.title : "";
  document.getElementById("book-author").value = book ? book.author : "";
  document.getElementById("book-isbn").value = book ? (book.isbn || "") : "";
  document.getElementById("book-copies").value = book ? book.copies_total : 1;
  openModal("modal-book");
}

document.getElementById("form-book").addEventListener("submit", (e) => {
  e.preventDefault();
  const id = document.getElementById("book-id").value;
  const payload = {
    title: document.getElementById("book-title").value.trim(),
    author: document.getElementById("book-author").value.trim(),
    isbn: document.getElementById("book-isbn").value.trim() || undefined,
    copies_total: parseInt(document.getElementById("book-copies").value, 10) || 1,
  };
  const req = id ? put("/books/" + id, payload) : post("/books", payload);
  req
    .then(() => {
      closeModal("modal-book");
      loadBooks(document.getElementById("books-search").value.trim());
    })
    .catch((err) => alert(err.error || t("common.failedSaveBook")));
});

function deleteBook(id) {
  if (!confirm(t("common.deleteBookConfirm"))) return;
  del("/books/" + id)
    .then(() => loadBooks(document.getElementById("books-search").value.trim()))
    .catch((err) => alert(err.error || t("common.failedDelete")));
}

// Members
function loadMembers(q = "") {
  const path = q ? "/members?q=" + encodeURIComponent(q) : "/members";
  get(path)
    .then((members) => {
      const tbody = document.getElementById("members-tbody");
      if (!members.length) {
        tbody.innerHTML = `<tr><td colspan='4' class='empty'>${t("members.noMembers")}</td></tr>`;
        return;
      }
      tbody.innerHTML = members
        .map(
          (m) => `
        <tr>
          <td>${escapeHtml(m.name)}</td>
          <td>${escapeHtml(m.email)}</td>
          <td>${escapeHtml(m.phone || "—")}</td>
          <td class="actions">
            <button type="button" class="btn btn-sm btn-primary" data-edit-member='${JSON.stringify(m)}'>${t("common.edit")}</button>
            <button type="button" class="btn btn-sm btn-danger" data-delete-member="${m.id}">${t("common.delete")}</button>
          </td>
        </tr>
      `
        )
        .join("");
      tbody.querySelectorAll("[data-edit-member]").forEach((el) => {
        el.addEventListener("click", () => openMemberModal(JSON.parse(el.dataset.editMember)));
      });
      tbody.querySelectorAll("[data-delete-member]").forEach((el) => {
        el.addEventListener("click", () => deleteMember(Number(el.dataset.deleteMember)));
      });
    })
    .catch((e) => {
      document.getElementById("members-tbody").innerHTML = `<tr><td colspan='4' class='empty'>${t("common.error")}: ${e.error || t("common.unknownError")}</td></tr>`;
    });
}

document.getElementById("members-search").addEventListener("input", (e) => {
  loadMembers(e.target.value.trim());
});

document.getElementById("member-add-btn").addEventListener("click", () => openMemberModal(null));

function openMemberModal(member) {
  document.getElementById("modal-member-title").textContent = member ? t("members.editMember") : t("members.addMember");
  document.getElementById("member-id").value = member ? member.id : "";
  document.getElementById("member-name").value = member ? member.name : "";
  document.getElementById("member-email").value = member ? member.email : "";
  document.getElementById("member-phone").value = member ? (member.phone || "") : "";
  openModal("modal-member");
}

document.getElementById("form-member").addEventListener("submit", (e) => {
  e.preventDefault();
  const id = document.getElementById("member-id").value;
  const payload = {
    name: document.getElementById("member-name").value.trim(),
    email: document.getElementById("member-email").value.trim(),
    phone: document.getElementById("member-phone").value.trim() || undefined,
  };
  const req = id ? put("/members/" + id, payload) : post("/members", payload);
  req
    .then(() => {
      closeModal("modal-member");
      loadMembers(document.getElementById("members-search").value.trim());
      if (document.getElementById("page-borrow").classList.contains("active")) loadBorrowForm();
    })
    .catch((err) => alert(err.error || t("common.failedSaveMember")));
});

function deleteMember(id) {
  if (!confirm(t("common.deleteMemberConfirm"))) return;
  del("/members/" + id)
    .then(() => {
      loadMembers(document.getElementById("members-search").value.trim());
      if (document.getElementById("page-borrow").classList.contains("active")) loadBorrowForm();
    })
    .catch((err) => alert(err.error || t("common.failedDelete")));
}

// Borrow form
function loadBorrowForm() {
  Promise.all([get("/books"), get("/members")]).then(([books, members]) => {
    const bookSelect = document.getElementById("borrow-book");
    const memberSelect = document.getElementById("borrow-member");
    const available = books.filter((b) => b.copies_available > 0);
    bookSelect.innerHTML =
      "<option value=''>" + t("borrow.selectBook") + "</option>" +
      available.map((b) => `<option value="${b.id}">${escapeHtml(b.title)} — ${escapeHtml(b.author)} (${b.copies_available} ${t("books.left")})</option>`).join("");
    memberSelect.innerHTML =
      "<option value=''>" + t("borrow.selectMember") + "</option>" +
      members.map((m) => `<option value="${m.id}">${escapeHtml(m.name)} (${escapeHtml(m.email)})</option>`).join("");
  });
}

document.getElementById("borrow-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const bookId = document.getElementById("borrow-book").value;
  const memberId = document.getElementById("borrow-member").value;
  const days = parseInt(document.getElementById("borrow-days").value, 10) || 14;
  if (!bookId || !memberId) {
    alert(t("borrow.selectBoth"));
    return;
  }
  post("/borrow", { book_id: Number(bookId), member_id: Number(memberId), days })
    .then((data) => {
      alert(t("borrow.borrowedSuccess") + " " + (data.due_at || ""));
      loadBorrowForm();
      loadDashboard();
    })
    .catch((err) => alert(err.error || t("borrow.failedBorrow")));
});

// Borrowings list
function loadBorrowings() {
  const status = document.getElementById("borrowings-filter").value;
  get("/borrowings?status=" + status)
    .then((rows) => {
      const tbody = document.getElementById("borrowings-tbody");
      if (!rows.length) {
        tbody.innerHTML = `<tr><td colspan='6' class='empty'>${t("borrowings.noMatch")}</td></tr>`;
        return;
      }
      tbody.innerHTML = rows
        .map((r) => {
          const statusBadge = r.returned_at
            ? "<span class='badge badge-returned'>" + t("borrowings.returned") + "</span>"
            : r.is_overdue
            ? "<span class='badge badge-overdue'>" + t("borrowings.overdue") + "</span>"
            : "<span class='badge badge-active'>" + t("borrowings.active") + "</span>";
          const action =
            r.returned_at
              ? ""
              : `<button type="button" class="btn btn-sm btn-primary" data-return="${r.id}">${t("borrowings.return")}</button>`;
          return `
        <tr>
          <td>${escapeHtml(r.book_title)}</td>
          <td>${escapeHtml(r.member_name)}</td>
          <td>${formatDate(r.borrowed_at)}</td>
          <td>${formatDate(r.due_at)}</td>
          <td>${statusBadge}</td>
          <td>${action}</td>
        </tr>
      `;
        })
        .join("");
      tbody.querySelectorAll("[data-return]").forEach((el) => {
        el.addEventListener("click", () => returnBook(Number(el.dataset.return)));
      });
    })
    .catch((e) => {
      document.getElementById("borrowings-tbody").innerHTML = `<tr><td colspan='6' class='empty'>${t("common.error")}: ${e.error || t("common.unknownError")}</td></tr>`;
    });
}

document.getElementById("borrowings-filter").addEventListener("change", loadBorrowings);

function returnBook(id) {
  post("/return", { borrowing_id: id })
    .then(() => {
      loadBorrowings();
      loadDashboard();
    })
    .catch((err) => alert(err.error || t("common.failedReturn")));
}

// Modals
function openModal(id) {
  document.getElementById("modal-backdrop").classList.remove("hidden");
  document.getElementById(id).classList.remove("hidden");
}

function closeModal(id) {
  document.getElementById("modal-backdrop").classList.add("hidden");
  document.getElementById(id).classList.add("hidden");
}

document.getElementById("modal-backdrop").addEventListener("click", () => {
  document.querySelectorAll(".modal").forEach((m) => m.classList.add("hidden"));
  document.getElementById("modal-backdrop").classList.add("hidden");
});

document.querySelectorAll("[data-close]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const modal = btn.closest(".modal");
    if (modal) {
      modal.classList.add("hidden");
      document.getElementById("modal-backdrop").classList.add("hidden");
    }
  });
});

// Helpers
function escapeHtml(s) {
  const div = document.createElement("div");
  div.textContent = s;
  return div.innerHTML;
}

function formatDate(s) {
  if (!s) return "—";
  try {
    const d = new Date(s);
    return isNaN(d.getTime()) ? s : d.toLocaleString();
  } catch {
    return s;
  }
}

// Initial load: apply saved language then load dashboard
document.documentElement.lang = currentLang === "zh-HK" ? "zh-Hant-HK" : "en";
document.querySelector("title").textContent = currentLang === "zh-HK" ? "圖書館借閱系統" : "Library Borrowing System";
applyLang();
document.querySelectorAll(".lang-btn").forEach((b) => b.classList.toggle("active", b.dataset.lang === currentLang));
loadDashboard();
