const $ = selector => document.querySelector(selector);
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let drawing, note, depth;
function draw() {
  drawing?.cancel();
  const paths = MotionKit.svg.createDrawable(".drawn path");
  drawing = MotionKit.animate(paths, {draw: ["0 0","0 1"], duration: reduced.matches ? 0 : 1300, ease: "inOutSine"});
}
function mark(type) {
  note?.remove();
  note = MotionKit.annotate($("#phrase"), {type, color: type === "circle" ? "#93492e" : "#396953", animate: !reduced.matches, animationDuration: 620, padding: 6, strokeWidth: 2});
  note.show();
}
const arc = $(".arc");
const figures = [...arc.querySelectorAll("figure")];
let active = 0;
let origin = null;
let delta = 0;
function updateArc() {
  const step = figures[0].offsetWidth + 18;
  figures.forEach((figure, index) => {
    const distance = index - active + delta / step;
    const tilt = reduced.matches ? 0 : Math.max(-15,Math.min(15, distance * 10));
    const drop = reduced.matches ? 0 : Math.min(42,Math.abs(distance) * 23);
    figure.style.transform = "translate(-50%,-50%) translate("+distance*step+"px,"+drop+"px) rotate("+tilt+"deg)";
  });
  $("#art").textContent = figures[active].querySelector("figcaption").textContent;
  $("#prev").disabled = active === 0;
  $("#next").disabled = active === figures.length - 1;
}
function go(index) {
  active = Math.max(0,Math.min(figures.length-1,index));
  delta = 0;
  updateArc();
}
new ResizeObserver(updateArc).observe(arc);
arc.onkeydown = e => {
  if (!["ArrowLeft","ArrowRight"].includes(e.key)) return;
  e.preventDefault(); go(active + (e.key === "ArrowLeft" ? -1 : 1));
};
arc.onpointerdown = e => {
  if (!e.isPrimary || e.button !== 0) return;
  origin = e.clientX; delta = 0;
  arc.setPointerCapture(e.pointerId); arc.classList.add("dragging");
};
arc.onpointermove = e => {
  if (origin === null || !e.isPrimary) return;
  delta = e.clientX - origin; updateArc();
};
function release(e) {
  if (origin === null) return;
  origin = null; arc.classList.remove("dragging");
  const change = e.type === "pointerup" && Math.abs(delta)>32 ? -Math.sign(delta) : 0;
  go(active + change);
}
arc.onpointerup = arc.onpointercancel = arc.onlostpointercapture = release;

$("#prev").onclick = () => go(active-1);
$("#next").onclick = () => go(active+1);
$("#draw").onclick = draw;
$("#circle").onclick = () => mark("circle");
$("#underline").onclick = () => mark("underline");
function route() {
  const id = ["#s03","#s04","#s05","#s07"].includes(location.hash) ? location.hash : "#s03";
  document.querySelectorAll("main section").forEach(s => s.hidden = "#"+s.id !== id);
  document.querySelectorAll("nav a").forEach(a => {
    if (a.hash === id) a.setAttribute("aria-current","page"); else a.removeAttribute("aria-current");
  });
  if (id === "#s03") draw();
  if (id === "#s04") updateArc();
  if (id === "#s05") mark("circle");
  depth?.destroy(); depth = null;
  if (id === "#s07" && !reduced.matches) depth = MotionKit.Atropos({el:"#parallax",rotateXMax:8,rotateYMax:10,shadow:false,activeOffset:12});
}
window.addEventListener("hashchange",route);
reduced.addEventListener("change",route);
route();