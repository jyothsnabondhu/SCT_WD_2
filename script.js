// ==========================
// ELEMENTS
// ==========================

const display = document.getElementById("display");
const statusText = document.getElementById("status");

const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const resetBtn = document.getElementById("resetBtn");

const stopwatchTab = document.getElementById("stopwatchTab");
const countdownTab = document.getElementById("countdownTab");

const lapList = document.getElementById("lapList");

const fastest = document.getElementById("fastest");
const slowest = document.getElementById("slowest");
const average = document.getElementById("average");
const totalLaps = document.getElementById("totalLaps");

const themes = document.querySelectorAll(".theme");

const themeBtn = document.getElementById("themeBtn");

// ✅ FIX 1: MISSING LAP BUTTON (IMPORTANT - WAS BREAKING YOUR CODE)
const lapBtn = document.getElementById("lapBtn");

// ==========================
// VARIABLES
// ==========================

let startTime = 0;
let elapsedTime = 0;
let timer = null;
let running = false;

let mode = "stopwatch";

let countdownTime = 60000;
let countdownRemaining = countdownTime;

let laps = [];

// ==========================
// FORMAT FUNCTION
// ==========================

function format(ms) {

    let hours = Math.floor(ms / 3600000);
    let minutes = Math.floor(ms / 60000) % 60;
    let seconds = Math.floor(ms / 1000) % 60;
    let milliseconds = Math.floor((ms % 1000) / 10);

    return (
        String(hours).padStart(2, "0") + ":" +
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0") + "." +
        String(milliseconds).padStart(2, "0")
    );
}

// ==========================
// STOPWATCH UPDATE
// ==========================

function updateStopwatch() {
    let current = Date.now() - startTime;
    display.textContent = format(current);
}

// ==========================
// COUNTDOWN UPDATE
// ==========================

function updateCountdown() {

    countdownRemaining -= 20;

    if (countdownRemaining <= 0) {
        clearInterval(timer);
        running = false;
        countdownRemaining = 0;

        display.textContent = "00:00:00.00";
        statusText.textContent = "Finished";
        return;
    }

    display.textContent = format(countdownRemaining);
}

// ==========================
// START
// ==========================

startBtn.addEventListener("click", () => {

    if (running) return;

    startTime = Date.now() - elapsedTime;

    if (mode === "stopwatch") {
        timer = setInterval(updateStopwatch, 20);
    } else {
        timer = setInterval(updateCountdown, 20);
    }

    running = true;
    statusText.textContent = "Running...";
});

// ==========================
// PAUSE
// ==========================

pauseBtn.addEventListener("click", () => {

    if (!running) return;

    clearInterval(timer);

    if (mode === "stopwatch") {
        elapsedTime = Date.now() - startTime;
    }

    running = false;
    statusText.textContent = "Paused";
});

// ==========================
// RESET
// ==========================

resetBtn.addEventListener("click", () => {

    clearInterval(timer);

    running = false;
    startTime = 0;
    elapsedTime = 0;

    laps = [];

    if (mode === "stopwatch") {
        display.textContent = "00:00:00.00";
    } else {
        countdownRemaining = countdownTime;
        display.textContent = "00:01:00.00";
    }

    statusText.textContent = "Ready to Start";

    lapList.innerHTML =
        '<li class="empty">No lap times recorded yet</li>';

    fastest.textContent = "--";
    slowest.textContent = "--";
    average.textContent = "--";
    totalLaps.textContent = "0";
});

// ==========================
// LAP
// ==========================

lapBtn.addEventListener("click", () => {

    if (!running || mode === "countdown") return;

    let current = Date.now() - startTime + elapsedTime;

    laps.push(current);

    if (laps.length === 1) {
        lapList.innerHTML = "";
    }

    let li = document.createElement("li");

    li.innerHTML = `
        <span>Lap ${laps.length}</span>
        <span>${format(current)}</span>
    `;

    lapList.prepend(li);

    updateAnalytics();
});

// ==========================
// ANALYTICS
// ==========================

function updateAnalytics() {

    totalLaps.textContent = laps.length;

    if (laps.length === 0) return;

    let fast = Math.min(...laps);
    let slow = Math.max(...laps);

    let sum = laps.reduce((a, b) => a + b, 0);
    let avg = sum / laps.length;

    fastest.textContent = format(fast);
    slowest.textContent = format(slow);
    average.textContent = format(avg);
}

// ==========================
// TAB SWITCH
// ==========================

stopwatchTab.addEventListener("click", () => {

    mode = "stopwatch";

    stopwatchTab.classList.add("active");
    countdownTab.classList.remove("active");

    clearInterval(timer);
    running = false;
    elapsedTime = 0;

    display.textContent = "00:00:00.00";
    statusText.textContent = "Ready to Start";
});

countdownTab.addEventListener("click", () => {

    mode = "countdown";

    countdownTab.classList.add("active");
    stopwatchTab.classList.remove("active");

    clearInterval(timer);
    running = false;

    countdownRemaining = countdownTime;

    display.textContent = "00:01:00.00";
    statusText.textContent = "Ready to Start";
});

// ==========================
// THEMES
// ==========================

themes.forEach(theme => {

    theme.addEventListener("click", () => {

        themes.forEach(t => t.classList.remove("active-theme"));
        theme.classList.add("active-theme");

        document.documentElement.style.setProperty(
            "--primary",
            theme.dataset.color
        );
    });
});

// ==========================
// KEYBOARD SHORTCUTS
// ==========================

document.addEventListener("keydown", e => {

    if (e.code === "Space") {
        e.preventDefault();
        running ? pauseBtn.click() : startBtn.click();
    }

    if (e.key.toLowerCase() === "l") lapBtn.click();
    if (e.key.toLowerCase() === "r") resetBtn.click();
});

// ==========================
// 🌙 LIGHT MODE BUTTON (FIXED)
// ==========================

themeBtn.addEventListener("click", () => {

    document.body.classList.toggle("light");

    themeBtn.textContent =
        document.body.classList.contains("light")
            ? "☀️"
            : "🌙";
});