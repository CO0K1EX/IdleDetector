chrome.idle.setDetectionInterval(15);

chrome.alarms.clearAll(() => {
  chrome.alarms.create("check", { periodInMinutes: 0.1 }); // default 1
});

let nextNotificationAt = null;
let intervalMinutes = 0.2; // default 5
let status = "active";
let timerStart = null;

// загрузка настроек
chrome.storage.sync.get(
  { intervalMinutes: 5 },
  data => intervalMinutes = data.intervalMinutes
);

// init при reload / install
chrome.runtime.onInstalled.addListener(() => {
  resetState("active");
});

// реагируем на активность системы
chrome.idle.onStateChanged.addListener((state) => {
  if (state === "active") {
    stopTimer();
    setStatus("active");
  }

  if (state === "idle") {
    startTimer();
    setStatus("waiting");
  }
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name !== "check") return;
  if (!timerStart) return;
  if (!nextNotificationAt) return;

  console.log("[alarm fired]", nextNotificationAt);

  if (Date.now() >= nextNotificationAt) {
    notify();
  }
});

/* ===== helpers ===== */

function startTimer() {
  timerStart = Date.now();
  nextNotificationAt = timerStart + intervalMinutes * 60 * 1000;
  chrome.storage.local.set({ timerStart, nextNotificationAt });
}

function stopTimer() {
  timerStart = null;
  chrome.storage.local.set({ timerStart: null });
}

function setStatus(value) {
  status = value;
  chrome.storage.local.set({ status });
}

function resetState(newStatus) {
  status = newStatus;
  timerStart = null;
  nextNotificationAt = null;
  chrome.storage.local.set({
    status,
    timerStart: null,
    nextNotificationAt: null
  });
}

function notify() {
  console.log("[notify]");

  chrome.notifications.create("idle-warning", {
    type: "basic",
    iconUrl: chrome.runtime.getURL("assets/icons/100.png"),
    title: "Ты неактивен",
    message: `Прошло ${intervalMinutes} минут без активности`
  });

  resetState("notified");
}
