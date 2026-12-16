"use client";

import { useEffect, useState, type ReactNode } from "react";
import styles from "./FeedbackOverlay.module.css";

export function FeedbackOverlay({ confirmed, children, pendingContent, visualOnly = false }: {
  confirmed: boolean;
  children: ReactNode;
  pendingContent?: ReactNode;
  visualOnly?: boolean;
}) {
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (!confirmed) return;
    const timer = window.setTimeout(() => setDismissed(true), 5000);
    return () => window.clearTimeout(timer);
  }, [confirmed]);

  const showConfirmation = confirmed && !dismissed;
  if (!showConfirmation && !pendingContent) return null;

  const announce = showConfirmation && !visualOnly;
  return (
    <div className={styles.overlay} data-confirmed={showConfirmation || undefined} aria-hidden={visualOnly || undefined}>
      <div className={styles.card} role={announce ? "status" : undefined} aria-live={announce ? "polite" : undefined} aria-atomic={announce || undefined}>
        {showConfirmation ? children : pendingContent}
      </div>
    </div>
  );
}
