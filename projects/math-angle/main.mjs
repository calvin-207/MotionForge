import { VIDEO, scenes, validateStoryboard } from "./storyboard.mjs";

validateStoryboard();

const $ = (selector) => document.querySelector(selector);
const ns = "http://www.w3.org/2000/svg";
const timeline = gsap.timeline({ paused: true });
const camera = $("#map-camera");

timeline.fromTo("#sea-glow-a",
  { x: -80, y: 0, autoAlpha: 0.35 },
  { x: 1680, y: -80, autoAlpha: 0.55, duration: VIDEO.duration, ease: "none", immediateRender: false },
  0
);
timeline.fromTo("#sea-glow-b",
  { x: 350, y: 0, autoAlpha: 0.25 },
  { x: -1150, y: 60, autoAlpha: 0.42, duration: VIDEO.duration, ease: "none", immediateRender: false },
  0
);

function polarPoint(cx, cy, radius, degrees) {
  const radians = (degrees * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(radians),
    y: cy - radius * Math.sin(radians)
  };
}

function arcPath(cx, cy, radius, degrees) {
  const end = polarPoint(cx, cy, radius, degrees);
  const largeArc = degrees > 180 ? 1 : 0;
  return "M " + (cx + radius) + " " + cy + " A " + radius + " " + radius + " 0 " + largeArc + " 0 " + end.x + " " + end.y;
}

function drawProtractorTicks() {
  const group = $("#protractor-ticks");
  for (let degree = 0; degree <= 180; degree += 5) {
    const outer = polarPoint(320, 190, 175, degree);
    const inner = polarPoint(320, 190, degree % 30 === 0 ? 150 : degree % 10 === 0 ? 158 : 166, degree);
    const line = document.createElementNS(ns, "line");
    line.setAttribute("x1", inner.x);
    line.setAttribute("y1", inner.y);
    line.setAttribute("x2", outer.x);
    line.setAttribute("y2", outer.y);
    line.setAttribute("stroke", degree % 30 === 0 ? "#4f8790" : "#83aaa3");
    line.setAttribute("stroke-width", degree % 30 === 0 ? "4" : "2");
    group.append(line);
    if (degree % 30 === 0) {
      const labelPoint = polarPoint(320, 190, 132, degree);
      const label = document.createElementNS(ns, "text");
      label.setAttribute("x", labelPoint.x);
      label.setAttribute("y", labelPoint.y + 7);
      label.setAttribute("text-anchor", "middle");
      label.setAttribute("font-size", "17");
      label.setAttribute("font-weight", "800");
      label.setAttribute("fill", "#47777f");
      label.textContent = String(degree);
      group.append(label);
    }
  }
}

drawProtractorTicks();

const cameraPose = (scene) => ({
  x: VIDEO.width / 2 - scene.focus.x * scene.zoom,
  y: VIDEO.height / 2 - scene.focus.y * scene.zoom,
  scale: scene.zoom
});

const pinForStage = {
  1: "#pin-one .pin-dot",
  2: "#pin-two .pin-dot",
  3: "#pin-three .pin-dot"
};

timeline.set("#knowledge", { autoAlpha: 0, y: 28, scale: 0.97 }, 0);
timeline.set("#success", { autoAlpha: 0, scale: 0.86 }, 0);
timeline.set("#hero-title", { autoAlpha: 1, y: 0 }, 0);
timeline.set("#presenter", { x: 0, y: 0, scale: 0.88 }, 0);

for (const scene of scenes) {
  const at = scene.start;
  const pose = cameraPose(scene);

  timeline.set("#chapter", { textContent: scene.chapter }, at);
  timeline.set("#progress-label", { textContent: scene.progress }, at);
  timeline.set("#card-number", { textContent: String(Math.max(1, scene.stage)) }, at);
  timeline.set("#card-title", { textContent: scene.cardTitle }, at);
  timeline.set("#card-copy", { textContent: scene.cardCopy }, at);
  timeline.set("#presenter-dialog", { textContent: scene.presenterText }, at);
  timeline.set("#subtitle", { textContent: scene.subtitle }, at);
  timeline.set("#card-footnote", { textContent: scene.footnote }, at);

  timeline.to(camera, {
    x: pose.x,
    y: pose.y,
    scale: pose.scale,
    duration: scene.stage === 0 ? 0.25 : 1.25,
    ease: "power2.inOut"
  }, at);

  timeline.to("#presenter", {
    x: scene.presenter.x,
    y: scene.presenter.y,
    scale: 1,
    duration: 0.8,
    ease: "back.out(1.35)"
  }, at + 0.15);

  timeline.fromTo("#subtitle",
    { autoAlpha: 0, y: 24 },
    { autoAlpha: 1, y: 0, duration: 0.55, ease: "power3.out", immediateRender: false },
    at + 0.15
  );

  if (scene.stage === 0) {
    timeline.to("#hero-title", { autoAlpha: 1, y: 0, duration: 0.45 }, at);
  } else {
    timeline.to("#hero-title", { autoAlpha: 0, y: -28, duration: 0.55 }, at);
  }

  const visibleMode = scene.cardMode;
  timeline.set("#angle-visual", { autoAlpha: visibleMode === "angle" ? 1 : 0 }, at);
  timeline.set("#measure-visual", { autoAlpha: visibleMode === "measure" ? 1 : 0 }, at);
  timeline.set("#classify-visual", { autoAlpha: visibleMode === "classify" ? 1 : 0 }, at);

  if (visibleMode) {
    timeline.fromTo("#knowledge",
      { autoAlpha: 0, y: 32, scale: 0.97 },
      { autoAlpha: 1, y: 0, scale: 1, duration: 0.72, ease: "back.out(1.15)", immediateRender: false },
      at + 0.38
    );
  } else {
    timeline.to("#knowledge", { autoAlpha: 0, y: 24, scale: 0.98, duration: 0.45 }, at);
  }

  for (let stage = 1; stage <= 3; stage += 1) {
    timeline.set("#seg-" + stage, {
      className: stage <= scene.stage ? "progress-segment active" : "progress-segment"
    }, at);
  }

  if (scene.stage === 1) {
    timeline.set("#angle-ray", { attr: { x2: 90, y2: 220 } }, at);
    timeline.set("#angle-arc", { autoAlpha: 0 }, at);
    timeline.set("#angle-value", { autoAlpha: 0, y: 8 }, at);
    const angle = 45;
    const end = polarPoint(90, 220, 340, angle);
    const arcLength = Math.PI * 100 * angle / 180;
    timeline.fromTo("#angle-ray",
      { attr: { x2: 90, y2: 220 } },
      { attr: { x2: end.x, y2: end.y }, duration: 1.2, ease: "power2.out" },
      at + 1.15
    );
    timeline.set("#angle-arc", {
      attr: { d: arcPath(90, 220, 100, angle) },
      strokeDasharray: arcLength,
      strokeDashoffset: arcLength,
      autoAlpha: 1
    }, at + 1.15);
    timeline.to("#angle-arc", { strokeDashoffset: 0, duration: 0.9, ease: "power1.out" }, at + 1.2);
    timeline.set("#angle-value", { textContent: "45°" }, at + 1.3);
    timeline.fromTo("#angle-value", { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.5, immediateRender: false }, at + 1.5);
  }

  if (scene.stage === 2) {
    timeline.set("#measure-ray", { attr: { x2: 320, y2: 190 } }, at);
    timeline.set("#measure-arc", { autoAlpha: 0 }, at);
    timeline.set("#measure-degree", { autoAlpha: 0 }, at);
    timeline.set(".measure-step", { autoAlpha: 0, y: 20 }, at);
    const angle = 60;
    const end = polarPoint(320, 190, 160, angle);
    const arcLength = Math.PI * 100 * angle / 180;
    timeline.fromTo("#measure-ray",
      { attr: { x2: 320, y2: 220 } },
      { attr: { x2: end.x, y2: end.y }, duration: 1.25, ease: "power2.out" },
      at + 1.15
    );
    timeline.set("#measure-arc", {
      attr: { d: arcPath(320, 190, 80, angle) },
      strokeDasharray: arcLength,
      strokeDashoffset: arcLength,
      autoAlpha: 1
    }, at + 1.15);
    timeline.to("#measure-arc", { strokeDashoffset: 0, duration: 0.9 }, at + 1.25);
    timeline.set("#measure-degree", { textContent: "60°", autoAlpha: 1 }, at + 1.3);
    timeline.fromTo(".measure-step",
      { autoAlpha: 0, y: 20 },
      { autoAlpha: 1, y: 0, duration: 0.45, stagger: 0.14, ease: "power2.out", immediateRender: false },
      at + 2.4
    );
  }

  if (scene.stage === 3) {
    timeline.set(".class-card", { autoAlpha: 0, y: 34, scale: 0.94 }, at);
    timeline.fromTo(".class-card",
      { autoAlpha: 0, y: 34, scale: 0.94 },
      { autoAlpha: 1, y: 0, scale: 1, duration: 0.55, stagger: 0.16, ease: "back.out(1.2)", immediateRender: false },
      at + 1.15
    );
  }

  if (scene.stage >= 1 && scene.stage <= 3) {
    timeline.to("#presenter", { y: scene.presenter.y - 9, duration: 0.42, yoyo: true, repeat: 1, ease: "sine.inOut" }, at + 1.1);
    timeline.to(pinForStage[scene.stage], {
      scale: 1.2,
      duration: 0.34,
      yoyo: true,
      repeat: 3,
      ease: "power1.inOut"
    }, at + 0.4);
  }

  if (scene.stage === 4) {
    timeline.fromTo("#success",
      { autoAlpha: 0, scale: 0.86 },
      { autoAlpha: 1, scale: 1, duration: 0.9, ease: "back.out(1.25)", immediateRender: false },
      at + 0.55
    );
    timeline.fromTo("#success-stars",
      { y: 30, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: 0.65, ease: "back.out(1.6)", immediateRender: false },
      at + 1.25
    );
  }
}

window.__timelines = window.__timelines || {};
window.__timelines[VIDEO.id] = timeline;
