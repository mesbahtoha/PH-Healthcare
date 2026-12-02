import Hero from "@/components/modules/homepage/Hero";
import HomeCta from "@/components/modules/homepage/home-cta";
import HomeDoctors from "@/components/modules/homepage/home-doctors";
import HomeFaq from "@/components/modules/homepage/home-faq";
import HomeFeatures from "@/components/modules/homepage/home-features";
import HomeStats from "@/components/modules/homepage/home-stats";
import HomeSteps from "@/components/modules/homepage/home-steps";

export const metadata = {
  title: "PH Healthcare — Consult Doctors Online",
  description:
    "Find verified doctors with today's availability, book slots, pay with bKash, and get digital prescriptions.",
};

export default function HomePage() {
  return (
    <div className="bg-[#F8FAFC]">
      <Hero />
      <HomeStats />
      <HomeFeatures />
      <HomeSteps />
      <HomeDoctors />
      <HomeFaq />
      <HomeCta />
    </div>
  );
}
