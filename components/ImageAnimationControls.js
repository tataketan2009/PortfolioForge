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

export default function ImageAnimationControls({ value, onChange, portrait }) {
  const motion = normalizeImageMotion(value);
  const [replay, setReplay] = useState(0);
  const update = (key, setting) => onChange({ ...motion, [key]: setting });
  const source = portrait || SAMPLE_PORTRAIT;
  const preview = { ...motion, trigger: motion.trigger === "stagger" ? "stagger" : "load" };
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
    <div className={`animation-demo ${motion.trigger === "stagger" ? "animation-demo-stagger" : ""}`}>
      {Array.from({ length: motion.trigger === "stagger" ? 3 : 1 }, (_, index) =>
        <div className="animation-demo-image" key={index}>
          <ImageMotion source={source} config={preview} index={index} replay={replay}>
            <img src={source} alt="Animation preview portrait" />
          </ImageMotion>
        </div>)}
    </div>
    <div className="studio-actions"><button type="button" className="studio-button secondary" onClick={() => setReplay(n => n + 1)}>Replay effect</button></div>
    <p className="control-hint">The sample plays on demand here. Scroll and parallax triggers run as visitors move through the portfolio. Reduced-motion preferences are respected.</p>
  </details>;
}
