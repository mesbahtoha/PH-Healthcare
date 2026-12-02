import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../generated/prisma/client";

const connectionString = `${process.env.DATABASE_URL}`;

// Long-lived servers reuse the pool; serverless functions get one pool per
// warm instance. keepAlive + a modest idle timeout make dropped Neon/pgbouncer
// connections much less frequent than the pg defaults.
const adapter = new PrismaPg({
	connectionString,
	max: 10,
	keepAlive: true,
	idleTimeoutMillis: 30_000,
	connectionTimeoutMillis: 15_000,
});
const prisma = new PrismaClient({ adapter });

export { prisma };
