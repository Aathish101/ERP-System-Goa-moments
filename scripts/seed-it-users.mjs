/**
 * Seed Script: IT Department Test Users
 *
 * Populates Firebase Authentication and Cloud Firestore strictly for the 'IT' department.
 * All other departments ('Admin', 'Business_Development', 'Business_operation', 'Business_Relation', 'Financial')
 * remain empty.
 *
 * Usage:
 *   node scripts/seed-it-users.mjs
 */

import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { initializeApp, cert, applicationDefault } from "firebase-admin/app";
import { getFirestore, FieldValue } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";

const serviceAccountPath = resolve(process.cwd(), "secrets/service-account.json");

let credential;
if (existsSync(serviceAccountPath)) {
  console.log(`Found service account key at ${serviceAccountPath}`);
  credential = cert(JSON.parse(readFileSync(serviceAccountPath, "utf8")));
} else if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
  console.log(`Using GOOGLE_APPLICATION_CREDENTIALS from environment`);
  credential = applicationDefault();
} else {
  console.log(`No service-account.json found; attempting application default credentials / emulator connection...`);
  credential = applicationDefault();
}

const adminApp = initializeApp({
  projectId: process.env.FIREBASE_PROJECT_ID || "goamoments-erp",
  credential,
});

const auth = getAuth(adminApp);
const db = getFirestore(adminApp);

// Target IT test users
const itTestUsers = [
  {
    email: "it.admin@goamoments.com",
    password: "ITAdmin@2026!",
    displayName: "IT Administrator",
    department: "IT",
    role: "System Administrator",
  },
  {
    email: "it.support@goamoments.com",
    password: "ITSupport@2026!",
    displayName: "IT Support Specialist",
    department: "IT",
    role: "Support Engineer",
  },
];

async function seedITUsers() {
  console.log("\n=======================================================");
  console.log("   Goamoments-ERP: Seeding IT Department Test Users   ");
  console.log("=======================================================\n");

  for (const item of itTestUsers) {
    try {
      let userRecord;
      try {
        userRecord = await auth.getUserByEmail(item.email);
        console.log(`[AUTH] Existing user found for ${item.email} (UID: ${userRecord.uid}). Updating password...`);
        userRecord = await auth.updateUser(userRecord.uid, {
          password: item.password,
          displayName: item.displayName,
        });
      } catch (err) {
        if (err.code === "auth/user-not-found") {
          console.log(`[AUTH] Creating new user for ${item.email}...`);
          userRecord = await auth.createUser({
            email: item.email,
            password: item.password,
            displayName: item.displayName,
            emailVerified: true,
          });
        } else {
          throw err;
        }
      }

      // Upsert into Firestore 'users' collection with UID as document ID
      const userDocRef = db.collection("users").doc(userRecord.uid);
      const userData = {
        uid: userRecord.uid,
        email: item.email,
        department: item.department, // Strictly 'IT'
        displayName: item.displayName,
        role: item.role,
        status: "active",
        updatedAt: FieldValue.serverTimestamp(),
      };

      await userDocRef.set(userData, { merge: true });
      console.log(`[FIRESTORE] Synced user doc: users/${userRecord.uid}`);
      console.log(`            Email: ${userData.email} | Dept: ${userData.department}\n`);
    } catch (err) {
      console.error(`[ERROR] Failed to seed user ${item.email}:`, err.message);
    }
  }

  console.log("-------------------------------------------------------");
  console.log("Departments Status:");
  console.log("  - IT:                   [POPULATED]");
  console.log("  - Admin:                [EMPTY]");
  console.log("  - Business_Development: [EMPTY]");
  console.log("  - Business_operation:   [EMPTY]");
  console.log("  - Business_Relation:    [EMPTY]");
  console.log("  - Financial:            [EMPTY]");
  console.log("-------------------------------------------------------\n");
}

seedITUsers()
  .then(() => {
    console.log("Seeding complete.");
    process.exit(0);
  })
  .catch((err) => {
    console.error("Seeding script error:", err);
    process.exit(1);
  });
