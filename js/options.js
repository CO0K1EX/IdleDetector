const input = document.getElementById("interval");
const saveBtn = document.getElementById("save");
const status = document.getElementById("status");

chrome.storage.sync.get(
    {intervalMinutes: 5},
    data => input.value = data.intervalMinutes
);

saveBtn.addEventListener("click", () => {
    const value = Number(input.value);
    if (value > 0) {
        chrome.storage.sync.set({intervalMinutes: value}, () => {
            status.textContent = "Сохранено";
            status.classList.add("show");
            setTimeout(() => status.classList.remove("show"), 1500);
        });
    }
});