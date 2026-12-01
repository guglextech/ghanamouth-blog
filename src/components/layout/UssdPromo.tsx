"use client";

import { useEffect, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { UssdQr } from "@/components/layout/UssdQr";

const USSD_CODE = "*714*22#";
const STORAGE_KEY = "gm-ussd-promo-dismissed";

const SERVICES = [
  "Top up",
  "Airtime",
  "Data Bundle",
  "Result checkers",
  "Other services",
];

export function UssdPromo() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(STORAGE_KEY) === "1") return;
    } catch {
      /* ignore */
    }
    setVisible(true);
  }, []);

  function dismiss() {
    setVisible(false);
    try {
      window.localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      /* ignore */
    }
  }

  if (!visible) return null;

  return (
    <aside className="ussd-promo" aria-label="USSD services promo">
      <button
        type="button"
        className="ussd-promo-close"
        onClick={dismiss}
        aria-label="Dismiss promo"
      >
        <HugeiconsIcon icon={Cancel01Icon} size={14} strokeWidth={1.8} />
      </button>

      <div className="ussd-promo-qr" aria-hidden={false}>
        <UssdQr className="ussd-promo-qr-mark" />
      </div>

      <p className="ussd-promo-kicker">Dial</p>
      <p className="ussd-promo-code">{USSD_CODE}</p>
      <p className="ussd-promo-lede">Top up · Airtime · Data · Results</p>

      <ul className="ussd-promo-list">
        {SERVICES.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>

      <a className="ussd-promo-cta" href={`tel:${encodeURIComponent(USSD_CODE)}`}>
        Dial now
      </a>
    </aside>
  );
}
