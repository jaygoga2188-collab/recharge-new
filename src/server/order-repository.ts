import "server-only";

import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import type { PaymentStatus, RechargeOrder } from "@/payments/types";

declare global {
  // eslint-disable-next-line no-var
  var __rechargeOrderDb: Map<string, RechargeOrder> | undefined;
  // eslint-disable-next-line no-var
  var __rechargeOrderDbLoaded: boolean | undefined;
  // eslint-disable-next-line no-var
  var __rechargeOrderWriteQueue: Promise<void> | undefined;
}

const orderDb = globalThis.__rechargeOrderDb ?? new Map<string, RechargeOrder>();
globalThis.__rechargeOrderDb = orderDb;
const dataDirectory = path.join(process.cwd(), ".data");
const dataFile = path.join(dataDirectory, "orders.json");

async function ensureLoaded() {
  if (globalThis.__rechargeOrderDbLoaded) return;
  try {
    const records = JSON.parse(await readFile(dataFile, "utf8")) as RechargeOrder[];
    records.forEach((record) => orderDb.set(record.id, record));
  } catch (error) {
    const code = error && typeof error === "object" && "code" in error ? String(error.code) : "";
    if (code !== "ENOENT") console.error("Could not read local order store", error);
  }
  globalThis.__rechargeOrderDbLoaded = true;
}

async function persist() {
  const previous = globalThis.__rechargeOrderWriteQueue ?? Promise.resolve();
  const next = previous.then(async () => {
    try {
      await mkdir(dataDirectory, { recursive: true });
      const temporary = `${dataFile}.tmp`;
      await writeFile(temporary, JSON.stringify([...orderDb.values()], null, 2), "utf8");
      await rename(temporary, dataFile);
    } catch (error) {
      // Some serverless runtimes have read-only filesystems. Keep the in-memory
      // copy available for the current runtime and surface the persistence issue.
      console.error("Could not persist local order store", error);
    }
  });
  globalThis.__rechargeOrderWriteQueue = next;
  await next;
}

function withExpiry(order: RechargeOrder) {
  const terminal: PaymentStatus[] = ["VERIFIED", "FAILED", "CANCELLED", "EXPIRED"];
  const age = Date.now() - new Date(order.createdAt).getTime();
  if (!terminal.includes(order.status) && age > 30 * 60 * 1000) {
    order.status = "EXPIRED";
    order.updatedAt = new Date().toISOString();
    orderDb.set(order.id, order);
    void persist();
  }
  return order;
}

export async function saveOrder(order: RechargeOrder) {
  await ensureLoaded();
  orderDb.set(order.id, order);
  await persist();
  return order;
}

export async function findOrder(id: string) {
  await ensureLoaded();
  const order = orderDb.get(id);
  return order ? withExpiry({ ...order }) : undefined;
}

export async function findOrderByIdempotencyKey(idempotencyKey: string) {
  await ensureLoaded();
  const order = [...orderDb.values()].find((record) => record.idempotencyKey === idempotencyKey);
  return order ? withExpiry({ ...order }) : undefined;
}

export async function updateOrder(id: string, patch: Partial<RechargeOrder>) {
  await ensureLoaded();
  const current = orderDb.get(id);
  if (!current) return undefined;
  const updated: RechargeOrder = { ...current, ...patch, id: current.id, updatedAt: new Date().toISOString() };
  orderDb.set(id, updated);
  await persist();
  return updated;
}

