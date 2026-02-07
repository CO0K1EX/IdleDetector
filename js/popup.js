const dot = document.getElementById("dot");
const text = document.getElementById("text");
const timerEl = document.getElementById("timer");

let nextNotificationAt = null;
let status = "active";
let timerStart = null;
let intervalMinutes = 0.2; // default 5

const LABELS = {
  active: "Активно",
  waiting: "Ожидание",
  notified: "Оповещено"
};

// init
chrome.storage.sync.get(
  { intervalMinutes: 5 },
  data => intervalMinutes = data.intervalMinutes
);

chrome.storage.local.get(
  { status: "active", timerStart: null },
  data => {
    status = data.status;
    timerStart = data.timerStart;
    nextNotificationAt = data.nextNotificationAt;
    render();
  }
);

// слушаем изменения
chrome.storage.onChanged.addListener((changes) => {
  if (changes.status) status = changes.status.newValue;
  if (changes.timerStart) timerStart = changes.timerStart.newValue;
  if (changes.nextNotificationAt) nextNotificationAt = changes.nextNotificationAt.newValue;
  render();
});

function render() {
  dot.className = `dot ${status}`;
  text.textContent = LABELS[status];

  if (status !== "waiting" || !timerStart) {
    timerEl.textContent = "—";
    return;
  }

  const remaining = nextNotificationAt ? Math.max(0, nextNotificationAt - Date.now()) : null;

  if (!nextNotificationAt) {
    timerEl.textContent = "—";
    return;
  }

  if (remaining < 15000) {
    timerEl.style.color = "#ef4444";
  } else if (remaining < 30000) {
    timerEl.style.color = "#f59e0b";
  } else {
    timerEl.style.color = "var(--text)";
  }

  const m = Math.floor(remaining / 60000);
  const s = Math.floor((remaining % 60000) / 1000);

  timerEl.textContent = `${m} мин ${s.toString().padStart(2, "0")} сек`;

  timerEl.classList.remove("tick");
  void timerEl.offsetWidth;
  timerEl.classList.add("tick");
}

// локальный тик для обновления UI
setInterval(render, 1000);
