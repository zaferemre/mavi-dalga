import Layout from "../../components/shed/Layout";
import BaseHero from "../../components/shed/BaseHero";
import Hakkimizda from "../../components/hakkimizda/Hakkimizda";
import Ekibimiz from "../../components/hakkimizda/Ekibimiz";
import s from "../../components/hakkimizda/Hakkimizda.module.css";
import { getTeamMembers } from "../../sanity/lib/getTeam";

export async function getStaticProps() {
  const members = await getTeamMembers().catch(() => []);
  return { props: { members: Array.isArray(members) ? members : [] }, revalidate: 60 };
}

const HakkimizdaPage = ({ members = [] }) => {
  return (
    <Layout
      title="Hakkımızda"
      header={{ pill: "BİZ KİMİZ" }}
      seo={{
        description:
          "Mavi Dalga, izini sürebildiğimiz kadarıyla 1989'dan beri yayımlanan Marmara Üniversitesi Tıp Fakültesi dergisi. Hikayemiz ve ekibimiz.",
      }}
      footerLink={{ label: "Katkı Yap", href: "/katkiyap", image: "/orangeLady.jpg" }}
    >
      <BaseHero
        title="Hakkımızda"
        titleClass={`t-h3 ${s.heroTitle}`}
        subtitle="1989’dan beri Marmara Üniversitesi Tıp Fakültesi’nin köklü dergisi. Kaçan ipin ucunu 2020’de yeniden yakaladık."
      />
      <Hakkimizda />
      <Ekibimiz initialMembers={members} />
    </Layout>
  );
};

export default HakkimizdaPage;
