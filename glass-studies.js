"use strict";
const samples = {
  "G03": {
    "title": "渐进雾边",
    "hint": "滚动画卷，观察山水经过顶部雾带时如何从清晰逐渐隐去。",
    "link": "https://reactbits.dev/animations/gradual-blur"
  },
  "G04": {
    "title": "羽化磨砂",
    "hint": "先固定磨砂和羽化，再调玻璃厚度，比较下沿的青色侧面、投影和边缘折射。",
    "link": "https://devpavel.com/docs/glass-effects#masked-glass"
  },
  "G05": {
    "title": "长虹压花玻璃",
    "hint": "调整棱纹宽度，观察画中的枝干怎样被竖纹切开，又在亮线上聚拢。",
    "link": "https://shaders.paper.design/fluted-glass"
  },
  "G08": {
    "title": "异形玻璃轮廓",
    "hint": "切换圆镜、拱窗和玉牌，观察同一幅山水经过不同切边的折射。",
    "link": "https://reactbits.dev/components/glass-surface"
  },
  "G09": {
    "title": "水纹液态按钮",
    "hint": "按下画面中央的玻璃按钮，看水纹沿边缘荡开，再慢慢停住。",
    "link": "https://exist08.github.io/liquid-glass-component/"
  }
};
const $ = id => document.getElementById(id);
const stage = $("stage");
const ctx = $("glass").getContext("2d");
const scene = document.createElement("canvas");
const haze = document.createElement("canvas");
const mist = document.createElement("canvas");
const picture = new Image();
const settings = { fog:40, depth:10, blur:9, feather:52, rib:20, shape:"拱窗", ripple:55 };
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let id, width, height, ratio, pending = 0, pulseStart = null;
let mistKey = "";

function refreshSize() {
  width = stage.clientWidth;
  height = stage.clientHeight;
  ratio = Math.min(devicePixelRatio || 1, 2);
  for (const c of [ctx.canvas,scene,haze,mist]) {
    c.width = Math.round(width * ratio);
    c.height = Math.round(height * ratio);
  }
  mistKey = "";
  if (picture.naturalWidth && width && height) {
    const back = scene.getContext("2d");
    const scale = Math.max(scene.width/picture.naturalWidth, scene.height/picture.naturalHeight);
    const w = picture.naturalWidth*scale, h = picture.naturalHeight*scale;
    back.drawImage(picture,(scene.width-w)/2,(scene.height-h)/2,w,h);
  }
  schedule();
}

function schedule() {
  if (!pending) pending = requestAnimationFrame(render);
}
function outline(shape, x, y, w, h) {
  const path = new Path2D();
  if (shape === "圆镜") path.ellipse(x+w/2,y+h/2,w/2,h/2,0,0,Math.PI*2);
  else if (shape === "拱窗") {
    path.moveTo(x,y+h); path.lineTo(x,y+h*.4);
    path.bezierCurveTo(x,y-h*.13,x+w,y-h*.13,x+w,y+h*.4);
    path.lineTo(x+w,y+h); path.closePath();
  } else if (shape === "玉牌") {
    const d = Math.min(w,h)*.22;
    path.moveTo(x+d,y); path.lineTo(x+w-d,y); path.lineTo(x+w,y+d);
    path.lineTo(x+w,y+h-d); path.lineTo(x+w-d,y+h); path.lineTo(x+d,y+h);
    path.lineTo(x,y+h-d); path.lineTo(x,y+d);path.closePath();
  } else path.roundRect(x,y,w,h,shape==="胶囊" ? h/2 : Math.min(32,h*.22));
  return path;
}
function prepareMist(x,y,w,h) {
  const key = [scene.width,scene.height,settings.blur,settings.feather].join("/");
  if (key === mistKey) return;
  mistKey = key;
  const blurred = haze.getContext("2d");
  blurred.clearRect(0,0,haze.width,haze.height);
  blurred.filter = "blur(" + settings.blur*ratio + "px)";
  blurred.drawImage(scene,0,0);
  const m = mist.getContext("2d");
  m.setTransform(ratio,0,0,ratio,0,0);
  m.clearRect(0,0,width,height);
  m.drawImage(haze,0,0,width,height);
  m.fillStyle = "rgba(239,244,226,.22)";
  m.fillRect(0,0,width,height);
  m.save();
  m.translate(x+w/2,y+h/2);
  m.scale(w*.69,h*.69);
  const mask = m.createRadialGradient(0,0,0,0,0,1);
  mask.addColorStop(0,"white");
  mask.addColorStop(Math.min(.999,1-settings.feather/100),"white");
  mask.addColorStop(1,"transparent");
  m.globalCompositeOperation = "destination-in";
  m.fillStyle = mask;
  m.fillRect(-3,-5,6,10);
  m.restore();
}

function lens(shape, w, h, thickness, wave = 0) {
  const x = (width-w)/2, y = (height-h)/2;
  const face = outline(shape,x,y,w,h);
  // The lower silhouette, bevel and refracted image share the same apparent depth.
  if (thickness > 0) {
    ctx.save();
    ctx.translate(thickness*.22,thickness*.68);
    ctx.shadowColor = "rgba(18,40,34,.48)";
    ctx.shadowBlur = thickness*ratio;
    ctx.shadowOffsetY = thickness*.38*ratio;
    ctx.fillStyle = "rgba(66,99,89,.66)";
    ctx.fill(face);
    ctx.restore();
  }
  ctx.save();
  ctx.clip(face);
  ctx.drawImage(scene,0,0,width,height);
  // Concentric bands bend the landscape most strongly near the cut edge.
  const bevel = Math.min(h*.16,thickness*.66);
  const layers = Math.max(1,Math.ceil(bevel));
  if (bevel > 0) {
    for (let i=0;i<=layers;i++) {
      const t = i/layers, inset = bevel*t;
      const magnification = 1 + (1-t)**2 * thickness*.005;
      ctx.save();
      ctx.clip(outline(shape,x+inset,y+inset,w-2*inset,h-2*inset));
      const shift = (1-t)*wave;
      ctx.drawImage(scene,(1-magnification)*width/2+shift,(1-magnification)*height/2-shift,width*magnification,height*magnification);
      ctx.restore();
    }
  }
  if (id === "G04") {
    prepareMist(x,y,w,h);
    ctx.drawImage(mist,0,0,width,height);
  } else {
    ctx.fillStyle = id === "G09" ? "rgba(241,250,231,.49)" : "rgba(218,237,217,.16)";
    ctx.fill(face);
  }
  ctx.restore();
  const rim = ctx.createLinearGradient(x,y,x+w,y+h);
  rim.addColorStop(0,"rgba(255,255,239,.94)");
  rim.addColorStop(.48,"rgba(230,242,226,.24)");
  rim.addColorStop(1,"rgba(249,252,223,.8)");
  ctx.strokeStyle = rim;
  ctx.lineWidth = .7 + thickness*.052;
  ctx.stroke(face);
}

function flutes() {
  const x = Math.round(width*.17), end = Math.round(width*.83);
  const top = height*.13, h = height*.74, period = settings.rib;
  const path = outline("切边",x,top,end-x,h);
  ctx.save(); ctx.clip(path);
  // Sample two-pixel columns through the repeating lens profile.
  for (let dx=x;dx<end;dx+=2) {
    const angle = ((dx-x)%period)/period * Math.PI*2;
    const sx = dx+Math.sin(angle)*period*.3;
    ctx.drawImage(scene,sx*ratio,top*ratio,2*ratio,h*ratio,dx,top,2,h);
    const glow = Math.max(0,Math.cos(angle+.35));
    ctx.fillStyle = "rgba(255,251,222,"+(glow**6*.38)+")";
    ctx.fillRect(dx,top,2,h);
  }
  ctx.restore(); ctx.strokeStyle="#f8f4d6b3"; ctx.lineWidth=1.2;ctx.stroke(path);
}
function render(time) {
  pending = 0;
  if (!width || !height || !picture.naturalWidth || id==="G03") return;
  ctx.setTransform(ratio,0,0,ratio,0,0);
  ctx.drawImage(scene,0,0,width,height);
  if (id==="G04") lens("切边",width*.62,height*.54,settings.depth);
  if (id==="G05") flutes();
  if (id==="G08") {
    const h = height*.67;
    const w = settings.shape==="圆镜" ? Math.min(width*.72,h) : Math.min(width*.68,h*1.14);
    lens(settings.shape,w,settings.shape==="圆镜"?w:h,15);
  }
  if (id==="G09") {
    const t = pulseStart === null ? Infinity : Math.max(0,(time-pulseStart)/1000);
    let wave = 0;
    if (t<1.05 && !reduced.matches) {
      wave = Math.sin(t*22)*Math.exp(-t*4)*settings.ripple/100;
      schedule();
    } else pulseStart = null;
    lens("胶囊",width*.45*(1+wave*.13),height*.2*(1-wave*.15),12+wave*6,wave*4);
  }
}

function slider(key,label,min,max,unit) {
  const wrap = document.createElement("label");
  wrap.className = "field";
  const row = document.createElement("span");
  const name = document.createElement("span");name.textContent=label;
  const value = document.createElement("output");
  const input = document.createElement("input");
  input.type="range"; input.id=key; input.min=min; input.max=max; input.value=settings[key];
  input.setAttribute("aria-label",label);
  value.htmlFor=input.id;
  const sync = () => {
    settings[key]=input.valueAsNumber;
    value.textContent=input.value+" "+unit;
    input.setAttribute("aria-valuetext",value.textContent);
    if (key==="fog") stage.style.setProperty("--fog-height",input.value+"%");
    schedule();
  };
  input.oninput=sync;sync();
  row.append(name,value);wrap.append(row,input);$("controls").append(wrap);
}
function chooseShape() {
  const label=document.createElement("label");label.className="field";label.textContent="轮廓　";
  const select=document.createElement("select");select.id="shape";
  ["拱窗","圆镜","玉牌"].forEach(s=>select.add(new Option(s,s)));
  select.value=settings.shape;
  select.onchange=()=>{settings.shape=select.value;schedule();};
  label.append(select);$("controls").append(label);
}
function route() {
  const key=location.hash.slice(1).toUpperCase();
  id=Object.hasOwn(samples,key) ? key : "G04";
  const item=samples[id];
  $("num").textContent=id;$("title").textContent=item.title;$("hint").textContent=item.hint;$("source").href=item.link;
  document.querySelectorAll("nav a").forEach(a=>{
    if(a.hash==="#"+id)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");
  });
  $("scrollDemo").hidden=id!=="G03";$("glass").hidden=id==="G03";$("liquid").hidden=id!=="G09";
  $("controls").replaceChildren();pulseStart=null;
  if(id==="G03")slider("fog","雾带高度",10,65,"%");
  if(id==="G04"){slider("depth","玻璃厚度",0,24,"px");slider("feather","羽化",0,100,"%");slider("blur","磨砂模糊",0,20,"px");}
  if(id==="G05")slider("rib","棱纹宽度",6,48,"px");
  if(id==="G08")chooseShape();
  if(id==="G09")slider("ripple","水纹幅度",0,100,"%");
  schedule();
}
$("liquid").onclick=()=>{pulseStart=performance.now();schedule();};
picture.onload=refreshSize;picture.src="river.jpg";
new ResizeObserver(refreshSize).observe(stage);
window.addEventListener("hashchange",route);
route();refreshSize();
