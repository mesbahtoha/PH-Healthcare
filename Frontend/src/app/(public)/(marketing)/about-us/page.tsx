export const metadata = {
  title: "About us — PH Healthcare",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="text-3xl font-bold tracking-tight">About PH Healthcare</h1>
      <p className="mt-4 text-muted-foreground">
        PH Healthcare connects patients with verified doctors for online
        consultations. Patients find a doctor, book an open slot on a published
        schedule, pay with bKash, and join a video call at the scheduled time.
        Doctors run consultations and send digital prescriptions afterwards.
      </p>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border p-6">
          <h2 className="font-semibold">For patients</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Same-day booking only, 20-minute serials, instant invoice PDFs,
            transparent 1-hour refund policy, and prescriptions emailed after
            completed visits.
          </p>
        </div>
        <div className="rounded-xl border p-6">
          <h2 className="font-semibold">For doctors</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Apply with credentials, verify email, get approved by admins, then
            publish one schedule per day (3–8 hours) with your own meet link.
          </p>
        </div>
      </div>
    </div>
  );
}
