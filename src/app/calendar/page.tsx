import { getDB } from "@/lib/db";
import CalendarView from "@/components/CalendarView";

export const revalidate = 30;
export const metadata = { title: "Kalender Agenda & Jadwal Aksi Relawan" };

export default async function CalendarPage() {
  const db = await getDB();
  const activities = db.activities.map((a) => ({
    id: a.id,
    title: a.title,
    description: a.description,
    date: a.date,
    deadline: a.deadline,
    location: a.location,
    organizer: a.organizer,
    type: a.type,
    category: a.category,
    quota: a.quota,
    registered: a.registered,
  }));

  return (
    <div className="pb-20 bg-[#F6F8F5] min-h-screen">
      {/* Dark Green Gradient Hero Header */}
      <section className="relative bg-gradient-to-br from-[#142818] via-[#1B3420] to-[#1E7F3B] -mt-[76px] pt-28 pb-12 sm:pt-32 sm:pb-14 px-4 sm:px-6 lg:px-8 rounded-b-[2rem] sm:rounded-b-[2.5rem] shadow-lg overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#65C947]/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="max-w-2xl space-y-2.5">
            <h1 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-black text-white leading-tight tracking-tight">
              Kalender Aksi &amp; Jadwal Kegiatan Relawan.
            </h1>
            <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
              Pantau jadwal kegiatan sosial terpadu dan rencanakan kontribusi nyata Anda bersama NARASSA.
            </p>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <CalendarView activities={activities} />
      </div>
    </div>
  );
}
