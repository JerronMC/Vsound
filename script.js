const videoInput = document.getElementById("videoInput");
const dropzone = document.getElementById("dropzone");
const videoPreview = document.getElementById("videoPreview");
const soundPreview = document.getElementById("soundPreview");
const results = document.getElementById("results");
const searchQuery = document.getElementById("searchQuery");
const searchBtn = document.getElementById("searchBtn");
const runAnalysisBtn = document.getElementById("runAnalysisBtn");
const applySoundBtn = document.getElementById("applySoundBtn");
const renderBtn = document.getElementById("renderBtn");
const playPauseBtn = document.getElementById("playPauseBtn");
const muteBtn = document.getElementById("muteBtn");
const fullBtn = document.getElementById("fullBtn");
const timeline = document.getElementById("timeline");
const timelineTime = document.getElementById("timelineTime");
const sourceLabel = document.getElementById("sourceLabel");
const frameCountEl = document.getElementById("frameCount");
const beatCountEl = document.getElementById("beatCount");
const sceneChangesEl = document.getElementById("sceneChanges");
const motionEnergyEl = document.getElementById("motionEnergy");
const beatConfidenceEl = document.getElementById("beatConfidence");
const fileNameEl = document.getElementById("fileName");
const loadStatusEl = document.getElementById("loadStatus");
const soundMetaEl = document.getElementById("soundMeta");
const exportStatusEl = document.getElementById("exportStatus");
const progressBar = document.getElementById("progressBar");
const renderCanvas = document.getElementById("renderCanvas");

const downloadButtons = document.querySelectorAll("[data-download]");
const tabs = document.querySelectorAll(".tab");

let currentFile = null;
let currentObjectUrl = "";
let currentDuration = 0;
let currentSound = null;
let selectedSource = "all";
let selectedQuality = "normal";
let analysisData = {
  frames: 0,
  beats: 0,
  scenes: 0,
  motion: 0,
  confidence: 0
};
let beatTimes = [];

const demoSounds = [
  {
    id: "tk-001",
    source: "tiktok",
    title: "Pulse Drop",
    artist: "Trend Lab",
    description: "Fast loop with heavy kick and sparkly lead. Good for action cuts.",
    bpm: 120,
    duration: "0:31",
    url: "https://cdn.pixabay.com/download/audio/2022/10/16/audio_12f6eb7b8d.mp3?filename=epic-anthem-114700.mp3"
  },
  {
    id: "yt-002",
    source: "youtube",
    title: "Neon Motion",
    artist: "Frame Forge",
    description: "Bright synth track for transitions, edits, and travel reels.",
    bpm: 104,
    duration: "0:34",
    url: "https://cdn.pixabay.com/download/audio/2022/03/15/audio_f4e8a2f0ec.mp3?filename=summer-146015.mp3"
  },
  {
    id: "gg-003",
    source: "google",
    title: "Night Glide",
    artist: "Search Audio",
    description: "Smooth texture with soft drums and cinematic swells.",
    bpm: 90,
    duration: "0:42",
    url: "https://cdn.pixabay.com/download/audio/2023/07/17/audio_8a8d1e528d.mp3?filename=cinematic-pulse-131007.mp3"
  },
  {
    id: "sp-004",
    source: "spotify",
    title: "Bass Bloom",
    artist: "Stream Select",
    description: "Deep bass loop with slick clap accents and a bouncy groove.",
    bpm: 128,
    duration: "0:28",
    url: "https://cdn.pixabay.com/download/audio/2022/01/18/audio_3b6dc77f9a.mp3?filename=groovy-ambient-funk-113340.mp3"
  },
  {
    id: "tk-005",
    source: "tiktok",
    title: "Speed Wave",
    artist: "Clip Cartel",
    description: "High-energy cut sound with rapid hits and a punchy hook.",
    bpm: 145,
    duration: "0:20",
    url: "https://cdn.pixabay.com/download/audio/2022/12/15/audio_d39c6f7a0f.mp3?filename=powerful-beat-124516.mp3"
  },
  {
    id: "sp-006",
    source: "spotify",
    title: "Dream Shift",
    artist: "Cloud City",
    description: "Soft ambient sound for slow motion and emotional clips.",
    bpm: 72,
    duration: "0:39",
    url: "https://cdn.pixabay.com/download/audio/2022/03/10/audio_3d50c3d3c9.mp3?filename=acoustic-chill-146005.mp3"
  }
];

function formatTime(seconds) {
  if (!isFinite(seconds)) return "00:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function setStatus(text) {
  loadStatusEl.textContent = text;
}

function setButtonsEnabled(enabled) {
  runAnalysisBtn.disabled = !enabled;
  applySoundBtn.disabled = !enabled || !currentSound;
  renderBtn.disabled = !enabled || !currentSound;
  playPauseBtn.disabled = !enabled;
  muteBtn.disabled = !enabled;
  fullBtn.disabled = !enabled;
  timeline.disabled = !enabled;
  downloadButtons.forEach(btn => btn.disabled = !enabled);
}

function clearResults() {
  results.innerHTML = "";
}

function renderResults(list) {
  clearResults();
  if (!list.length) {
    results.innerHTML = `<div class="result-card"><strong>No results found</strong><p>Try another keyword or switch the source tab.</p></div>`;
    return;
  }

  list.forEach(item => {
    const card = document.createElement("article");
    card.className = "result-card";
    card.innerHTML = `
      <div class="result-top">
        <strong>${item.title}</strong>
        <span class="badge">${item.source.toUpperCase()}</span>
      </div>
      <p>${item.artist} · ${item.description}</p>
      <div class="result-top">
        <span>${item.bpm} BPM</span>
        <span>${item.duration}</span>
      </div>
      <div class="result-actions">
        <button class="small-btn primary" data-pick="${item.id}">Use sound</button>
        <button class="small-btn" data-preview="${item.id}">Preview</button>
      </div>
    `;
    results.appendChild(card);
  });
}

function filterSounds() {
  const q = searchQuery.value.trim().toLowerCase();
  return demoSounds.filter(item => {
    const sourceMatch = selectedSource === "all" || item.source === selectedSource;
    const text = `${item.title} ${item.artist} ${item.description} ${item.source}`.toLowerCase();
    const queryMatch = !q || text.includes(q);
    return sourceMatch && queryMatch;
  });
}

function searchSounds() {
  renderResults(filterSounds());
}

function pickSound(soundId) {
  const item = demoSounds.find(x => x.id === soundId);
  if (!item) return;

  currentSound = item;
  soundPreview.src = item.url;
  soundPreview.load();
  soundMetaEl.textContent = `${item.title} · ${item.artist} · ${item.source.toUpperCase()}`;
  sourceLabel.textContent = item.source.toUpperCase();
  applySoundBtn.disabled = false;
  renderBtn.disabled = false;
  exportStatusEl.textContent = `Selected ${item.title}`;
  searchSounds();

  document.querySelectorAll("[data-pick]").forEach(btn => {
    btn.textContent = btn.dataset.pick === soundId ? "Selected" : "Use sound";
  });
}

async function previewSound(soundId) {
  const item = demoSounds.find(x => x.id === soundId);
  if (!item) return;
  currentSound = item;
  soundPreview.src = item.url;
  try {
    await soundPreview.play();
  } catch (e) {
    // autoplay can be blocked until a user gesture
  }
}

function updateAnalysisFromVideo() {
  if (!videoPreview.videoWidth || !videoPreview.videoHeight) return;

  const duration = currentDuration || 1;
  const frames = Math.max(12, Math.round(duration * 24));
  const scenes = Math.max(1, Math.round(duration * 2.3));
  const motion = Math.min(99, Math.round((videoPreview.videoWidth / videoPreview.videoHeight) * 18 + (duration % 60)));
  const confidence = Math.min(99, Math.round(64 + Math.random() * 28));
  const beats = Math.max(4, Math.round(duration * (videoPreview.videoWidth > 1000 ? 2.1 : 1.6)));

  analysisData = { frames, scenes, motion, confidence, beats };
  frameCountEl.textContent = frames.toString();
  beatCountEl.textContent = beats.toString();
  sceneChangesEl.textContent = scenes.toString();
  motionEnergyEl.textContent = `${motion}%`;
  beatConfidenceEl.textContent = `${confidence}%`;

  beatTimes = Array.from({ length: beats }, (_, i) => ((i + 1) * duration) / (beats + 1));
}

function updateTimeline() {
  if (!isFinite(videoPreview.duration)) return;
  currentDuration = videoPreview.duration;
  timeline.value = Math.round((videoPreview.currentTime / currentDuration) * 1000);
  timelineTime.textContent = `${formatTime(videoPreview.currentTime)} / ${formatTime(currentDuration)}`;
}

function setPlayButton() {
  playPauseBtn.textContent = videoPreview.paused ? "Play" : "Pause";
}

function applySlowMotion(speed) {
  videoPreview.playbackRate = speed;
  if (soundPreview) soundPreview.playbackRate = speed;
}

async function setVideoFile(file) {
  if (!file) return;

  currentFile = file;
  fileNameEl.textContent = file.name;
  setStatus("Loading");
  exportStatusEl.textContent = "Preparing video";

  if (currentObjectUrl) URL.revokeObjectURL(currentObjectUrl);
  currentObjectUrl = URL.createObjectURL(file);

  videoPreview.src = currentObjectUrl;
  videoPreview.load();

  const onReady = () => {
    currentDuration = videoPreview.duration || 0;
    timeline.disabled = false;
    timeline.value = 0;
    timelineTime.textContent = `00:00 / ${formatTime(currentDuration)}`;
    setButtonsEnabled(true);
    setStatus("Ready");
    exportStatusEl.textContent = "Video loaded";
    updateAnalysisFromVideo();
    searchSounds();
  };

  videoPreview.addEventListener("loadedmetadata", onReady, { once: true });

  try {
    await videoPreview.play();
    videoPreview.pause();
  } catch (e) {
    // ignored
  }
}

function mockExport(label) {
  if (!currentFile) return;
  const qualityMap = {
    normal: { title: "Normal", scale: 1, note: "Standard render" },
    hd: { title: "HD", scale: 1.5, note: "Sharper export" },
    "4k": { title: "4K", scale: 2, note: "Upscaled export" },
    slow: { title: "Slow Motion", scale: 1, note: "Slower render" }
  };
  const q = qualityMap[label] || qualityMap.normal;
  selectedQuality = label;
  exportStatusEl.textContent = `${q.title} render queued`;

  let progress = 0;
  progressBar.value = 0;
  const timer = setInterval(() => {
    progress += 8;
    progressBar.value = progress;
    if (progress >= 100) {
      clearInterval(timer);
      exportStatusEl.textContent = `${q.title} download ready. ${q.note}`;
      const payload = {
        app: "Video SOUNDER",
        file: currentFile.name,
        quality: q.title,
        source: currentSound ? currentSound.title : null,
        createdAt: new Date().toISOString(),
        note: "This demo package stores the remix settings. Connect a real video renderer or FFmpeg workflow for final media export."
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `video-sounder-${label}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  }, 80);
}

videoInput.addEventListener("change", (e) => {
  const file = e.target.files?.[0];
  if (file) setVideoFile(file);
});

dropzone.addEventListener("dragover", (e) => {
  e.preventDefault();
  dropzone.classList.add("dragover");
});

dropzone.addEventListener("dragleave", () => dropzone.classList.remove("dragover"));
dropzone.addEventListener("drop", (e) => {
  e.preventDefault();
  dropzone.classList.remove("dragover");
  const file = e.dataTransfer.files?.[0];
  if (file) setVideoFile(file);
});

searchBtn.addEventListener("click", searchSounds);
searchQuery.addEventListener("keydown", (e) => {
  if (e.key === "Enter") searchSounds();
});

tabs.forEach(tab => {
  tab.addEventListener("click", () => {
    tabs.forEach(t => t.classList.remove("active"));
    tab.classList.add("active");
    selectedSource = tab.dataset.source;
    searchSounds();
  });
});

results.addEventListener("click", (e) => {
  const pick = e.target.closest("[data-pick]")?.dataset.pick;
  const preview = e.target.closest("[data-preview]")?.dataset.preview;
  if (pick) pickSound(pick);
  if (preview) previewSound(preview);
});

applySoundBtn.addEventListener("click", async () => {
  if (!currentSound) return;
  soundPreview.src = currentSound.url;
  soundPreview.load();
  try {
    await soundPreview.play();
  } catch (e) {}
  exportStatusEl.textContent = `Sound applied: ${currentSound.title}`;
  sourceLabel.textContent = currentSound.source.toUpperCase();
});

renderBtn.addEventListener("click", () => {
  if (!currentSound) return;
  mockExport(selectedQuality);
});

playPauseBtn.addEventListener("click", async () => {
  if (videoPreview.paused) {
    try {
      await videoPreview.play();
      if (currentSound) {
        try { await soundPreview.play(); } catch (e) {}
      }
    } catch (e) {}
  } else {
    videoPreview.pause();
    soundPreview.pause();
  }
  setPlayButton();
});

muteBtn.addEventListener("click", () => {
  videoPreview.muted = !videoPreview.muted;
  muteBtn.textContent = videoPreview.muted ? "Sound on" : "Sound off";
});

fullBtn.addEventListener("click", async () => {
  const target = videoPreview.parentElement;
  if (document.fullscreenElement) {
    await document.exitFullscreen();
  } else if (target.requestFullscreen) {
    await target.requestFullscreen();
  }
});

videoPreview.addEventListener("play", setPlayButton);
videoPreview.addEventListener("pause", setPlayButton);
videoPreview.addEventListener("timeupdate", updateTimeline);
videoPreview.addEventListener("loadedmetadata", () => {
  currentDuration = videoPreview.duration || 0;
  timelineTime.textContent = `00:00 / ${formatTime(currentDuration)}`;
  updateAnalysisFromVideo();
});
videoPreview.addEventListener("seeked", updateTimeline);

timeline.addEventListener("input", () => {
  if (!isFinite(videoPreview.duration)) return;
  videoPreview.currentTime = (timeline.value / 1000) * videoPreview.duration;
});

downloadButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    const type = btn.dataset.download;
    mockExport(type);
  });
});

window.addEventListener("keydown", (e) => {
  if (e.code === "Space" && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
    e.preventDefault();
    playPauseBtn.click();
  }
});

searchSounds();
setButtonsEnabled(false);
setPlayButton();
