import * as pdfjsLib from "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.8.69/pdf.min.mjs";

pdfjsLib.GlobalWorkerOptions.workerSrc =
  "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.8.69/pdf.worker.min.mjs";

const PDF_URL = "/resume.pdf";
const loadingEl = document.getElementById("loading");
const errorEl = document.getElementById("error");
const canvasWrap = document.getElementById("canvas-wrap");

let pdfDoc = null;

function showError() {
  loadingEl.classList.add("hidden");
  canvasWrap.classList.add("hidden");
  errorEl.classList.remove("hidden");
}

async function renderPage(pageNum) {
  const page = await pdfDoc.getPage(pageNum);
  const viewport = page.getViewport({ scale: 1 });
  const containerWidth = canvasWrap.clientWidth - 32;
  const scale = Math.min(containerWidth / viewport.width, 2);
  const scaledViewport = page.getViewport({ scale });

  const canvas = document.createElement("canvas");
  canvas.className = "pdf-page";
  const ctx = canvas.getContext("2d");

  canvas.width = scaledViewport.width * window.devicePixelRatio;
  canvas.height = scaledViewport.height * window.devicePixelRatio;
  canvas.style.width = `${scaledViewport.width}px`;
  canvas.style.height = `${scaledViewport.height}px`;

  ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);

  await page.render({
    canvasContext: ctx,
    viewport: scaledViewport,
  }).promise;

  canvasWrap.appendChild(canvas);
}

async function renderAllPages() {
  canvasWrap.innerHTML = "";
  for (let i = 1; i <= pdfDoc.numPages; i += 1) {
    await renderPage(i);
  }
}

async function init() {
  try {
    pdfDoc = await pdfjsLib.getDocument(PDF_URL).promise;
    loadingEl.classList.add("hidden");
    canvasWrap.classList.remove("hidden");
    await renderAllPages();
  } catch {
    showError();
  }
}

let resizeTimer;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    if (pdfDoc) renderAllPages();
  }, 150);
});

init();
