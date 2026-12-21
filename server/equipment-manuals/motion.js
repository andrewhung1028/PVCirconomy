import { AnimationMixer, LoopOnce } from "three";

// Step captions and cues travel with the staff-only GLB. The timeline is in
// teaching steps, not seconds on the machine. Never start automatically.
export function installMotion(panel, gltf, draw, showStation) {
  const {scene, animations} = gltf;
  const steps = scene.userData.steps;
  if (!steps?.length || !animations.length) return null;
  const props = scene.children.find(object => object.userData.groupIndex === 4);
  props.visible = false;
  const mixer = new AnimationMixer(scene);
  const action = mixer.clipAction(animations[0]);
  action.setLoop(LoopOnce, 1);
  action.clampWhenFinished = true;
  const bar = document.createElement("div");
  bar.className = "mv-motion";
  bar.innerHTML = `
    <div class="mv-transport">
      <button type="button" class="mv-play">播放動作</button>
      <button type="button" class="mv-back">上一步</button>
      <button type="button" class="mv-next">下一步</button>
      <button type="button" class="mv-stop">重置動畫</button>
      <select aria-label="動畫速度"><option value=".5">0.5×</option><option selected value="1">1×</option><option value="2">2×</option></select>
    </div>
    <div class="mv-scrub">
      <output></output>
      <input aria-label="動作進度" type="range" min="0" value="0" step="0.01">
    </div>
    <div class="mv-caption" aria-live="polite"><strong></strong><span></span></div>
    <small>動作順序示意 · 速度與行程僅供教學。實機以 HMI、互鎖條件及核准程序為準。</small>`;
  panel.querySelector(".mv-stage").after(bar);
  const get = key => bar.querySelector(key);
  const play = get(".mv-play"), back = get(".mv-back"), next = get(".mv-next");
  const range = get("input"), speed = get("select"), stop = get(".mv-stop");
  range.max = steps.length;
  let time = 0, running = false, active = false, frame, last, waiting = false;
  const current = () => Math.min(steps.length - 1, Math.floor(time));
  function refresh() {
    const i = current();
    const [name, caption, part] = steps[i];
    play.textContent = running ? "暫停" : time === steps.length ? "重播" : !time ? "播放動作" : "繼續播放";
    back.disabled = i === 0 && !time;
    next.disabled = time === steps.length;
    stop.disabled = !active;
    get("output").textContent = (i + 1) + " / " + steps.length;
    get("strong").textContent = name;
    get("span").textContent = caption;
    bar.classList.toggle("mv-wait", waiting);
    range.setAttribute("aria-valuetext", "第 " + (i+1) + " 步，" + name);
    panel.querySelectorAll(".mv-parts button").forEach((button, index) => {
      button.classList.toggle("mv-cue", active && index === part);
    });
  }
  function pause() {
    running = false;
    cancelAnimationFrame(frame);
    refresh();
  }
  // Fade the housing while demonstrating the mechanisms inside.
  const housing = scene.children.find(object => object.userData.groupIndex === 0);
  function fadeHousing(on) {
    housing.traverse(part => {
      if (part.isMesh) part.material.opacity = on ? .09 : .26;
    });
  }
  function reset() {
    fadeHousing(false);
    active = waiting = false;
    time = 0;
    range.value = 0;
    action.stop();
    props.visible = false;
    pause();
    draw();
  }
  function seek(value) {
    if (!active) {
      showStation();
      fadeHousing(true);
      active = props.visible = true;
      action.play();
    }
    const previous = current();
    time = Math.max(0, Math.min(steps.length, value));
    range.value = time;
    // Direct sampling keeps reverse scrubbing deterministic, including at the last frame.
    action.time = Math.min(time, animations[0].duration);
    mixer.update(0);
    if (!running || previous !== current()) refresh();
    draw();
  }
  function tick(now) {
    if (!running) return;
    const delta = Math.min(150, now - last) * Number(speed.value) / 3000;
    last = now;
    const boundary = current() + 1;
    if (time + delta >= boundary && steps[boundary]?.[3]) {
      waiting = true;
      seek(boundary);
      pause();
      return;
    }
    seek(time + delta);
    if (time === steps.length) pause();
    else frame = requestAnimationFrame(tick);
  }
  play.onclick = () => {
    if (running) return pause();
    waiting = false;
    seek(time === steps.length ? 0 : time);
    running = true;
    last = performance.now();
    refresh();
    frame = requestAnimationFrame(tick);
  };
  function jump(to) {
    pause();
    waiting = !!steps[Math.floor(to)]?.[3];
    seek(to);
  }
  back.onclick = () => jump(time === steps.length ? steps.length - 1 : Math.max(0, current() - 1));
  next.onclick = () => jump(current() + 1);
  stop.onclick = reset;
  range.oninput = () => jump(Number(range.value));
  document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); });
  const observer = new IntersectionObserver(entries => {
    if (!entries[0].isIntersecting && running) pause();
  });
  observer.observe(panel.querySelector(".mv-stage"));
  refresh();
  return { reset, pause };
}
