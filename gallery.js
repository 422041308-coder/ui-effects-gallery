const works = [
  { title: "溪云欲雨", artist: "明 · 沈周", note: "云从溪上起，墨在雨前浓。", file: "river.jpg" },
  { title: "竹坡", artist: "清 · 王翚", note: "沿坡入竹，循水见山。", file: "bamboo.jpg" },
  { title: "仿高克恭山水", artist: "明 · 蓝瑛", note: "远峰收进尺幅，树色留在云间。", file: "mountain.jpg" }
];
const pages = document.querySelector(".pages");
const nav = document.querySelector(".timeline");
const cards = document.querySelector(".cards");
const background = document.querySelector(".landscape");
const current = document.querySelector(".number");
const statusLine = document.querySelector("[role=status]");
let active = 0;

works.forEach((work, index) => {
  const image = new Image();
  image.src = work.file;
  image.alt = "";
  background.append(image);
  const copy = document.createElement("article");
  copy.className = "copy";
  for (const [tag, value] of [["p", work.artist], ["h1", work.title], ["p", work.note]]) {
    const element = document.createElement(tag);
    element.textContent = value;
    copy.append(element);
  }
  copy.firstChild.className = "artist";
  pages.append(copy);
  const dot = document.createElement("button");
  dot.setAttribute("aria-label", "查看" + work.title);
  dot.onclick = () => select(index);
  nav.append(dot);
  const card = document.createElement("button");
  card.className = "card";
  card.setAttribute("aria-label", "查看" + work.title);
  card.append(image.cloneNode());
  card.onclick = () => select(index);
  cards.append(card);
});

function select(index) {
  active = (index + works.length) % works.length;
  pages.style.transform = "translateY(-" + active * 100 + "%)";
  works.forEach((_, i) => {
    const slot = (i - active + works.length) % works.length;
    cards.children[i].dataset.slot = slot;
    cards.children[i].tabIndex = -1;
    background.children[i].classList.toggle("on", i === active);
    pages.children[i].setAttribute("aria-hidden", String(i !== active));
    nav.children[i].setAttribute("aria-current", String(i === active));
  });
  current.textContent = String(active + 1).padStart(2, "0");
  statusLine.textContent = current.textContent + " / 03，" + works[active].title;
}

document.querySelector("#previous").onclick = () => select(active - 1);
document.querySelector("#next").onclick = () => select(active + 1);
document.addEventListener("keydown", event => {
  if (event.altKey || event.metaKey || event.ctrlKey) return;
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    select(active + (event.key === "ArrowLeft" ? -1 : 1));
  }
});

const surface = document.querySelector(".window");
let origin;
surface.addEventListener("touchstart", e => {
  origin = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null;
}, { passive: true });
surface.addEventListener("touchcancel", () => { origin = null; });
surface.addEventListener("touchend", e => {
  if (!origin) return;
  const dx = e.changedTouches[0].clientX - origin[0];
  const dy = e.changedTouches[0].clientY - origin[1];
  origin = null;
  if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) {
    if (e.cancelable) e.preventDefault();
    select(active + (dx < 0 ? 1 : -1));
  }
}, { passive: false });
select(0);
