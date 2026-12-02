import { CalendarCheck, FileText, Wallet } from "lucide-react";

const steps = [
  {
    n: "01",
    icon: CalendarCheck,
    title: "Choose a slot",
    desc: "Only today's published schedules with open slots are shown — each visit gets a serial number and joining time.",
  },
  {
    n: "02",
    icon: Wallet,
    title: "Pay with bKash",
    desc: "You're redirected to secure bKash checkout. Your invoice PDF arrives by email the moment payment succeeds.",
  },
  {
    n: "03",
    icon: FileText,
    title: "Join & get prescription",
    desc: "Meet your doctor over video at your serial time. After a completed visit, the prescription PDF is emailed to you.",
  },
];

export default function HomeSteps() {
  return (
    <section className="bg-[#F8FAFC]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-bold tracking-wide text-indigo-600 uppercase">
            How it works
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            From booking to prescription in three steps
          </h2>
        </div>

        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {steps.map(({ n, icon: Icon, title, desc }) => (
            <li
              key={n}
              className="relative rounded-xl border border-slate-100 bg-white p-6 pt-8 shadow-soft transition-all duration-200 hover:-translate-y-1 hover:shadow-lift"
            >
              <span
                aria-hidden="true"
                className="absolute -top-4 left-6 inline-flex h-9 w-9 items-center justify-center rounded-full bg-gradient-brand text-sm font-extrabold text-white shadow-glow"
              >
                {n}
              </span>
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Icon aria-hidden="true" className="h-6 w-6" />
              </span>
              <h3 className="mt-4 text-base font-semibold text-slate-900">
                {title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">{desc}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
