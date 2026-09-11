import { readFileSync } from "node:fs";
import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";

const serviceAccount = JSON.parse(
  readFileSync("./secrets/service-account.json", "utf8")
);

initializeApp({
  credential: cert(serviceAccount),
});

const db = getFirestore();
const auth = getAuth();

const snap = await db.collection("gm_users")
  .where("active", "==", true)
  .get();

console.log(`Found ${snap.size} active ERP users.`);

for (const doc of snap.docs) {
  const user = doc.data();

  console.log(
    `✓ ${doc.id} | ${user.username} | ${user.name}`
  );
}

console.log("\nDRY RUN ONLY — no Firebase Auth users were created.");
