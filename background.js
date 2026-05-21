const ALARM_NAME = "fast_refresh_alarm";

// Start refresh
async function start(minutes) {
    await chrome.storage.local.set({
        enabled: true,
        minutes: minutes
    });

    chrome.alarms.create(ALARM_NAME, {
        periodInMinutes: minutes
    });
}

// Stop refresh
async function stop() {
    await chrome.storage.local.set({ enabled: false });
    chrome.alarms.clear(ALARM_NAME);
}

// Alarm trigger
chrome.alarms.onAlarm.addListener(async (alarm) => {
    if (alarm.name !== ALARM_NAME) return;

    const { enabled } = await chrome.storage.local.get("enabled");
    if (!enabled) return;

    const tabs = await chrome.tabs.query({
        url: "https://fast.com/*"
    });

    if (tabs.length === 0) {
        // Optional: auto open if not found
        await chrome.tabs.create({
            url: "https://fast.com"
        });
        return;
    }

    for (const tab of tabs) {
        chrome.tabs.reload(tab.id);
    }
});

// Handle popup messages
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg.action === "start") {
        start(msg.minutes);
    }

    if (msg.action === "stop") {
        stop();
    }
});

// Restore state when extension reloads
chrome.runtime.onStartup.addListener(async () => {
    const data = await chrome.storage.local.get(["enabled", "minutes"]);

    if (data.enabled && data.minutes) {
        chrome.alarms.create(ALARM_NAME, {
            periodInMinutes: data.minutes
        });
    }
});