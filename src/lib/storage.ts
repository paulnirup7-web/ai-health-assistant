import { promises as fs } from "fs";
import path from "path";
import { getSeedConsultations } from "@/data/seedConsultations";
import { ConsultationRecord } from "@/types/clinical";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "consultations.json");

let memoryFallback: ConsultationRecord[] | null = null;

async function ensureStoreInitialized(): Promise<ConsultationRecord[]> {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    try {
      const raw = await fs.readFile(DATA_FILE, "utf-8");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        memoryFallback = parsed;
        return parsed;
      }
    } catch {
      // File missing or corrupted -> seed it
    }

    const seeded = getSeedConsultations();
    await fs.writeFile(DATA_FILE, JSON.stringify(seeded, null, 2), "utf-8");
    memoryFallback = seeded;
    return seeded;
  } catch {
    if (!memoryFallback) {
      memoryFallback = getSeedConsultations();
    }
    return memoryFallback;
  }
}

async function writeStore(records: ConsultationRecord[]): Promise<void> {
  memoryFallback = records;
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(DATA_FILE, JSON.stringify(records, null, 2), "utf-8");
  } catch {
    // Keep memoryFallback updated even if disk is read-only
  }
}

export async function readConsultations(): Promise<ConsultationRecord[]> {
  const records = await ensureStoreInitialized();
  return [...records].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function getConsultationById(
  id: string
): Promise<ConsultationRecord | null> {
  const records = await readConsultations();
  return records.find((r) => r.id === id) ?? null;
}

export async function saveConsultation(
  record: ConsultationRecord
): Promise<ConsultationRecord> {
  const records = await ensureStoreInitialized();
  const updated = [record, ...records.filter((r) => r.id !== record.id)];
  await writeStore(updated);
  return record;
}

export async function deleteConsultationById(id: string): Promise<boolean> {
  const records = await ensureStoreInitialized();
  const next = records.filter((r) => r.id !== id);
  if (next.length === records.length) {
    return false;
  }
  await writeStore(next);
  return true;
}

export async function resetSeedConsultations(): Promise<ConsultationRecord[]> {
  const seeded = getSeedConsultations();
  await writeStore(seeded);
  return seeded;
}
