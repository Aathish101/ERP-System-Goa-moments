import React, { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { User, onAuthStateChanged } from "firebase/auth";
import { auth } from "../lib/firebase";
import {
  loginWithDepartmentValidation,
  logoutUser,
  fetchUserProfile,
} from "../lib/auth";
import type { Department, UserProfile } from "../types/auth";

interface AuthContextType {
  currentUser: User | null;
  userProfile: UserProfile | null;
  department: Department | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string, selected_department: Department) => Promise<UserProfile>;
  logout: () => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [department, setDepartment] = useState<Department | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Listen for Firebase Auth state changes
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);

      if (user) {
        try {
          const profile = await fetchUserProfile(user.uid);
          if (profile) {
            setUserProfile(profile);
            setDepartment(profile.department);
          } else {
            // No profile found in Firestore
            setUserProfile(null);
            setDepartment(null);
          }
        } catch (err: any) {
          console.error("Failed to load user profile:", err);
          setUserProfile(null);
          setDepartment(null);
        }
      } else {
        setUserProfile(null);
        setDepartment(null);
      }

      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (
    email: string,
    password: string,
    selected_department: Department
  ): Promise<UserProfile> => {
    setError(null);
    try {
      const profile = await loginWithDepartmentValidation(email, password, selected_department);
      setUserProfile(profile);
      setDepartment(profile.department);
      return profile;
    } catch (err: any) {
      setError(err.message || "Authentication failed");
      throw err;
    }
  };

  const logout = async (): Promise<void> => {
    try {
      await logoutUser();
      setCurrentUser(null);
      setUserProfile(null);
      setDepartment(null);
      setError(null);
    } catch (err: any) {
      console.error("Logout error:", err);
      throw err;
    }
  };

  const clearError = () => setError(null);

  const value: AuthContextType = {
    currentUser,
    userProfile,
    department,
    loading,
    error,
    login,
    logout,
    clearError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
