import cookieParser from "cookie-parser";
import cors from "cors";
import express, {
	type Application,
	type NextFunction,
	type Request,
	type Response,
} from "express";
import httpStatus from "http-status";
import config from "./app/config";
import { getBkashIdToken } from "./app/lib/bkash";
import { deleteUnverifiedDoctorsOnce } from "./app/lib/cron";
import { globalErrorHandler } from "./app/middleware/globalErrorHandler";
import { notFound } from "./app/middleware/notFound";
import { AnalyticsRoutes } from "./app/module/analytics/analytics.route";
import { AppointementRoutes } from "./app/module/appointment/appointment.route";
import { AuthRoutes } from "./app/module/auth/auth.route";
import { DoctorRoutes } from "./app/module/doctor/doctor.route";
import { PaymentRoutes } from "./app/module/payment/payment.route";
import { PrescriptionRoutes } from "./app/module/prescription/prescription.route";
import { ScheduleRoutes } from "./app/module/schedule/schedule.route";
import { UserRoutes } from "./app/module/user/user.route";
import { AppError } from "./app/utils/AppError";

const app: Application = express();

app.use(
	cors({
		origin: config.frontend_url,
		credentials: true,
	}),
);

// Enable URL-encoded form data parsing
app.use(express.urlencoded({ extended: true }));

// Middleware to parse JSON bodies
app.use(express.json());
app.use(cookieParser());

app.use("/api/v1/auth", AuthRoutes);
app.use("/api/v1/user", UserRoutes);
app.use("/api/v1/appointment", AppointementRoutes);
app.use("/api/v1/doctor", DoctorRoutes);
app.use("/api/v1/schedule", ScheduleRoutes);
app.use("/api/v1/payment", PaymentRoutes);
app.use("/api/v1/prescription", PrescriptionRoutes);
app.use("/api/v1/analytics", AnalyticsRoutes);

// Serverless-safe replacement for the in-process node-cron schedule
// (serverless functions spin down, so background timers are unreliable).
// Scheduled by Vercel Cron Jobs via vercel.json -> crons; Vercel automatically
// sends `Authorization: Bearer <CRON_SECRET>` when CRON_SECRET is configured.
app.get(
	"/api/v1/cron/cleanup-unverified-doctors",
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			const authHeader = req.headers.authorization;

			// Fail closed: a destructive maintenance endpoint must never be
			// publicly callable in production just because CRON_SECRET is
			// missing from the environment.
			if (!config.cron_secret && process.env.NODE_ENV === "production") {
				throw new AppError(
					httpStatus.SERVICE_UNAVAILABLE,
					"CRON_SECRET is not configured, so the cleanup job is disabled.",
				);
			}

			if (
				config.cron_secret &&
				authHeader !== `Bearer ${config.cron_secret}`
			) {
				throw new AppError(
					httpStatus.UNAUTHORIZED,
					"Invalid cron secret. Unauthorized to run this job.",
				);
			}

			const deletedCount = await deleteUnverifiedDoctorsOnce();

			res.status(httpStatus.OK).json({
				success: true,
				message: `Cleanup finished. Deleted ${deletedCount} unverified doctor application(s) older than 1 hour.`,
				data: { deletedCount },
			});
		} catch (error) {
			next(error);
		}
	},
);

app.get("/test", async (req: Request, res: Response, next: NextFunction) => {
	try {
		const grantIdTokenResult = await getBkashIdToken();

		console.log(grantIdTokenResult);

		res.status(httpStatus.OK).json({
			success: true,
			message: "Welcome to PH Healthcare System Backend",
			data: null,
		});
	} catch (error) {
		console.log(error);
		next(error);
	}
});

// Basic route
app.get("/", async (req: Request, res: Response) => {
	res.status(httpStatus.OK).json({
		success: true,
		message: "Welcome to PH Healthcare System Backend",
	});
});

app.use(globalErrorHandler);
app.use(notFound);

export default app;
