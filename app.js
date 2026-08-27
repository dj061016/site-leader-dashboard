const STORAGE_KEYS = {
  schedules: "siteLeaderSchedules",
  team: "siteLeaderTeam",
  safety: "siteLeaderSafety",
  progress: "siteLeaderProgress",
  notes: "siteLeaderNotes",
};

const seedData = {
  schedules: [
    { id: crypto.randomUUID(), title: "아침 TBM 및 인원 점검", date: todayValue(), type: "daily", completed: false },
    { id: crypto.randomUUID(), title: "주간 협력사 공정 회의", date: todayValue(), type: "weekly", completed: false },
    { id: crypto.randomUUID(), title: "월간 공정 리뷰", date: todayValue(), type: "monthly", completed: false },
  ],
  team: [
    { id: crypto.randomUUID(), name: "김현장", role: "공사 총괄", contact: "010-1234-5678" },
    { id: crypto.randomUUID(), name: "이안전", role: "안전 관리자", contact: "010-8765-4321" },
  ],
  safety: [
    { id: crypto.randomUUID(), title: "보호구 착용 상태 확인", completed: true },
    { id: crypto.randomUUID(), title: "통로 및 적치 상태 점검", completed: false },
    { id: crypto.randomUUID(), title: "전기/화기 작업 전 안전 확인", completed: false },
  ],
  progress: [
    { id: crypto.randomUUID(), title: "골조 공정", progress: 72 },
    { id: crypto.randomUUID(), title: "마감 공정", progress: 38 },
  ],
  notes: [
    { id: crypto.randomUUID(), title: "현장 특이사항", content: "오후 자재 반입 차량 도착 예정. 동선 확보 필요." },
  ],
};

const state = {
  schedules: loadCollection("schedules"),
  team: loadCollection("team"),
  safety: loadCollection("safety"),
  progress: loadCollection("progress"),
  notes: loadCollection("notes"),
  scheduleFilter: "daily",
};

const elements = {
  todayLabel: document.getElementById("todayLabel"),
  scheduleForm: document.getElementById("scheduleForm"),
  scheduleList: document.getElementById("scheduleList"),
  scheduleFilters: document.getElementById("scheduleFilters"),
  teamForm: document.getElementById("teamForm"),
  teamList: document.getElementById("teamList"),
  safetyForm: document.getElementById("safetyForm"),
  safetyList: document.getElementById("safetyList"),
  progressForm: document.getElementById("progressForm"),
  progressList: document.getElementById("progressList"),
  noteForm: document.getElementById("noteForm"),
  noteList: document.getElementById("noteList"),
  todayScheduleCount: document.getElementById("todayScheduleCount"),
  todayScheduleSummary: document.getElementById("todayScheduleSummary"),
  teamStatusCount: document.getElementById("teamStatusCount"),
  teamStatusSummary: document.getElementById("teamStatusSummary"),
  safetyStatusCount: document.getElementById("safetyStatusCount"),
  safetyStatusSummary: document.getElementById("safetyStatusSummary"),
  overallProgressCount: document.getElementById("overallProgressCount"),
  overallProgressSummary: document.getElementById("overallProgressSummary"),
};

initialize();

function initialize() {
  elements.todayLabel.textContent = formatDisplayDate(todayValue());
  bindEvents();
  render();
}

function bindEvents() {
  elements.scheduleForm.addEventListener("submit", handleScheduleSubmit);
  elements.teamForm.addEventListener("submit", handleTeamSubmit);
  elements.safetyForm.addEventListener("submit", handleSafetySubmit);
  elements.progressForm.addEventListener("submit", handleProgressSubmit);
  elements.noteForm.addEventListener("submit", handleNoteSubmit);

  elements.scheduleFilters.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-filter]");
    if (!button) {
      return;
    }

    state.scheduleFilter = button.dataset.filter;
    renderSchedules();
    updateFilterButtons();
  });
}

function handleScheduleSubmit(event) {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  state.schedules.unshift({
    id: crypto.randomUUID(),
    title: formData.get("title").trim(),
    date: formData.get("date"),
    type: formData.get("type"),
    completed: false,
  });
  persist("schedules");
  event.currentTarget.reset();
  render();
}

function handleTeamSubmit(event) {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  state.team.unshift({
    id: crypto.randomUUID(),
    name: formData.get("name").trim(),
    role: formData.get("role").trim(),
    contact: formData.get("contact").trim(),
  });
  persist("team");
  event.currentTarget.reset();
  render();
}

function handleSafetySubmit(event) {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  state.safety.unshift({
    id: crypto.randomUUID(),
    title: formData.get("title").trim(),
    completed: false,
  });
  persist("safety");
  event.currentTarget.reset();
  render();
}

function handleProgressSubmit(event) {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  state.progress.unshift({
    id: crypto.randomUUID(),
    title: formData.get("title").trim(),
    progress: clampProgress(formData.get("progress")),
  });
  persist("progress");
  event.currentTarget.reset();
  render();
}

function handleNoteSubmit(event) {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  state.notes.unshift({
    id: crypto.randomUUID(),
    title: formData.get("title").trim(),
    content: formData.get("content").trim(),
  });
  persist("notes");
  event.currentTarget.reset();
  render();
}

function render() {
  updateFilterButtons();
  renderDashboard();
  renderSchedules();
  renderTeam();
  renderSafety();
  renderProgress();
  renderNotes();
}

function renderDashboard() {
  const today = todayValue();
  const todaysSchedules = state.schedules.filter((item) => item.date === today);
  const completedSafety = state.safety.filter((item) => item.completed).length;
  const safetyRate = state.safety.length ? Math.round((completedSafety / state.safety.length) * 100) : 0;
  const averageProgress = state.progress.length
    ? Math.round(state.progress.reduce((sum, item) => sum + Number(item.progress), 0) / state.progress.length)
    : 0;

  elements.todayScheduleCount.textContent = `${todaysSchedules.length}건`;
  elements.todayScheduleSummary.textContent = todaysSchedules.length
    ? todaysSchedules.map((item) => item.title).slice(0, 2).join(" · ")
    : "등록된 일정이 없습니다.";

  elements.teamStatusCount.textContent = `${state.team.length}명`;
  elements.teamStatusSummary.textContent = state.team.length
    ? state.team.length === 1
      ? `${state.team[0].name} 배치`
      : `${state.team[0].name} 외 ${state.team.length - 1}명 배치`
    : "팀원을 등록해 주세요.";

  elements.safetyStatusCount.textContent = `${safetyRate}%`;
  elements.safetyStatusSummary.textContent = `${completedSafety}/${state.safety.length} 항목 완료`;

  elements.overallProgressCount.textContent = `${averageProgress}%`;
  elements.overallProgressSummary.textContent = state.progress.length
    ? `${state.progress.length}개 공정 기준 평균 진행률`
    : "프로젝트 진행률을 입력해 주세요.";
}

function renderSchedules() {
  const filtered = state.schedules.filter((item) => item.type === state.scheduleFilter);
  elements.scheduleList.innerHTML = filtered.length
    ? filtered
        .map((item) => `
          <li class="item-card">
            <div>
              <h3>${escapeHtml(item.title)}</h3>
              <p class="item-meta">${formatDisplayDate(item.date)}</p>
              <span class="status-chip ${item.completed ? "status-complete" : "status-pending"}">
                ${item.completed ? "완료" : "진행중"}
              </span>
            </div>
            <div class="card-actions">
              <button type="button" class="ghost-button" data-action="edit-schedule" data-id="${item.id}">
                수정
              </button>
              <button type="button" class="ghost-button" data-action="toggle-schedule" data-id="${item.id}">
                ${item.completed ? "미완료로 변경" : "완료 처리"}
              </button>
              <button type="button" class="ghost-button danger-button" data-action="delete-schedule" data-id="${item.id}">
                삭제
              </button>
            </div>
          </li>
        `)
        .join("")
    : emptyState("해당 유형의 일정이 없습니다.");

  elements.scheduleList.querySelectorAll("[data-action]").forEach((button) => {
    button.addEventListener("click", () => {
      const { action, id } = button.dataset;
      if (action === "edit-schedule") {
        editSchedule(id);
      }
      if (action === "toggle-schedule") {
        updateCollectionItem("schedules", id, (item) => ({ ...item, completed: !item.completed }));
      }
      if (action === "delete-schedule") {
        deleteCollectionItem("schedules", id);
      }
      render();
    });
  });
}

function renderTeam() {
  elements.teamList.innerHTML = state.team.length
    ? state.team
        .map((member) => `
          <li class="item-card">
            <div>
              <h3>${escapeHtml(member.name)}</h3>
              <p class="item-meta">${escapeHtml(member.role)} · ${escapeHtml(member.contact)}</p>
            </div>
            <div class="card-actions">
              <button type="button" class="ghost-button" data-id="${member.id}" data-action="edit-team">수정</button>
              <button type="button" class="ghost-button danger-button" data-id="${member.id}" data-action="delete-team">삭제</button>
            </div>
          </li>
        `)
        .join("")
    : emptyState("등록된 팀원이 없습니다.");

  elements.teamList.querySelectorAll("[data-action='edit-team']").forEach((button) => {
    button.addEventListener("click", () => {
      editTeamMember(button.dataset.id);
      render();
    });
  });

  elements.teamList.querySelectorAll("[data-action='delete-team']").forEach((button) => {
    button.addEventListener("click", () => {
      deleteCollectionItem("team", button.dataset.id);
      render();
    });
  });
}

function renderSafety() {
  elements.safetyList.innerHTML = state.safety.length
    ? state.safety
        .map((item) => `
          <li class="item-card">
            <label class="check-row">
              <input type="checkbox" data-id="${item.id}" ${item.completed ? "checked" : ""}>
              <span>${escapeHtml(item.title)}</span>
            </label>
            <div class="card-actions">
              <button type="button" class="ghost-button" data-id="${item.id}" data-action="edit-safety">수정</button>
              <button type="button" class="ghost-button danger-button" data-id="${item.id}" data-action="delete-safety">삭제</button>
            </div>
          </li>
        `)
        .join("")
    : emptyState("안전 점검 항목을 추가해 주세요.");

  elements.safetyList.querySelectorAll("input[type='checkbox']").forEach((input) => {
    input.addEventListener("change", () => {
      updateCollectionItem("safety", input.dataset.id, (item) => ({ ...item, completed: input.checked }));
      render();
    });
  });

  elements.safetyList.querySelectorAll("[data-action='edit-safety']").forEach((button) => {
    button.addEventListener("click", () => {
      editSafetyItem(button.dataset.id);
      render();
    });
  });

  elements.safetyList.querySelectorAll("[data-action='delete-safety']").forEach((button) => {
    button.addEventListener("click", () => {
      deleteCollectionItem("safety", button.dataset.id);
      render();
    });
  });
}

function renderProgress() {
  elements.progressList.innerHTML = state.progress.length
    ? state.progress
        .map((item) => `
          <article class="progress-card">
            <div class="progress-head">
              <h3>${escapeHtml(item.title)}</h3>
              <strong>${item.progress}%</strong>
            </div>
            <div class="progress-track">
              <div class="progress-bar" style="width: ${item.progress}%"></div>
            </div>
            <div class="progress-controls">
              <input type="range" min="0" max="100" value="${item.progress}" data-id="${item.id}">
              <button type="button" class="ghost-button" data-action="edit-progress" data-id="${item.id}">수정</button>
              <button type="button" class="ghost-button danger-button" data-action="delete-progress" data-id="${item.id}">삭제</button>
            </div>
          </article>
        `)
        .join("")
    : emptyState("리포트 항목을 추가해 주세요.", "div");

  elements.progressList.querySelectorAll("input[type='range']").forEach((input) => {
    input.addEventListener("input", () => {
      updateCollectionItem("progress", input.dataset.id, (item) => ({ ...item, progress: Number(input.value) }));
      renderDashboard();
      input.closest(".progress-card").querySelector("strong").textContent = `${input.value}%`;
      input.closest(".progress-card").querySelector(".progress-bar").style.width = `${input.value}%`;
    });

    input.addEventListener("change", () => persist("progress"));
  });

  elements.progressList.querySelectorAll("[data-action='edit-progress']").forEach((button) => {
    button.addEventListener("click", () => {
      editProgressItem(button.dataset.id);
      render();
    });
  });

  elements.progressList.querySelectorAll("[data-action='delete-progress']").forEach((button) => {
    button.addEventListener("click", () => {
      deleteCollectionItem("progress", button.dataset.id);
      render();
    });
  });
}

function renderNotes() {
  elements.noteList.innerHTML = state.notes.length
    ? state.notes
        .map((note) => `
          <li class="item-card">
            <div>
              <h3>${escapeHtml(note.title)}</h3>
              <p class="item-meta">${escapeHtml(note.content)}</p>
            </div>
            <div class="card-actions">
              <button type="button" class="ghost-button" data-action="edit-note" data-id="${note.id}">수정</button>
              <button type="button" class="ghost-button danger-button" data-action="delete-note" data-id="${note.id}">삭제</button>
            </div>
          </li>
        `)
        .join("")
    : emptyState("저장된 메모가 없습니다.");

  elements.noteList.querySelectorAll("[data-action='edit-note']").forEach((button) => {
    button.addEventListener("click", () => {
      editNote(button.dataset.id);
      render();
    });
  });

  elements.noteList.querySelectorAll("[data-action='delete-note']").forEach((button) => {
    button.addEventListener("click", () => {
      deleteCollectionItem("notes", button.dataset.id);
      render();
    });
  });
}

function updateFilterButtons() {
  elements.scheduleFilters.querySelectorAll("button[data-filter]").forEach((button) => {
    button.classList.toggle("active", button.dataset.filter === state.scheduleFilter);
  });
}

function updateCollectionItem(key, id, updater) {
  state[key] = state[key].map((item) => (item.id === id ? updater(item) : item));
  persist(key);
}

function deleteCollectionItem(key, id) {
  state[key] = state[key].filter((item) => item.id !== id);
  persist(key);
}

function persist(key) {
  localStorage.setItem(STORAGE_KEYS[key], JSON.stringify(state[key]));
}

function editSchedule(id) {
  const current = state.schedules.find((item) => item.id === id);
  if (!current) {
    return;
  }
  const title = prompt("일정 제목을 수정하세요.", current.title);
  if (title === null) {
    return;
  }
  const date = prompt("일정 날짜를 YYYY-MM-DD 형식으로 입력하세요.", current.date);
  if (date === null) {
    return;
  }
  updateCollectionItem("schedules", id, (item) => ({
    ...item,
    title: title.trim() || item.title,
    date: /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : item.date,
  }));
}

function editTeamMember(id) {
  const current = state.team.find((item) => item.id === id);
  if (!current) {
    return;
  }
  const name = prompt("이름을 수정하세요.", current.name);
  if (name === null) {
    return;
  }
  const role = prompt("역할을 수정하세요.", current.role);
  if (role === null) {
    return;
  }
  const contact = prompt("연락처를 수정하세요.", current.contact);
  if (contact === null) {
    return;
  }
  updateCollectionItem("team", id, (item) => ({
    ...item,
    name: name.trim() || item.name,
    role: role.trim() || item.role,
    contact: contact.trim() || item.contact,
  }));
}

function editSafetyItem(id) {
  const current = state.safety.find((item) => item.id === id);
  if (!current) {
    return;
  }
  const title = prompt("점검 항목을 수정하세요.", current.title);
  if (title === null) {
    return;
  }
  updateCollectionItem("safety", id, (item) => ({
    ...item,
    title: title.trim() || item.title,
  }));
}

function editProgressItem(id) {
  const current = state.progress.find((item) => item.id === id);
  if (!current) {
    return;
  }
  const title = prompt("공정명을 수정하세요.", current.title);
  if (title === null) {
    return;
  }
  const progress = prompt("진행률(0~100)을 입력하세요.", current.progress);
  if (progress === null) {
    return;
  }
  updateCollectionItem("progress", id, (item) => ({
    ...item,
    title: title.trim() || item.title,
    progress: clampProgress(progress),
  }));
}

function editNote(id) {
  const current = state.notes.find((item) => item.id === id);
  if (!current) {
    return;
  }
  const title = prompt("메모 제목을 수정하세요.", current.title);
  if (title === null) {
    return;
  }
  const content = prompt("메모 내용을 수정하세요.", current.content);
  if (content === null) {
    return;
  }
  updateCollectionItem("notes", id, (item) => ({
    ...item,
    title: title.trim() || item.title,
    content: content.trim() || item.content,
  }));
}

function loadCollection(key) {
  const saved = localStorage.getItem(STORAGE_KEYS[key]);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (error) {
      localStorage.removeItem(STORAGE_KEYS[key]);
    }
  }
  localStorage.setItem(STORAGE_KEYS[key], JSON.stringify(seedData[key]));
  return [...seedData[key]];
}

function emptyState(message, tag = "li") {
  return `<${tag} class="empty-state">${message}</${tag}>`;
}

function todayValue() {
  const now = new Date();
  const timezoneOffset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - timezoneOffset).toISOString().split("T")[0];
}

function formatDisplayDate(value) {
  return new Date(`${value}T00:00:00`).toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "short",
  });
}

function clampProgress(value) {
  return Math.min(100, Math.max(0, Number(value) || 0));
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
