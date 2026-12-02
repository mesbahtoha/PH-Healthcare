import type { NextFunction, Request, Response } from "express";
import httpStatus from "http-status";
import { Prisma } from "../../generated/prisma/client";
import config from "../config";
import { AppError } from "../utils/AppError";

export const globalErrorHandler = async (
	err: any,
	req: Request,
	res: Response,
	_next: NextFunction,
) => {
	// Logging is intentionally quiet for expected auth failures (e.g.
	// anonymous visitors hitting protected routes, expired sessions). Full
	// dumps are reserved for 5xx / unexpected errors.

	let statusCode: number = httpStatus.INTERNAL_SERVER_ERROR;
	let errorMessage = err.message || "Internal Server Error";
	const errorName = err.name || "Internal Server Error";
	// Operational errors are part of the API contract (wrong password, duplicate
	// email, expired OTP, ...). They must keep their real message in production,
	// otherwise every client-side validation branch collapses into an opaque
	// "Internal Server Error".
	let isOperational = err instanceof AppError;
	// let errorDetails = err.stack

	if (err instanceof Prisma.PrismaClientValidationError) {
		statusCode = httpStatus.BAD_REQUEST;
		errorMessage = "You have provided incorrect field type or missing fields";
		isOperational = true;
	} else if (err instanceof Prisma.PrismaClientKnownRequestError) {
		isOperational = true;
		if (err.code === "P2002") {
			(statusCode = httpStatus.BAD_REQUEST),
				(errorMessage = "Duplicate Key Error");
		} else if (err.code === "P2003") {
			(statusCode = httpStatus.BAD_REQUEST),
				(errorMessage = "Foreign key constraint failed");
		} else if (err.code === "P2025") {
			(statusCode = httpStatus.BAD_REQUEST),
				(errorMessage =
					"An operation failed because it depends on one or more records that were required but not found.");
		} else {
			// Unmapped Prisma code: surface it in logs, keep the client generic.
			isOperational = false;
		}
	} else if (err instanceof Prisma.PrismaClientInitializationError) {
		isOperational = true;
		if (err.errorCode === "P1000") {
			statusCode = httpStatus.UNAUTHORIZED;
			errorMessage =
				"Authentication failed against database server. Please Check Your Credentials";
		} else if (err.errorCode === "P1001") {
			statusCode = httpStatus.BAD_REQUEST;
			errorMessage = "Can't reach database server";
		}
	} else if (err instanceof Prisma.PrismaClientUnknownRequestError) {
		statusCode = httpStatus.INTERNAL_SERVER_ERROR;
		errorMessage = "Error occurred during query execution";
	} else if( err instanceof AppError){
		errorMessage = err.message
		statusCode = err.statusCode

	} else if (err instanceof Error) {
		errorMessage = err.message;
	}

	// Never dump internals when running on a hosting platform, even if
	// NODE_ENV was left as "development" in the environment variables.
	const verbose =
		config.node_env === "development" && !process.env.VERCEL;

	if (statusCode >= 500) {
		console.error(`[Server Error] ${req.method} ${req.path} -> ${statusCode}`, err);
	} else if (verbose) {
		console.warn(`[AppError] ${req.method} ${req.path} -> ${statusCode}: ${errorMessage}`);
	}

	res.status(statusCode).json({
		success: false,
		statusCode: statusCode || httpStatus.INTERNAL_SERVER_ERROR,
		name: verbose || isOperational ? errorName : "Internal Server Error",
		message: verbose || isOperational ? errorMessage : "Internal Server Error",
		error: verbose ? err : undefined,
		stack: verbose ? err.stack : undefined,
	});
};
