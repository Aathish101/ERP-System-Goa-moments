import { getAuth, type UserRecord } from "firebase-admin/auth";
import { getDb } from "./index";

export async function getFirebaseAuth() {
  // Make sure the Firebase Admin app is initialized
  getDb();
  return getAuth();
}

export async function createFirebaseUser(
  email: string,
  password: string,
  displayName: string,
): Promise<UserRecord> {
  const auth = await getFirebaseAuth();

  return auth.createUser({
    email,
    password,
    displayName,
  });
}
