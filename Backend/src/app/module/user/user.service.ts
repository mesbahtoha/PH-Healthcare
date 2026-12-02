import type { UploadApiResponse } from "cloudinary";
import httpStatus from "http-status";
import { Role } from "../../../generated/prisma/enums";
import type { IQuery } from "../../interfaces";
import { cloudinary } from "../../lib/cloudinary";
import { prisma } from "../../lib/prisma";
import type { RequestUser } from "../../middleware/checkAuth";
import { AppError } from "../../utils/AppError";

const uploadProfileImage = async (buffer: Buffer, userId: string) => {
	// const cloudinaryResult = cloudinary.uploader.upload_stream(
	//     {
	//         resource_type : "auto"
	//     },

	//     async (error, result) => {
	//         if(error){
	//             console.log(error);
	//             throw new Error(error.message)
	//         }

	//         console.log(result, "result");

	//         const updatedUser = await prisma.user.update({
	//             where : {
	//                 id : userId
	//             },

	//             data: {
	//                 imageUrl : result?.secure_url,
	//                 imagePublicId : result?.public_id
	//             }
	//         })

	//         console.log(updatedUser);

	//         // return result
	//     }
	// ).end(buffer)

	const currentUser = await prisma.user.findUnique({
		where: {
			id: userId,
		},
		select: {
			imagePublicId: true,
			imageUrl: true,
		},
	});

	const cloudinaryResult = await new Promise<UploadApiResponse>(
		(resolve, reject) => {
			cloudinary.uploader
				.upload_stream(
					{
						resource_type: "auto",
					},

					async (error, result) => {
						if (error) {
							return reject(error);
						}

						if (!result) {
							return reject(new Error("No result returned from Cloudinary"));
						}

						resolve(result);
					},
				)
				.end(buffer);
		},
	);

	const updatedUser = await prisma.user.update({
		where: {
			id: userId,
		},

		data: {
			imageUrl: cloudinaryResult.secure_url,
			imagePublicId: cloudinaryResult.public_id,
		},

		omit: {
			password: true,
		},
	});

	if (currentUser?.imagePublicId && currentUser.imageUrl) {
		await cloudinary.uploader.destroy(currentUser.imagePublicId);
	}

	return updatedUser;
};

const getAllPatients = async (query: IQuery) => {
	const limit = query.limit ? Number(query.limit) : 10;
	const page = query.page ? Number(query.page) : 1;
	const skip = (page - 1) * limit;
	const sortBy = (query.sortBy as string) || "createdAt";
	const sortOrder = (query.sortOrder as string) || "desc";

	const andConditions: Record<string, unknown>[] = [{ isDeleted: false }];
	if (query.searchTerm) {
		andConditions.push({
			OR: [
				{ name: { contains: query.searchTerm, mode: "insensitive" } },
				{ email: { contains: query.searchTerm, mode: "insensitive" } },
			],
		});
	}
	if (query.email) {
		andConditions.push({ email: { contains: query.email, mode: "insensitive" } });
	}

	const data = await prisma.patient.findMany({
		where: { AND: andConditions as never },
		take: limit,
		skip,
		orderBy: { [sortBy]: sortOrder } as never,
		include: { user: { omit: { password: true } } },
	});
	const total = await prisma.patient.count({ where: { AND: andConditions as never } });
	return { data, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } };
};

const getAllAdmins = async (query: IQuery) => {
	const limit = query.limit ? Number(query.limit) : 10;
	const page = query.page ? Number(query.page) : 1;
	const skip = (page - 1) * limit;
	const sortBy = (query.sortBy as string) || "createdAt";
	const sortOrder = (query.sortOrder as string) || "desc";

	const andConditions: Record<string, unknown>[] = [
		{ role: { in: [Role.ADMIN, Role.SUPER_ADMIN] } },
		{ isDeleted: false },
	];
	if (query.searchTerm) {
		andConditions.push({
			OR: [
				{ name: { contains: query.searchTerm, mode: "insensitive" } },
				{ email: { contains: query.searchTerm, mode: "insensitive" } },
			],
		});
	}
	if (query.role) {
		andConditions.push({ role: query.role });
	}

	const data = await prisma.user.findMany({
		where: { AND: andConditions as never },
		take: limit,
		skip,
		orderBy: { [sortBy]: sortOrder } as never,
		omit: { password: true },
	});
	const total = await prisma.user.count({ where: { AND: andConditions as never } });
	return { data, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } };
};

const updateUserStatus = async (
	userId: string,
	status: "ACTIVE" | "BLOCKED",
	actor: RequestUser,
) => {
	const target = await prisma.user.findUnique({ where: { id: userId } });
	if (!target || target.isDeleted) {
		throw new AppError(httpStatus.NOT_FOUND, "User not found");
	}
	if (target.id === actor.userId) {
		throw new AppError(httpStatus.BAD_REQUEST, "You cannot change your own status");
	}
	// Only super admins may act on admins / super admins.
	if (
		(target.role === Role.ADMIN || target.role === Role.SUPER_ADMIN) &&
		actor.role !== Role.SUPER_ADMIN
	) {
		throw new AppError(httpStatus.FORBIDDEN, "Only Super Admin can modify admins");
	}
	if (status === "BLOCKED" && target.role === Role.SUPER_ADMIN) {
		const superCount = await prisma.user.count({
			where: { role: Role.SUPER_ADMIN, status: "ACTIVE", isDeleted: false },
		});
		if (superCount <= 1) {
			throw new AppError(httpStatus.BAD_REQUEST, "Cannot block the last Super Admin");
		}
	}
	const updated = await prisma.user.update({
		where: { id: userId },
		data: { status: status as never },
		omit: { password: true },
	});
	return updated;
};

const updateMyProfile = async (userId: string, payload: { name?: string }) => {
	if (payload.name !== undefined && payload.name.trim().length < 2) {
		throw new AppError(httpStatus.BAD_REQUEST, "Name must be at least 2 characters");
	}
	const updated = await prisma.user.update({
		where: { id: userId },
		data: {
			...(payload.name ? { name: payload.name.trim() } : {}),
		},
		omit: { password: true },
		include: { patient: true, doctor: true },
	});
	return updated;
};

export const UserServices = {
	uploadProfileImage,
	getAllPatients,
	getAllAdmins,
	updateUserStatus,
	updateMyProfile,
};
