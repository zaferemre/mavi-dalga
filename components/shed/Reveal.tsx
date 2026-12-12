"use client";

import React from "react";
import { useInView } from "./useInView";

type Props = {
  as?: keyof React.JSX.IntrinsicElements;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
  threshold?: number;
  /** extra props passed to the element */
  [key: string]: any;
};

/**
 * Wrapper that toggles the `is-visible` class when scrolled into view.
 * Child elements use .anim-line / .anim-fade / .split / .v-rule.
 */
export default function Reveal({
  as = "div",
  className = "",
  style,
  children,
  threshold,
  ...rest
}: Props) {
  const [ref, visible] = useInView<HTMLElement>({ threshold });
  const Tag = as as any;
  return (
    <Tag
      ref={ref}
      className={`${className} ${visible ? "is-visible" : ""}`.trim()}
      style={style}
      {...rest}
    >
      {children}
    </Tag>
  );
}
