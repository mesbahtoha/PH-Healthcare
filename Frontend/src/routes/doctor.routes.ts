const prefix = "/doctor";

export const doctorRoutes = [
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
    title: "Practice",
    items: [
      {
        title: "Schedules",
        url: `${prefix}/schedules`,
      },
      {
        title: "Appointments",
        url: `${prefix}/appointments`,
      },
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
