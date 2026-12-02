import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  CalendarCheck,
  ShieldCheck,
  Video,
} from "lucide-react";
import Link from "next/link";
import HeroLivePanel from "./hero-live-panel";

const trustPoints = [
  { icon: CalendarCheck, label: "Same-day booking" },
  { icon: Video, label: "Video consultation" },
  { icon: ShieldCheck, label: "Verified doctors" },
];

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-[#F8FAFC]">
      {/* Atmospheric background blobs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -left-32 h-[480px] w-[480px] rounded-full bg-indigo-200/50 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-24 -right-40 h-[560px] w-[560px] rounded-full bg-violet-200/40 blur-3xl"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-2 lg:py-24">
        {/* Copy */}
        <div className="flex flex-col items-start gap-6">
          <span className="inline-flex items-center gap-2 rounded-full bg-gradient-brand p-[1.5px] shadow-cta">
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-slate-700">
              <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-[10px] font-bold tracking-wide text-white uppercase">
                New
              </span>
              Same-day slots · bKash payments · Digital prescriptions
            </span>
          </span>

          <h1 className="text-4xl leading-[1.1] font-extrabold tracking-[-0.02em] text-slate-900 sm:text-5xl lg:text-6xl">
            Consult verified doctors{" "}
            <span className="text-gradient-brand">online, today.</span>
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-slate-500 sm:text-lg">
            Browse doctors with open slots for today, book in minutes, pay
            securely with bKash, join your video consultation, and receive
            your prescription by email.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              size="lg"
              className="rounded-full bg-gradient-brand text-white shadow-cta transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift"
              render={<Link href="/doctors" />}
              nativeButton={false}
            >
              Find a doctor
              <ArrowRight className="transition-transform group-hover:translate-x-1" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="rounded-full border-slate-200 bg-white text-slate-700 transition-all duration-200 hover:-translate-y-0.5 hover:bg-slate-50"
              render={<Link href="/apply" />}
              nativeButton={false}
            >
              Join as a doctor
            </Button>
          </div>

          <ul className="flex flex-wrap gap-x-6 gap-y-2 pt-1">
            {trustPoints.map(({ icon: Icon, label }) => (
              <li
                key={label}
                className="flex items-center gap-2 text-sm font-medium text-slate-500"
              >
                <Icon aria-hidden="true" className="size-4 text-indigo-600" />
                {label}
              </li>
            ))}
          </ul>
        </div>

        {/* Live availability visual */}
        <HeroLivePanel />
      </div>
    </section>
  );
}
