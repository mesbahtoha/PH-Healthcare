import z from "zod";

export const scheduleSchema = z
  .object({
    date: z.string().min(1, "Date is required"),
    startTime: z.string().min(1, "Start time is required"),
    endTime: z.string().min(1, "End time is required"),
    meetingLink: z.url("Enter a valid meeting link"),
  })
  .refine(
    (d) => {
      if (!d.date || !d.startTime || !d.endTime) return true;
      const start = new Date(`${d.date}T${d.startTime}`);
      const end = new Date(`${d.date}T${d.endTime}`);
      return start < end;
    },
    { message: "Start time must be before end time", path: ["endTime"] },
  )
  .refine(
    (d) => {
      if (!d.date || !d.startTime || !d.endTime) return true;
      const start = new Date(`${d.date}T${d.startTime}`);
      const end = new Date(`${d.date}T${d.endTime}`);
      const mins = (end.getTime() - start.getTime()) / 60000;
      return mins >= 180 && mins <= 480;
    },
    {
      message: "Schedule must be between 3 and 8 hours",
      path: ["endTime"],
    },
  );

export const prescriptionSchema = z.object({
  appointmentId: z.string().min(1, "Appointment is required"),
  findings: z.string().trim().min(5, "Findings must be at least 5 characters"),
  medicines: z
    .array(
      z.object({
        name: z.string().trim().min(1, "Medicine name is required"),
        dosage: z.string().trim().min(1, "Dosage is required"),
        duration: z.string().trim().min(1, "Duration is required"),
        instructions: z.string().trim().optional(),
      }),
    )
    .min(1, "Add at least one medicine"),
});

export const doctorProfileSchema = z.object({
  address: z.string().trim().min(5, "Address must be at least 5 characters").optional().or(z.literal("")),
  bio: z.string().trim().max(1000).optional().or(z.literal("")),
  consultationFee: z.coerce.number().min(0).optional(),
  contactNumber: z.string().trim().min(5, "Contact number is invalid").optional().or(z.literal("")),
});
