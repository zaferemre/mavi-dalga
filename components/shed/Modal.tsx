"use client";

import React, { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { useSite } from "./SiteContext";
import { CloseIcon } from "./ui";

const EASE = [0.43, 0.2, 0.02, 1] as const;

/**
 * shed contact-modal: white panel (blue text) slides up from the bottom,
 * leaves upwards, over a dark overlay.
 */
export default function Modal({
  open,
  onClose,
  children,
  className = "",
  style,
  label,
}: {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  label?: string;
}) {
  const { lenis } = useSite();
  const panel = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const smooth = lenis.current;
    smooth?.stop();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    returnFocus.current = document.activeElement as HTMLElement | null;

    const focusables = () =>
      panel.current
        ? Array.from(
            panel.current.querySelectorAll<HTMLElement>(
              'a[href], button:not([disabled]), input:not([disabled]), textarea, select, [tabindex]:not([tabindex="-1"])'
            )
          )
        : [];
    // move focus into the dialog once it has mounted
    const t = window.setTimeout(() => panel.current?.focus({ preventScroll: true }), 50);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key !== "Tab" || !panel.current) return;
      const items = focusables();
      if (!items.length) {
        e.preventDefault();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const inside = panel.current.contains(document.activeElement);
      if (e.shiftKey && (!inside || document.activeElement === first || document.activeElement === panel.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (!inside || document.activeElement === last)) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      smooth?.start();
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      const back = returnFocus.current;
      if (back && document.contains(back)) back.focus({ preventScroll: true });
    };
  }, [open, onClose, lenis]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open ? (
        <React.Fragment key="modal">
          <motion.div
            className="md-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            onClick={onClose}
          />
          <div className="md-modal-wrap" key="wrap">
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={label}
            ref={panel}
            tabIndex={-1}
            className={`md-modal ${className}`}
            style={style}
            data-lenis-prevent
            initial={{ y: "100lvh" }}
            animate={{ y: 0 }}
            exit={{ y: "-100lvh" }}
            transition={{ duration: 0.8, ease: EASE as any }}
          >
            <button type="button" className="md-modal__close" onClick={onClose} aria-label="Kapat">
              <CloseIcon />
            </button>
            {children}
          </motion.div>
          </div>
        </React.Fragment>
      ) : null}
    </AnimatePresence>,
    document.body
  );
}
