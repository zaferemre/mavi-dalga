export type NavLink = {
  label: string;
  href: string;
  children?: { label: string; href: string }[];
};

export const NAV_LINKS: NavLink[] = [
  {
    label: "Hakkımızda",
    href: "/hakkimizda",
    children: [{ label: "Yayın İlkelerimiz", href: "/yayin-ilkelerimiz" }],
  },
  { label: "Arşiv", href: "/arsiv" },
  { label: "MDBlog", href: "/mdblog" },
  { label: "Destek Ol", href: "/destekol" },
  {
    label: "Katkı Yap",
    href: "/katkiyap",
    children: [{ label: "Yayın İlkelerimiz", href: "/yayin-ilkelerimiz" }],
  },
  { label: "İletişim", href: "/iletisim" },
];

export const SOCIALS = [
  { label: "Instagram", href: "https://www.instagram.com/mavidalgadergi/" },
  { label: "Twitter", href: "https://twitter.com/mavidalgadergi" },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/mavidalga/" },
];

export const CONTACT_EMAIL = "info@mavidalga.org";

/** Turkish-aware uppercase (i -> İ). */
export const upTR = (s: string) => s.toLocaleUpperCase("tr-TR");
