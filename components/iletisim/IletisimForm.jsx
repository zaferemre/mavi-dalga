"use client";

import React, { useEffect, useRef, useState } from "react";
import emailjs from "emailjs-com";
import Reveal from "../shed/Reveal";
import { Btn, TitlePill } from "../shed/ui";
import s from "./Iletisim.module.css";

const EMPTY = { name: "", email: "", message: "" };

// EmailJS settings: read from env when set, otherwise the existing account.
// (The public key is meant to be public; never put the private key here.)
const EMAILJS_SERVICE_ID = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID || "service_rm8wtap";
const EMAILJS_TEMPLATE_ID = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID || "template_8mhrz14";
const EMAILJS_PUBLIC_KEY = process.env.EMAILJS_PUBLIC_KEY || "HDZQ8zui6yCC-Mifg";

// Spam guards: humans need a few seconds to fill the form, bots fill hidden fields.
const MIN_FILL_MS = 3000;
const COOLDOWN_MS = 60 * 1000;
const LAST_SENT_KEY = "md_contact_last_sent";

/**
 * Contact form styled like shed.design's contact modal form:
 * bordered .f-input boxes, filled blue submit pill, inline status text.
 */
export default function IletisimForm({ id }) {
  const [formData, setFormData] = useState(EMPTY);
  // idle | sending | success | error
  const [status, setStatus] = useState("idle");
  const [honeypot, setHoneypot] = useState("");
  const startedAt = useRef(0);
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (status === "success" || status === "error" || status === "cooldown") setStatus("idle");
  };

  const sending = status === "sending";
  const incomplete =
    !formData.name.trim() ||
    !/^\S+@\S+\.\S+$/.test(formData.email.trim()) ||
    !formData.message.trim();

  const sendEmail = (e) => {
    e.preventDefault();
    if (sending || incomplete) return;

    // bot filled the hidden field or submitted instantly: pretend it worked, send nothing
    if (honeypot || Date.now() - startedAt.current < MIN_FILL_MS) {
      setStatus("success");
      setFormData(EMPTY);
      return;
    }
    // one message per minute per browser
    try {
      const last = Number(localStorage.getItem(LAST_SENT_KEY) || 0);
      if (Date.now() - last < COOLDOWN_MS) {
        setStatus("cooldown");
        return;
      }
    } catch {}

    setStatus("sending");
    emailjs
      .send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        {
          from_name: formData.name,
          from_email: formData.email,
          message: formData.message,
        },
        EMAILJS_PUBLIC_KEY
      )
      .then(
        () => {
          setStatus("success");
          setFormData(EMPTY);
          try {
            localStorage.setItem(LAST_SENT_KEY, String(Date.now()));
          } catch {}
        },
        (error) => {
          console.error("Mesaj gönderme hatası:", error);
          setStatus("error");
        }
      );
  };

  return (
    <Reveal as="section" id={id} className={`${s.formSection} md-gutters`} threshold={0.1}>
      <div className={s.formIntro}>
        <div className="anim-line">
          <TitlePill fill="blue">Mesaj gönderin</TitlePill>
        </div>
        <h2 className={`${s.formTitle} t-p2 anim-line`} style={{ transitionDelay: ".1s" }}>
          İletişime geçin.
        </h2>
        <p className={`${s.formCopy} t-p2-alt anim-line`} style={{ transitionDelay: ".2s" }}>
          Formu doldurun, mesajınızı okuyup size e-posta ile dönelim.
        </p>
      </div>

      <form className={`${s.form} anim-line`} style={{ transitionDelay: ".25s" }} onSubmit={sendEmail} noValidate>
        <div className={s.row}>
          <div className="f-input">
            <label className="f-input__label" htmlFor="ilt-name">
              İsim
            </label>
            <input
              id="ilt-name"
              type="text"
              name="name"
              autoComplete="name"
              className="f-input__el"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>
          <div className="f-input">
            <label className="f-input__label" htmlFor="ilt-email">
              E-posta
            </label>
            <input
              id="ilt-email"
              type="email"
              name="email"
              autoComplete="email"
              className="f-input__el"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>
        </div>
        <div className="f-input">
          <label className="f-input__label" htmlFor="ilt-message">
            Mesajınız
          </label>
          <textarea
            id="ilt-message"
            name="message"
            className="f-input__el f-input__el--textarea"
            value={formData.message}
            onChange={handleChange}
            required
          />
        </div>
        {/* honeypot: hidden from people and screen readers, bots tend to fill it */}
        <div
          aria-hidden="true"
          style={{ position: "absolute", left: "-10000px", top: "auto", width: 1, height: 1, overflow: "hidden" }}
        >
          <label htmlFor="ilt-website">Web siteniz</label>
          <input
            id="ilt-website"
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
          />
        </div>
        <div className={s.submitRow}>
          <Btn type="submit" theme="blue" filled disabled={sending || incomplete}>
            {sending ? "Gönderiliyor…" : "Gönder"}
          </Btn>
          <p
            className={`${s.status} ${status === "error" ? s.statusError : ""}`}
            role="status"
            aria-live="polite"
          >
            {status === "success" ? "Mesajınız başarıyla gönderildi!" : null}
            {status === "error" ? "Mesaj gönderilirken bir hata oluştu. Lütfen tekrar deneyin." : null}
            {status === "cooldown" ? "Az önce bir mesaj gönderdiniz. Lütfen bir dakika sonra tekrar deneyin." : null}
          </p>
        </div>
      </form>
    </Reveal>
  );
}
