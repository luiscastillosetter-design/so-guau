import TopBcvBar from "@/components/TopBcvBar";
import Navbar from "@/components/Navbar";
import ShowroomHero from "@/components/ShowroomHero";
import DepartmentGrid from "@/components/DepartmentGrid";
import LookbookSection from "@/components/LookbookSection";
import Footer from "@/components/Footer";
import { getCatalog } from "@/lib/catalog";

export default async function Home() {
  const catalog = await getCatalog();
  return (
    <>
      <TopBcvBar />
      <Navbar />
      <main className="pb-20 md:pb-0">
        <ShowroomHero />
        <DepartmentGrid departments={catalog.departments} />
        <LookbookSection />
      </main>
      <Footer />
    </>
  );
}
