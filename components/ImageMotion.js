"use client";
import { useEffect, useRef, useState } from "react";
import { normalizeImageMotion, particleEffects } from "../lib/image-motion.mjs";

function ParticleCanvas({ source, effect, duration, delay, onReady }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const image = new Image();
    let frame = 0, cancelled = false;
    image.onload = () => {
      if (cancelled || !canvas) return;
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(1, Math.round(rect.width));
      const height = Math.max(1, Math.round(rect.height));
      canvas.width = width; canvas.height = height;
      const ctx = canvas.getContext("2d");
      const base = document.createElement("canvas");
      base.width = width; base.height = height;
      const baseCtx = base.getContext("2d");
      if (!ctx || !baseCtx) return;
      const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
      const sw = width / scale, sh = height / scale;
      baseCtx.drawImage(image, (image.naturalWidth - sw) / 2, (image.naturalHeight - sh) * .28, sw, sh, 0, 0, width, height);
      const cols = effect === "pixels" ? 11 : 18;
      const rows = effect === "pixels" ? 9 : 14;
      const tiles = Array.from({ length: cols * rows }, (_, i) => {
        const random = n => { const x = Math.sin((i + 1) * n * 12.9898) * 43758.5453; return x - Math.floor(x); };
        return { x: (i % cols) * width / cols, y: Math.floor(i / cols) * height / rows,
          dx: (random(1) - .5) * width * 1.7, dy: (random(2) - .5) * height * 1.7,
          turn: (random(3) - .5) * 1.4, lag: random(4) * .22 };
      });
      let start;
      onReady(true);
      function draw(time) {
        if (cancelled) return;
        if (start === undefined) start = time;
        const t = Math.max(0, Math.min(1, (time - start - delay) / duration));
        ctx.clearRect(0, 0, width, height);
        const tw = width / cols, th = height / rows;
        for (const tile of tiles) {
          const local = Math.max(0, Math.min(1, (t - tile.lag) / (1 - tile.lag)));
          const spread = effect === "dispersion" ? Math.sin(local * Math.PI) : Math.pow(1 - local, 2);
          const alpha = effect === "dispersion" ? 1 - spread * .45 : Math.min(1, local * 3);
          ctx.save(); ctx.globalAlpha = alpha;
          ctx.translate(tile.x + tw / 2 + tile.dx * spread, tile.y + th / 2 + tile.dy * spread);
          if (effect === "particles") ctx.rotate(tile.turn * spread);
          ctx.drawImage(base, tile.x, tile.y, tw, th, -tw / 2, -th / 2, tw + .5, th + .5);
          ctx.restore();
        }
        if (t < 1) frame = requestAnimationFrame(draw);
      }
      frame = requestAnimationFrame(draw);
    };
    image.onerror = () => onReady(false);
    image.src = source;
    return () => { cancelled = true; cancelAnimationFrame(frame); image.onload = null; image.onerror = null; };
  }, [source, effect, duration, delay, onReady]);
  return <canvas ref={ref} className="motion-particles" aria-hidden="true" />;
}

export default function ImageMotion({ children, source = "", config, index = 0, replay = 0, forceMotion = false, label = "Play image animation" }) {
  const { effect, trigger, duration, stagger, allowReducedMotion } = normalizeImageMotion(config);
  // A deliberate click can play motion even when automatic motion is reduced.
  const motionOverride = forceMotion || allowReducedMotion || trigger === "click";
  const delay = trigger === "stagger" ? Math.min(index, 12) * stagger : 0;
  const root = useRef(null);
  const [state, setState] = useState("idle");
  const [ready, setReady] = useState(false);
  const [clickCount, setClickCount] = useState(0);
  useEffect(() => {
    const element = root.current;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let observer, frame = 0, timer = 0, started = false;
    function play() {
      if (started) return;
      started = true; setState("playing");
      timer = window.setTimeout(() => { setState("done"); setReady(false); }, duration + delay + 100);
    }
    function updateParallax() {
      if ((preference.matches && !motionOverride) || trigger !== "parallax") return;
      const rect = element.getBoundingClientRect();
      const offset = Math.max(-24, Math.min(24, (window.innerHeight / 2 - rect.top - rect.height / 2) * .08));
      element.style.setProperty("--parallax-y", `${offset}px`);
    }
    function setup() {
      observer?.disconnect(); cancelAnimationFrame(frame); clearTimeout(timer);
      started = false; setReady(false);
      if (preference.matches && !motionOverride) { setState("done"); element.style.setProperty("--parallax-y", "0px"); return; }
      if (trigger === "click" && !clickCount && !replay) { setState("done"); return; }
      setState("pending");
      if (trigger === "load" || trigger === "click" || !("IntersectionObserver" in window)) {
        frame = requestAnimationFrame(() => { frame = requestAnimationFrame(play); });
      } else {
        observer = new IntersectionObserver(entries => {
          if (entries.some(entry => entry.isIntersecting)) { observer.disconnect(); play(); }
        }, { threshold: .12 });
        observer.observe(element);
      }
      updateParallax();
    }
    setup();
    preference.addEventListener("change", setup);
    if (trigger === "parallax") { window.addEventListener("scroll", updateParallax, { passive: true }); window.addEventListener("resize", updateParallax); }
    return () => {
      observer?.disconnect(); cancelAnimationFrame(frame); clearTimeout(timer);
      preference.removeEventListener("change", setup);
      window.removeEventListener("scroll", updateParallax); window.removeEventListener("resize", updateParallax);
      element.style.removeProperty("--parallax-y");
    };
  }, [effect, trigger, duration, delay, replay, source, motionOverride, clickCount]);
  const particles = particleEffects.has(effect) && Boolean(source) && state === "playing";
  return <div ref={root} className="image-motion" data-effect={effect} data-trigger={trigger} data-state={state}
    data-motion-override={motionOverride ? "true" : undefined} data-particle-ready={particles && ready ? "true" : undefined}
    style={{ "--motion-duration": `${duration}ms`, "--motion-delay": `${delay}ms` }}>
    <div className="motion-parallax-layer"><div className="motion-content">{children}</div></div>
    {particles && <ParticleCanvas source={source} effect={effect} duration={duration} delay={delay} onReady={setReady} />}
    {trigger === "click" && <button type="button" className="image-motion-play" aria-label={label}
      onClick={() => setClickCount(count => count + 1)}><span aria-hidden="true">▶</span> Play animation</button>}
  </div>;
}
