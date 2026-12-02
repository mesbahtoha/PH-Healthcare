import { FEATURES } from "@/lib/features";

const prefix = "/patient";

export const patientRoutes = [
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
    title: "Care",
    items: [
      {
        title: "Find Doctors",
        url: `${prefix}/doctors`,
      },
      {
        title: "My Appointments",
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
    ],
  },
  {
    title: "Account",
    items: [
      {
        title: "Profile",
        url: `${prefix}/profile`,
      },
      {
        title: "Settings",
        url: `${prefix}/settings`,
      },
    ],
  },
];
