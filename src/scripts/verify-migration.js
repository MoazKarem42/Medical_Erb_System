/**
 * Multi-Tenant Verification Script
 * 
 * Verifies that all tenant-scoped documents have a valid `clinicId`.
 * 
 * Usage:
 *   node src/scripts/verify-migration.js
 */

const mongoose = require("mongoose");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config({ path: path.join(__dirname, "../../.env") });

const collectionsToCheck = [
  "branches",
  "users",
  "doctors",
  "patients",
  "appointments",
  "services",
  "rooms",
  "expenses",
  "invoices",
  "payments",
  "prescriptions",
  "reminders",
  "medicalrecords",
];

async function verifyMigration() {
  console.log("==================================================");
  console.log("🔎 Verifying Multi-Tenant Data Isolation");
  console.log("==================================================\n");

  const dbUri = process.env.DB_URL || process.env.DB_URI || process.env.DATABASE_URL || "mongodb://localhost:27017/clinics-erb";

  await mongoose.connect(dbUri);
  console.log("✅ Connected to database.\n");

  const db = mongoose.connection.db;
  let totalMissing = 0;

  for (const colName of collectionsToCheck) {
    const col = db.collection(colName);
    const totalCount = await col.countDocuments({});
    const missingClinicIdCount = await col.countDocuments({
      $or: [{ clinicId: { $exists: false } }, { clinicId: null }],
    });

    if (missingClinicIdCount > 0) {
      console.log(`❌ ${colName}: ${missingClinicIdCount} of ${totalCount} documents are MISSING clinicId!`);
      totalMissing += missingClinicIdCount;
    } else {
      console.log(`✅ ${colName}: All ${totalCount} documents have clinicId.`);
    }
  }

  console.log("\n==================================================");
  if (totalMissing === 0) {
    console.log("🎉 All tenant-scoped documents are verified and have clinicId!");
  } else {
    console.log(`⚠️ Found ${totalMissing} documents missing clinicId. Run migration script to backfill.`);
  }
  console.log("==================================================");

  await mongoose.disconnect();
}

verifyMigration().catch((err) => {
  console.error("❌ Verification failed with error:", err);
  process.exit(1);
});
