const stats = [
  { value: "20 min", label: "Consultation serials" },
  { value: "Same-day", label: "Booking window" },
  { value: "1 hour", label: "Refund protection" },
  { value: "100%", label: "Digital invoices & prescriptions" },
];

export default function HomeStats() {
  return (
    <section aria-label="Platform highlights" className="bg-[#F8FAFC]">
      <div className="mx-auto max-w-7xl px-4 pb-4 sm:px-6">
        <dl className="grid grid-cols-2 gap-5 rounded-xl border border-slate-100 bg-white p-6 shadow-soft sm:p-8 md:grid-cols-4">
          {stats.map(({ value, label }) => (
            <div key={label} className="flex flex-col text-center">
              <dt className="order-2 mt-1 text-sm font-medium text-slate-500">
                {label}
              </dt>
              <dd className="order-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                <span className="text-gradient-brand">{value}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
