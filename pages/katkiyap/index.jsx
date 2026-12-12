import Layout from "../../components/shed/Layout";
import KatkiYap from "../../components/KatkiYapMain";

export default function KatkiYapPage() {
  return (
    <Layout
      title="Katkı Yap"
      seo={{
        description:
          "Yazın, çizimin ya da fikrin dergide veya MDBlog'da yer alsın. Mavi Dalga'ya nasıl katkı gönderebileceğini ve gönderim kurallarını öğren.",
        image: "/orangeLady.jpg",
      }}
      header={{ pill: "KATKI" }}
      footerLink={{ label: "Yayın İlkeleri", href: "/yayin-ilkelerimiz", image: "/ebruMain.jpg" }}
    >
      <KatkiYap />
    </Layout>
  );
}
