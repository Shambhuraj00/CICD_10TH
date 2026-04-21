const seed = [
  { name: "Aisha Khan", bio: "CS junior, loves teaching code over coffee.", teach: ["Python", "Data Structures"], learn: ["Spanish"] },
  { name: "Marco Silva", bio: "Music student & part-time tutor.", teach: ["Guitar", "Music Theory"], learn: ["Public Speaking"] },
  { name: "Lina Park", bio: "Design major obsessed with type.", teach: ["Figma", "UI Design"], learn: ["Photography"] },
  { name: "Diego Romero", bio: "Bilingual and patient.", teach: ["Spanish", "Essay Writing"], learn: ["Calculus"] },
  { name: "Priya Nair", bio: "Math nerd, future engineer.", teach: ["Calculus", "Physics"], learn: ["Figma"] },
  { name: "Tom Becker", bio: "Photographer and bookworm.", teach: ["Photography", "Lightroom"], learn: ["Guitar"] },
  { name: "Yuki Tanaka", bio: "Speaks 3 languages, learning a 4th.", teach: ["Japanese", "Translation"], learn: ["Python"] },
  { name: "Sam O'Connor", bio: "Toastmaster club president.", teach: ["Public Speaking", "Debate"], learn: ["Japanese"] },
];

const STORAGE_KEY = "skillswap_users";

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved) && saved.length) return saved;
  } catch {}
  localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
  return seed;
}

function save(users) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
}

function initials(name) {
  return name.split(" ").map(n => n[0]).slice(0, 2).join("").toUpperCase();
}

let users = load();
let activeFilter = "all";
let query = "";

function render() {
  const cards = document.getElementById("cards");
  const q = query.toLowerCase().trim();
  const filtered = users.filter(u => {
    if (!q) return true;
    const pool = [u.name, ...u.teach, ...u.learn].join(" ").toLowerCase();
    return pool.includes(q);
  });
  cards.innerHTML = filtered.map(u => `
    <article class="card">
      <div class="avatar">${initials(u.name)}</div>
      <h3>${escapeHtml(u.name)}</h3>
      <p class="muted">${escapeHtml(u.bio || "")}</p>
      ${activeFilter !== "learn" ? `
        <div class="row-label">Can teach</div>
        <div>${u.teach.map(t => `<span class="tag teach">${escapeHtml(t)}</span>`).join("")}</div>
      ` : ""}
      ${activeFilter !== "teach" ? `
        <div class="row-label">Wants to learn</div>
        <div>${u.learn.map(t => `<span class="tag learn">${escapeHtml(t)}</span>`).join("")}</div>
      ` : ""}
    </article>
  `).join("") || `<p class="muted">No matches yet.</p>`;
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}

document.getElementById("search").addEventListener("input", e => { query = e.target.value; render(); });

document.querySelectorAll(".chip").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".chip").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    activeFilter = btn.dataset.filter;
    render();
  });
});

document.getElementById("post-form").addEventListener("submit", e => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const newUser = {
    name: fd.get("name").trim(),
    bio: fd.get("bio").trim(),
    teach: fd.get("teach").split(",").map(s => s.trim()).filter(Boolean),
    learn: fd.get("learn").split(",").map(s => s.trim()).filter(Boolean),
  };
  users = [newUser, ...users];
  save(users);
  e.target.reset();
  render();
  document.getElementById("browse").scrollIntoView({ behavior: "smooth" });
});

document.getElementById("year").textContent = new Date().getFullYear();
render();
