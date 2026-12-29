import { createContext, useContext, ReactNode } from 'react';

interface User {
  id: string;
  email: string;
  fullName?: string;
  full_name?: string;
  role: string;
}

interface PharmacyRegistrationInput {
  pharmacyName: string;
  licenseNumber: string;
  fullName: string;
  email: string;
  phone?: string;
  location?: string;
  description?: string;
  password: string;
}

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (fullName: string, email: string, password: string, phone?: string) => Promise<User>;
  registerPharmacy: (input: PharmacyRegistrationInput) => Promise<User>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const user: User = { id: 'demo-visitor', email: '', fullName: 'Sample Visitor', role: 'customer' };
  const loading = false;
  const unavailable = async (): Promise<User> => { throw new Error('No real accounts in this demonstration'); };
  const login = unavailable;
  const register = unavailable;
  const registerPharmacy = unavailable;
  const logout = () => { /* no account or session to end */ };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, registerPharmacy, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
