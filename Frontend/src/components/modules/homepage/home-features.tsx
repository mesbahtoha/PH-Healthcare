import { CalendarCheck, FileText, Stethoscope, Wallet } from "lucide-react";

const features = [
  {
    icon: Stethoscope,
    tint: "bg-indigo-50 text-indigo-600",
    title: "Verified doctors",
    desc: "Every doctor is reviewed and approved by admins before they can publish schedules.",
  },
  {
    icon: CalendarCheck,
    tint: "bg-violet-50 text-violet-600",
    title: "Same-day slots",
    desc: "20-minute serials from published schedules. Fully-booked or started schedules disappear automatically.",
  },
  {
    icon: Wallet,
    tint: "bg-emerald-50 text-emerald-600",
    title: "bKash payments & refunds",
    desc: "Secure checkout with automatic refunds when you cancel 1+ hour before start time.",
  },
  {
    icon: FileText,
    tint: "bg-indigo-50 text-indigo-600",
    title: "Invoices & prescriptions",
    desc: "PDF invoices after payment and PDF prescriptions after completed consultations, emailed instantly.",
  },
];

export default function HomeFeatures() {
  return (
    <section className="bg-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:py-24">
        <div className="max-w-2xl">
          <p className="text-sm font-bold tracking-wide text-indigo-600 uppercase">
            Why PH Healthcare
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Built for reliable care
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-500">
            Everything from approval to prescription follows a clear,
            auditable flow you can trust.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ icon: Icon, tint, title, desc }) => (
            <article
              key={title}
              className="group rounded-xl border border-slate-100 bg-white p-6 shadow-soft transition-all duration-200 hover:-translate-y-1 hover:shadow-lift"
            >
              <span
                className={`inline-flex h-12 w-12 items-center justify-center rounded-xl ${tint}`}
              >
                <Icon aria-hidden="true" className="h-6 w-6" />
              </span>
              <h3 className="mt-4 text-base font-semibold text-slate-900">
                {title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">{desc}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
