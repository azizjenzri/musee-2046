"use client";

import { useState, useSyncExternalStore } from "react";
import { Square, Type, Volume2 } from "lucide-react";

const subscribeLarge = (cb: () => void) => {
  window.addEventListener("largechange", cb);
  return () => window.removeEventListener("largechange", cb);
};

/** Larger text + stronger contrast, remembered per visitor (initial value applied by an inline script in <head>). */
export function LargeTextToggle() {
  const on = useSyncExternalStore(subscribeLarge, () => document.documentElement.dataset.large === "1", () => false);
  const toggle = () => {
    const next = !on;
    document.documentElement.dataset.large = next ? "1" : "0";
    try {
      localStorage.setItem("large", next ? "1" : "0");
    } catch {}
    window.dispatchEvent(new Event("largechange"));
  };
  return (
    <button className="icon-btn" onClick={toggle} aria-pressed={on} title="Grands caractères" aria-label="Grands caractères">
      <Type size={18} aria-hidden="true" />
    </button>
  );
}

/** Reads text aloud with the browser's speech synthesis (audio description). */
export function SpeakButton({ text, label = "Écouter" }: { text: string; label?: string }) {
  const [speaking, setSpeaking] = useState(false);
  const toggle = () => {
    if (!("speechSynthesis" in window)) return;
    if (speaking) {
      speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "fr-FR";
    u.onend = () => setSpeaking(false);
    speechSynthesis.speak(u);
    setSpeaking(true);
  };
  return (
    <button className="btn btn-ghost btn-sm" onClick={toggle} aria-pressed={speaking}>
      {speaking ? <Square size={16} aria-hidden="true" /> : <Volume2 size={16} aria-hidden="true" />}
      {speaking ? "Arrêter" : label}
    </button>
  );
}

/** Switch between the full text and the "Facile à lire et à comprendre" version. */
export function ReadingModes({ full, easy }: { full: string; easy: string }) {
  const [easyMode, setEasyMode] = useState(false);
  const text = easyMode ? easy : full;
  return (
    <div>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", marginBottom: 14 }}>
        <div className="toggle" role="group" aria-label="Mode de lecture">
          <button aria-pressed={!easyMode} onClick={() => setEasyMode(false)}>Texte complet</button>
          <button aria-pressed={easyMode} onClick={() => setEasyMode(true)}>Facile à lire</button>
        </div>
        <SpeakButton text={text} />
      </div>
      <div className="prose"><p style={easyMode ? { fontSize: "1.25rem", lineHeight: 1.8 } : undefined}>{text}</p></div>
    </div>
  );
}
