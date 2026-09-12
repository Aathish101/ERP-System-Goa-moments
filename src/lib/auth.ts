import {
  signInWithEmailAndPassword,
  signOut,
  User,
} from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "./firebase";
import type { Department, UserProfile } from "../types/auth";

export const ERROR_INVALID_USER = "Invalid User";
export const ERROR_INVALID_DEPARTMENT = "Invalid Domain/Department Access";

/**
 * Validates and authenticates a user against Firebase Auth and Firestore department role.
 *
 * Validation Logic:
 * 1. Attempt Firebase Auth login via signInWithEmailAndPassword.
 *    If it fails (user not found / invalid credentials) -> throws "Invalid User".
 * 2. On successful Firebase Auth, fetch the user's document from the 'users' Firestore collection by UID.
 * 3. If the user document does not exist OR doc.department !== selected_department:
 *    -> Immediately sign the user out of Firebase Auth.
 *    -> Throws "Invalid Domain/Department Access".
 * 4. If credentials and department match:
 *    -> Returns UserProfile to proceed with session.
 */
export async function loginWithDepartmentValidation(
  email: string,
  password: string,
  selected_department: Department
): Promise<UserProfile> {
  let firebaseUser: User;

  // Step 1: Firebase Auth verification
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    firebaseUser = userCredential.user;
  } catch (error: any) {
    // Standardize all auth failures (user-not-found, wrong-password, invalid-credential, etc.)
    throw new Error(ERROR_INVALID_USER);
  }

  // Step 2 & 3: Firestore Department verification
  try {
    const userDocRef = doc(db, "users", firebaseUser.uid);
    const userDocSnap = await getDoc(userDocRef);

    if (!userDocSnap.exists()) {
      // User has Auth credentials but no Firestore profile configured
      await signOut(auth);
      throw new Error(ERROR_INVALID_DEPARTMENT);
    }

    const userData = userDocSnap.data() as UserProfile;

    // Strict department matching check
    if (userData.department !== selected_department) {
      // Mismatch: immediately terminate Firebase Auth session
      await signOut(auth);
      throw new Error(ERROR_INVALID_DEPARTMENT);
    }

    // Step 4: Access granted
    return {
      uid: firebaseUser.uid,
      email: firebaseUser.email || email,
      department: userData.department,
      displayName: userData.displayName || firebaseUser.displayName || "",
      role: userData.role || "Standard User",
      status: userData.status || "active",
      createdAt: userData.createdAt,
    };
  } catch (error: any) {
    // If already threw an expected error, re-throw it
    if (error.message === ERROR_INVALID_DEPARTMENT || error.message === ERROR_INVALID_USER) {
      throw error;
    }

    // On unexpected Firestore errors, safety-first: sign out and deny access
    await signOut(auth).catch(() => {});
    throw new Error(ERROR_INVALID_DEPARTMENT);
  }
}

/**
 * Signs out the currently authenticated Firebase user.
 */
export async function logoutUser(): Promise<void> {
  await signOut(auth);
}

/**
 * Retrieves the user profile from the Firestore 'users' collection.
 */
export async function fetchUserProfile(uid: string): Promise<UserProfile | null> {
  try {
    const userDocRef = doc(db, "users", uid);
    const userDocSnap = await getDoc(userDocRef);

    if (!userDocSnap.exists()) {
      return null;
    }

    return userDocSnap.data() as UserProfile;
  } catch (err) {
    console.error("Error fetching user profile:", err);
    return null;
  }
}

/**
 * Utility helper to seed or create an IT user document directly in Firestore
 * (Useful for browser-based dev environments or when Admin SDK is not locally configured).
 */
export async function seedClientITUserDoc(uid: string, email: string, displayName = "IT Administrator"): Promise<void> {
  const userDocRef = doc(db, "users", uid);
  await setDoc(
    userDocRef,
    {
      uid,
      email,
      department: "IT",
      displayName,
      role: "System Administrator",
      status: "active",
      createdAt: new Date().toISOString(),
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}
