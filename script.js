const KIDS_KEY = "bus-attendance-kids";
const ATTENDANCE_KEY = "bus-attendance-records";

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function loadKids() {
  return JSON.parse(localStorage.getItem(KIDS_KEY) || "[]");
}

function saveKids(kids) {
  localStorage.setItem(KIDS_KEY, JSON.stringify(kids));
}

function loadAttendance() {
  return JSON.parse(localStorage.getItem(ATTENDANCE_KEY) || "{}");
}

function saveAttendance(records) {
  localStorage.setItem(ATTENDANCE_KEY, JSON.stringify(records));
}

function getTodayRecord() {
  const records = loadAttendance();
  return records[todayKey()] || {};
}

function setStatus(kidId, status) {
  const records = loadAttendance();
  const key = todayKey();
  if (!records[key]) records[key] = {};
  if (records[key][kidId] === status) {
    delete records[key][kidId];
  } else {
    records[key][kidId] = status;
  }
  saveAttendance(records);
  render();
}

function addKid(name) {
  const kids = loadKids();
  kids.push({ id: crypto.randomUUID(), name: name.trim() });
  saveKids(kids);
  render();
}

function removeKid(id) {
  const kids = loadKids().filter((k) => k.id !== id);
  saveKids(kids);
  render();
}

function markAllPresent() {
  const kids = loadKids();
  const records = loadAttendance();
  const key = todayKey();
  records[key] = records[key] || {};
  kids.forEach((k) => (records[key][k.id] = "present"));
  saveAttendance(records);
  render();
}

function resetToday() {
  const records = loadAttendance();
  delete records[todayKey()];
  saveAttendance(records);
  render();
}

function render() {
  const kids = loadKids();
  const todayRecord = getTodayRecord();
  const search = document.getElementById("search").value.trim().toLowerCase();

  document.getElementById("today-date").textContent = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  let present = 0, absent = 0, unmarked = 0;
  kids.forEach((k) => {
    const s = todayRecord[k.id];
    if (s === "present") present++;
    else if (s === "absent") absent++;
    else unmarked++;
  });
  document.getElementById("count-present").textContent = present;
  document.getElementById("count-absent").textContent = absent;
  document.getElementById("count-unmarked").textContent = unmarked;

  const list = document.getElementById("kid-list");
  list.innerHTML = "";
  const filtered = kids.filter((k) => k.name.toLowerCase().includes(search));

  document.getElementById("empty-state").hidden = kids.length !== 0;

  filtered.forEach((k) => {
    const status = todayRecord[k.id];
    const li = document.createElement("li");
    li.className = "kid-row";
    li.innerHTML = `
      <span class="kid-name">${escapeHtml(k.name)}</span>
      <span class="status-buttons">
        <button class="status-btn present ${status === "present" ? "active" : ""}" data-id="${k.id}" data-status="present">Present</button>
        <button class="status-btn absent ${status === "absent" ? "active" : ""}" data-id="${k.id}" data-status="absent">Absent</button>
      </span>
    `;
    list.appendChild(li);
  });

  const manageList = document.getElementById("manage-list");
  manageList.innerHTML = "";
  kids.forEach((k) => {
    const li = document.createElement("li");
    li.className = "manage-row";
    li.innerHTML = `
      <span>${escapeHtml(k.name)}</span>
      <button class="remove-btn" data-id="${k.id}">Remove</button>
    `;
    manageList.appendChild(li);
  });
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

document.getElementById("kid-list").addEventListener("click", (e) => {
  const btn = e.target.closest(".status-btn");
  if (!btn) return;
  setStatus(btn.dataset.id, btn.dataset.status);
});

document.getElementById("manage-list").addEventListener("click", (e) => {
  const btn = e.target.closest(".remove-btn");
  if (!btn) return;
  if (confirm("Remove this child from the list?")) removeKid(btn.dataset.id);
});

document.getElementById("add-kid-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = document.getElementById("new-kid-name");
  if (input.value.trim()) {
    addKid(input.value);
    input.value = "";
  }
});

document.getElementById("search").addEventListener("input", render);
document.getElementById("mark-all-present").addEventListener("click", markAllPresent);
document.getElementById("reset-day").addEventListener("click", () => {
  if (confirm("Reset all attendance marks for today?")) resetToday();
});

document.getElementById("toggle-manage").addEventListener("click", () => {
  const panel = document.getElementById("manage-panel");
  panel.hidden = !panel.hidden;
  document.getElementById("toggle-manage").textContent = panel.hidden ? "Manage Kids" : "Hide";
});

render();
