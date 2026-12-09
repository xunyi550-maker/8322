const studio = document.querySelector(".stop-motion");
const stage = studio.querySelector("canvas");
const ctx = stage.getContext("2d");
const inputs = [...studio.querySelectorAll("input")];
const capture = studio.querySelector('[data-action="capture"]');
const play = studio.querySelector('[data-action="play"]');
const undo = studio.querySelector('[data-action="undo"]');
const count = studio.querySelector(".frame-count");
const strip = studio.querySelector(".filmstrip");
const frames = [];
const limit = 48;
let timer;

function draw(pose) {
  const { width, height } = stage;
  const { left, right, turn, bend } = pose;
  const twist = turn * Math.PI / 180;
  const drop = bend * .009;
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, "#122338");
  gradient.addColorStop(.7, "#324451");
  gradient.addColorStop(1, "#192831");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = "#101d26aa";
  ctx.beginPath();
  ctx.ellipse(width / 2 + 14, 288, 92, 15, 0, 0, 2*Math.PI);
  ctx.fill();

  // Project the articulated model from world space into a fixed perspective camera.
  function project([x, y, z]) {
    const horizontal = x * Math.cos(twist) + z * Math.sin(twist);
    const depth = z * Math.cos(twist) - x * Math.sin(twist);
    const scale = 75 / (1 - depth * .13);
    return { x: width/2 + horizontal * scale, y: 283 - (y - depth * .2) * scale, depth, scale };
  }

  const pieces = [];
  function joint(point, radius, color) {
    const p = project(point);
    pieces.push({ depth: p.depth, paint() {
      const r = radius * p.scale;
      const light = ctx.createRadialGradient(p.x-r*.3, p.y-r*.4, 0, p.x, p.y, r);
      light.addColorStop(0, "#fff5df");
      light.addColorStop(.35, color);
      light.addColorStop(1, "#273540");
      ctx.fillStyle = light;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, 2*Math.PI);
      ctx.fill();
    } });
  }
  function limb(start, end, radius, color) {
    const a = project(start);
    const b = project(end);
    pieces.push({ depth: (a.depth+b.depth)/2, paint() {
      ctx.lineCap = "round";
      ctx.lineWidth = radius * (a.scale+b.scale);
      ctx.strokeStyle = color;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    } });
  }
  limb([0,1.42-drop,0], [0,2.08-drop,.14], .31, "#456e81");
  joint([0,2.53-drop,.16], .43, "#d6a574");
  for (const side of [-1, 1]) {
    const angle = (side < 0 ? left : right) * Math.PI / 180;
    const shoulder = [side*.34, 2.02-drop, .1];
    const elbow = [side*(.34+.47*Math.sin(angle)), shoulder[1]-.47*Math.cos(angle), .26];
    const hand = [elbow[0]+side*.31*Math.sin(angle+.25), elbow[1]-.31*Math.cos(angle+.25), .43];
    limb(shoulder, elbow, .12, "#7fabba");
    limb(elbow, hand, .1, "#5d8799");
    joint(hand, .13, "#d6a574");
    const hip = [side*.2, 1.39-drop, 0];
    const knee = [side*.27, .78-drop*.45, .06+drop];
    const foot = [side*.31,.19,.11];
    limb(hip, knee, .16, "#76929b");
    limb(knee, foot, .135, "#4b6876");
    joint(foot, .19, "#ad7452");
    const eye = project([side*.14, 2.58-drop, .55]);
    pieces.push({ depth: eye.depth, paint() {
      if (Math.cos(twist) <= .08) return;
      ctx.fillStyle = "#15212b";
      ctx.beginPath();
      ctx.arc(eye.x,eye.y,3.6,0,2*Math.PI);
      ctx.fill();
    } });
  }
  pieces.sort((a,b) => a.depth-b.depth).forEach(piece => piece.paint());
}

function currentPose() {
  return Object.fromEntries(inputs.map(input => [input.name, Number(input.value)]));
}

function updateControls() {
  const playing = timer !== undefined;
  capture.disabled = playing || frames.length >= limit;
  undo.disabled = playing || frames.length === 0;
  play.disabled = frames.length < 2;
  for (const input of inputs) input.disabled = playing;
  count.textContent = playing ? `Playing ${frames.length} frames` : `${frames.length} / ${limit} frames`;
  play.textContent = playing ? "Stop" : "Play loop";
}

if (ctx) {
  inputs.forEach(input => input.addEventListener("input", () => draw(currentPose())));
  capture.addEventListener("click", () => {
    frames.push(currentPose());
    const thumbnail = new Image(84, 48);
    thumbnail.src = stage.toDataURL("image/jpeg", .72);
    thumbnail.alt = `Frame ${frames.length}`;
    strip.appendChild(document.createElement("li")).appendChild(thumbnail);
    strip.scrollLeft = strip.scrollWidth;
    updateControls();
  });
  undo.addEventListener("click", () => {
    frames.pop();
    strip.lastElementChild.remove();
    updateControls();
  });
  play.addEventListener("click", () => {
    if (timer !== undefined) {
      clearInterval(timer);
      timer = undefined;
      draw(currentPose());
    } else {
      let frame = 0;
      draw(frames[frame]);
      timer = setInterval(() => {
        frame = (frame + 1) % frames.length;
        draw(frames[frame]);
      }, 125);
    }
    updateControls();
  });
  draw(currentPose());
  updateControls();
} else {
  capture.disabled = true;
  count.textContent = "The puppet stage is unavailable in this browser.";
}
