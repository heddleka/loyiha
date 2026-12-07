const FRAME_COUNT = 300;
const TIMELINE_DURATION = 40000;
const FRAME_DIRECTORY = "frames";
const SLIDE_FILES = [
  "image.png",
  "image copy.png",
  "image copy 2.png",
  "image copy 3.png",
  "image copy 4.png",
  "image copy 5.png",
  "image copy 6.png",
  "image copy 7.png",
  "image copy 8.png",
  "image copy 9.png",
  "image copy 10.png",
];
const TABLE_FILES = [
  "01_hafta_kunlari_dars_turlari.sql",
  "02_birinchi_kurs_kunduzgi_guruhlar.sql",
  "03_matematika_va_yuqori_kreditli_fanlar.sql",
  "04_telefonsiz_va_assistent_oqituvchilar.sql",
  "05_proyektorli_kompyuter_xonalari.sql",
  "06_dushanba_seshanba_amaliy_darslar.sql",
  "07_fakultetlar_talabalar_statistikasi.sql",
  "08_kunlik_dars_yuklamasi.sql",
  "09_auditoriya_turlari_sigimi.sql",
  "10_toliq_umumiy_dars_jadvali.sql",
  "11_auditoriyalar_bandlik_hisoboti.sql",
];

const canvas = document.getElementById("frameCanvas");
const context = canvas.getContext("2d", { alpha: false });
const scrollStage = document.getElementById("timeline");
const progressBar = document.getElementById("progressBar");
const frameNumber = document.getElementById("frameNumber");
const scrollHint = document.getElementById("scrollHint");
const hero = document.querySelector(".hero");
const heroImage = document.querySelector(".hero-image");
const heroCodeButton = document.getElementById("openCode");
const heroScrollLink = document.querySelector(".hero-scroll");
const loaderOverlay = document.getElementById("loaderOverlay");
const loadPercent = document.getElementById("loadPercent");
const loaderFill = document.getElementById("loaderFill");
const loaderTrack = document.getElementById("loaderTrack");
const loaderEmblem = document.querySelector(".loader-emblem");
const loaderNote = document.getElementById("loaderNote");
const frameImages = new Array(FRAME_COUNT);
const slideImage = document.getElementById("slideImage");
const slideStage = document.getElementById("slideStage");
const slideFrame = document.getElementById("slideFrame");
const slideSpark = document.getElementById("slideSpark");
const tableList = document.getElementById("tableList");
const modal = document.getElementById("codeModal");
const backButton = document.getElementById("backButton");
const fileNameLabel = document.getElementById("fileName");
const codeContent = document.getElementById("codeContent");
const codeScroll = document.getElementById("codeScroll");
const lineCount = document.getElementById("lineCount");
const copyButton = document.getElementById("copyCode");
const copyLabel = document.getElementById("copyLabel");
const views = [...document.querySelectorAll("[data-view]")];
const sqlCache = new Map();
const slidePaths = SLIDE_FILES.map((name) => `slayt/${encodeURI(name)}`);

let loadedAssetCount = 0;
let failedAssetCount = 0;
let timelineProgress = 0;
let lastFrameIndex = -1;
let lastSlideIndex = -1;
let renderScheduled = false;
let viewStack = [];
let sqlRequestId = 0;

function positionHeroControls() {
  if (!heroImage.complete || !heroImage.naturalWidth) return;

  const width = hero.clientWidth;
  const height = hero.clientHeight;
  const scale = Math.min(width / heroImage.naturalWidth, height / heroImage.naturalHeight);
  const artworkWidth = heroImage.naturalWidth * scale;
  const artworkHeight = heroImage.naturalHeight * scale;
  const artworkLeft = (width - artworkWidth) / 2;
  const artworkTop = (height - artworkHeight) / 2;

  heroCodeButton.style.left = `${artworkLeft + artworkWidth * 0.819}px`;
  heroCodeButton.style.top = `${artworkTop + artworkHeight * 0.031}px`;
  heroCodeButton.style.width = `${artworkWidth * 0.167}px`;
  heroCodeButton.style.height = `${artworkHeight * 0.07}px`;
  heroScrollLink.style.left = `${artworkLeft + artworkWidth * 0.37}px`;
  heroScrollLink.style.top = `${artworkTop + artworkHeight * 0.925}px`;
  heroScrollLink.style.width = `${artworkWidth * 0.26}px`;
  heroScrollLink.style.height = `${artworkHeight * 0.06}px`;
}

function getFramePath(index) {
  return `${FRAME_DIRECTORY}/frame_${String(index + 1).padStart(3, "0")}.webp`;
}

function renderLoadProgress() {
  const totalAssets = FRAME_COUNT + slidePaths.length;
  const percentage = Math.round((loadedAssetCount / totalAssets) * 100);
  const angle = `${percentage * 3.6}deg`;

  loadPercent.textContent = `${percentage}%`;
  loaderFill.style.width = `${percentage}%`;
  loaderTrack.setAttribute("aria-valuenow", String(percentage));
  loaderEmblem.style.setProperty("--load-angle", angle);
  loaderNote.textContent = `${loadedAssetCount} / ${totalAssets} fayl`;
}

function loadImage(path) {
  return new Promise((resolve) => {
    const image = new Image();
    let settled = false;

    const finish = (loaded) => {
      if (settled) return;
      settled = true;
      image.onload = null;
      image.onerror = null;
      loadedAssetCount += 1;
      if (!loaded) failedAssetCount += 1;
      renderLoadProgress();
      resolve(loaded ? image : null);
    };

    image.decoding = "async";
    image.fetchPriority = "low";
    image.onload = () => finish(true);
    image.onerror = () => finish(false);
    image.src = path;

    if (image.complete) {
      queueMicrotask(() => finish(image.naturalWidth > 0));
    }
  });
}

async function preloadAssets() {
  const frameTasks = Array.from({ length: FRAME_COUNT }, async (_, index) => {
    frameImages[index] = await loadImage(getFramePath(index));
  });
  const slideTasks = slidePaths.map(async (path) => loadImage(path));
  const slides = await Promise.all(slideTasks);
  await Promise.all(frameTasks);

  slides.forEach((image, index) => {
    if (!image) return;
    slidePaths[index] = image.src;
  });

  if (failedAssetCount > 0) {
    loaderNote.textContent = `${failedAssetCount} ta rasm yuklanmadi`;
  }
  loaderOverlay.classList.add("is-complete");
  window.setTimeout(() => {
    loaderOverlay.hidden = true;
  }, 500);
  scheduleRender();
}

function getViewportSize() {
  return {
    width: canvas.clientWidth || window.innerWidth,
    height: canvas.clientHeight || window.innerHeight,
  };
}

function resizeCanvas() {
  const { width, height } = getViewportSize();
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * pixelRatio);
  canvas.height = Math.round(height * pixelRatio);
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  lastFrameIndex = -1;
  scheduleRender();
}

function drawFrame(index) {
  const clampedIndex = Math.max(0, Math.min(FRAME_COUNT - 1, index));
  if (clampedIndex === lastFrameIndex) return;

  const image = frameImages[clampedIndex];
  if (!image || image.naturalWidth === 0) return;

  const { width, height } = getViewportSize();
  const imageRatio = image.naturalWidth / image.naturalHeight;
  const viewportRatio = width / height;
  let drawWidth;
  let drawHeight;
  let offsetX;
  let offsetY;

  if (viewportRatio > imageRatio) {
    drawWidth = width;
    drawHeight = width / imageRatio;
    offsetX = 0;
    offsetY = (height - drawHeight) / 2;
  } else {
    drawHeight = height;
    drawWidth = height * imageRatio;
    offsetX = (width - drawWidth) / 2;
    offsetY = 0;
  }

  context.clearRect(0, 0, width, height);
  context.drawImage(image, offsetX, offsetY, drawWidth, drawHeight);
  lastFrameIndex = clampedIndex;
  frameNumber.textContent = String(clampedIndex + 1).padStart(3, "0");
}

function getSlideOrigin(index, width, height) {
  let seed = (index + 17) * 9301 + 49297;
  const random = () => {
    seed = (seed * 233280 + 49297) % 233280;
    return seed / 233280;
  };

  return {
    x: (random() * 2 - 1) * Math.min(width * 0.37, 300),
    y: (random() * 2 - 1) * Math.min(height * 0.34, 240),
  };
}

function easeOut(value) {
  return 1 - (1 - value) ** 3;
}

function updateSlide(progress) {
  if (progress <= 0.00005) {
    slideStage.classList.remove("is-visible");
    lastSlideIndex = -1;
    return;
  }

  const totalTime = Math.min(progress * TIMELINE_DURATION, TIMELINE_DURATION - 0.001);
  const interval = TIMELINE_DURATION / slidePaths.length;
  const index = Math.min(slidePaths.length - 1, Math.floor(totalTime / interval));
  const phase = (totalTime - index * interval) / interval;
  const { width, height } = getViewportSize();
  const origin = getSlideOrigin(index, width, height);
  let scale;
  let offset = 1;
  let opacity = 1;

  if (phase < 0.11) {
    opacity = phase / 0.11;
    scale = 0.075 + (phase / 0.11) * 0.035;
  } else if (phase < 0.6) {
    const amount = (phase - 0.11) / 0.49;
    const eased = easeOut(amount);
    scale = 0.11 + eased * 0.89;
    offset = 1 - eased;
  } else if (phase < 0.76) {
    scale = 1;
    offset = 0;
  } else {
    const amount = Math.min(1, (phase - 0.76) / 0.24);
    const eased = amount ** 0.72;
    scale = 1 - eased * 0.91;
    offset = eased;
    opacity = 1 - eased;
  }

  if (index !== lastSlideIndex) {
    slideImage.src = slidePaths[index];
    lastSlideIndex = index;
  }

  slideStage.classList.add("is-visible");
  const x = origin.x * offset;
  const y = origin.y * offset;
  const transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`;
  slideFrame.style.transform = `translate(-50%, -50%) ${transform}`;
  slideFrame.style.opacity = String(opacity);
  slideImage.style.filter = `blur(${(1 - opacity) * 2}px)`;
  slideSpark.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  slideSpark.style.opacity = String(Math.min(1, opacity * 1.4));
}

function render() {
  renderScheduled = false;
  const frameIndex = Math.min(FRAME_COUNT - 1, Math.floor(timelineProgress * FRAME_COUNT));
  drawFrame(frameIndex);
  updateSlide(timelineProgress);
}

function scheduleRender() {
  if (renderScheduled) return;
  renderScheduled = true;
  window.requestAnimationFrame(render);
}

function updateTimeline() {
  const maxScroll = Math.max(1, scrollStage.offsetHeight - window.innerHeight);
  const distance = Math.max(0, -scrollStage.getBoundingClientRect().top);
  timelineProgress = Math.max(0, Math.min(1, distance / maxScroll));
  progressBar.style.transform = `scaleX(${timelineProgress})`;
  scrollHint.classList.toggle("hidden", timelineProgress > 0.012);
  scheduleRender();
}

function populateTableList() {
  const fragment = document.createDocumentFragment();

  TABLE_FILES.forEach((file, index) => {
    const button = document.createElement("button");
    const number = document.createElement("span");
    const name = document.createElement("span");
    const arrow = document.createElement("span");

    button.className = "table-item";
    button.type = "button";
    button.dataset.file = `jadvallar/${file}`;
    number.className = "table-number";
    number.textContent = String(index + 1).padStart(2, "0");
    name.className = "table-name";
    name.textContent = file;
    arrow.className = "table-arrow";
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "→";
    button.append(number, name, arrow);
    fragment.append(button);
  });

  tableList.replaceChildren(fragment);
}

function setView(name) {
  views.forEach((view) => {
    const active = view.dataset.view === name;
    view.hidden = !active;
    view.setAttribute("aria-hidden", String(!active));
  });
  backButton.hidden = viewStack.length <= 1;
}

function openModal() {
  viewStack = ["menu"];
  setView("menu");
  modal.hidden = false;
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
  modal.querySelector("[data-open='database']").focus();
}

function closeModal() {
  sqlRequestId += 1;
  modal.hidden = true;
  modal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
  document.getElementById("openCode").focus();
}

function navigateBack() {
  if (viewStack.length <= 1) return;
  sqlRequestId += 1;
  viewStack.pop();
  setView(viewStack[viewStack.length - 1]);
}

function pushView(name) {
  viewStack.push(name);
  setView(name);
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

function highlightSqlLine(line) {
  const pattern = /(--.*$|'(?:''|[^'])*'|\b(?:CREATE|TABLE|IF|NOT|EXISTS|PRIMARY|KEY|FOREIGN|REFERENCES|ON|DELETE|UPDATE|CASCADE|RESTRICT|INSERT|INTO|VALUES|SELECT|FROM|WHERE|AND|OR|ORDER|BY|GROUP|HAVING|JOIN|LEFT|RIGHT|INNER|OUTER|AS|DISTINCT|SET|DEFAULT|UNIQUE|CHECK|NULL|TRUE|FALSE|BETWEEN|IN|IS|LIKE|LIMIT|OFFSET|ALTER|ADD|DROP|VIEW|INDEX|SERIAL|INT|INTEGER|VARCHAR|TEXT|BOOLEAN|DATE|TIMESTAMP|NUMERIC|DECIMAL)\b|\b\d+(?:\.\d+)?\b)/gi;
  let output = "";
  let previousIndex = 0;

  for (const match of line.matchAll(pattern)) {
    const token = match[0];
    const start = match.index;
    output += escapeHtml(line.slice(previousIndex, start));

    let className = "sql-keyword";
    if (token.startsWith("--")) className = "sql-comment";
    else if (token.startsWith("'")) className = "sql-string";
    else if (/^\d/.test(token)) className = "sql-number";
    else if (/^(SERIAL|INT|INTEGER|VARCHAR|TEXT|BOOLEAN|DATE|TIMESTAMP|NUMERIC|DECIMAL)$/i.test(token)) className = "sql-type";

    output += `<span class="${className}">${escapeHtml(token)}</span>`;
    previousIndex = start + token.length;
  }

  return output + escapeHtml(line.slice(previousIndex));
}

function displaySql(source) {
  const rows = source.split(/\r?\n/);
  const fragment = document.createDocumentFragment();

  rows.forEach((row) => {
    const line = document.createElement("span");
    line.className = "code-line";
    line.innerHTML = highlightSqlLine(row) || "&nbsp;";
    fragment.append(line);
  });

  codeContent.replaceChildren(fragment);
  lineCount.textContent = `${rows.length} qator · SQL`;
  codeScroll.scrollTop = 0;
  codeScroll.scrollLeft = 0;
}

async function openSqlFile(path) {
  const requestId = ++sqlRequestId;
  fileNameLabel.textContent = path.split("/").at(-1);
  codeContent.textContent = "Yuklanmoqda…";
  lineCount.textContent = "SQL · yuklanmoqda";

  try {
    let source = sqlCache.get(path);
    if (!source) {
      const response = await fetch(path);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      source = await response.text();
      sqlCache.set(path, source);
    }

    if (requestId === sqlRequestId) displaySql(source);
  } catch (error) {
    if (requestId !== sqlRequestId) return;
    codeContent.textContent = `Faylni ochib bo‘lmadi: ${error.message}`;
    lineCount.textContent = "SQL · yuklash xatosi";
  }
}

async function copySql() {
  const source = codeContent.textContent;
  if (!source || source === "Yuklanmoqda…" || source.startsWith("Faylni ochib bo‘lmadi:")) return;

  try {
    await navigator.clipboard.writeText(source);
  } catch {
    const temporary = document.createElement("textarea");
    temporary.value = source;
    temporary.setAttribute("readonly", "");
    temporary.style.position = "fixed";
    temporary.style.opacity = "0";
    document.body.append(temporary);
    temporary.select();
    document.execCommand("copy");
    temporary.remove();
  }

  copyButton.classList.add("is-copied");
  copyLabel.textContent = "Nusxalandi";
  window.setTimeout(() => {
    copyButton.classList.remove("is-copied");
    copyLabel.textContent = "Nusxalash";
  }, 1500);
}

document.getElementById("openCode").addEventListener("click", openModal);
document.getElementById("closeModal").addEventListener("click", closeModal);
backButton.addEventListener("click", navigateBack);
copyButton.addEventListener("click", copySql);

modal.addEventListener("click", (event) => {
  if (event.target === modal || event.target.classList.contains("modal-backdrop")) closeModal();
});

modal.addEventListener("click", (event) => {
  const menuButton = event.target.closest("[data-open]");
  if (!menuButton) return;

  if (menuButton.dataset.open === "database") {
    pushView("viewer");
    openSqlFile("fanlar_jadvali.sql");
  } else {
    pushView("tables");
  }
});

tableList.addEventListener("click", (event) => {
  const tableButton = event.target.closest("[data-file]");
  if (!tableButton) return;
  pushView("viewer");
  openSqlFile(tableButton.dataset.file);
});

document.addEventListener("keydown", (event) => {
  if (modal.hidden) return;
  if (event.key === "Escape") {
    if (viewStack.length > 1) navigateBack();
    else closeModal();
  }
});

window.addEventListener("scroll", updateTimeline, { passive: true });
heroImage.addEventListener("load", positionHeroControls, { once: true });
window.addEventListener("resize", () => {
  positionHeroControls();
  resizeCanvas();
  updateTimeline();
});

positionHeroControls();
populateTableList();
resizeCanvas();
updateTimeline();
preloadAssets();
