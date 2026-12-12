import Layout from "../../components/shed/Layout";
import YayinIlkelerimizMain from "../../components/YayinIlkelerimiz";

export default function YayinIlkelerimizPage() {
  return (
    <Layout
      title="Yayın İlkelerimiz"
      seo={{
        description:
          "Mavi Dalga dergisinin 01.04.2021'de kabul ettiği yayın ilkeleri: genel, etik ve yasal ilkeler, editoryal kurallar, yazım kuralları ve dijital medya.",
      }}
      theme="blue"
      header={{ pill: "YAYIN İLKELERİ" }}
      footerLink={{ label: "Katkı Yap", href: "/katkiyap", image: "/orangeLady.jpg" }}
    >
      <YayinIlkelerimizMain />
    </Layout>
  );
}
