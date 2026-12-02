import { Router } from "express";
import { Role } from "../../../generated/prisma/enums";
import { upload } from "../../lib/multer";
import { auth } from "../../middleware/checkAuth";
import { UserController } from "./user.controller";

const router = Router();

router.patch(
	"/profile-image",
	auth(Role.SUPER_ADMIN, Role.ADMIN, Role.DOCTOR, Role.PATIENT),
	upload.single("profileImage"),
	UserController.uploadProfileImage,
);

router.patch(
	"/me",
	auth(Role.SUPER_ADMIN, Role.ADMIN, Role.DOCTOR, Role.PATIENT),
	UserController.updateMyProfile,
);

router.get(
	"/patients",
	auth(Role.ADMIN, Role.SUPER_ADMIN),
	UserController.getAllPatients,
);

router.get(
	"/admins",
	auth(Role.ADMIN, Role.SUPER_ADMIN),
	UserController.getAllAdmins,
);

router.patch(
	"/:userId/status",
	auth(Role.ADMIN, Role.SUPER_ADMIN),
	UserController.updateUserStatus,
);

export const UserRoutes = router;
