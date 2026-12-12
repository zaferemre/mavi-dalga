import React from "react";
import Layout from "./shed/Layout";

/**
 * MDBlog article wrapper — thin shim over the shed Layout
 * (no more old Header / Wave / Footer).
 */
export default function BlogLayout({ children, title, footerImage, seo }) {
  return (
    <Layout
      title={title || "MDBlog"}
      seo={seo}
      header={{ pill: "MDBLOG" }}
      footerLink={{
        label: "Diğer Yazılar",
        href: "/mdblog",
        image: footerImage || "/denizAna.jpg",
      }}
    >
      {children}
    </Layout>
  );
}
