import React from "react";
import Link from "next/link";

export default function Logo({ small = false, className = "" }: { small?: boolean; className?: string }) {
  return (
    <Link href="/" className={`logo ${small ? "logo--small" : ""} ${className}`} aria-label="Mavi Dalga ana sayfa">
      mavi dalga.
    </Link>
  );
}
