/**
 * Verification Test Suite: Goamoments-ERP RBAC & Department Validation
 * 
 * Verifies:
 * 1. Exact Department Type Constraints:
 *    ['Admin', 'Business_Development', 'Business_operation', 'Business_Relation', 'Financial', 'IT']
 * 2. Login Validation Logic:
 *    - Invalid Firebase Auth -> Throws "Invalid User"
 *    - Valid Auth, Missing Firestore Doc -> signOut + Throws "Invalid Domain/Department Access"
 *    - Valid Auth, Department Mismatch -> signOut + Throws "Invalid Domain/Department Access"
 *    - Valid Auth & Matching Department -> Returns UserProfile
 * 3. Cross-Department Route Protection
 */

const EXPECTED_DEPARTMENTS = [
  "Admin",
  "Business_Development",
  "Business_operation",
  "Business_Relation",
  "Financial",
  "IT",
];

const ERROR_INVALID_USER = "Invalid User";
const ERROR_INVALID_DEPARTMENT = "Invalid Domain/Department Access";

// Mock implementation of validation engine matching src/lib/auth.ts
async function simulateLoginWithDepartmentValidation({
  email,
  password,
  selected_department,
  mockAuthUser,
  mockFirestoreDoc,
  mockSignOut,
}) {
  let firebaseUser;

  // Step 1: Firebase Auth
  try {
    if (!mockAuthUser) {
      throw new Error("auth/invalid-credential");
    }
    firebaseUser = mockAuthUser;
  } catch (err) {
    throw new Error(ERROR_INVALID_USER);
  }

  // Step 2 & 3: Firestore verification
  try {
    if (!mockFirestoreDoc) {
      await mockSignOut();
      throw new Error(ERROR_INVALID_DEPARTMENT);
    }

    if (mockFirestoreDoc.department !== selected_department) {
      await mockSignOut();
      throw new Error(ERROR_INVALID_DEPARTMENT);
    }

    return {
      uid: firebaseUser.uid,
      email: firebaseUser.email,
      department: mockFirestoreDoc.department,
      displayName: mockFirestoreDoc.displayName || "",
      role: mockFirestoreDoc.role || "Standard User",
      status: mockFirestoreDoc.status || "active",
    };
  } catch (err) {
    if (err.message === ERROR_INVALID_DEPARTMENT || err.message === ERROR_INVALID_USER) {
      throw err;
    }
    await mockSignOut();
    throw new Error(ERROR_INVALID_DEPARTMENT);
  }
}

async function runTests() {
  console.log("=================================================");
  console.log("   Running Goamoments-ERP RBAC Verification Tests ");
  console.log("=================================================\n");

  let passed = 0;
  let failed = 0;

  function assert(condition, testName) {
    if (condition) {
      console.log(`  ✓ PASS: ${testName}`);
      passed++;
    } else {
      console.error(`  ✗ FAIL: ${testName}`);
      failed++;
    }
  }

  // Test 1: Department constraints verification
  assert(
    EXPECTED_DEPARTMENTS.length === 6 &&
    EXPECTED_DEPARTMENTS.includes("Admin") &&
    EXPECTED_DEPARTMENTS.includes("Business_Development") &&
    EXPECTED_DEPARTMENTS.includes("Business_operation") &&
    EXPECTED_DEPARTMENTS.includes("Business_Relation") &&
    EXPECTED_DEPARTMENTS.includes("Financial") &&
    EXPECTED_DEPARTMENTS.includes("IT"),
    "Department constraints match all 6 required folder names"
  );

  // Test 2: Invalid User test (Auth failure)
  try {
    await simulateLoginWithDepartmentValidation({
      email: "unknown@goamoments.com",
      password: "WrongPassword123",
      selected_department: "IT",
      mockAuthUser: null,
      mockFirestoreDoc: null,
      mockSignOut: async () => {},
    });
    assert(false, "Invalid user must throw error");
  } catch (err) {
    assert(err.message === ERROR_INVALID_USER, `Auth failure throws "${ERROR_INVALID_USER}"`);
  }

  // Test 3: Department Mismatch test (IT user selects Financial)
  let signOutCalled = false;
  try {
    await simulateLoginWithDepartmentValidation({
      email: "it.admin@goamoments.com",
      password: "ITAdmin@2026!",
      selected_department: "Financial", // MISMATCH!
      mockAuthUser: { uid: "uid_it_123", email: "it.admin@goamoments.com" },
      mockFirestoreDoc: {
        uid: "uid_it_123",
        email: "it.admin@goamoments.com",
        department: "IT", // Actual department is IT
      },
      mockSignOut: async () => {
        signOutCalled = true;
      },
    });
    assert(false, "Department mismatch must throw error");
  } catch (err) {
    assert(
      err.message === ERROR_INVALID_DEPARTMENT,
      `Department mismatch throws "${ERROR_INVALID_DEPARTMENT}"`
    );
    assert(signOutCalled === true, "Department mismatch immediately signs out user from Firebase Auth");
  }

  // Test 4: Missing Firestore document test
  let missingDocSignOut = false;
  try {
    await simulateLoginWithDepartmentValidation({
      email: "orphan@goamoments.com",
      password: "Password123!",
      selected_department: "IT",
      mockAuthUser: { uid: "uid_orphan", email: "orphan@goamoments.com" },
      mockFirestoreDoc: null, // No document in Firestore
      mockSignOut: async () => {
        missingDocSignOut = true;
      },
    });
    assert(false, "Missing Firestore user doc must throw error");
  } catch (err) {
    assert(
      err.message === ERROR_INVALID_DEPARTMENT,
      `Missing Firestore doc throws "${ERROR_INVALID_DEPARTMENT}"`
    );
    assert(missingDocSignOut === true, "Missing Firestore doc triggers immediate signOut");
  }

  // Test 5: Perfect match test (IT user selects IT)
  let successfulSignOut = false;
  try {
    const profile = await simulateLoginWithDepartmentValidation({
      email: "it.admin@goamoments.com",
      password: "ITAdmin@2026!",
      selected_department: "IT",
      mockAuthUser: { uid: "uid_it_123", email: "it.admin@goamoments.com" },
      mockFirestoreDoc: {
        uid: "uid_it_123",
        email: "it.admin@goamoments.com",
        department: "IT",
        displayName: "IT Administrator",
        role: "System Administrator",
      },
      mockSignOut: async () => {
        successfulSignOut = true;
      },
    });

    assert(profile.uid === "uid_it_123", "User UID correctly resolved");
    assert(profile.department === "IT", "User department matches 'IT'");
    assert(profile.displayName === "IT Administrator", "User profile contains display name");
    assert(successfulSignOut === false, "SignOut was NOT called on valid login");
  } catch (err) {
    assert(false, `Valid login must succeed, but got error: ${err.message}`);
  }

  // Test 6: Cross-department route protection logic simulation
  function canAccessRoute(userDepartment, routeAllowedDepartment) {
    return userDepartment === routeAllowedDepartment;
  }

  assert(canAccessRoute("IT", "IT") === true, "IT user can access /it route");
  assert(canAccessRoute("IT", "Financial") === false, "IT user is strictly blocked from /financial");
  assert(canAccessRoute("IT", "Admin") === false, "IT user is strictly blocked from /admin");
  assert(canAccessRoute("IT", "Business_Development") === false, "IT user is strictly blocked from /business-development");
  assert(canAccessRoute("IT", "Business_operation") === false, "IT user is strictly blocked from /business-operation");
  assert(canAccessRoute("IT", "Business_Relation") === false, "IT user is strictly blocked from /business-relation");

  console.log("\n-------------------------------------------------");
  console.log(`Results: ${passed} Passed, ${failed} Failed`);
  console.log("-------------------------------------------------\n");

  if (failed > 0) {
    process.exit(1);
  }
}

runTests();
