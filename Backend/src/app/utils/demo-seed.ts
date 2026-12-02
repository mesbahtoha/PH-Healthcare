import bcrypt from "bcryptjs";
import { addDays, addMinutes, set, startOfDay, subDays } from "date-fns";
import {
	AppointmentStatus,
	DoctorVerificationStatus,
	PaymentStatus,
	Role,
	ScheduleStatus,
	UserStatus,
} from "../../generated/prisma/enums";
import config from "../config";
import { prisma } from "../lib/prisma";

/**
 * Idempotent demo data seeder.
 *
 * Run it locally with `npm run seed` (point DATABASE_URL at the target DB),
 * or once against a deployed API with:
 *
 *   curl -X POST https://<backend>.vercel.app/api/v1/demo/seed \
 *        -H "x-demo-seed-secret: <DEMO_SEED_SECRET>"
 *
 * Re-running it is safe: accounts, schedules and appointments are matched by
 * their natural keys first and only created when missing.
 */

const SALT_ROUNDS = Number(config.bcrypt_salt_rounds) || 10;

const PASSWORDS = {
	admin: "Admin@12345",
	doctor: "Doctor@12345",
	patient: "Patient@12345",
};

const DEMO_DOCTORS = [
	{
		name: "Dr. Ayesha Rahman",
		email: "doctor1@phhealthcare.com",
		specialization: "Cardiology",
		licenseNumber: "BMDC-DEMO-001",
		qualifications: "MBBS, MD (Cardiology)",
		experienceYears: 12,
		bio: "Interventional cardiologist with 12 years of experience treating hypertension, heart failure and coronary artery disease.",
		consultationFee: 1200,
		contactNumber: "+8801711000001",
		address: "Dhanmondi, Dhaka",
		verificationStatus: DoctorVerificationStatus.APPROVED,
	},
	{
		name: "Dr. Tanvir Ahmed",
		email: "doctor2@phhealthcare.com",
		specialization: "Neurology",
		licenseNumber: "BMDC-DEMO-002",
		qualifications: "MBBS, FCPS (Neurology)",
		experienceYears: 9,
		bio: "Neurologist focused on migraine, epilepsy and stroke rehabilitation.",
		consultationFee: 1000,
		contactNumber: "+8801711000002",
		address: "Gulshan, Dhaka",
		verificationStatus: DoctorVerificationStatus.APPROVED,
	},
	{
		name: "Dr. Farhana Islam",
		email: "doctor3@phhealthcare.com",
		specialization: "Dermatology",
		licenseNumber: "BMDC-DEMO-003",
		qualifications: "MBBS, DDV",
		experienceYears: 7,
		bio: "Dermatologist treating acne, eczema, hair loss and cosmetic skin concerns.",
		consultationFee: 800,
		contactNumber: "+8801711000003",
		address: "Uttara, Dhaka",
		verificationStatus: DoctorVerificationStatus.APPROVED,
	},
	{
		name: "Dr. Mahmudul Hasan",
		email: "doctor4@phhealthcare.com",
		specialization: "Orthopedics",
		licenseNumber: "BMDC-DEMO-004",
		qualifications: "MBBS, MS (Orthopedics)",
		experienceYears: 15,
		bio: "Orthopedic surgeon specialising in joint replacement and sports injuries.",
		consultationFee: 1500,
		contactNumber: "+8801711000004",
		address: "Banani, Dhaka",
		verificationStatus: DoctorVerificationStatus.APPROVED,
	},
	{
		name: "Dr. Nusrat Jahan",
		email: "doctor5@phhealthcare.com",
		specialization: "Pediatrics",
		licenseNumber: "BMDC-DEMO-005",
		qualifications: "MBBS, FCPS (Pediatrics)",
		experienceYears: 6,
		bio: "Pediatrician caring for newborns, infants and children up to 16 years.",
		consultationFee: 900,
		contactNumber: "+8801711000005",
		address: "Mirpur, Dhaka",
		verificationStatus: DoctorVerificationStatus.APPROVED,
	},
	{
		name: "Dr. Imran Kabir",
		email: "doctor6@phhealthcare.com",
		specialization: "Internal Medicine",
		licenseNumber: "BMDC-DEMO-006",
		qualifications: "MBBS, MD (Internal Medicine)",
		experienceYears: 10,
		bio: "Internal medicine specialist managing diabetes, thyroid disorders and general health check-ups.",
		consultationFee: 1000,
		contactNumber: "+8801711000006",
		address: "Bashundhara, Dhaka",
		verificationStatus: DoctorVerificationStatus.APPROVED,
	},
] as const;

const PENDING_DOCTOR = {
	name: "Dr. Sadia Karim",
	email: "pendingdoctor@phhealthcare.com",
	specialization: "Gynecology",
	licenseNumber: "BMDC-DEMO-007",
	qualifications: "MBBS, FCPS (Gynecology)",
	experienceYears: 8,
	bio: "Gynecologist with a focus on maternal health and infertility care.",
	consultationFee: 1100,
	contactNumber: "+8801711000007",
	address: "Mohakhali, Dhaka",
	verificationStatus: DoctorVerificationStatus.PENDING,
} as const;

const REJECTED_DOCTOR = {
	name: "Dr. Rafiq Chowdhury",
	email: "rejecteddoctor@phhealthcare.com",
	specialization: "ENT",
	licenseNumber: "BMDC-DEMO-008",
	qualifications: "MBBS, DLO",
	experienceYears: 4,
	bio: "ENT specialist handling sinus, ear and throat conditions.",
	consultationFee: 700,
	contactNumber: "+8801711000008",
	address: "Chattogram",
	verificationStatus: DoctorVerificationStatus.REJECTED,
	rejectionReason: "License document was unreadable. Please re-apply with a clear copy.",
} as const;

const DEMO_PATIENTS = [
	{
		name: "Rahim Uddin",
		email: "patient@phhealthcare.com",
		contactNumber: "+8801811000001",
		address: "Mohammadpur, Dhaka",
	},
	{
		name: "Fatima Akter",
		email: "patient1@phhealthcare.com",
		contactNumber: "+8801811000002",
		address: "Mirpur, Dhaka",
	},
	{
		name: "Jamal Hossain",
		email: "patient2@phhealthcare.com",
		contactNumber: "+8801811000003",
		address: "Jatrabari, Dhaka",
	},
	{
		name: "Sharmin Sultana",
		email: "patient3@phhealthcare.com",
		contactNumber: "+8801811000004",
		address: "Badda, Dhaka",
	},
	{
		name: "Nayeem Islam",
		email: "patient4@phhealthcare.com",
		contactNumber: "+8801811000005",
		address: "Savar, Dhaka",
	},
	{
		name: "Tasnim Chowdhury",
		email: "patient5@phhealthcare.com",
		contactNumber: "+8801811000006",
		address: "Uttara, Dhaka",
	},
] as const;

const DEMO_PRESCRIPTION_URL =
	"https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf";

type DoctorRecord = Awaited<ReturnType<typeof ensureDoctor>>;
type PatientRecord = Awaited<ReturnType<typeof ensurePatient>>;
type ScheduleRecord = Awaited<ReturnType<typeof ensureSchedule>>;

async function hashPassword(password: string) {
	return bcrypt.hash(password, SALT_ROUNDS);
}

async function ensureAdmin(name: string, email: string, role: Role) {
	const existing = await prisma.user.findUnique({ where: { email } });
	if (existing) return existing;

	return prisma.user.create({
		data: {
			name,
			email,
			password: await hashPassword(PASSWORDS.admin),
			role,
			emailVerified: true,
			status: UserStatus.ACTIVE,
			needPasswordChange: false,
		},
	});
}

async function ensureDoctor(
	seed: (typeof DEMO_DOCTORS)[number] | typeof PENDING_DOCTOR | typeof REJECTED_DOCTOR,
) {
	const existingUser = await prisma.user.findUnique({
		where: { email: seed.email },
		include: { doctor: true },
	});

	if (existingUser) {
		if (!existingUser.doctor) {
			return prisma.doctor.create({
				data: {
					...seed,
					userId: existingUser.id,
					reviewedAt:
						seed.verificationStatus === DoctorVerificationStatus.PENDING
							? null
							: new Date(),
				},
			});
		}
		return existingUser.doctor;
	}

	const user = await prisma.user.create({
		data: {
			name: seed.name,
			email: seed.email,
			password: await hashPassword(PASSWORDS.doctor),
			role: Role.DOCTOR,
			emailVerified: true,
			status: UserStatus.ACTIVE,
			needPasswordChange: false,
			doctor: {
				create: {
					...seed,
					reviewedAt:
						seed.verificationStatus === DoctorVerificationStatus.PENDING
							? null
							: new Date(),
				},
			},
		},
		include: { doctor: true },
	});

	if (!user.doctor) {
		throw new Error(`Doctor profile was not created for ${seed.email}`);
	}

	return user.doctor;
}

async function ensurePatient(seed: (typeof DEMO_PATIENTS)[number]) {
	const existingUser = await prisma.user.findUnique({
		where: { email: seed.email },
		include: { patient: true },
	});

	if (existingUser) {
		if (existingUser.patient) return existingUser.patient;
		return prisma.patient.create({
			data: {
				name: seed.name,
				email: seed.email,
				contactNumber: seed.contactNumber,
				address: seed.address,
				userId: existingUser.id,
			},
		});
	}

	const user = await prisma.user.create({
		data: {
			name: seed.name,
			email: seed.email,
			password: await hashPassword(PASSWORDS.patient),
			role: Role.PATIENT,
			emailVerified: true,
			status: UserStatus.ACTIVE,
			needPasswordChange: false,
			patient: {
				create: {
					name: seed.name,
					email: seed.email,
					contactNumber: seed.contactNumber,
					address: seed.address,
				},
			},
		},
		include: { patient: true },
	});

	if (!user.patient) {
		throw new Error(`Patient profile was not created for ${seed.email}`);
	}

	return user.patient;
}

function roundUpToNext20Minutes(date: Date) {
	const slotMs = 20 * 60 * 1000;
	return new Date(Math.ceil(date.getTime() / slotMs) * slotMs);
}

async function ensureSchedule(
	doctorId: string,
	startDateTime: Date,
	endDateTime: Date,
	options: {
		status?: ScheduleStatus;
		meetingLink?: string;
		availableSlots?: number;
	} = {},
) {
	const existing = await prisma.schedule.findFirst({
		where: { doctorId, startDateTime, endDateTime },
	});
	if (existing) return existing;

	const totalSlots = Math.max(
		1,
		Math.floor(
			(endDateTime.getTime() - startDateTime.getTime()) / (20 * 60 * 1000),
		),
	);

	return prisma.schedule.create({
		data: {
			doctorId,
			startDateTime,
			endDateTime,
			totalSlots,
			availableSlots: options.availableSlots ?? totalSlots,
			meetingLink:
				options.meetingLink ?? "https://meet.google.com/ph-healthcare-demo",
			status: options.status ?? ScheduleStatus.PUBLISHED,
		},
	});
}

async function ensureAppointment(input: {
	patient: PatientRecord;
	doctor: DoctorRecord;
	schedule: ScheduleRecord;
	status: AppointmentStatus;
	serialNumber?: number | null;
	joiningTime?: Date | null;
	prescriptionUrl?: string | null;
	payment?:
		| {
				status: PaymentStatus;
				amount: number;
				paid?: boolean;
				refunded?: boolean;
		  }
		| undefined;
}) {
	const {
		patient,
		doctor,
		schedule,
		status,
		serialNumber,
		joiningTime,
		prescriptionUrl,
		payment,
	} = input;

	const appointment = await prisma.apppointment.upsert({
		where: {
			unique_appointment: {
				patientId: patient.id,
				doctorId: doctor.id,
				scheduleId: schedule.id,
			},
		},
		update: {
			status,
			serialNumber: serialNumber ?? null,
			joiningTime: joiningTime ?? null,
			...(prescriptionUrl
				? {
						prescriptionUrl,
						prescriptionPublicId: "ph-healthcare-demo-prescription",
					}
				: {}),
		},
		create: {
			patientId: patient.id,
			doctorId: doctor.id,
			scheduleId: schedule.id,
			status,
			serialNumber: serialNumber ?? null,
			joiningTime: joiningTime ?? null,
			prescriptionUrl: prescriptionUrl ?? null,
			prescriptionPublicId: prescriptionUrl
				? "ph-healthcare-demo-prescription"
				: null,
		},
	});

	if (!payment) return appointment;

	const isPaid =
		payment.paid ??
		(payment.status === PaymentStatus.PAID ||
			payment.status === PaymentStatus.REFUNDED);

	const paymentData = {
		status: payment.status,
		amount: payment.amount,
		currency: "BDT",
		paymentGateway: "bkash",
		payerReference: patient.email,
		...(isPaid
			? {
					bkashPaymentId: `DEMO-PAY-${appointment.id}`,
					bkashTrxId: `DEMOTRX${appointment.id.slice(0, 8).toUpperCase()}`,
					paidAt: new Date().toISOString(),
					gatewayResponse: {
						statusCode: "0000",
						statusMessage: "Successful",
						demo: true,
					},
				}
			: {
					gatewayResponse: {
						statusCode: "2062",
						statusMessage: "Demo pending payment",
						demo: true,
					},
				}),
		...(payment.refunded
			? {
					refundTrxId: `DEMOREF${appointment.id.slice(0, 8).toUpperCase()}`,
					refundAmount: payment.amount,
					refundReason: "Patient cancelled the appointment",
					refundedAt: new Date().toISOString(),
				}
			: {}),
	};

	await prisma.payment.upsert({
		where: { appointmentId: appointment.id },
		update: paymentData,
		create: {
			appointmentId: appointment.id,
			merchantInvoiceNumber: appointment.id,
			...paymentData,
		},
	});

	return appointment;
}

async function ensureTodaysSchedule(
	doctorId: string,
	startDateTime: Date,
	endDateTime: Date,
	meetingLink: string,
) {
	const dayStart = startOfDay(startDateTime);
	const dayEnd = addDays(dayStart, 1);

	// Reuse an upcoming schedule this doctor already has today so repeated
	// seed runs do not create one schedule per invocation. If the existing
	// schedule already started, create a fresh slot later today instead.
	const existing = await prisma.schedule.findFirst({
		where: {
			doctorId,
			isDeleted: false,
			startDateTime: {
				gte: dayStart,
				lt: dayEnd,
				gt: new Date(),
			},
		},
		orderBy: { startDateTime: "asc" },
	});

	if (existing) return existing;

	return ensureSchedule(doctorId, startDateTime, endDateTime, {
		meetingLink,
	});
}

async function syncScheduleSlots(scheduleId: string) {
	const schedule = await prisma.schedule.findUnique({ where: { id: scheduleId } });
	if (!schedule) return;

	const consumedSlots = await prisma.apppointment.count({
		where: {
			scheduleId,
			status: {
				in: [
					AppointmentStatus.CONFIRMED,
					AppointmentStatus.ONGOING,
					AppointmentStatus.COMPLETED,
				],
			},
		},
	});

	await prisma.schedule.update({
		where: { id: scheduleId },
		data: {
			availableSlots: Math.max(schedule.totalSlots - consumedSlots, 0),
		},
	});
}

async function runDemoSeed() {
	console.log("[demo-seed] Starting demo data seed...");

	const superAdmin = await ensureAdmin(
		"Demo Super Admin",
		"superadmin@phhealthcare.com",
		Role.SUPER_ADMIN,
	);
	const admin = await ensureAdmin(
		"Demo Admin",
		"admin@phhealthcare.com",
		Role.ADMIN,
	);

	const doctors = await Promise.all(DEMO_DOCTORS.map(ensureDoctor));
	const patients = await Promise.all(DEMO_PATIENTS.map(ensurePatient));

	await ensureDoctor(PENDING_DOCTOR);
	await ensureDoctor(REJECTED_DOCTOR);

	const now = new Date();
	const endOfToday = set(now, {
		hours: 23,
		minutes: 59,
		seconds: 0,
		milliseconds: 0,
	});
	const tomorrow = addDays(startOfDay(now), 1);
	const dayAfterTomorrow = addDays(tomorrow, 1);

	// One bookable schedule per doctor for today (if there is still room in the
	// day) so the public "available today" section is never empty, and one for
	// tomorrow so patients always have something to book.
	const todaySchedules: (ScheduleRecord | null)[] = [];
	const tomorrowSchedules: ScheduleRecord[] = [];

	for (let index = 0; index < doctors.length; index += 1) {
		const doctor = doctors[index];

		const todayStart = roundUpToNext20Minutes(addMinutes(now, 45));
		const threeHoursLater = addMinutes(todayStart, 180);
		const todayEnd = new Date(
			Math.min(threeHoursLater.getTime(), endOfToday.getTime()),
		);

		const canFitTodaySlot =
			todayStart.getTime() < endOfToday.getTime() &&
			todayEnd.getTime() - todayStart.getTime() >= 20 * 60 * 1000;

		todaySchedules.push(
			canFitTodaySlot
				? await ensureTodaysSchedule(
						doctor.id,
						todayStart,
						todayEnd,
						`https://meet.google.com/ph-demo-today-${index + 1}`,
					)
				: null,
		);

		const tomorrowStartHour = 9 + (index % 4) * 2;
		const tomorrowStart = set(tomorrow, {
			hours: tomorrowStartHour,
			minutes: 0,
			seconds: 0,
			milliseconds: 0,
		});
		const tomorrowEnd = addMinutes(tomorrowStart, 180);

		tomorrowSchedules.push(
			await ensureSchedule(doctor.id, tomorrowStart, tomorrowEnd, {
				meetingLink: `https://meet.google.com/ph-demo-tomorrow-${index + 1}`,
			}),
		);
	}

	// A draft schedule so the doctor dashboard shows both DRAFT and PUBLISHED.
	const draftStart = set(dayAfterTomorrow, {
		hours: 10,
		minutes: 0,
		seconds: 0,
		milliseconds: 0,
	});
	await ensureSchedule(doctors[0].id, draftStart, addMinutes(draftStart, 180), {
		status: ScheduleStatus.DRAFT,
		meetingLink: "https://meet.google.com/ph-demo-draft",
	});

	// Every write below is an upsert keyed on the natural relations, so this
	// block is safe to re-run and also fills in anything an interrupted
	// previous run missed.
	const demoPatient = patients[0];
	console.log("[demo-seed] Creating appointments, payments and history...");

		// Past appointments: one completed consultation per doctor, plus a
		// cancelled/refunded one, so every dashboard has real numbers.
		for (let index = 0; index < doctors.length; index += 1) {
			const doctor = doctors[index];
			const pastDay = subDays(startOfDay(now), 4 + index);
			const pastStart = set(pastDay, {
				hours: 10,
				minutes: 0,
				seconds: 0,
				milliseconds: 0,
			});
			const pastEnd = addMinutes(pastStart, 180);

			const pastSchedule = await ensureSchedule(doctor.id, pastStart, pastEnd, {
				meetingLink: `https://meet.google.com/ph-demo-past-${index + 1}`,
			});

			const patient = patients[index % patients.length];
			const fee = Number(doctor.consultationFee ?? 1000);

			await ensureAppointment({
				patient,
				doctor,
				schedule: pastSchedule,
				status: AppointmentStatus.COMPLETED,
				serialNumber: 1,
				joiningTime: addMinutes(pastStart, 20),
				prescriptionUrl: index === 0 ? DEMO_PRESCRIPTION_URL : null,
				payment: { status: PaymentStatus.PAID, amount: fee, paid: true },
			});

			// Second completed visit for the doctors that will have the most
			// visible dashboards (doctor1 and doctor2).
			if (index < 2) {
				await ensureAppointment({
					patient: patients[(index + 2) % patients.length],
					doctor,
					schedule: pastSchedule,
					status: AppointmentStatus.COMPLETED,
					serialNumber: 2,
					joiningTime: addMinutes(pastStart, 40),
					payment: { status: PaymentStatus.PAID, amount: fee, paid: true },
				});
			}

			await syncScheduleSlots(pastSchedule.id);
		}

		// A cancelled + refunded visit for the demo patient.
		const cancelledDay = subDays(startOfDay(now), 2);
		const cancelledStart = set(cancelledDay, {
			hours: 15,
			minutes: 0,
			seconds: 0,
			milliseconds: 0,
		});
		const cancelledSchedule = await ensureSchedule(
			doctors[2].id,
			cancelledStart,
			addMinutes(cancelledStart, 180),
			{ meetingLink: "https://meet.google.com/ph-demo-cancelled" },
		);

		await ensureAppointment({
			patient: demoPatient,
			doctor: doctors[2],
			schedule: cancelledSchedule,
			status: AppointmentStatus.CANCELLED,
			serialNumber: 1,
			joiningTime: addMinutes(cancelledStart, 20),
			payment: {
				status: PaymentStatus.REFUNDED,
				amount: Number(doctors[2].consultationFee ?? 800),
				paid: true,
				refunded: true,
			},
		});

		// Confirmed visits tomorrow.
		const tomorrowBooking = [
			{ doctor: doctors[0], patient: demoPatient, serial: 1 },
			{ doctor: doctors[0], patient: patients[5], serial: 2 },
			{ doctor: doctors[1], patient: patients[1], serial: 1 },
			{ doctor: doctors[2], patient: demoPatient, serial: 1 },
			{ doctor: doctors[3], patient: patients[2], serial: 1 },
			{ doctor: doctors[4], patient: patients[3], serial: 1 },
			{ doctor: doctors[5], patient: patients[4], serial: 1 },
		];

		for (const booking of tomorrowBooking) {
			const index = doctors.indexOf(booking.doctor);
			const schedule = tomorrowSchedules[index];
			await ensureAppointment({
				patient: booking.patient,
				doctor: booking.doctor,
				schedule,
				status: AppointmentStatus.CONFIRMED,
				serialNumber: booking.serial,
				joiningTime: addMinutes(schedule.startDateTime, booking.serial * 20),
				payment: {
					status: PaymentStatus.PAID,
					amount: Number(booking.doctor.consultationFee ?? 1000),
					paid: true,
				},
			});
			await syncScheduleSlots(schedule.id);
		}

		// A pending (unpaid) booking for the demo patient.
		await ensureAppointment({
			patient: demoPatient,
			doctor: doctors[1],
			schedule: tomorrowSchedules[1],
			status: AppointmentStatus.PENDING,
			payment: {
				status: PaymentStatus.UNPAID,
				amount: Number(doctors[1].consultationFee ?? 1000),
			},
		});
		await syncScheduleSlots(tomorrowSchedules[1].id);

		// A couple of live appointments on today's schedules.
		if (todaySchedules[0]) {
			await ensureAppointment({
				patient: patients[1],
				doctor: doctors[0],
				schedule: todaySchedules[0],
				status: AppointmentStatus.ONGOING,
				serialNumber: 1,
				joiningTime: addMinutes(todaySchedules[0].startDateTime, 20),
				payment: {
					status: PaymentStatus.PAID,
					amount: Number(doctors[0].consultationFee ?? 1200),
					paid: true,
				},
			});
			await syncScheduleSlots(todaySchedules[0].id);
		}

		if (todaySchedules[1]) {
			await ensureAppointment({
				patient: patients[2],
				doctor: doctors[1],
				schedule: todaySchedules[1],
				status: AppointmentStatus.CONFIRMED,
				serialNumber: 1,
				joiningTime: addMinutes(todaySchedules[1].startDateTime, 20),
				payment: {
					status: PaymentStatus.PAID,
					amount: Number(doctors[1].consultationFee ?? 1000),
					paid: true,
				},
			});
			await syncScheduleSlots(todaySchedules[1].id);
		}

	const summary = {
		users: await prisma.user.count(),
		doctors: await prisma.doctor.count(),
		patients: await prisma.patient.count(),
		schedules: await prisma.schedule.count(),
		appointments: await prisma.apppointment.count(),
		payments: await prisma.payment.count(),
		accounts: {
			superAdmin: { email: superAdmin.email, password: PASSWORDS.admin },
			admin: { email: admin.email, password: PASSWORDS.admin },
			doctor: { email: DEMO_DOCTORS[0].email, password: PASSWORDS.doctor },
			patient: { email: DEMO_PATIENTS[0].email, password: PASSWORDS.patient },
		},
	};

	console.log("[demo-seed] Done:", summary);
	return summary;
}

function isRetryableConnectionError(error: unknown) {
	const message = error instanceof Error ? error.message : String(error);
	return /connection|econnreset|etimedout|p1001|p1017|terminated|closed|timeout/i.test(
		message,
	);
}

/**
 * Public entry point. Neon/serverless Postgres occasionally drops an idle
 * connection mid-seed; because every write is idempotent this is safe to
 * retry a couple of times instead of failing the whole deployment step.
 */
export async function seedDemoData(attempts = 3) {
	let lastError: unknown;

	for (let attempt = 1; attempt <= attempts; attempt += 1) {
		try {
			return await runDemoSeed();
		} catch (error) {
			lastError = error;
			if (attempt === attempts || !isRetryableConnectionError(error)) {
				throw error;
			}
			console.warn(
				`[demo-seed] Connection dropped on attempt ${attempt}; retrying...`,
			);
			await new Promise((resolve) => setTimeout(resolve, attempt * 1500));
		}
	}

	throw lastError;
}

// Allow `npm run seed` (tsx) as well as the protected HTTP endpoint.
const isDirectRun =
	process.argv[1] &&
	(process.argv[1].endsWith("demo-seed.ts") ||
		process.argv[1].endsWith("demo-seed.js"));

if (isDirectRun) {
	seedDemoData()
		.then(async () => {
			await prisma.$disconnect();
			process.exit(0);
		})
		.catch(async (error) => {
			console.error("[demo-seed] Failed:", error);
			await prisma.$disconnect();
			process.exit(1);
		});
}
