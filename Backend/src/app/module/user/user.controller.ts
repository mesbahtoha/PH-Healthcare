import type { Request, Response } from "express";
import httpStatus from "http-status";
import { AppError } from "../../utils/AppError";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { UserServices } from "./user.service";

const uploadProfileImage = catchAsync(async (req: Request, res: Response) => {
	if (!req.file) {
		throw new AppError(httpStatus.BAD_REQUEST, "No File Provided.");
	}

	const userId = req.user?.userId;

	const result = await UserServices.uploadProfileImage(
		req.file?.buffer,
		userId!,
	);
	sendResponse(res, {
		statusCode: httpStatus.OK,
		success: true,
		message: "New tokens generated successfully",
		data: result,
	});
});

const getAllPatients = catchAsync(async (req: Request, res: Response) => {
	const { data, meta } = await UserServices.getAllPatients(req.query);
	sendResponse(res, {
		statusCode: httpStatus.OK,
		success: true,
		message: "Patients retrieved successfully",
		data,
		meta,
	});
});

const getAllAdmins = catchAsync(async (req: Request, res: Response) => {
	const { data, meta } = await UserServices.getAllAdmins(req.query);
	sendResponse(res, {
		statusCode: httpStatus.OK,
		success: true,
		message: "Admins retrieved successfully",
		data,
		meta,
	});
});

const updateUserStatus = catchAsync(async (req: Request, res: Response) => {
	const result = await UserServices.updateUserStatus(
		req.params.userId as string,
		req.body.status,
		req.user!,
	);
	sendResponse(res, {
		statusCode: httpStatus.OK,
		success: true,
		message: "User status updated successfully",
		data: result,
	});
});

const updateMyProfile = catchAsync(async (req: Request, res: Response) => {
	const result = await UserServices.updateMyProfile(req.user!.userId, req.body);
	sendResponse(res, {
		statusCode: httpStatus.OK,
		success: true,
		message: "Profile updated successfully",
		data: result,
	});
});

export const UserController = {
	uploadProfileImage,
	getAllPatients,
	getAllAdmins,
	updateUserStatus,
	updateMyProfile,
};
