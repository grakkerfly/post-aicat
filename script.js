function configureLinks() {
    return {
        twitter: "https://x.com/postAICAT",
        pump: "https://pump.fun/",
        lore: "https://x.com/eastdakota/status/2128329678633287903"
    };
}

const links = configureLinks();

for (const anchor of document.querySelectorAll("[data-link]")) {
    anchor.href = links[anchor.dataset.link];
}

const backgroundVideo = document.getElementById("background-video");
const gallery = document.getElementById("gallery");
const galleryVideo = document.getElementById("gallery-video");
const galleryImage = document.getElementById("gallery-image");
const soundButton = document.getElementById("sound-toggle");
const effectsButton = document.getElementById("effects-toggle");
const pauseButton = document.getElementById("video-toggle");
const errorLayer = document.getElementById("error-layer");
const media = [
    { name: "0.PNG", type: "image", src: "assets/0.PNG" },
    { name: "1.mp4", type: "video", src: "assets/1.mp4" },
    { name: "1.PNG", type: "image", src: "assets/1.PNG" },
    { name: "2.PNG", type: "image", src: "assets/2.PNG" },
    { name: "3.PNG", type: "image", src: "assets/3.PNG" },
    { name: "4.PNG", type: "image", src: "assets/4.PNG" },
    { name: "5.PNG", type: "image", src: "assets/5.PNG" }
];
let mediaIndex = 1;
let soundEnabled = false;
let backgroundPaused = false;
let effectsEnabled = !matchMedia("(prefers-reduced-motion: reduce)").matches;
let errorTimer;
let glitchTimeout;

function playBackground() {
    if (!backgroundPaused) {
        backgroundVideo.play().catch(() => {});
    }
}

playBackground();
document.addEventListener("pointerdown", playBackground, { once: true });

function syncBackgroundSound() {
    backgroundVideo.muted = !soundEnabled;
}

soundButton.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    syncBackgroundSound();
    soundButton.textContent = `sound: ${soundEnabled ? "on" : "off"}`;
    soundButton.setAttribute("aria-pressed", String(soundEnabled));
});

pauseButton.addEventListener("click", () => {
    backgroundPaused = !backgroundPaused;

    if (backgroundPaused) {
        backgroundVideo.pause();
    } else {
        playBackground();
    }

    pauseButton.textContent = backgroundPaused ? "play bg" : "pause bg";
    pauseButton.setAttribute("aria-pressed", String(backgroundPaused));
});

function showMedia(index) {
    mediaIndex = (index + media.length) % media.length;
    const item = media[mediaIndex];
    const isVideo = item.type === "video";

    galleryVideo.pause();
    galleryVideo.hidden = !isVideo;
    galleryImage.hidden = isVideo;
    document.getElementById("media-name").textContent = item.name;
    document.getElementById("media-counter").textContent = `${mediaIndex + 1} / ${media.length}`;

    if (isVideo) {
        galleryVideo.play().catch(() => {});
    } else {
        galleryImage.src = item.src;
        galleryImage.alt = `post-AI cat — ${item.name}`;
    }
}

document.getElementById("previous-media").addEventListener("click", () => showMedia(mediaIndex - 1));
document.getElementById("next-media").addEventListener("click", () => showMedia(mediaIndex + 1));

document.addEventListener("keydown", event => {
    if (event.altKey || event.ctrlKey || event.metaKey || /INPUT|TEXTAREA|SELECT/.test(event.target.tagName)) {
        return;
    }

    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        showMedia(mediaIndex + (event.key === "ArrowLeft" ? -1 : 1));
    }
});

galleryVideo.addEventListener("volumechange", () => {
    if (!galleryVideo.muted && galleryVideo.volume > 0) {
        soundEnabled = false;
        syncBackgroundSound();
        soundButton.textContent = "sound: off";
        soundButton.setAttribute("aria-pressed", "false");
    }
});

showMedia(1);

const errors = [
    ["cat.exe", "The operation completed incorrectly."],
    ["Windows", "cat.exe is still running."],
    ["cat.exe", "No error found."],
    ["System Properties", "AI version: post"],
    ["cat.exe", "meow"]
];

function createError() {
    if (!effectsEnabled || document.hidden) {
        return;
    }

    while (errorLayer.children.length >= 2) {
        errorLayer.firstElementChild.remove();
    }

    const [title, message] = errors[Math.floor(Math.random() * errors.length)];
    const popup = document.createElement("div");
    const titlebar = document.createElement("div");
    const caption = document.createElement("span");
    const close = document.createElement("button");
    const body = document.createElement("div");
    const icon = document.createElement("span");
    const text = document.createElement("span");
    const ok = document.createElement("button");

    popup.className = "error-window";
    popup.style.left = `${8 + Math.random() * Math.max(0, innerWidth - 255)}px`;
    popup.style.top = `${85 + Math.random() * Math.max(0, innerHeight * 0.35 - 150)}px`;
    titlebar.className = "error-title";
    caption.textContent = title;
    close.textContent = "×";
    close.setAttribute("aria-label", "Close error");
    body.className = "error-body";
    icon.className = "error-icon";
    icon.textContent = "×";
    text.textContent = message;
    ok.className = "error-ok";
    ok.textContent = "OK";
    close.addEventListener("click", () => popup.remove());
    ok.addEventListener("click", () => popup.remove());
    titlebar.append(caption, close);
    body.append(icon, text);
    popup.append(titlebar, body, ok);
    errorLayer.append(popup);
    setTimeout(() => popup.remove(), 3400);
    clearTimeout(glitchTimeout);
    document.body.classList.add("glitching");
    glitchTimeout = setTimeout(() => document.body.classList.remove("glitching"), 150);
}

function scheduleError() {
    clearTimeout(errorTimer);

    if (effectsEnabled) {
        errorTimer = setTimeout(() => {
            createError();
            scheduleError();
        }, 4000 + Math.random() * 6500);
    }
}

function updateEffects() {
    effectsButton.textContent = `errors: ${effectsEnabled ? "on" : "off"}`;
    effectsButton.setAttribute("aria-pressed", String(effectsEnabled));
}

effectsButton.addEventListener("click", () => {
    effectsEnabled = !effectsEnabled;
    errorLayer.replaceChildren();
    document.body.classList.remove("glitching");
    updateEffects();
    scheduleError();
});

updateEffects();
scheduleError();
