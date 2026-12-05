"use client";

import { useState } from "react";
import { useSettings } from "@/components/SettingsProvider";
import { clearProgress } from "@/lib/progress-store";
import { MODE_INFO, type Mode } from "@/lib/settings";

export default function SettingsForm() {
  const { settings, update } = useSettings();
  const [cleared, setCleared] = useState(false);

  function handleReset() {
    if (window.confirm("Reset all saved progress on this device?")) {
      clearProgress();
      setCleared(true);
    }
  }

  return (
    <div className="space-y-8">
      <fieldset className="min-w-0 space-y-3">
        <legend className="mb-2 text-lg font-semibold">Practice mode</legend>
        {(Object.keys(MODE_INFO) as Mode[]).map((mode) => (
          <label
            key={mode}
            className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-surface p-4 has-[:checked]:border-sky-500/60"
          >
            <input
              type="radio"
              name="mode"
              value={mode}
              checked={settings.mode === mode}
              onChange={() => update({ mode })}
              className="mt-1"
            />
            <span className="min-w-0">
              <span className="block font-medium">{MODE_INFO[mode].label}</span>
              <span className="block text-sm text-muted">
                {MODE_INFO[mode].blurb}
              </span>
            </span>
          </label>
        ))}
      </fieldset>

      <fieldset className="min-w-0 space-y-3">
        <legend className="mb-2 text-lg font-semibold">Accessibility</legend>
        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={settings.reducedMotion}
            onChange={(e) => update({ reducedMotion: e.target.checked })}
          />
          <span>Reduce motion (no pulsing alerts or animations)</span>
        </label>
        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={settings.sound}
            onChange={(e) => update({ sound: e.target.checked })}
          />
          <span>Audio cues in drills (always paired with on-screen text)</span>
        </label>
      </fieldset>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Your data</h2>
        <p className="text-sm text-muted">
          Progress and settings are stored only in this browser. Nothing is
          sent anywhere.
        </p>
        <button
          onClick={handleReset}
          className="rounded-lg border border-line px-4 py-2 text-sm hover:bg-surface-hover"
        >
          Reset my progress
        </button>
        {cleared && <p className="text-sm text-muted">Progress cleared.</p>}
      </section>
    </div>
  );
}
