import * as THREE from 'three';

/**
 * Single-source-of-truth animation state machine for the heroine.
 *
 *  - Exactly one "current" clip at a time. Every change is a crossfade (current → next), so weights
 *    always sum to 1 and clips never fight each other.
 *  - Looping clips (Idle, SitIdle) hold until told otherwise.
 *  - One-shot clips (Wave, Cast) play once, then automatically fade back to the scene's resting loop.
 *  - Requests made while a one-shot is running are queued (latest wins), never layered.
 *
 *    const anim = new AnimationController(model, gltf.animations);
 *    anim.setRest('Idle');                 // resting loop for the current scene
 *    anim.sequence(['Wave']);              // e.g. Idle → Wave → Idle
 *    anim.update(delta) every frame
 */
export default class AnimationController {
  constructor(root, clips, { fade = 0.6 } = {}) {
    this.mixer = new THREE.AnimationMixer(root);
    this.fade = fade;
    this.actions = {};
    clips.forEach((c) => { this.actions[c.name] = this.mixer.clipAction(c); });
    this.current = null; this.rest = 'Idle'; this.queue = null;
    this.mixer.addEventListener('finished', (e) => this._onFinished(e.action));
    for (const [name, a] of Object.entries(this.actions)) {
      const loops = name === 'Idle' || name === 'SitIdle';
      a.setLoop(loops ? THREE.LoopRepeat : THREE.LoopOnce, Infinity);
      a.clampWhenFinished = !loops;          // safety net: hold the last pose if a fade ever finishes late
    }
  }
  _isOneShot(name) { return this.actions[name]?.loop === THREE.LoopOnce; }
  _fadeTo(name, fade = this.fade) {
    const next = this.actions[name]; if (!next || next === this.current) return;
    next.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).play();
    if (this.current) this.current.crossFadeTo(next, fade, false); else next.fadeIn(fade);
    this.current = next; this.currentName = name;
  }
  /** Start (or switch) the scene's resting loop. Safe to call any time. */
  setRest(name, fade) {
    this.rest = name;
    if (!this.current) return this._fadeTo(name, fade ?? 0);
    if (this._isOneShot(this.currentName) && this.current.isRunning()) { this.queue = name; return; }
    this._fadeTo(name, fade);
  }
  /** Play a one-shot now (or after the running one-shot), then return to the rest loop. */
  play(name, fade) {
    if (!this.actions[name]) return;
    if (this.current && this._isOneShot(this.currentName) && this.current.isRunning() && this.currentName !== name) { this.queue = name; return; }
    if (this.currentName === name && this.current?.isRunning()) return;     // ignore duplicate requests
    this._fadeTo(name, fade);
  }
  sequence(names) { names.forEach((n) => this.play(n)); }
  _onFinished(action) {
    if (action !== this.current) return;
    const next = this.queue && this.actions[this.queue] ? this.queue : this.rest;
    this.queue = null;
    this._fadeTo(next);
  }
  update(dt) {
    this.mixer.update(dt);
    // hand off early: start the crossfade while the one-shot still has `fade` seconds left (no hold, no snap)
    const cur = this.current;
    if (cur && this._isOneShot(this.currentName) && cur.isRunning() && cur.time >= cur.getClip().duration - this.fade) this._onFinished(cur);
  }
  /** Debug: weights of every clip that is currently contributing. */
  weights() { return Object.fromEntries(Object.entries(this.actions).filter(([, a]) => a.isScheduled()).map(([n, a]) => [n, +a.getEffectiveWeight().toFixed(3)]).filter(([, w]) => w > 0.001)); }
}
