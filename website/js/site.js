const openedWithHash = Boolean(location.hash);
let userHasInteracted = false;

function blurOffscreenFocus() {
  if (openedWithHash || userHasInteracted || location.hash) return;
  const el = document.activeElement;
  if (!el || el === document.body || el === document.documentElement) return;
  if (typeof el.getBoundingClientRect !== "function" || typeof el.blur !== "function") return;
  if (el.getBoundingClientRect().top > window.innerHeight * 0.85) el.blur();
}

function pinToTopIfNeeded() {
  if (openedWithHash || userHasInteracted || location.hash) return;
  blurOffscreenFocus();
  if (window.scrollY !== 0 || window.scrollX !== 0) {
    const root = document.documentElement;
    const previous = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    window.scrollTo(0, 0);
    root.style.scrollBehavior = previous;
  }
}

function markUserInteraction() {
  userHasInteracted = true;
}

["touchstart", "pointerdown", "wheel", "keydown"].forEach((type) => {
  window.addEventListener(type, markUserInteraction, { passive: true, once: true });
});

window.addEventListener("scroll", pinToTopIfNeeded, { passive: true });
window.addEventListener("pageshow", (event) => {
  if (!event.persisted) pinToTopIfNeeded();
});
window.addEventListener("load", () => {
  pinToTopIfNeeded();
  requestAnimationFrame(pinToTopIfNeeded);
  window.setTimeout(pinToTopIfNeeded, 80);
  window.setTimeout(pinToTopIfNeeded, 320);
  window.setTimeout(pinToTopIfNeeded, 800);
  document.documentElement.classList.add("is-ready");
});

document.addEventListener("focusin", (event) => {
  if (openedWithHash || userHasInteracted || location.hash) return;
  const el = event.target;
  if (!(el instanceof HTMLElement) || el === document.body) return;
  if (el.getBoundingClientRect().top > window.innerHeight * 0.85) {
    el.blur();
    pinToTopIfNeeded();
  }
});

pinToTopIfNeeded();

const header = document.querySelector(".site-header");
const headerNav = document.getElementById("site-nav");
const navToggle = document.querySelector(".nav-toggle");
const video = document.getElementById("film-video");
const heroVideo = document.getElementById("hero-video");
const player = document.getElementById("player");
const playOverlay = document.getElementById("play-overlay");
const playBtn = document.getElementById("play-btn");
const muteBtn = document.getElementById("mute-btn");
const seek = document.getElementById("seek");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const ambient = document.querySelector(".ambient");
const progressBar = document.querySelector(".scroll-progress");
const hero = document.querySelector(".hero");
const parallaxTargets = document.querySelectorAll(".story-visual, .close");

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

function syncHeader() {
  header.classList.toggle("is-scrolled", window.scrollY > 12);
}

const sectionIds = ["house", "scent", "film", "notes", "object"];
const navLinks = [...headerNav.querySelectorAll("a")];

function syncActiveNav() {
  const mark = window.scrollY + 120;
  let current = "";
  sectionIds.forEach((id) => {
    const section = document.getElementById(id);
    if (section && section.offsetTop <= mark) current = id;
  });
  navLinks.forEach((link) => {
    link.classList.toggle("is-active", link.getAttribute("href") === `#${current}`);
  });
}

function syncProgress() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const ratio = max > 0 ? window.scrollY / max : 0;
  progressBar.style.setProperty("--progress", `${Math.min(100, Math.max(0, ratio * 100)).toFixed(2)}%`);
}

function syncParallax() {
  if (reduceMotion) return;
  parallaxTargets.forEach((el) => {
    const rect = el.getBoundingClientRect();
    const mid = rect.top + rect.height / 2 - window.innerHeight / 2;
    el.style.setProperty("--shift", `${(mid * -0.045).toFixed(1)}px`);
  });
}

window.addEventListener("scroll", () => {
  syncHeader();
  syncActiveNav();
  syncProgress();
  syncParallax();
}, { passive: true });

if (!reduceMotion && ambient) {
  let pointerX = window.innerWidth * 0.62;
  let pointerY = window.innerHeight * 0.28;
  let pointerTick = false;

  const applyPointer = () => {
    const x = (pointerX / window.innerWidth) * 100;
    const y = (pointerY / window.innerHeight) * 100;
    ambient.style.setProperty("--sx", `${x}%`);
    ambient.style.setProperty("--sy", `${y}%`);
    document.documentElement.style.setProperty("--sx", `${x}%`);
    document.documentElement.style.setProperty("--sy", `${y}%`);
    if (hero) {
      hero.style.setProperty("--hx", `${x}%`);
      hero.style.setProperty("--hy", `${y}%`);
      hero.style.setProperty("--px", `${((pointerX / window.innerWidth) - 0.5) * -18}px`);
      hero.style.setProperty("--py", `${((pointerY / window.innerHeight) - 0.5) * -12}px`);
    }
    pointerTick = false;
  };

  window.addEventListener("pointermove", (event) => {
    pointerX = event.clientX;
    pointerY = event.clientY;
    if (!pointerTick) {
      pointerTick = true;
      window.requestAnimationFrame(applyPointer);
    }
  }, { passive: true });
}

const revealTargets = document.querySelectorAll(".story, .promises, .scent, .film, .notes, .object, .close, .rail");
revealTargets.forEach((el) => el.classList.add("reveal"));

if (reduceMotion) {
  revealTargets.forEach((el) => el.classList.add("is-in"));
} else {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-in");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.05, rootMargin: "0px 0px -4% 0px" });
  revealTargets.forEach((el) => observer.observe(el));
}

function syncHeroVideo() {
  if (!heroVideo) return;
  heroVideo.muted = true;
  heroVideo.defaultMuted = true;
  if (reduceMotion) {
    heroVideo.pause();
    heroVideo.removeAttribute("autoplay");
    return;
  }
  const heroVisible = hero && hero.getBoundingClientRect().bottom > 0;
  if (heroVisible) {
    if (heroVideo.paused) heroVideo.play().catch(() => {});
  } else if (!heroVideo.paused) {
    heroVideo.pause();
  }
}

if (heroVideo) {
  heroVideo.muted = true;
  heroVideo.setAttribute("muted", "");
  heroVideo.addEventListener("playing", pinToTopIfNeeded);
  syncHeroVideo();
  window.addEventListener("scroll", syncHeroVideo, { passive: true });
}

syncPlayState();
syncSeek();
syncHeader();
syncActiveNav();
syncProgress();
syncParallax();
window.addEventListener("resize", syncParallax, { passive: true });
