export type Department =
  | "Admin"
  | "Business_Development"
  | "Business_operation"
  | "Business_Relation"
  | "Financial"
  | "IT";

export const VALID_DEPARTMENTS: readonly Department[] = [
  "Admin",
  "Business_Development",
  "Business_operation",
  "Business_Relation",
  "Financial",
  "IT",
] as const;

export interface UserProfile {
  uid: string;
  email: string;
  department: Department;
  displayName?: string;
  role?: string;
  status?: "active" | "inactive";
  createdAt?: string;
}

export interface AuthState {
  user: any | null;
  userProfile: UserProfile | null;
  department: Department | null;
  loading: boolean;
  error: string | null;
}
