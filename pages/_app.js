import "../styles/globals.css";
import { Inter, Inter_Tight, Newsreader } from "next/font/google";
import Head from "next/head";
import { useRouter } from "next/router";
import SiteShell from "../components/shed/SiteShell";

// Free stand-ins for shed.design's licensed type:
// Owners (display) -> Inter Tight, Sequel Sans (text) -> Inter, Reckless Neue (serif) -> Newsreader
const display = Inter_Tight({
  subsets: ["latin", "latin-ext"],
  weight: ["700", "800"],
  variable: "--font-display",
  display: "swap",
});
const sans = Inter({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600"],
  variable: "--font-sans",
  display: "swap",
});
const serif = Newsreader({
  subsets: ["latin", "latin-ext"],
  weight: ["300", "400", "600"],
  variable: "--font-serif",
  display: "swap",
});

const BARE_ROUTES = ["/studio", "/elfi"];

export default function MyApp({ Component, pageProps }) {
  const router = useRouter();
  const bare = BARE_ROUTES.some((r) => router.pathname.startsWith(r));
  const pageKey = router.asPath.split("#")[0];

  return (
    <div className={`${display.variable} ${sans.variable} ${serif.variable}`}>
      <Head>
        <title key="title">Mavi Dalga Dergi</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/mavidalgalogo.png" />
      </Head>
      <style jsx global>{`
        :root {
          --font-display: ${display.style.fontFamily};
          --font-sans: ${sans.style.fontFamily};
          --font-serif: ${serif.style.fontFamily};
        }
      `}</style>
      <SiteShell pageKey={pageKey} bare={bare}>
        <Component {...pageProps} />
      </SiteShell>
    </div>
  );
}
