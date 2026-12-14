import React from "react";

/**
 * Bold-lead-letters (Bionic-style) reading aid for ADHD focus.
 * Bolds the first ~40% of each word so eyes lock onto anchors effortlessly.
 */
export function renderBionicText(text: string, enabled: boolean): React.ReactNode {
  if (!enabled) return text;
  const tokens = text.split(/(\s+)/);
  return tokens.map((token, idx) => {
    if (!token || /^\s+$/.test(token)) return token;
    const splitAt = Math.max(1, Math.ceil(token.length * 0.42));
    const head = token.slice(0, splitAt);
    const tail = token.slice(splitAt);
    return (
      <React.Fragment key={idx}>
        <strong className="font-semibold text-[var(--text)]">{head}</strong>
        {tail}
      </React.Fragment>
    );
  });
}
