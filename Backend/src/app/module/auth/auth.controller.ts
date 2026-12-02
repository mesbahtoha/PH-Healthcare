import type { Request, Response } from "express";
import httpStatus from "http-status";
import config from "../../config";
import { AppError } from "../../utils/AppError";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import type { IRequestUser } from "./auth.interface";
import { AuthService } from "./auth.service";

// Browsers reject `SameSite=None` cookies that are NOT marked `Secure`, so a
// cross-site frontend (deployed frontend -> deployed API) would silently lose
// the auth cookies. Keep `secure` off only for local HTTP development.
//
// Because `None` also requires `Secure`, local HTTP development has to use
// `Lax` instead: the dev frontend (localhost:3000) and the dev API
// (localhost:5000) are cross-origin but same-site, so a `Lax` cookie is both
// accepted by the browser and sent on the credentialed fetch calls.
const isProduction = config.node_env === "production";

const cookieSecurity = {
	secure: isProduction,
	sameSite: isProduction ? ("none" as const) : ("lax" as const),
};

const registerPatient = catchAsync(async (req: Request, res: Response) => {
	// const payload = PatientValidation.PatientRegistrationZodSchema.safeParse(req.body);

	// if(!payload.success){
	// 	console.log(payload.error);
	// 	console.log(payload.error.issues);

	// 	throw new Error(payload.error.issues[0].message)
	// }

	// console.log(payload);

	const payload = req.body;

	const result = await AuthService.registerPatient(payload);

	if (result) {
		const { accessToken, refreshToken, user, patient } = result;

		res.cookie("accessToken", accessToken, {
			httpOnly: true,
			...cookieSecurity,
			maxAge: 1000 * 60 * 60 * 24, // 24 hour or 1 day
		});
		res.cookie("refreshToken", refreshToken, {
			httpOnly: true,
			...cookieSecurity,
			maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
		});

		sendResponse(res, {
			statusCode: httpStatus.CREATED,
			success: true,
			message: "Registration successful",
			data: {
				accessToken,
				refreshToken,
				user,
				patient,
			},
		});
		return;
	}

	sendResponse(res, {
		statusCode: httpStatus.CREATED,
		success: true,
		message: "Verification OTP Sent",
		data: null,
	});
});
const verifyPatientEmail = catchAsync(async (req: Request, res: Response) => {
	const payload = req.body;

	const result = await AuthService.verifyPatientEmail(payload);

	const { accessToken, refreshToken, user, patient } = result;

	res.cookie("accessToken", accessToken, {
		httpOnly: true,
		...cookieSecurity,
		maxAge: 1000 * 60 * 60 * 24, // 24 hour or 1 day
	});
	res.cookie("refreshToken", refreshToken, {
		httpOnly: true,
		...cookieSecurity,
		maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
	});

	sendResponse(res, {
		statusCode: httpStatus.CREATED,
		success: true,
		message: "Email Verified Successfully",
		data: {
			accessToken,
			refreshToken,
			user,
			patient,
		},
	});
});

const loginUser = catchAsync(async (req: Request, res: Response) => {
	const payload = req.body;
	const result = await AuthService.loginUser(payload);
	const { accessToken, refreshToken, user } = result;

	res.cookie("accessToken", accessToken, {
		httpOnly: true,
		...cookieSecurity,
		maxAge: 1000 * 60 * 60 * 24, // 24 hour or 1 day
	});
	res.cookie("refreshToken", refreshToken, {
		httpOnly: true,
		...cookieSecurity,
		maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
	});

	sendResponse(res, {
		statusCode: httpStatus.OK,
		success: true,
		message: "User logged in successfully",
		data: {
			accessToken,
			refreshToken,
			user,
		},
	});
});

const getMe = catchAsync(async (req: Request, res: Response) => {
	const user = req.user as unknown as IRequestUser;

	if (!user) {
		throw new AppError(httpStatus.UNAUTHORIZED, "User information is missing in the request");
	}

	const result = await AuthService.getMe(user);
	sendResponse(res, {
		statusCode: httpStatus.OK,
		success: true,
		message: "User profile fetched successfully",
		data: result,
	});
});

const refreshToken = catchAsync(async (req: Request, res: Response) => {
	if (!req.cookies.refreshToken) {
		throw new AppError(httpStatus.UNAUTHORIZED, "Refresh token is missing");
	}
	const result = await AuthService.refreshToken(req.cookies.refreshToken);
	const { accessToken, refreshToken: newRefreshToken } = result;

	res.cookie("accessToken", accessToken, {
		httpOnly: true,
		...cookieSecurity,
		maxAge: 1000 * 60 * 60 * 24, // 24 hour or 1 day
	});
	res.cookie("refreshToken", newRefreshToken, {
		httpOnly: true,
		...cookieSecurity,
		maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
	});

	sendResponse(res, {
		statusCode: httpStatus.OK,
		success: true,
		message: "New tokens generated successfully",
		data: {
			accessToken,
			refreshToken: newRefreshToken,
		},
	});
});
const googleLogin = catchAsync(async (req: Request, res: Response) => {
	const payload = req.body;

	const result = await AuthService.googleLogin(payload);

	const { accessToken, refreshToken } = result;

	res.cookie("accessToken", accessToken, {
		httpOnly: true,
		...cookieSecurity,
		maxAge: 1000 * 60 * 60 * 24, // 24 hour or 1 day
	});
	res.cookie("refreshToken", refreshToken, {
		httpOnly: true,
		...cookieSecurity,
		maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
	});

	sendResponse(res, {
		statusCode: httpStatus.OK,
		success: true,
		message: "New tokens generated successfully",
		data: {
			accessToken,
			refreshToken,
		},
	});
});
const forgotPassword = catchAsync(async (req: Request, res: Response) => {
	const payload = req.body;

	await AuthService.forgotPassword(payload);

	sendResponse(res, {
		statusCode: httpStatus.OK,
		success: true,
		message: `OTP Sent To Email : ${payload.email}`,
		data: null,
	});
});
const resetPassword = catchAsync(async (req: Request, res: Response) => {
	const payload = req.body;

	await AuthService.resetPassword(payload);

	sendResponse(res, {
		statusCode: httpStatus.OK,
		success: true,
		message: "Password Changed Successfully",
		data: null,
	});
});

const changePassword = catchAsync(async (req: Request, res: Response) => {
	const user = req.user!;
	await AuthService.changePassword(user.userId, req.body);
	sendResponse(res, {
		statusCode: httpStatus.OK,
		success: true,
		message: "Password changed successfully",
		data: null,
	});
});

const setPassword = catchAsync(async (req: Request, res: Response) => {
	const user = req.user!;
	await AuthService.setPassword(user.userId, req.body);
	sendResponse(res, {
		statusCode: httpStatus.OK,
		success: true,
		message: "Password set successfully",
		data: null,
	});
});

const resendPatientOtp = catchAsync(async (req: Request, res: Response) => {
	await AuthService.resendPatientOtp(req.body.email);
	sendResponse(res, {
		statusCode: httpStatus.OK,
		success: true,
		message: "Verification OTP resent",
		data: null,
	});
});

const resendDoctorOtp = catchAsync(async (req: Request, res: Response) => {
	await AuthService.resendDoctorOtp(req.body.email);
	sendResponse(res, {
		statusCode: httpStatus.OK,
		success: true,
		message: "Verification OTP resent",
		data: null,
	});
});

const createAdmin = catchAsync(async (req: Request, res: Response) => {
	const creator = req.user!;
	const result = await AuthService.createAdmin(req.body, creator);
	sendResponse(res, {
		statusCode: httpStatus.CREATED,
		success: true,
		message: "Admin created successfully",
		data: result,
	});
});

// Clears the httpOnly auth cookies. Deliberately NOT behind `auth()`: a client
// whose access token already expired (or that is already logged out) must still
// be able to drop its cookies, and this handler only ever expires them - it
// never issues tokens. Cookie attributes must mirror the ones used to set the
// cookies, otherwise the browser keeps the originals.
const logoutUser = catchAsync(async (_req: Request, res: Response) => {
	res.clearCookie("accessToken", {
		httpOnly: true,
		...cookieSecurity,
	});
	res.clearCookie("refreshToken", {
		httpOnly: true,
		...cookieSecurity,
	});

	sendResponse(res, {
		statusCode: httpStatus.OK,
		success: true,
		message: "User logged out successfully",
		data: null,
	});
});

export const AuthController = {
	registerPatient,
	verifyPatientEmail,
	loginUser,
	getMe,
	refreshToken,
	googleLogin,
	forgotPassword,
	resetPassword,
	changePassword,
	setPassword,
	resendPatientOtp,
	resendDoctorOtp,
	createAdmin,
	logoutUser,
};
