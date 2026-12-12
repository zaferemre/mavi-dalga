import React from "react";

export default function Marquee({
  items,
  className = "",
  speed = 40,
}: {
  items: string[];
  className?: string;
  speed?: number;
}) {
  const row = (k: string) => (
    <span className="marquee__item" key={k} aria-hidden={k !== "a"}>
      {items.map((t, i) => (
        <React.Fragment key={i}>
          <span>{t}</span>
          <span className="marquee__sep" />
        </React.Fragment>
      ))}
    </span>
  );
  return (
    <div className={`marquee ${className}`}>
      <div className="marquee__track" style={{ animationDuration: `${speed}s` }}>
        {row("a")}
        {row("b")}
        {row("c")}
        {row("d")}
      </div>
    </div>
  );
}
