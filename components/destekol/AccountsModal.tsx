"use client";

import React from "react";
import Modal from "../shed/Modal";
import { Btn, TitlePill } from "../shed/ui";
import s from "./DestekOl.module.css";

export type Account = {
  bank: string;
  holder: string;
  notes: string[];
};

/** Bank account details, shown in the shed contact-modal (white panel, blue text). */
export default function AccountsModal({
  open,
  onClose,
  accounts,
  copied,
  onCopy,
}: {
  open: boolean;
  onClose: () => void;
  accounts: Account[];
  copied: string | null;
  onCopy: (key: string, value: string) => void;
}) {
  return (
    <Modal open={open} onClose={onClose} label="MD Hesap Bilgileri">
      <h3 className={`${s.mTitle} t-p2`}>MD Hesap Bilgileri</h3>
      <p className={`${s.mCopy} t-p2-alt`}>
        Aşağıdan uygun hesabı seçip alıcı adını tek tıkla kopyalayabilirsiniz.
      </p>

      <div className={s.accounts}>
        {accounts.map((acc, idx) => (
          <div key={acc.bank} className={`${s.account} ${idx > 0 ? "v-rule is-visible" : ""}`}>
            <TitlePill fill="blue">{`Hesap 0${idx + 1}`}</TitlePill>

            <Field label="Banka" value={acc.bank} />
            <Field
              label="Alıcı"
              value={acc.holder}
              action={
                <Btn theme="blue" small onClick={() => onCopy(`holder-${idx}`, acc.holder)}>
                  {copied === `holder-${idx}` ? "Kopyalandı" : "Kopyala"}
                </Btn>
              }
            />
            <div className={s.field}>
              <div className={s.fieldBody}>
                <div className="f-input__label">Açıklama</div>
                <ul className={`${s.notes} t-p4`}>
                  {acc.notes.map((n, i) => (
                    <li key={i}>{n}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className={s.mFooter}>
        <Btn theme="blue" onClick={onClose}>
          Kapat
        </Btn>
      </div>
    </Modal>
  );
}

function Field({ label, value, action }: { label: string; value: string; action?: React.ReactNode }) {
  return (
    <div className={s.field}>
      <div className={s.fieldBody}>
        <div className="f-input__label">{label}</div>
        <div className={`${s.fieldValue} t-p4`}>{value}</div>
      </div>
      {action}
    </div>
  );
}
