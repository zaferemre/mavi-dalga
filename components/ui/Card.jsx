import React from "react";

// Flat, sharp-cornered container (shed style: no radius, no shadow).
export function Card({ children, className = "" }) {
  return <div className={`bg-white ${className}`}>{children}</div>;
}

export function CardContent({ children, className = "" }) {
  return <div className={`p-4 ${className}`}>{children}</div>;
}
