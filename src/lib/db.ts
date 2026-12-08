import { PrismaClient } from "@prisma/client";
// @ts-expect-error módulo JS sin tipos
import { resolveDbEnv } from "../../scripts/db-env.mjs";

resolveDbEnv();

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const db = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
