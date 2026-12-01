"use client";

import { useEffect, useMemo, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  AiMagicIcon,
  SquareStopIcon,
  VolumeHighIcon,
} from "@hugeicons/core-free-icons";

type Props = {
  title: string;
  summary: string;
  points: string[];
  body: string;
};

export function AiTools({ title, summary, points, body }: Props) {
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState(false);
  const plain = useMemo(
    () =>
      `${title}. ${summary} ${body
        .replace(/[#>*_`\-]/g, " ")
        .replace(/\s+/g, " ")
        .trim()}`,
    [title, summary, body],
  );

  useEffect(() => {
    setSupported(typeof window !== "undefined" && "speechSynthesis" in window);
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  function toggleListen() {
    if (!supported) return;
    if (listening) {
      window.speechSynthesis.cancel();
      setListening(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(plain.slice(0, 4500));
    utterance.rate = 1;
    utterance.onend = () => setListening(false);
    utterance.onerror = () => setListening(false);
    setListening(true);
    window.speechSynthesis.speak(utterance);
  }

  return (
    <aside className="ai-panel">
      <div className="ai-panel-head">
        <div className="ai-heading">
          <span className="ai-badge" aria-hidden>
            <HugeiconsIcon icon={AiMagicIcon} size={20} strokeWidth={1.7} />
          </span>
          <div className="ai-copy">
            <p className="ai-kicker">AI summary</p>
            <h2 className="ai-title">Quick read</h2>
          </div>
        </div>
        <button
          type="button"
          className="ai-listen"
          onClick={toggleListen}
          disabled={!supported}
          aria-pressed={listening}
        >
          <HugeiconsIcon
            icon={listening ? SquareStopIcon : VolumeHighIcon}
            size={16}
            strokeWidth={1.8}
          />
          <span>{listening ? "Stop" : "Listen"}</span>
        </button>
      </div>
      <p className="ai-summary">{summary}</p>
      {points.length > 0 ? (
        <ul className="ai-points">
          {points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      ) : null}
      {!supported ? (
        <p className="ai-note">Listening needs a browser with speech support.</p>
      ) : (
        <p className="ai-note">Listen reads this story aloud in your browser.</p>
      )}
    </aside>
  );
}
