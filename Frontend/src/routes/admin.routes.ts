import { FEATURES } from "@/lib/features";

const prefix = "/admin";

export const adminRoutes = [
  {
    title: "Overview",
    items: [
      {
        title: "Dashboard",
        url: `${prefix}`,
      },
    ],
  },
  {
    title: "Management",
    items: [
      {
        title: "Doctor Approvals",
        url: `${prefix}/approve-doctor`,
      },
      {
        title: "Doctors",
        url: `${prefix}/doctors`,
      },
      {
        title: "Patients",
        url: `${prefix}/patients`,
      },
      {
        title: "Schedules",
        url: `${prefix}/schedules`,
      },
      {
        title: "Appointments",
        url: `${prefix}/appointments`,
      },
      ...(FEATURES.payments
        ? [
            {
              title: "Payments",
              url: `${prefix}/payments`,
            },
          ]
        : []),
      {
        title: "Admins",
        url: `${prefix}/admins`,
      },
    ],
  },
  {
    title: "Account",
    items: [
      {
        title: "Settings",
        url: `${prefix}/settings`,
      },
    ],
  },
];
