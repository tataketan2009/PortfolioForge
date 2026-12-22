"use client";
import { useState } from "react";
import ImageMotion from "./ImageMotion";
import { imageEffects, imageTriggers, normalizeImageMotion } from "../lib/image-motion.mjs";
import { SAMPLE_PORTRAIT } from "../lib/portfolio-draft.mjs";

export function EffectOptions() {
  return imageEffects.map(([group, effects]) => <optgroup key={group} label={group}>
    {effects.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
  </optgroup>);
}

export default function ImageAnimationControls({ value, onChange, portrait, photoColor = "bw" }) {
  const motion = normalizeImageMotion(value);
  const [replay, setReplay] = useState(0);
  const update = (key, setting) => onChange({ ...motion, [key]: setting });
  const source = portrait || SAMPLE_PORTRAIT;
  const preview = { ...motion, trigger: ["stagger", "click"].includes(motion.trigger) ? motion.trigger : "load" };
  return <details className="appearance-panel studio-panel image-animation-controls" open>
    <summary><strong>Image animations</strong><span>Portrait and project images</span></summary>
    <div className="animation-fields">
      <label className="studio-field"><span>Animation effect</span>
        <select value={motion.effect} onChange={event => update("effect", event.target.value)}><EffectOptions /></select>
      </label>
      <label className="studio-field"><span>Start animation</span>
        <select value={motion.trigger} onChange={event => update("trigger", event.target.value)}>
          {imageTriggers.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select>
      </label>
      <label className="studio-field"><span>Duration · {motion.duration} ms</span>
        <input type="range" min="200" max="3000" step="100" value={motion.duration} onChange={event => update("duration", Number(event.target.value))} />
      </label>
      {motion.trigger === "stagger" && <label className="studio-field"><span>Stagger delay · {motion.stagger} ms</span>
        <input type="range" min="0" max="500" step="10" value={motion.stagger} onChange={event => update("stagger", Number(event.target.value))} />
      </label>}
    </div>
    <div className="studio-actions">
      <button type="button" className="studio-button secondary" aria-pressed={motion.trigger === "click"}
        onClick={() => update("trigger", motion.trigger === "click" ? "scroll" : "click")}>Click to play</button>
    </div>
    <div className={`animation-demo ${motion.trigger === "stagger" ? "animation-demo-stagger" : ""}`}>
      {Array.from({ length: motion.trigger === "stagger" ? 3 : 1 }, (_, index) =>
        <div className="animation-demo-image" key={index}>
          <ImageMotion source={source} config={preview} index={index} replay={replay} forceMotion>
            <img src={source} alt="Animation preview portrait"
              style={{ filter: photoColor === "color" ? "none" : "grayscale(1) contrast(1.08)" }} />
          </ImageMotion>
        </div>)}
    </div>
    <div className="studio-actions"><button type="button" className="studio-button secondary" onClick={() => setReplay(n => n + 1)}>Replay effect</button></div>
    <label className="studio-field"><span><input type="checkbox" checked={motion.allowReducedMotion} onChange={event => update("allowReducedMotion", event.target.checked)} /> Allow image motion when the device requests reduced motion</span></label>
    <p className="control-hint">The sample and live editor preview always play for testing. Portfolio previews respect the device’s reduced-motion setting unless you enable the option above.</p>
  </details>;
}
