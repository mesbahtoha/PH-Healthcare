import cron from 'node-cron';
import { DoctorVerificationStatus, Role } from '../../generated/prisma/enums';
import { prisma } from './prisma';

// One-shot cleanup: safe to call from a request handler (e.g. the
// /api/v1/cron/cleanup-unverified-doctors endpoint used by Vercel Cron Jobs).
export const deleteUnverifiedDoctorsOnce = async () => {
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const deletedDoctors = await prisma.user.deleteMany({
        where: {
            role: Role.DOCTOR,
            emailVerified: false,
            createdAt: { lt: oneHourAgo },
            doctor: {
                verificationStatus: DoctorVerificationStatus.PENDING
            }
        }
    });

    return deletedDoctors.count;
};

// In-process cron schedule — local / traditional Node.js deployments only.
// Do NOT rely on this in serverless (Vercel) environments; instances spin
// down when inactive, which halts background timers. On Vercel, the cleanup
// runs through the protected API endpoint above (vercel.json -> crons).
export const deleteUnverifiedDoctors = async () => {
    cron.schedule('*/10 * * * *', async () => {
        try {
            const deletedCount = await deleteUnverifiedDoctorsOnce();

            if (deletedCount > 0) {
                console.log(`
                Cron: Deleted ${deletedCount} unverified email doctor applications older than 1 hour
                `);
            }
        } catch (error) {
            console.log("Cron: Failed to delete unverified doctor applications", error);
        }

        console.log("Unverified Doctor Delete cron schedule (every 10 minutes)");
    });
}
