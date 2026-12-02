import { getDB, getPaymentAccounts } from "@/lib/db";
import HeroSection from "@/components/home/HeroSection";
import VolunteerSection from "@/components/home/VolunteerSection";
import DonationSection from "@/components/home/DonationSection";
import NewsSection from "@/components/home/NewsSection";
import CtaSection from "@/components/home/CtaSection";

export const revalidate = 15;

/** Hero carousel images — kegiatan lapangan & relawan */
const HERO_SLIDES = [
  "https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=1400&q=80",
  "https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1400&q=80",
  "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1400&q=80",
];

export default async function HomePage() {
  const db = await getDB();

  const activities = [...db.activities]
    .sort((a, b) => +new Date(a.deadline) - +new Date(b.deadline))
    .slice(0, 3);

  const donations = [...db.donations].sort(
    (a, b) => Number(b.featured) - Number(a.featured) || +new Date(a.endDate) - +new Date(b.endDate)
  );

  const [featuredNews, ...restNews] = db.blog;
  const sideNews = restNews.slice(0, 3);

  const paymentAccounts = getPaymentAccounts(db);

  return (
    <div className="pb-20 bg-white">
      <HeroSection slides={HERO_SLIDES} />
      <div className="relative z-20 -mt-10 rounded-t-[2rem] sm:rounded-t-[2.75rem] bg-gradient-to-b from-[#ECF6EE] via-white to-white pt-12 sm:pt-16 space-y-16 sm:space-y-20">
        <VolunteerSection activities={activities} />
        <DonationSection
          donations={donations.slice(0, 6)}
          totalCount={donations.length}
          accounts={paymentAccounts}
        />
        <NewsSection featured={featuredNews} sidePosts={sideNews} />
        <CtaSection />
      </div>
    </div>
  );
}
