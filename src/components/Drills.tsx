"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { useSettings } from "@/components/SettingsProvider";
import { analyzeTaps } from "@/lib/rhythm";

const TARGET_BPM = 110;

function playTick(ref: RefObject<AudioContext | null>) {
  try {
    const ctx = ref.current;
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = 880;
    gain.gain.value = 0.05;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.05);
  } catch {
    // Audio is optional.
  }
}

function CompressionDrill() {
  const { settings } = useSettings();
  const [playing, setPlaying] = useState(false);
  const [beat, setBeat] = useState(false);
  const [testing, setTesting] = useState(false);
  const [taps, setTaps] = useState<number[]>([]);
  const audioRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      setBeat((b) => !b);
      if (settings.sound) playTick(audioRef);
    }, 60000 / TARGET_BPM);
    return () => clearInterval(timer);
  }, [playing, settings.sound]);

  function addTap() {
    const now = performance.now();
    setTaps((prev) => {
      const last = prev[prev.length - 1];
      const fresh = last !== undefined && now - last > 2000 ? [] : prev;
      return [...fresh, now].slice(-40);
    });
  }

  useEffect(() => {
    if (!testing) return;
    function onKey(event: KeyboardEvent) {
      if (event.code === "Space" && !event.repeat) {
        event.preventDefault();
        addTap();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [testing]);

  function handleStartMetronome() {
    if (settings.sound) {
      try {
        audioRef.current = audioRef.current ?? new AudioContext();
        audioRef.current.resume();
      } catch {
        // ignore
      }
    }
    setPlaying((p) => !p);
  }

  const bpm =
    taps.length >= 4
      ? Math.round(60000 / ((taps[taps.length - 1] - taps[0]) / (taps.length - 1)))
      : null;
  const verdict =
    bpm === null
      ? "Keep tapping…"
      : bpm < 100
        ? "Too slow"
        : bpm > 120
          ? "Too fast"
          : "In range";

  const stats = analyzeTaps(taps);

  return (
    <section className="space-y-4 rounded-2xl border border-line bg-surface p-5">
      <h2 className="text-lg font-semibold">Compression pacing</h2>
      <p className="text-sm text-muted">
        Chest compressions go at 100 to 120 per minute. Follow the beat at{" "}
        {TARGET_BPM}, then test your own rhythm.
      </p>

      <div className="flex items-center gap-4">
        <button
          onClick={handleStartMetronome}
          className="rounded-lg bg-sky-500 px-4 py-2 font-semibold text-zinc-950 hover:bg-sky-400"
        >
          {playing ? "Stop beat" : "Start beat"}
        </button>
        {playing && !settings.reducedMotion && (
          <span
            aria-hidden
            className={`h-6 w-6 rounded-full ${beat ? "bg-sky-400" : "bg-sky-400/25"}`}
          />
        )}
        {playing && settings.reducedMotion && (
          <span className="text-sm text-muted">Beat running at {TARGET_BPM} per minute</span>
        )}
      </div>
      <p className="text-xs text-muted">
        {settings.sound
          ? `Audio: a short tick sounds on every beat (${TARGET_BPM} per minute).`
          : "Audio cues are off. You can turn them on in Settings."}
      </p>

      <div className="space-y-3 border-t border-line pt-4">
        <button
          onClick={() => {
            setTesting((t) => !t);
            setTaps([]);
          }}
          className="rounded-lg border border-line px-4 py-2 font-medium hover:bg-surface-hover"
        >
          {testing ? "Stop test" : "Test my rhythm"}
        </button>
        {testing && (
          <>
            <div
              role="button"
              aria-label="Tap here to the rhythm, or press the space bar"
              onPointerDown={addTap}
              className="flex h-28 select-none items-center justify-center rounded-xl border border-dashed border-zinc-600 text-muted"
            >
              Tap here or press Space
            </div>
            <p aria-live="polite" className="text-sm">
              {bpm === null ? verdict : `${bpm} per minute · ${verdict}`}
            </p>
            {stats && (
              <p className="text-sm text-muted">
                Steadiness {stats.consistency}%
                {stats.drift !== null &&
                  ` · ${stats.drift > 0 ? "+" : ""}${stats.drift} per minute from first half to second half`}
              </p>
            )}
            <p className="text-xs text-muted">
              Based on tap timing only. Compression depth and chest recoil
              cannot be measured on a screen, so practice those in a certified
              course.
            </p>
          </>
        )}
      </div>
    </section>
  );
}

function BreathingCheck() {
  // Time left in tenths of a second.
  const [remaining, setRemaining] = useState<number | null>(null);

  useEffect(() => {
    if (remaining === null || remaining <= 0) return;
    const timer = setTimeout(
      () => setRemaining((r) => (r === null ? null : r - 1)),
      100
    );
    return () => clearTimeout(timer);
  }, [remaining]);

  const finished = remaining === 0;

  return (
    <section className="space-y-4 rounded-2xl border border-line bg-surface p-5">
      <h2 className="text-lg font-semibold">10-second breathing check</h2>
      <p className="text-sm text-muted">
        Look for normal breathing (not just gasps) for no more than 10 seconds,
        then decide. Do not spend longer than this.
      </p>
      <button
        onClick={() => setRemaining(100)}
        className="rounded-lg bg-sky-500 px-4 py-2 font-semibold text-zinc-950 hover:bg-sky-400"
      >
        {remaining === null ? "Start check" : "Restart"}
      </button>
      {remaining !== null && (
        <div className="space-y-2">
          <div className="h-2 overflow-hidden rounded bg-zinc-800">
            <div
              className="h-full bg-sky-400 transition-[width]"
              style={{ width: `${(remaining / 100) * 100}%` }}
            />
          </div>
          <p className="text-sm tabular-nums text-muted">
            {Math.ceil(remaining / 10)} s left
          </p>
          <p aria-live="polite" className="text-sm">
            {finished
              ? "Time is up. If the person is not breathing normally, start CPR."
              : ""}
          </p>
        </div>
      )}
    </section>
  );
}

export default function Drills() {
  return (
    <div className="space-y-4">
      <CompressionDrill />
      <BreathingCheck />
    </div>
  );
}
