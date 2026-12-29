(() => {
  "use strict";
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const stoppers = [];
  function stopOthers(except) {
    stoppers.forEach(stop => { if (stop !== except) stop(); });
  }
  document.querySelectorAll(".tribute [data-reel]").forEach(reel => {
    const slides = Array.from(reel.querySelectorAll("[data-slide]"));
    const controls = reel.querySelector("[data-controls]");
    if (slides.length < 2 || !controls) return;
    const prev = controls.querySelector("[data-prev]");
    const next = controls.querySelector("[data-next]");
    const play = controls.querySelector("[data-play]");
    const status = controls.querySelector("[data-position]");
    const section = reel.closest("section");
    const selectors = Array.from(section.querySelectorAll("[data-select]"));
    let index = 0, timer = null;
    function show(i) {
      index = (i + slides.length) % slides.length;
      slides.forEach((slide, j) => { slide.hidden = j !== index; });
      status.textContent = (index + 1) + " / " + slides.length;
      selectors.forEach((button, j) => button.setAttribute("aria-pressed", String(j === index)));
    }
    function stop() {
      if (timer !== null) window.clearInterval(timer);
      timer = null;
      play.textContent = "Play reel";
      play.setAttribute("aria-pressed", "false");
    }
    function move(delta) { stop(); show(index + delta); }
    prev.addEventListener("click", () => move(-1));
    next.addEventListener("click", () => move(1));
    play.addEventListener("click", () => {
      if (timer !== null) return stop();
      stopOthers(stop);
      play.textContent = "Pause reel";
      play.setAttribute("aria-pressed", "true");
      timer = window.setInterval(() => show(index + 1), 5500);
    });
    selectors.forEach(button => {
      button.hidden = false;
      button.addEventListener("click", () => {
        stop(); show(Number(button.dataset.select));
        reel.scrollIntoView({block:"start", behavior:reduced.matches ? "instant" : "smooth"});
        next.focus({preventScroll:true});
      });
    });
    reel.addEventListener("focusin", e => { if (!controls.contains(e.target)) stop(); });
    reel.addEventListener("pointerenter", () => { if (timer !== null) stop(); });
    reel.addEventListener("keydown", e => {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); move(e.key === "ArrowLeft" ? -1 : 1); }
    });
    controls.hidden = false;
    show(0); stop(); stoppers.push(stop);
  });
  const stage = document.getElementById("credit-stage");
  if (stage) {
    const controls = document.getElementById("credit-controls");
    const play = document.getElementById("credit-play");
    const reset = document.getElementById("credit-reset");
    const speed = document.getElementById("credit-speed");
    const status = document.getElementById("credit-status");
    let frame = 0, last = null, position = 0, running = false;
    function stop(message = "Paused") {
      if (!running) return;
      running = false; cancelAnimationFrame(frame); frame = 0; last = null;
      play.textContent = "Play credits"; play.setAttribute("aria-pressed","false");
      status.textContent = message;
    }
    function tick(now) {
      if (!running) return;
      if (last !== null) position += Math.min(now-last, 100) * Number(speed.value) / 1000;
      last = now;
      stage.scrollTop = position;
      if (position >= stage.scrollHeight-stage.clientHeight) { stop("Credits complete"); return; }
      frame = requestAnimationFrame(tick);
    }
    play.addEventListener("click", () => {
      if (running) return stop();
      stopOthers(stop);
      if (stage.scrollTop >= stage.scrollHeight-stage.clientHeight-1) stage.scrollTop = 0;
      position = stage.scrollTop; last = null; running = true;
      status.textContent = "Playing"; play.textContent = "Pause credits"; play.setAttribute("aria-pressed","true");
      frame = requestAnimationFrame(tick);
    });
    reset.addEventListener("click", () => { stop(); stage.scrollTop = 0; status.textContent = "Ready"; });
    ["wheel","touchstart","pointerdown","keydown","focusin"].forEach(type => stage.addEventListener(type, () => stop(), {passive:true}));
    controls.hidden = false;
    play.setAttribute("aria-pressed","false");
    status.textContent = "Ready";
    stoppers.push(stop);
  }
  document.addEventListener("visibilitychange", () => { if (document.hidden) stopOthers(null); });
})();
