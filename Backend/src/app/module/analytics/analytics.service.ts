import { format, startOfDay, startOfMonth, subDays, subMonths } from "date-fns";
import httpStatus from "http-status";
import {
	AppointmentStatus,
	DoctorVerificationStatus,
	PaymentStatus,
	ScheduleStatus,
} from "../../../generated/prisma/enums";
import { prisma } from "../../lib/prisma";
import type { RequestUser } from "../../middleware/checkAuth";
import { AppError } from "../../utils/AppError";

const CHART_DAYS = 14;
const CHART_MONTHS = 6;

type DayBucket = {
	date: string;
	label: string;
	total: number;
	completed: number;
	cancelled: number;
	amount: number;
};

type MonthBucket = {
	month: string;
	label: string;
	total: number;
	completed: number;
	cancelled: number;
	amount: number;
};

function buildDayBuckets(days = CHART_DAYS): DayBucket[] {
	const today = startOfDay(new Date());

	return Array.from({ length: days }, (_, index) => {
		const date = startOfDay(subDays(today, days - 1 - index));
		return {
			date: format(date, "yyyy-MM-dd"),
			label: format(date, "MMM d"),
			total: 0,
			completed: 0,
			cancelled: 0,
			amount: 0,
		};
	});
}

function buildMonthBuckets(months = CHART_MONTHS): MonthBucket[] {
	return Array.from({ length: months }, (_, index) => {
		const date = startOfMonth(subMonths(new Date(), months - 1 - index));
		return {
			month: format(date, "yyyy-MM"),
			label: format(date, "MMM"),
			total: 0,
			completed: 0,
			cancelled: 0,
			amount: 0,
		};
	});
}

function totalCount(groups: { _count: { _all: number } }[]) {
	return groups.reduce((sum, group) => sum + group._count._all, 0);
}

function countFor<T extends string>(
	groups: { status: T; _count: { _all: number } }[],
	status: T,
) {
	return groups.find((group) => group.status === status)?._count._all ?? 0;
}

function statusBreakdownFrom(
	groups: { status: AppointmentStatus; _count: { _all: number } }[],
) {
	return Object.values(AppointmentStatus).map((status) => ({
		status,
		count: countFor(groups, status),
	}));
}

const getAdminAnalytics = async () => {
	const rangeStart = startOfDay(subDays(new Date(), CHART_DAYS - 1));

	const [
		doctorStatusGroups,
		appointmentStatusGroups,
		totalPatients,
		paymentStatusGroups,
		recentAppointments,
		recentPatients,
		recentPayments,
		specializationGroups,
	] = await Promise.all([
		prisma.doctor.groupBy({
			by: ["verificationStatus"],
			where: { isDeleted: false },
			_count: { _all: true },
		}),
		prisma.apppointment.groupBy({
			by: ["status"],
			_count: { _all: true },
		}),
		prisma.patient.count({ where: { isDeleted: false } }),
		prisma.payment.groupBy({
			by: ["status"],
			_sum: { amount: true, refundAmount: true },
		}),
		prisma.apppointment.findMany({
			where: { schedule: { startDateTime: { gte: rangeStart } } },
			select: {
				status: true,
				schedule: { select: { startDateTime: true } },
			},
		}),
		prisma.patient.findMany({
			where: { createdAt: { gte: rangeStart } },
			select: { createdAt: true },
		}),
		prisma.payment.findMany({
			where: {
				status: PaymentStatus.PAID,
				appointment: { schedule: { startDateTime: { gte: rangeStart } } },
			},
			select: {
				amount: true,
				appointment: {
					select: { schedule: { select: { startDateTime: true } } },
				},
			},
		}),
		prisma.doctor.groupBy({
			by: ["specialization"],
			where: {
				isDeleted: false,
				verificationStatus: DoctorVerificationStatus.APPROVED,
			},
			_count: { _all: true },
		}),
	]);

	const doctorGroups = doctorStatusGroups.map((group) => ({
		status: group.verificationStatus,
		_count: group._count,
	}));

	const totalDoctors = totalCount(doctorGroups);
	const totalApprovedDoctors = countFor(
		doctorGroups,
		DoctorVerificationStatus.APPROVED,
	);
	const totalPendingDoctorApplications = countFor(
		doctorGroups,
		DoctorVerificationStatus.PENDING,
	);
	const totalRejectedDoctors = countFor(
		doctorGroups,
		DoctorVerificationStatus.REJECTED,
	);

	const totalAppointments = totalCount(appointmentStatusGroups);
	const totalCompletedAppointments = countFor(
		appointmentStatusGroups,
		AppointmentStatus.COMPLETED,
	);
	const totalCancelledAppointments = countFor(
		appointmentStatusGroups,
		AppointmentStatus.CANCELLED,
	);

	const paidPayments = paymentStatusGroups.find(
		(group) => group.status === PaymentStatus.PAID,
	);
	const refundedPayments = paymentStatusGroups.find(
		(group) => group.status === PaymentStatus.REFUNDED,
	);
	const totalRefunded = Number(refundedPayments?._sum.refundAmount || 0);
	const totalRevenue =
		(paidPayments?._sum.amount?.toNumber() || 0) - totalRefunded;

	const appointmentsByDay = buildDayBuckets();
	const appointmentsByDayMap = new Map(
		appointmentsByDay.map((bucket) => [bucket.date, bucket]),
	);

	for (const appointment of recentAppointments) {
		const key = format(appointment.schedule.startDateTime, "yyyy-MM-dd");
		const bucket = appointmentsByDayMap.get(key);
		if (!bucket) continue;

		bucket.total += 1;
		if (appointment.status === AppointmentStatus.COMPLETED) {
			bucket.completed += 1;
		}
		if (appointment.status === AppointmentStatus.CANCELLED) {
			bucket.cancelled += 1;
		}
	}

	const revenueByDay = buildDayBuckets().map((bucket) => ({
		date: bucket.date,
		label: bucket.label,
		amount: 0,
	}));
	const revenueByDayMap = new Map(
		revenueByDay.map((bucket) => [bucket.date, bucket]),
	);

	for (const payment of recentPayments) {
		const key = format(
			payment.appointment.schedule.startDateTime,
			"yyyy-MM-dd",
		);
		const bucket = revenueByDayMap.get(key);
		if (bucket) bucket.amount += Number(payment.amount);
	}

	const patientsByDay = buildDayBuckets().map((bucket) => ({
		date: bucket.date,
		label: bucket.label,
		count: 0,
	}));
	const patientsByDayMap = new Map(
		patientsByDay.map((bucket) => [bucket.date, bucket]),
	);

	for (const patient of recentPatients) {
		const key = format(patient.createdAt, "yyyy-MM-dd");
		const bucket = patientsByDayMap.get(key);
		if (bucket) bucket.count += 1;
	}

	const topSpecializations = specializationGroups
		.map((group) => ({
			name: group.specialization,
			count: group._count._all,
		}))
		.sort((a, b) => b.count - a.count)
		.slice(0, 6);

	return {
		totalDoctors,
		totalPendingDoctorApplications,
		totalApprovedDoctors,
		totalRejectedDoctors,
		totalPatients,
		totalAppointments,
		totalCompletedAppointments,
		totalCancelledAppointments,
		totalRevenue,
		totalRefunded,
		charts: {
			appointmentsByDay,
			revenueByDay,
			patientsByDay,
			statusBreakdown: statusBreakdownFrom(appointmentStatusGroups),
			doctorVerification: [
				{ status: "APPROVED", count: totalApprovedDoctors },
				{ status: "PENDING", count: totalPendingDoctorApplications },
				{ status: "REJECTED", count: totalRejectedDoctors },
			],
			topSpecializations,
		},
	};
};

const getPatientAnalytics = async (user: RequestUser) => {
	const patient = await prisma.patient.findUnique({
		where: { userId: user.userId },
	});

	if (!patient) {
		throw new AppError(httpStatus.NOT_FOUND, "Patient Profile Not Found");
	}

	const monthStart = startOfMonth(subMonths(new Date(), CHART_MONTHS - 1));

	const [
		appointmentStatusGroups,
		paymentStatusGroups,
		recentAppointments,
		recentPayments,
		doctorVisits,
	] = await Promise.all([
		prisma.apppointment.groupBy({
			by: ["status"],
			where: { patientId: patient.id },
			_count: { _all: true },
		}),
		prisma.payment.groupBy({
			by: ["status"],
			where: { appointment: { patientId: patient.id } },
			_sum: { amount: true },
		}),
		prisma.apppointment.findMany({
			where: {
				patientId: patient.id,
				schedule: { startDateTime: { gte: monthStart } },
			},
			select: {
				status: true,
				schedule: { select: { startDateTime: true } },
			},
		}),
		prisma.payment.findMany({
			where: {
				status: PaymentStatus.PAID,
				appointment: {
					patientId: patient.id,
					schedule: { startDateTime: { gte: monthStart } },
				},
			},
			select: {
				amount: true,
				appointment: {
					select: { schedule: { select: { startDateTime: true } } },
				},
			},
		}),
		prisma.apppointment.findMany({
			where: { patientId: patient.id },
			select: { doctor: { select: { name: true } } },
		}),
	]);

	const paidPayments = paymentStatusGroups.find(
		(group) => group.status === PaymentStatus.PAID,
	);
	const refundedPayments = paymentStatusGroups.find(
		(group) => group.status === PaymentStatus.REFUNDED,
	);

	const totalAmountSpent = paidPayments?._sum.amount?.toNumber() || 0;
	const totalRefunded = refundedPayments?._sum.amount?.toNumber() || 0;

	const appointmentsByMonth = buildMonthBuckets();
	const monthMap = new Map(
		appointmentsByMonth.map((bucket) => [bucket.month, bucket]),
	);

	for (const appointment of recentAppointments) {
		const key = format(appointment.schedule.startDateTime, "yyyy-MM");
		const bucket = monthMap.get(key);
		if (!bucket) continue;

		bucket.total += 1;
		if (appointment.status === AppointmentStatus.COMPLETED) {
			bucket.completed += 1;
		}
		if (appointment.status === AppointmentStatus.CANCELLED) {
			bucket.cancelled += 1;
		}
	}

	const spendingByMonth = buildMonthBuckets().map((bucket) => ({
		month: bucket.month,
		label: bucket.label,
		amount: 0,
	}));
	const spendingMap = new Map(
		spendingByMonth.map((bucket) => [bucket.month, bucket]),
	);

	for (const payment of recentPayments) {
		const key = format(payment.appointment.schedule.startDateTime, "yyyy-MM");
		const bucket = spendingMap.get(key);
		if (bucket) bucket.amount += Number(payment.amount);
	}

	const doctorCounts = new Map<string, number>();
	for (const visit of doctorVisits) {
		const name = visit.doctor.name;
		doctorCounts.set(name, (doctorCounts.get(name) ?? 0) + 1);
	}

	const topDoctors = Array.from(doctorCounts.entries())
		.map(([name, count]) => ({ name, count }))
		.sort((a, b) => b.count - a.count)
		.slice(0, 5);

	return {
		totalAppointments: totalCount(appointmentStatusGroups),
		upcomingAppointments: countFor(
			appointmentStatusGroups,
			AppointmentStatus.CONFIRMED,
		),
		completedAppointments: countFor(
			appointmentStatusGroups,
			AppointmentStatus.COMPLETED,
		),
		cancelledAppointments: countFor(
			appointmentStatusGroups,
			AppointmentStatus.CANCELLED,
		),
		totalAmountSpent,
		totalRefunded,
		charts: {
			appointmentsByMonth,
			spendingByMonth,
			statusBreakdown: statusBreakdownFrom(appointmentStatusGroups),
			topDoctors,
		},
	};
};

const getDoctorAnalytics = async (user: RequestUser) => {
	const doctor = await prisma.doctor.findUnique({
		where: { userId: user.userId },
	});

	if (!doctor) {
		throw new AppError(httpStatus.NOT_FOUND, "Doctor Profile Not Found");
	}

	const rangeStart = startOfDay(subDays(new Date(), CHART_DAYS - 1));

	const [
		appointmentStatusGroups,
		scheduleStatusGroups,
		paymentStatusGroups,
		recentAppointments,
		recentPayments,
	] = await Promise.all([
		prisma.apppointment.groupBy({
			by: ["status"],
			where: { doctorId: doctor.id },
			_count: { _all: true },
		}),
		prisma.schedule.groupBy({
			by: ["status"],
			where: { doctorId: doctor.id, isDeleted: false },
			_count: { _all: true },
		}),
		prisma.payment.groupBy({
			by: ["status"],
			where: { appointment: { doctorId: doctor.id } },
			_sum: { amount: true },
		}),
		prisma.apppointment.findMany({
			where: {
				doctorId: doctor.id,
				schedule: { startDateTime: { gte: rangeStart } },
			},
			select: {
				status: true,
				schedule: { select: { startDateTime: true } },
			},
		}),
		prisma.payment.findMany({
			where: {
				status: PaymentStatus.PAID,
				appointment: {
					doctorId: doctor.id,
					schedule: { startDateTime: { gte: rangeStart } },
				},
			},
			select: {
				amount: true,
				appointment: {
					select: { schedule: { select: { startDateTime: true } } },
				},
			},
		}),
	]);

	const paidPayments = paymentStatusGroups.find(
		(group) => group.status === PaymentStatus.PAID,
	);
	const refundedPayments = paymentStatusGroups.find(
		(group) => group.status === PaymentStatus.REFUNDED,
	);
	const totalDoctorRefunded = refundedPayments?._sum.amount?.toNumber() || 0;
	const totalDoctorEarnings =
		(paidPayments?._sum.amount?.toNumber() || 0) - totalDoctorRefunded;

	const appointmentsByDay = buildDayBuckets();
	const dayMap = new Map(
		appointmentsByDay.map((bucket) => [bucket.date, bucket]),
	);

	for (const appointment of recentAppointments) {
		const key = format(appointment.schedule.startDateTime, "yyyy-MM-dd");
		const bucket = dayMap.get(key);
		if (!bucket) continue;

		bucket.total += 1;
		if (appointment.status === AppointmentStatus.COMPLETED) {
			bucket.completed += 1;
		}
		if (appointment.status === AppointmentStatus.CANCELLED) {
			bucket.cancelled += 1;
		}
	}

	const earningsByDay = buildDayBuckets().map((bucket) => ({
		date: bucket.date,
		label: bucket.label,
		amount: 0,
	}));
	const earningsMap = new Map(
		earningsByDay.map((bucket) => [bucket.date, bucket]),
	);

	for (const payment of recentPayments) {
		const key = format(
			payment.appointment.schedule.startDateTime,
			"yyyy-MM-dd",
		);
		const bucket = earningsMap.get(key);
		if (bucket) bucket.amount += Number(payment.amount);
	}

	return {
		totalSchedules: totalCount(scheduleStatusGroups),
		publishedSchedules: countFor(
			scheduleStatusGroups,
			ScheduleStatus.PUBLISHED,
		),
		totalAppointments: totalCount(appointmentStatusGroups),
		upcomingAppointments: countFor(
			appointmentStatusGroups,
			AppointmentStatus.CONFIRMED,
		),
		ongoingAppointments: countFor(
			appointmentStatusGroups,
			AppointmentStatus.ONGOING,
		),
		completedAppointments: countFor(
			appointmentStatusGroups,
			AppointmentStatus.COMPLETED,
		),
		cancelledAppointments: countFor(
			appointmentStatusGroups,
			AppointmentStatus.CANCELLED,
		),
		totalDoctorEarnings,
		totalDoctorRefunded,
		charts: {
			appointmentsByDay,
			earningsByDay,
			statusBreakdown: statusBreakdownFrom(appointmentStatusGroups),
			scheduleStatus: [
				{
					status: "PUBLISHED",
					count: countFor(scheduleStatusGroups, ScheduleStatus.PUBLISHED),
				},
				{
					status: "DRAFT",
					count: countFor(scheduleStatusGroups, ScheduleStatus.DRAFT),
				},
			],
		},
	};
};

export const AnalyticsServices = {
	getAdminAnalytics,
	getPatientAnalytics,
	getDoctorAnalytics,
};
