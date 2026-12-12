import Layout from "../../components/shed/Layout";
import DestekOl from "../../components/DestekOlMain";

export default function DestekOlPage() {
  return (
    <Layout
      title="Destek Ol"
      theme="blue"
      header={{ pill: "BAĞIŞ" }}
      seo={{
        description:
          "Mavi Dalga kâr amacı gütmeyen bağımsız bir öğrenci dergisi. Bağışınızla yeni sayıların çıkmasına destek olun.",
        image: "/dalgaMain.jpg",
      }}
      footerLink={{ label: "Katkı Yap", href: "/katkiyap", image: "/orangeLady.jpg" }}
    >
      <DestekOl />
    </Layout>
  );
}
