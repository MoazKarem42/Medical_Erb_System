/**
 * Multi-Tenant Migration Script
 * 
 * Backfills `clinicId` across all collections:
 * - Branches: copies legacy `clinic` field to `clinicId`
 * - Users, Doctors, Patients, Appointments, Invoices, Expenses, Services, Rooms, Prescriptions, Reminders:
 *   resolves `clinicId` via `branch -> clinicId`
 * - Payments: resolves `clinicId` via associated Invoice or Patient
 * - MedicalRecords: copies legacy `clinic` field to `clinicId` or resolves via branch
 * 
 * Usage:
 *   node src/scripts/migration-add-clinicId.js [--dry-run] [--default-clinic <clinicId>]
 */

const mongoose = require("mongoose");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config({ path: path.join(__dirname, "../../.env") });

const isDryRun = process.argv.includes("--dry-run");
const defaultClinicArgIndex = process.argv.indexOf("--default-clinic");
const defaultClinicIdArg =
  defaultClinicArgIndex !== -1 ? process.argv[defaultClinicArgIndex + 1] : null;

async function runMigration() {
  console.log("==================================================");
  console.log("🚀 Starting Multi-Tenant Migration (Add clinicId)");
  if (isDryRun) {
    console.log("🔍 DRY RUN MODE: No changes will be saved to the database.");
  }
  console.log("==================================================\n");

  const dbUri = process.env.DB_URL || process.env.DB_URI || process.env.DATABASE_URL || "mongodb://localhost:27017/clinics-erb";
  await mongoose.connect(dbUri);
  console.log("✅ Connected to database successfully.\n");

  const db = mongoose.connection.db;

  // 1. Fetch clinics
  const clinics = await db.collection("clinics").find({}).toArray();
  console.log(`Found ${clinics.length} clinic(s) in database.`);

  if (clinics.length === 0) {
    console.error("❌ No clinics found in database! Please create at least one clinic before running migration.");
    await mongoose.disconnect();
    process.exit(1);
  }

  let defaultClinicId = null;
  if (defaultClinicIdArg) {
    defaultClinicId = new mongoose.Types.ObjectId(defaultClinicIdArg);
  } else if (clinics.length === 1) {
    defaultClinicId = clinics[0]._id;
    console.log(`ℹ️ Only one clinic exists (${clinics[0].name || clinics[0]._id}). Using it as default clinic.\n`);
  }

  // 2. Migrate Branches (clinic -> clinicId)
  console.log("--- 1. Migrating Branches ---");
  const branchCol = db.collection("branches");
  const branches = await branchCol.find({}).toArray();
  const branchClinicMap = new Map();

  let branchesUpdated = 0;
  for (const b of branches) {
    let clinicId = b.clinicId || b.clinic || defaultClinicId;
    if (clinicId) {
      clinicId = new mongoose.Types.ObjectId(clinicId);
      branchClinicMap.set(b._id.toString(), clinicId);

      if (!b.clinicId || b.clinic) {
        if (!isDryRun) {
          await branchCol.updateOne(
            { _id: b._id },
            { $set: { clinicId }, $unset: { clinic: "" } }
          );
        }
        branchesUpdated++;
      }
    } else {
      console.warn(`⚠️ Branch ${b._id} (${b.name}) has no clinic association!`);
    }
  }
  console.log(`Branches: ${branches.length} found, ${branchesUpdated} updated, ${branchClinicMap.size} mapped.\n`);

  // Helper function to migrate a collection by branch reference
  async function migrateByBranch(collectionName, hasDirectBranch = true) {
    console.log(`--- Migrating ${collectionName} ---`);
    const col = db.collection(collectionName);
    const docs = await col.find({ clinicId: { $exists: false } }).toArray();

    if (docs.length === 0) {
      console.log(`  All documents in ${collectionName} already have clinicId.\n`);
      return { total: 0, updated: 0, orphaned: 0 };
    }

    let updated = 0;
    let orphaned = 0;

    for (const doc of docs) {
      let clinicId = null;

      if (hasDirectBranch && doc.branch) {
        clinicId = branchClinicMap.get(doc.branch.toString());
      }

      // If medical-records has legacy 'clinic' field
      if (!clinicId && doc.clinic) {
        clinicId = new mongoose.Types.ObjectId(doc.clinic);
      }

      // Fallback to default clinic if available
      if (!clinicId && defaultClinicId) {
        clinicId = defaultClinicId;
      }

      if (clinicId) {
        if (!isDryRun) {
          const updateOp = { $set: { clinicId } };
          if (doc.clinic) {
            updateOp.$unset = { clinic: "" };
          }
          await col.updateOne({ _id: doc._id }, updateOp);
        }
        updated++;
      } else {
        orphaned++;
        console.warn(`  ⚠️ ${collectionName} doc ${doc._id} could not be resolved to a clinic!`);
      }
    }

    console.log(`  ${collectionName}: ${docs.length} needed migration, ${updated} updated, ${orphaned} orphaned.\n`);
    return { total: docs.length, updated, orphaned };
  }

  // 3. Migrate Users
  await migrateByBranch("users");

  // 4. Migrate Doctors
  await migrateByBranch("doctors");

  // 5. Migrate Patients
  await migrateByBranch("patients");

  // 6. Migrate Appointments
  await migrateByBranch("appointments");

  // 7. Migrate Services
  await migrateByBranch("services");

  // 8. Migrate Rooms
  await migrateByBranch("rooms");

  // 9. Migrate Expenses
  await migrateByBranch("expenses");

  // 10. Migrate Invoices
  await migrateByBranch("invoices");

  // 11. Migrate Prescriptions
  await migrateByBranch("prescriptions");

  // 12. Migrate Reminders
  await migrateByBranch("reminders");

  // 13. Migrate Medical Records
  await migrateByBranch("medicalrecords");

  // 14. Migrate Payments (special: resolve via invoice or patient if branch is missing)
  console.log("--- Migrating payments ---");
  const paymentCol = db.collection("payments");
  const payments = await paymentCol.find({ clinicId: { $exists: false } }).toArray();
  let paymentsUpdated = 0;
  let paymentsOrphaned = 0;

  for (const pay of payments) {
    let clinicId = null;
    if (pay.invoice) {
      const inv = await db.collection("invoices").findOne({ _id: pay.invoice });
      if (inv && inv.clinicId) clinicId = inv.clinicId;
    }
    if (!clinicId && pay.patient) {
      const pt = await db.collection("patients").findOne({ _id: pay.patient });
      if (pt && pt.clinicId) clinicId = pt.clinicId;
    }
    if (!clinicId && defaultClinicId) {
      clinicId = defaultClinicId;
    }

    if (clinicId) {
      if (!isDryRun) {
        await paymentCol.updateOne({ _id: pay._id }, { $set: { clinicId } });
      }
      paymentsUpdated++;
    } else {
      paymentsOrphaned++;
      console.warn(`  ⚠️ Payment ${pay._id} could not be resolved to a clinic!`);
    }
  }
  console.log(`  payments: ${payments.length} needed migration, ${paymentsUpdated} updated, ${paymentsOrphaned} orphaned.\n`);

  console.log("==================================================");
  if (isDryRun) {
    console.log("🔍 Dry run completed. Re-run without --dry-run to apply changes.");
  } else {
    console.log("🎉 Migration completed successfully!");
  }
  console.log("==================================================");

  await mongoose.disconnect();
}

runMigration().catch((err) => {
  console.error("❌ Migration failed with error:", err);
  process.exit(1);
});
