let lastSent = 0;

const reportActivity = () => {
    console.log("[content] activity");

    const now = Date.now();

    if (now - lastSent < 1000) return;
    lastSent = now;

    try {
        chrome.runtime.sendMessage(
            {type: "activity", time: now},
            () => {
                if (chrome.runtime.lastError) {
                    console.log("[content] sendMessage error:", chrome.runtime.lastError.message);
                } else {
                    console.log("[content] message sent");
                }
            }
        );
    } catch (e) {
        console.log("[content] exception:", e.message);
    }
};

["mousemove", "keydown", "click", "scroll"].forEach(event => 
    window.addEventListener(event, reportActivity, {passive: true})
);