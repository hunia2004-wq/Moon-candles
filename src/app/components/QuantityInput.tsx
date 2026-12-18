"use client";

import { useEffect, useState } from "react";

export default function QuantityInput({
  value,
  onCommit,
  min = 1,
  max = 999,
  className = "w-12 rounded-md py-0.5 text-center text-sm font-semibold",
  style,
}: {
  value: number;
  onCommit: (n: number) => void;
  min?: number;
  max?: number;
  className?: string;
  style?: React.CSSProperties;
}) {
  const [text, setText] = useState(String(value));

  useEffect(() => {
    setText(String(value));
  }, [value]);

  function commit() {
    const n = parseInt(text, 10);
    if (!n || n < min) {
      setText(String(value));
      return;
    }
    const safe = Math.min(n, max);
    setText(String(safe));
    if (safe !== value) onCommit(safe);
  }

  return (
    <input
      type="text"
      inputMode="numeric"
      aria-label="Quantity"
      value={text}
      onChange={(e) => setText(e.target.value.replace(/\D/g, "").slice(0, 3))}
      onFocus={(e) => e.currentTarget.select()}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
      }}
      className={className}
      style={{
        border: "1px solid rgba(0,0,0,0.25)",
        backgroundColor: "#FFFFFF",
        color: "#000000",
        ...style,
      }}
    />
  );
}