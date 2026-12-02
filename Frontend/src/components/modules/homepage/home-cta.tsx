import { Button } from "@/components/ui/button";
import { ArrowRight, Stethoscope } from "lucide-react";
import Link from "next/link";

export default function HomeCta() {
  return (
    <section className="bg-[#F8FAFC]">
      <div className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 sm:pb-20 lg:pb-24">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-900 to-indigo-950 px-6 py-14 text-center sm:px-12 sm:py-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/4 h-72 w-72 rounded-full bg-violet-600/40 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 right-1/4 h-72 w-72 rounded-full bg-indigo-500/40 blur-3xl"
          />
          <div className="relative mx-auto flex max-w-2xl flex-col items-center gap-5">
            <span className="inline-flex h-14 w-14 items-center justify-center rounded-xl bg-white/10 text-white">
              <Stethoscope aria-hidden="true" className="h-6 w-6" />
            </span>
            <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Your consultation is one slot away
            </h2>
            <p className="text-base leading-relaxed text-indigo-100">
              Create a free patient account, pick an open slot for today, and
              get instant confirmation. Doctors: apply in minutes and start
              consulting after approval.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Button
                size="lg"
                className="rounded-full bg-white text-indigo-900 shadow-cta transition-all duration-200 hover:-translate-y-0.5 hover:bg-indigo-50 dark:!bg-white dark:!text-indigo-900 dark:hover:!bg-indigo-50"
                render={<Link href="/register" />}
                nativeButton={false}
              >
                Get started free
                <ArrowRight className="transition-transform group-hover:translate-x-1" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="rounded-full border-white/25 bg-transparent text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/10 hover:text-white"
                render={<Link href="/apply" />}
                nativeButton={false}
              >
                Apply as a doctor
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
