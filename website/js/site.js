const headerNav = document.getElementById("site-nav");
const navToggle = document.querySelector(".nav-toggle");
const video = document.getElementById("film-video");
const player = document.getElementById("player");
const playOverlay = document.getElementById("play-overlay");
const playBtn = document.getElementById("play-btn");
const muteBtn = document.getElementById("mute-btn");
const seek = document.getElementById("seek");

function syncPlayState() {
  const playing = !video.paused && !video.ended;
  player.classList.toggle("is-playing", playing);
  playBtn.textContent = playing ? "暫停" : "播放";
  playOverlay.setAttribute("aria-label", playing ? "暫停介紹" : "播放介紹");
}

function syncSeek() {
  const duration = video.duration || 40;
  seek.max = String(duration);
  seek.value = String(video.currentTime || 0);
}

async function togglePlay() {
  if (video.paused || video.ended) {
    await video.play();
  } else {
    video.pause();
  }
  syncPlayState();
}

navToggle.addEventListener("click", () => {
  const open = headerNav.classList.toggle("is-open");
  navToggle.setAttribute("aria-expanded", String(open));
});

headerNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    headerNav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
  });
});

playOverlay.addEventListener("click", togglePlay);
playBtn.addEventListener("click", togglePlay);
video.addEventListener("click", togglePlay);
video.addEventListener("play", syncPlayState);
video.addEventListener("pause", syncPlayState);
video.addEventListener("ended", syncPlayState);
video.addEventListener("timeupdate", syncSeek);
video.addEventListener("loadedmetadata", syncSeek);

muteBtn.addEventListener("click", () => {
  video.muted = !video.muted;
  muteBtn.textContent = video.muted ? "靜音" : "聲音";
  muteBtn.setAttribute("aria-pressed", String(video.muted));
});

seek.addEventListener("input", () => {
  video.currentTime = Number(seek.value);
  syncSeek();
});

document.addEventListener("keydown", (event) => {
  if (event.code !== "Space") return;
  const tag = document.activeElement && document.activeElement.tagName;
  if (tag === "INPUT" || tag === "BUTTON" || tag === "TEXTAREA") return;
  const film = document.getElementById("film");
  const rect = film.getBoundingClientRect();
  if (rect.top < window.innerHeight && rect.bottom > 0) {
    event.preventDefault();
    togglePlay();
  }
});

syncPlayState();
syncSeek();
