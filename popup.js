const input = document.getElementById("minutes");
const status = document.getElementById("status");

// Load saved state
chrome.storage.local.get(["enabled", "minutes"], (data) => {
    if (data.minutes) input.value = data.minutes;

    if (data.enabled) {
        status.textContent = `Running every ${data.minutes} min`;
    } else {
        status.textContent = "Stopped";
    }
});

// Start
document.getElementById("start").onclick = () => {
    const minutes = parseFloat(input.value);

    if (!minutes || minutes <= 0) {
        status.textContent = "Invalid value";
        return;
    }

    chrome.runtime.sendMessage({
        action: "start",
        minutes: minutes
    });

    status.textContent = `Running every ${minutes} min`;
};

// Stop
document.getElementById("stop").onclick = () => {
    chrome.runtime.sendMessage({ action: "stop" });
    status.textContent = "Stopped";
};