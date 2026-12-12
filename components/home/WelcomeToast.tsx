"use client";

import React, { useEffect, useState } from "react";
import { PortableText } from "@portabletext/react";
import { client } from "../../sanity/lib/client";
import { CloseIcon } from "../shed/ui";

const DISMISS_KEY = "md_welcome_dismissed_v1";

/** Sanity "welcomeText" announcement, shown like shed's cookie banner. */
export default function WelcomeToast() {
  const [body, setBody] = useState<any>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    let dismissed = false;
    try {
      dismissed = localStorage.getItem(DISMISS_KEY) === "1";
    } catch {}
    if (dismissed) return;
    client
      .fetch(`*[_type == "welcomeText"][0]{title, body}`)
      .then((d: any) => {
        if (d?.body) {
          setBody(d.body);
          const reveal = () => requestAnimationFrame(() => setShow(true));
          if ((window as any).__mdIntroDone === false) {
            window.addEventListener("md:intro-done", reveal, { once: true });
          } else reveal();
        }
      })
      .catch(() => {});
  }, []);

  const close = () => {
    setShow(false);
    try {
      localStorage.setItem(DISMISS_KEY, "1");
    } catch {}
  };

  useEffect(() => {
    if (!show) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    const t = window.setTimeout(close, 14000);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(t);
    };
  }, [show]);

  if (!body) return null;

  return (
    <aside className={`md-toast ${show ? "md-toast--visible" : ""}`} role="status" aria-label="Duyuru">
      <div className="t-p4" style={{ flex: 1, minWidth: 0 }}>
        <PortableText
          value={body}
          components={{
            block: {
              normal: ({ children }) => <p style={{ margin: 0 }}>{children}</p>,
              h1: ({ children }) => <p style={{ margin: 0, fontWeight: 600 }}>{children}</p>,
              h2: ({ children }) => <p style={{ margin: 0, fontWeight: 600 }}>{children}</p>,
              h3: ({ children }) => <p style={{ margin: 0, fontWeight: 600 }}>{children}</p>,
            },
          }}
        />
      </div>
      <button
        type="button"
        onClick={close}
        aria-label="Duyuruyu kapat"
        className="btn btn--white btn--small t-btn"
        style={{ flex: "none" }}
      >
        <span className="btn__label" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <CloseIcon className="" />
          KAPAT
        </span>
      </button>
    </aside>
  );
}
