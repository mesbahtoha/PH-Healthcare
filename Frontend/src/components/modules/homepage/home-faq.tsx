import { ChevronDown } from "lucide-react";

const faqs = [
  {
    q: "How does same-day booking work?",
    a: "Doctors publish one schedule per day with 20-minute serials. You only ever see today's schedules that haven't started and still have open slots — fully-booked or started schedules disappear automatically.",
  },
  {
    q: "What is the cancellation and refund policy?",
    a: "Cancel more than 1 hour before the schedule's start time and your bKash payment is refunded automatically. Cancelling later still cancels the appointment, but without a refund.",
  },
  {
    q: "How do I join my consultation?",
    a: "After payment succeeds, your invoice email includes the doctor's meet link, your serial number, and your exact joining time. Just open the link when your serial approaches.",
  },
  {
    q: "When do I receive my prescription?",
    a: "Once the doctor marks your consultation completed, they write your prescription — findings plus medicines — and the PDF is emailed to you immediately.",
  },
  {
    q: "Are the doctors verified?",
    a: "Yes. Every doctor applies with credentials, verifies their email, and is reviewed by an admin team before they can publish schedules or consult patients.",
  },
];

export default function HomeFaq() {
  return (
    <section className="bg-[#F8FAFC]">
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-20 lg:py-24">
        <div className="text-center">
          <p className="text-sm font-bold tracking-wide text-indigo-600 uppercase">
            FAQ
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Questions, answered
          </h2>
        </div>

        <div className="mt-10 flex flex-col gap-3">
          {faqs.map(({ q, a }) => (
            <details
              key={q}
              className="group rounded-xl border border-slate-100 bg-white shadow-soft transition-all duration-200 open:shadow-lift"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 font-semibold text-slate-900 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:outline-none [&::-webkit-details-marker]:hidden">
                {q}
                <ChevronDown
                  aria-hidden="true"
                  className="h-5 w-5 shrink-0 text-indigo-600 transition-transform duration-200 group-open:rotate-180"
                />
              </summary>
              <p className="px-5 pb-5 text-sm leading-relaxed text-slate-500">
                {a}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
