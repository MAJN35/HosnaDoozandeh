/**
 * Language-switch orchestrator: "ink rewrites, paper stays".
 *
 * A small state machine that lives OUTSIDE React render (a plain object held in a
 * ref). Clicks never re-render the page: only the Navbar subscribes (thumb /
 * aria-busy), and the single React commit of the whole transition is the
 * `flushSync(setLang)` at the swap, while the animated content is invisible.
 *
 *   idle ─request(t≠lang)─▶ exiting ─(exit done)─▶ swapping ─(commit, anchor, fonts)─▶ entering ─▶ idle
 *
 *   exiting  + request(lang)   → cancel: animate back from current values, no swap
 *   swapping/entering + request(t) → last-wins: `target = t`, re-run when settled
 *
 * Animations are CSS transitions on inline styles (transform/opacity only),
 * completed by `transitionend` OR a fallback timer, so nothing depends on
 * `Animation.finished` (missing in old WebViews) and nothing can stay hidden.
 */
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';
import {
  type Lang,
  applyDocumentLang,
  getInitialLang,
  persistLang,
  prefetchLangFonts,
  prefetchLangFontsOnIdle,
  syncLangToUrl,
  waitForLangFonts,
} from '../i18n/language';
import { EASE, EASE_IN, LANG, cssEase } from '../components/MotionPrimitives';

export type LangPhase = 'idle' | 'exiting' | 'swapping' | 'entering';

export interface LangSwitchSnapshot {
  /** Language currently rendered. */
  lang: Lang;
  /** Language the user last asked for (drives the thumb / aria-pressed optimistically). */
  target: Lang;
  phase: LangPhase;
}

type Timer = ReturnType<typeof setTimeout>;

const HEADER_H = 64;
const READ_LINE = HEADER_H + 16;
const ANCHOR_CANDIDATES = 'h1,h2,h3,h4,p,li,blockquote,figure,dt,dd,[data-anchor]';
// Expanded list (no `:is()`: Chrome < 88 / old WebViews throw a SyntaxError on it).
const ANCHOR_SCOPE = ['main', 'footer']
  .map((root) => ANCHOR_CANDIDATES.split(',').map((c) => `${root} ${c}`).join(','))
  .join(',');
const EASE_CSS = cssEase(EASE);
const EASE_IN_CSS = cssEase(EASE_IN);

const other = (l: Lang): Lang => (l === 'fa' ? 'en' : 'fa');

const STATUS_TEXT: Record<Lang, string> = {
  fa: 'زبان سایت: فارسی',
  en: 'Site language: English',
};

/* ------------------------------------------------------------------ */
/*  DOM helpers                                                        */
/* ------------------------------------------------------------------ */

function prefersReducedMotion(): boolean {
  try {
    return !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

function isModalOpen(): boolean {
  try {
    return !!document.querySelector('[aria-modal="true"]');
  } catch {
    return false;
  }
}

/** Inline, `!important` so the global reduced-motion rule (transition-duration: .01ms !important) can't flatten our fades. */
function setTransition(el: HTMLElement, value: string) {
  el.style.setProperty('transition', value, 'important');
}

function clearAnimStyles(el: HTMLElement) {
  el.style.removeProperty('transition');
  el.style.opacity = '';
  el.style.transform = '';
  el.style.willChange = '';
}

function reflow(el: Element) {
  // Reading layout commits the current inline style as the transition's start value.
  void (el as HTMLElement).offsetWidth;
}

/** Content units: hero columns (marked), every section's own .page-container, the footer's. */
function queryUnits(): HTMLElement[] {
  const nodes = document.querySelectorAll<HTMLElement>(
    'main [data-lang-unit], main > section > .page-container, footer > .page-container'
  );
  const out: HTMLElement[] = [];
  for (let i = 0; i < nodes.length; i++) {
    const el = nodes[i];
    // A container that holds explicitly marked units is not itself a unit.
    if (!el.hasAttribute('data-lang-unit') && el.querySelector('[data-lang-unit]')) continue;
    out.push(el);
  }
  return out;
}

function intersectsViewport(el: HTMLElement): boolean {
  const r = el.getBoundingClientRect();
  return r.height > 0 && r.bottom > HEADER_H && r.top < window.innerHeight;
}

function visibleUnits(max: number): HTMLElement[] {
  return queryUnits().filter(intersectsViewport).slice(0, max);
}

/**
 * Waits for the `prop` transition to end on every element, or for the fallback
 * timer, whichever comes first. Returns a canceller.
 */
function whenTransitionsEnd(
  els: HTMLElement[],
  prop: string,
  timeoutMs: number,
  done: () => void
): () => void {
  let pending = els.length;
  let finished = false;
  const listeners: Array<[HTMLElement, (e: TransitionEvent) => void]> = [];
  const cleanup = () => {
    clearTimeout(timer);
    for (const [el, fn] of listeners) el.removeEventListener('transitionend', fn);
  };
  const finish = () => {
    if (finished) return;
    finished = true;
    cleanup();
    done();
  };
  const timer = setTimeout(finish, timeoutMs);
  if (!pending) {
    clearTimeout(timer);
    setTimeout(finish, 0);
  }
  for (const el of els) {
    const fn = (e: TransitionEvent) => {
      if (e.target !== el || e.propertyName !== prop) return;
      el.removeEventListener('transitionend', fn);
      if (--pending <= 0) finish();
    };
    el.addEventListener('transitionend', fn);
    listeners.push([el, fn]);
  }
  return () => {
    finished = true;
    cleanup();
  };
}

/* ------------------------------------------------------------------ */
/*  Scroll anchor (Y only)                                             */
/* ------------------------------------------------------------------ */

type Anchor =
  | { kind: 'top' }
  | { kind: 'bottom' }
  | { kind: 'el'; el: Element; sectionId: string | null; ordinal: number; fraction: number; gap: number }
  | null;

/** Never throws: an exception here (mid-swap) would leave content hidden. */
function captureAnchor(): Anchor {
  try {
    return captureAnchorUnsafe();
  } catch {
    return null;
  }
}

function captureAnchorUnsafe(): Anchor {
  const root = document.documentElement;
  const y = window.pageYOffset;
  const maxY = root.scrollHeight - window.innerHeight;
  if (y < 8) return { kind: 'top' };
  if (maxY - y < 4) return { kind: 'bottom' };
  const scope = document.querySelectorAll(ANCHOR_SCOPE);
  for (let i = 0; i < scope.length; i++) {
    const el = scope[i];
    const r = el.getBoundingClientRect();
    if (r.height === 0) continue;
    if (r.bottom > READ_LINE) {
      const section = el.closest('section[id], footer');
      let ordinal = -1;
      if (section) {
        const list = section.querySelectorAll(ANCHOR_CANDIDATES);
        for (let j = 0; j < list.length; j++) if (list[j] === el) { ordinal = j; break; }
      }
      return {
        kind: 'el',
        el,
        sectionId: section?.id || null,
        ordinal,
        fraction: r.top >= READ_LINE ? 0 : (READ_LINE - r.top) / r.height,
        gap: r.top >= READ_LINE ? r.top - READ_LINE : 0,
      };
    }
  }
  return null;
}

function restoreAnchor(a: Anchor) {
  if (!a) return;
  const root = document.documentElement;
  const prev = root.style.scrollBehavior;
  root.style.scrollBehavior = 'auto'; // html has .scroll-smooth; restore must be instant
  try {
    if (a.kind === 'top') {
      if (window.pageYOffset !== 0) window.scrollTo(0, 0);
    } else if (a.kind === 'bottom') {
      window.scrollTo(0, root.scrollHeight);
    } else {
      let el: Element | null = a.el.isConnected ? a.el : null;
      if (!el && a.sectionId) {
        const sec = document.getElementById(a.sectionId);
        el = (sec && a.ordinal >= 0 && sec.querySelectorAll(ANCHOR_CANDIDATES)[a.ordinal]) || sec;
      }
      if (el) {
        const r = el.getBoundingClientRect();
        const targetTop = READ_LINE + a.gap - a.fraction * r.height;
        const delta = Math.round(r.top - targetTop);
        if (Math.abs(delta) > 1) window.scrollTo(0, window.pageYOffset + delta);
      }
    }
  } catch {
    /* anchoring is best-effort; never block the transition */
  } finally {
    root.style.scrollBehavior = prev;
  }
}

/* ------------------------------------------------------------------ */
/*  Controller                                                         */
/* ------------------------------------------------------------------ */

export class LangTransitionController {
  private lang: Lang;
  private target: Lang;
  private phase: LangPhase = 'idle';
  private snapshot: LangSwitchSnapshot;
  private listeners = new Set<() => void>();

  /** Set by the hook: commits the language to React state (called inside flushSync). */
  commit: (l: Lang) => void = () => {};
  /** Persistent role=status live region. */
  statusEl: HTMLElement | null = null;

  private timers = new Set<Timer>();
  private cancelWait: (() => void) | null = null;
  private units: HTMLElement[] = [];
  private reduced = false;
  private dir = 1; // +1 → content flows right (to LTR), -1 → left (to RTL)
  private anchor: Anchor = null;
  private anchorY = 0;
  private userScrolled = false;
  private startedAt = 0;
  private ruleDrawn = false;
  private token = 0;

  constructor(initial: Lang) {
    this.lang = initial;
    this.target = initial;
    this.snapshot = { lang: initial, target: initial, phase: 'idle' };
  }

  /* -------- store API (useSyncExternalStore) -------- */
  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  };
  getSnapshot = () => this.snapshot;
  private emit() {
    const s = this.snapshot;
    if (s.lang === this.lang && s.target === this.target && s.phase === this.phase) return;
    this.snapshot = { lang: this.lang, target: this.target, phase: this.phase };
    this.listeners.forEach((fn) => fn());
  }
  private setPhase(p: LangPhase) {
    this.phase = p;
    // Debug hook for automated tests (no-op cost).
    try {
      document.documentElement.setAttribute('data-lang-phase', p);
    } catch {
      /* ignore */
    }
    this.emit();
  }

  /** Warm the other language's fonts (hover / focus / touchstart of a language control). */
  prefetch = () => {
    prefetchLangFonts(other(this.lang));
  };

  /* -------- timers -------- */
  private after(ms: number, fn: () => void) {
    const id = setTimeout(() => {
      this.timers.delete(id);
      fn();
    }, ms);
    this.timers.add(id);
    return id;
  }
  private clearTimers() {
    this.timers.forEach((id) => clearTimeout(id));
    this.timers.clear();
    if (this.cancelWait) {
      this.cancelWait();
      this.cancelWait = null;
    }
  }

  /* -------- user input during a transition: never fight the user's scroll -------- */
  private onUserScroll = (e: Event) => {
    if (e.type === 'keydown') {
      const k = (e as KeyboardEvent).key;
      if (!/^(ArrowUp|ArrowDown|PageUp|PageDown|Home|End| |Spacebar)$/.test(k)) return;
    }
    this.userScrolled = true;
  };
  private watchUser(on: boolean) {
    const m = on ? 'addEventListener' : 'removeEventListener';
    const opts = { passive: true, capture: true } as AddEventListenerOptions;
    window[m]('wheel', this.onUserScroll, opts);
    window[m]('touchstart', this.onUserScroll, opts);
    window[m]('keydown', this.onUserScroll, opts);
  }

  /* -------- DOM targets -------- */
  private headerRow() {
    return document.querySelector<HTMLElement>('[data-lang-header-row]');
  }
  private progressFill() {
    return document.querySelector<HTMLElement>('[data-lang-progress-fill]');
  }
  private rule() {
    return document.querySelector<HTMLElement>('[data-lang-rule]');
  }

  /* ================================================================ */
  /*  Public entry point                                               */
  /* ================================================================ */
  request = (t: Lang) => {
    if (t !== 'fa' && t !== 'en') return;
    if (isModalOpen()) return;
    switch (this.phase) {
      case 'idle':
        if (t === this.lang) return;
        this.start(t);
        return;
      case 'exiting':
        if (t === this.target) return; // double click
        if (t === this.lang) this.cancel(); // changed their mind before the swap
        return;
      default:
        // swapping / entering (incl. a cancel-revert): last wins, run when settled.
        if (t !== this.target) {
          this.target = t;
          this.emit();
        }
    }
  };

  /* ================================================================ */
  /*  Phase 1: exit                                                    */
  /* ================================================================ */
  private start(t: Lang) {
    const token = ++this.token;
    this.clearTimers();
    this.target = t;
    this.reduced = prefersReducedMotion();
    this.dir = t === 'en' ? 1 : -1;
    this.startedAt = now();
    this.userScrolled = false;
    this.ruleDrawn = false;
    prefetchLangFonts(t);

    // Y anchor measured before anything moves (translateX never changes `top`).
    this.anchor = captureAnchor();
    this.anchorY = window.pageYOffset;

    document.documentElement.style.overflowAnchor = 'none';
    document.querySelector('main')?.setAttribute('aria-busy', 'true');
    this.watchUser(true);

    this.setPhase('exiting');
    mark('lang:exit-start');

    const r = this.reduced;
    const exitMs = r ? LANG.reducedOutMs : LANG.exitMs;
    const ease = r ? 'linear' : EASE_IN_CSS;

    this.units = visibleUnits(LANG.maxUnits);
    for (const el of this.units) {
      el.style.willChange = r ? 'opacity' : 'transform, opacity';
      setTransition(
        el,
        r ? `opacity ${exitMs}ms linear` : `opacity ${exitMs}ms ${ease}, transform ${exitMs}ms ${ease}`
      );
      el.style.opacity = '0';
      if (!r) el.style.transform = `translate3d(${LANG.exitTravel * this.dir}px,0,0)`;
    }

    const row = this.headerRow();
    if (row) {
      setTransition(
        row,
        r
          ? `opacity ${LANG.reducedOutMs}ms linear`
          : `opacity ${LANG.headerOutMs}ms linear ${LANG.headerOutDelay}ms`
      );
      row.style.opacity = '0';
    }

    const fill = this.progressFill();
    if (fill) {
      setTransition(fill, `opacity ${r ? LANG.reducedOutMs : LANG.progressOutMs}ms linear`);
      fill.style.opacity = '0';
    }

    if (!r) this.drawRule(token);

    // Swap at exit end: transitionend on the units (or header row) / fallback timer.
    const watched = this.units.length ? this.units : row ? [row] : [];
    const longest = this.units.length ? exitMs : r ? exitMs : LANG.headerOutDelay + LANG.headerOutMs;
    this.cancelWait = whenTransitionsEnd(watched, 'opacity', longest + 50, () => {
      this.cancelWait = null;
      if (token === this.token && this.phase === 'exiting') this.swap(token);
    });
  }

  private drawRule(token: number) {
    const rule = this.rule();
    if (!rule) return;
    rule.style.removeProperty('transition');
    rule.style.opacity = '1';
    rule.style.transformOrigin = this.dir > 0 ? 'left' : 'right'; // new start edge
    rule.style.transform = 'scaleX(0)';
    reflow(rule);
    setTransition(rule, `transform ${LANG.sweepDrawMs}ms ${EASE_CSS} ${LANG.sweepDelay}ms`);
    rule.style.transform = 'scaleX(1)';
    this.after(LANG.sweepDelay + LANG.sweepDrawMs, () => {
      if (token !== this.token) return;
      this.ruleDrawn = true;
      if (this.phase === 'entering') this.retractRule();
    });
  }

  private retractRule() {
    const rule = this.rule();
    if (!rule || rule.style.transform !== 'scaleX(1)') return;
    // Origin flips to the new END edge while fully drawn (no visible jump).
    rule.style.removeProperty('transition');
    rule.style.transformOrigin = this.dir > 0 ? 'right' : 'left';
    reflow(rule);
    setTransition(
      rule,
      `transform ${LANG.sweepRetractMs}ms ${EASE_IN_CSS}, opacity ${LANG.sweepFadeMs}ms linear ${
        LANG.sweepRetractMs - LANG.sweepFadeMs
      }ms`
    );
    rule.style.transform = 'scaleX(0)';
    rule.style.opacity = '0';
  }

  private resetRule() {
    const rule = this.rule();
    if (!rule) return;
    rule.style.removeProperty('transition');
    rule.style.transform = '';
    rule.style.transformOrigin = '';
    rule.style.opacity = '';
  }

  /* ================================================================ */
  /*  Reverse during exit: animate back, no swap                       */
  /* ================================================================ */
  private cancel() {
    const token = ++this.token;
    this.clearTimers();
    this.target = this.lang;
    this.setPhase('entering'); // a revert; further clicks queue like any entrance
    mark('lang:cancel');
    const ms = this.reduced ? LANG.reducedInMs : LANG.cancelMs;
    const ease = this.reduced ? 'linear' : EASE_CSS;
    // CSS transitions reverse from the current computed value.
    for (const el of this.units) {
      setTransition(el, `opacity ${ms}ms ${ease}, transform ${ms}ms ${ease}`);
      el.style.opacity = '1';
      if (!this.reduced) el.style.transform = 'translate3d(0,0,0)';
    }
    const row = this.headerRow();
    if (row) {
      setTransition(row, `opacity ${ms}ms ${ease}`);
      row.style.opacity = '1';
    }
    const fill = this.progressFill();
    if (fill) {
      setTransition(fill, `opacity ${ms}ms linear`);
      fill.style.opacity = '1';
    }
    const rule = this.rule();
    if (rule && !this.reduced) {
      setTransition(rule, `transform ${ms}ms ${EASE_CSS}`);
      rule.style.transform = 'scaleX(0)';
    }
    this.after(ms + LANG.fallbackSlack, () => {
      if (token === this.token) this.finish();
    });
  }

  /* ================================================================ */
  /*  Phase 2: swap (content invisible)                                */
  /* ================================================================ */
  private swap(token: number) {
    this.setPhase('swapping');
    const next = this.target;
    const hiddenSince = now();
    mark('lang:swap-start');

    // If the user scrolled during the exit, measure again (still Y only).
    if (window.pageYOffset !== this.anchorY) this.anchor = captureAnchor();

    // Units that were animated keep their hidden state; clear transitions so
    // nothing tweens while the layout changes.
    for (const el of this.units) el.style.removeProperty('transition');

    // html lang/dir + React commit in the same task → same frame.
    applyDocumentLang(next);
    try {
      flushSync(() => this.commit(next));
    } catch (err) {
      console.error('Language commit failed:', err);
    }
    this.lang = next;
    persistLang(next);
    syncLangToUrl(next);
    mark('lang:committed');

    restoreAnchor(this.anchor); // pass 1

    // Collect the NEW in-viewport units and put them in the pre-enter state
    // before the first painted frame of the new language.
    const fresh = visibleUnits(LANG.maxUnits);
    const keep = new Set(fresh);
    for (const el of this.units) {
      if (!keep.has(el) && intersectsViewport(el)) {
        keep.add(el);
        fresh.push(el);
      }
    }
    for (const el of this.units) if (!keep.has(el)) clearAnimStyles(el);
    this.units = fresh;
    for (const el of fresh) {
      el.style.removeProperty('transition');
      el.style.willChange = this.reduced ? 'opacity' : 'transform, opacity';
      el.style.opacity = '0';
      el.style.transform = this.reduced
        ? ''
        : `translate3d(${-LANG.enterTravel * this.dir}px,0,0)`;
    }
    this.announce(next);
    this.setPhase('swapping'); // re-emit with the new lang

    // Font wait: ≤ fontWaitMaxMs, and never past the total hidden budget.
    const spent = now() - hiddenSince;
    const budget = Math.max(0, Math.min(LANG.fontWaitMaxMs, LANG.hiddenMaxMs - 60 - spent));
    let entered = false;
    const go = () => {
      if (entered || token !== this.token) return;
      entered = true;
      if (!this.userScrolled) restoreAnchor(this.anchor); // pass 2 (after font reflow)
      this.enter(token);
    };
    waitForLangFonts(next, budget).then(go, go);
    this.after(budget + 40, go); // fallback, in case the promise is lost
  }

  /* ================================================================ */
  /*  Phase 3: enter                                                   */
  /* ================================================================ */
  private enter(token: number) {
    this.setPhase('entering');
    mark('lang:enter-start');
    const r = this.reduced;
    const ms = r ? LANG.reducedInMs : LANG.enterMs;
    const ease = r ? 'linear' : EASE_CSS;

    // Tiers in reading order: by row (24 px buckets), then inline-start.
    const rtl = this.lang === 'fa';
    const tiers = new Map<HTMLElement, number>();
    if (!r) {
      const sorted = this.units
        .map((el) => ({ el, rect: el.getBoundingClientRect() }))
        .sort((a, b) => {
          const ra = Math.round(Math.max(a.rect.top, HEADER_H) / 24);
          const rb = Math.round(Math.max(b.rect.top, HEADER_H) / 24);
          if (ra !== rb) return ra - rb;
          return rtl ? b.rect.right - a.rect.right : a.rect.left - b.rect.left;
        });
      sorted.forEach((s, i) => tiers.set(s.el, Math.min(i, LANG.maxStaggerTiers - 1)));
    }
    if (this.units[0]) reflow(this.units[0]);

    let maxDelay = 0;
    for (const el of this.units) {
      const delay = (tiers.get(el) || 0) * LANG.enterStagger;
      maxDelay = Math.max(maxDelay, delay);
      setTransition(
        el,
        r
          ? `opacity ${ms}ms linear`
          : `opacity ${ms}ms ${ease} ${delay}ms, transform ${ms}ms ${ease} ${delay}ms`
      );
      el.style.opacity = '1';
      if (!r) el.style.transform = 'translate3d(0,0,0)';
    }

    const row = this.headerRow();
    if (row) {
      setTransition(row, `opacity ${r ? LANG.reducedInMs : LANG.headerInMs}ms ${ease}`);
      row.style.opacity = '1';
    }
    const fill = this.progressFill();
    if (fill) {
      setTransition(
        fill,
        r
          ? `opacity ${LANG.reducedInMs}ms linear`
          : `opacity ${LANG.progressInMs}ms linear ${LANG.progressInDelay}ms`
      );
      fill.style.opacity = '1';
    }
    if (!r && this.ruleDrawn) this.retractRule();

    const total = r
      ? Math.max(ms, LANG.reducedInMs)
      : Math.max(ms + maxDelay, LANG.progressInDelay + LANG.progressInMs);
    this.after(total + LANG.fallbackSlack, () => {
      if (token === this.token) this.finish();
    });
    // Settle mark when the last content unit is done (for measurement only).
    if (this.units.length) {
      const last = this.units.filter((el) => (tiers.get(el) || 0) * LANG.enterStagger === maxDelay);
      const stop = whenTransitionsEnd(last, 'opacity', ms + maxDelay + LANG.fallbackSlack, () =>
        mark('lang:content-settled')
      );
      this.after(total + LANG.fallbackSlack + 10, stop);
    }
  }

  /* ================================================================ */
  /*  Settle                                                           */
  /* ================================================================ */
  private finish() {
    this.clearTimers();
    for (const el of this.units) clearAnimStyles(el);
    this.units = [];
    const row = this.headerRow();
    if (row) clearAnimStyles(row);
    const fill = this.progressFill();
    if (fill) clearAnimStyles(fill);
    // Let the rule finish its retract if it is still running, then reset it.
    const rule = this.rule();
    if (rule && rule.style.opacity === '0') {
      const token = this.token;
      this.after(LANG.sweepRetractMs, () => {
        if (token === this.token && this.phase === 'idle') this.resetRule();
      });
    } else {
      this.resetRule();
    }
    document.documentElement.style.overflowAnchor = '';
    document.querySelector('main')?.removeAttribute('aria-busy');
    this.watchUser(false);
    mark('lang:settled');
    this.setPhase('idle');

    // Last-wins queue.
    if (this.target !== this.lang) {
      const t = this.target;
      this.target = this.lang;
      if (isModalOpen()) {
        this.emit();
        return;
      }
      this.start(t);
    }
  }

  private announce(l: Lang) {
    const el = this.statusEl;
    if (!el) return;
    el.setAttribute('lang', l);
    el.setAttribute('dir', l === 'fa' ? 'rtl' : 'ltr');
    el.textContent = STATUS_TEXT[l];
    const token = this.token;
    // Not in `this.timers`: must survive phase changes; cleared on the next announce.
    if (this.statusTimer) clearTimeout(this.statusTimer);
    this.statusTimer = setTimeout(() => {
      if (el.textContent === STATUS_TEXT[l] || token !== this.token) el.textContent = '';
    }, 3000);
  }
  private statusTimer: Timer | null = null;

  /** Force a consistent, fully visible state (unmount / safety). */
  dispose() {
    this.token++;
    this.clearTimers();
    if (this.statusTimer) clearTimeout(this.statusTimer);
    if (this.phase !== 'idle') {
      for (const el of this.units) clearAnimStyles(el);
      this.units = [];
      const row = this.headerRow();
      if (row) clearAnimStyles(row);
      const fill = this.progressFill();
      if (fill) clearAnimStyles(fill);
      this.resetRule();
      document.documentElement.style.overflowAnchor = '';
      document.querySelector('main')?.removeAttribute('aria-busy');
      this.watchUser(false);
      this.target = this.lang;
      this.phase = 'idle';
      this.emit();
    }
  }
}

function now() {
  return typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now();
}

function mark(name: string) {
  try {
    if (typeof performance !== 'undefined' && performance.mark) performance.mark(name);
  } catch {
    /* ignore */
  }
}

/* ------------------------------------------------------------------ */
/*  React glue                                                         */
/* ------------------------------------------------------------------ */

/**
 * Owns the committed language for MainSite. Returns the rendered `lang`, the
 * controller (pass to Navbar) and a ref callback for the live region.
 */
export function useLanguageTransition() {
  const [lang, setLang] = useState<Lang>(getInitialLang);
  const ctrlRef = useRef<LangTransitionController | null>(null);
  if (!ctrlRef.current) ctrlRef.current = new LangTransitionController(lang);
  const ctrl = ctrlRef.current;
  ctrl.commit = setLang;

  // Initial html lang/dir (the boot script normally did this already).
  useLayoutEffect(() => {
    applyDocumentLang(lang);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => () => ctrl.dispose(), [ctrl]);

  // Idle prefetch of the other language's fonts (rIC / setTimeout fallback, skips Save-Data).
  useEffect(() => {
    prefetchLangFontsOnIdle(other(ctrl.getSnapshot().lang));
  }, [ctrl]);

  const statusRef = (el: HTMLDivElement | null) => {
    ctrl.statusEl = el;
  };

  return { lang, controller: ctrl, statusRef };
}

/** Subscribe to the switch state (thumb, aria-pressed, aria-busy) without re-rendering the page. */
export function useLangSwitchState(ctrl: LangTransitionController): LangSwitchSnapshot {
  return useSyncExternalStore(ctrl.subscribe, ctrl.getSnapshot, ctrl.getSnapshot);
}
