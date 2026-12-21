import { installMotion } from "./motion.js";
import {
  Box3, Color, DirectionalLight, HemisphereLight, OrthographicCamera, Scene,
  Spherical, Vector3, WebGLRenderer,
} from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import css from "./viewer.css";

// Share one WebGL context across the entire manual. Only redraw a station when
// the view changes. Its display canvas retains the last frame while scrolling.
let renderer;
const loader = new GLTFLoader();
const colors = [0xb9c5ce, 0x0ca4aa, 0xffbb12, 0x3a6ae0];

function display(panel, gltf, station) {
  const model = gltf.scene;
  let motion;
  const canvas = panel.querySelector("canvas");
  const ctx = canvas.getContext("2d", {alpha: false});
  renderer ??= new WebGLRenderer({antialias: true});
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.01, 100);
  const controls = new OrbitControls(camera, canvas);
  // Keep zoom centered. Touch coordinates include the manual’s scroll offset,
  // which would move the model out of view with cursor-based zoom.
  const scene = new Scene();
  scene.background = new Color(0xf3f6f7);
  const key = new DirectionalLight(0xfff8f2, 2.2);
  key.position.set(-5, 7, 4);
  const rim = new DirectionalLight(0xf2f8ff, 1.25);
  rim.position.set(4, 4, -4);
  scene.add(model, key, rim, new HemisphereLight(0xffffff, 0xdee4f0, 1.57));

  const parts = model.children.filter(child => child.userData.groupIndex < 4)
    .sort((a, b) => a.userData.groupIndex - b.userData.groupIndex);
  if (parts.length !== 4) throw Error("Missing part");
  for (const group of model.children) {
    const i = group.userData.groupIndex;
    group.traverse(part => {
      if (!part.isMesh) return;
      const material = part.material.clone();
      material.color.setHex(part.userData.paint ?? colors[i]);
      material.roughness = .68;
      material.metalness = .12;
      material.flatShading = true;
      material.transparent = i === 0;
      material.opacity = i ? 1 : .26;
      material.depthWrite = !!i;
      part.material = material;
    });
  }

  let pending = false;
  function draw() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      if (!canvas.clientWidth) return;
      renderer.setSize(canvas.width, canvas.height, false);
      renderer.render(scene, camera);
      ctx.drawImage(renderer.domElement, 0, 0);
    });
  }

  let selected = 0;
  const options = panel.querySelector(".mv-parts");
  const buttons = parts.map((part, i) => {
    const button = document.createElement("button");
    button.type = "button";
    if (i) {
      const badge = document.createElement("b");
      badge.textContent = "ABC"[i - 1];
      button.append(badge, part.name);
    } else button.textContent = "全站";
    button.onclick = () => { motion?.reset(); select(i); };
    options.append(button);
    return button;
  });
  function select(index) {
    selected = index;
    const box = new Box3();
    parts.forEach((part, i) => {
      part.visible = !index || index === i;
      if (part.visible) box.expandByObject(part);
      buttons[i].setAttribute("aria-pressed", String(index === i));
    });
    const center = box.getCenter(controls.target);
    camera.position.set(station >= 5 ? .76 : -.61, .57, 1).normalize().multiplyScalar(11).add(center);
    camera.lookAt(center);
    camera.updateMatrixWorld();
    // Fit the projected bounds to both portrait and landscape windows.
    const size = box.applyMatrix4(camera.matrixWorldInverse).getSize(new Vector3());
    camera.zoom = 1.86 / Math.max(size.x / camera.right, size.y);
    controls.minZoom = camera.zoom / 4;
    controls.maxZoom = camera.zoom * 15;
    camera.updateProjectionMatrix();
    controls.update();
    draw();
  }

  function zoom(factor) {
    camera.zoom = Math.max(controls.minZoom, Math.min(controls.maxZoom, camera.zoom * factor));
    camera.updateProjectionMatrix();
    draw();
  }
  panel.querySelector(".mv-in").onclick = () => zoom(1.35);
  panel.querySelector(".mv-out").onclick = () => zoom(1 / 1.35);
  panel.querySelector(".mv-reset").onclick = () => select(selected);
  canvas.ondblclick = () => select(selected);
  // Scrolling past a model must not grab the mouse wheel.
  canvas.addEventListener("wheel", event => {
    if (document.activeElement !== canvas) event.stopImmediatePropagation();
  }, {capture: true, passive: true});
  canvas.addEventListener("pointerdown", () => canvas.focus({preventScroll: true}));
  canvas.addEventListener("keydown", event => {
    if (event.key === "+" || event.key === "=") zoom(1.35);
    else if (event.key === "-") zoom(1 / 1.35);
    else if (event.key === "Home") select(selected);
    else if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)) {
      const spherical = new Spherical().setFromVector3(camera.position.clone().sub(controls.target));
      if (event.key === "ArrowUp") spherical.phi -= .16;
      if (event.key === "ArrowDown") spherical.phi += .16;
      if (event.key === "ArrowLeft") spherical.theta -= .16;
      if (event.key === "ArrowRight") spherical.theta += .16;
      camera.position.setFromSpherical(spherical.makeSafe()).add(controls.target);
      controls.update();
    } else return;
    event.preventDefault();
  });
  controls.addEventListener("change", draw);
  const resize = new ResizeObserver(() => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const ratio = Math.min(2, devicePixelRatio, 2048 / Math.max(w, h));
    if (canvas.width === Math.round(w * ratio) && canvas.height === Math.round(h * ratio)) return;
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    camera.right = w / h;
    camera.left = -camera.right;
    select(selected);
  });
  resize.observe(canvas);
  select(0);
  motion = installMotion(panel, gltf, draw, () => { if (selected) select(0); });
  return motion;
}

function enhance(figure, station) {
  const panel = document.createElement("div");
  panel.className = "mv";
  panel.innerHTML = `
    <div class="mv-bar">
      <button type="button" class="mv-model" aria-pressed="true">3D 檢視</button>
      <button type="button" class="mv-sheet" aria-pressed="false">操作圖解</button>
      <div class="mv-tools">
        <button type="button" class="mv-out" aria-label="縮小">−</button>
        <button type="button" class="mv-in" aria-label="放大">＋</button>
        <button type="button" class="mv-reset">重設視角</button>
        <button type="button" class="mv-full">全螢幕</button>
      </div>
    </div>
    <div class="mv-body">
      <div class="mv-stage">
        <canvas tabindex="0" aria-label="第 ${station} 站 3D 模型，方向鍵旋轉，加減鍵縮放，Home 重設"></canvas>
        <div class="mv-status" role="status">正在載入 3D 模型…</div>
      </div>
      <div class="mv-parts" role="group" aria-label="選擇檢視機構"></div>
      <div class="mv-help">拖曳旋轉，點選模型後用滾輪縮放。觸控螢幕可用雙指縮放。</div>
    </div>`;
  const model = panel.querySelector(".mv-model");
  const sheet = panel.querySelector(".mv-sheet");
  const status = panel.querySelector(".mv-status");
  const full = panel.querySelector(".mv-full");
  let motion;
  function switchMode(enabled) {
    if (!enabled) motion?.pause();
    figure.classList.toggle("mv-active", enabled);
    model.setAttribute("aria-pressed", String(enabled));
    sheet.setAttribute("aria-pressed", String(!enabled));
  }
  full.hidden = !document.fullscreenEnabled;
  full.onclick = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else panel.requestFullscreen().catch(() => { full.hidden = true; });
  };
  panel.onfullscreenchange = () => {
    full.textContent = document.fullscreenElement ? "退出全螢幕" : "全螢幕";
  };
  sheet.onclick = () => switchMode(false);
  model.onclick = () => switchMode(true);
  figure.prepend(panel);
  switchMode(true);
  const observer = new IntersectionObserver(async entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    try {
      const load = async prefix => {
        const response = await fetch(`/api/internal-manuals/operation/${prefix}-${station}.glb`);
        if (!response.ok) throw Error("Model unavailable");
        return loader.parseAsync(await response.arrayBuffer(), "");
      };
      const gltf = await load("motion22").catch(() => load("step22"));
      motion = display(panel, gltf, station);
      status.hidden = true;
    } catch {
      switchMode(false);
      panel.textContent = "無法載入 3D 模型，已顯示操作圖解。請確認登入狀態及瀏覽器支援 WebGL 2，再重新整理。";
    }
  }, {rootMargin: "250px"});
  observer.observe(panel);
}

if ("IntersectionObserver" in window && "ResizeObserver" in window) {
  const style = document.createElement("style");
  style.textContent = css;
  document.head.append(style);
  for (let station = 1; station <= 7; station++) {
    const figure = document.querySelector("figure.manual-step22#step22-" + station);
    if (figure) enhance(figure, station);
  }
}
