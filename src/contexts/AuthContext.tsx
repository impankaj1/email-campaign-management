import React, { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/auth.service';
import { organizationService } from '../services/organization.service';
import type { UserResponse } from '../types/auth.types';
import { toast } from 'sonner';

interface AuthContextType {
  user: UserResponse | null;
  organizationId: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (
    email: string,
    password: string,
    fullName?: string,
    organizationName?: string
  ) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<UserResponse | null>(null);
  const [organizationId, setOrganizationId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  const fetchOrganization = async () => {
    try {
      const organizations = await organizationService.getMyOrganizations();
      if (organizations.length > 0) {
        setOrganizationId(organizations[0].id);
      } else {
        setOrganizationId(null);
      }
    } catch (error) {
      console.error('Failed to fetch organizations:', error);
      setOrganizationId(null);
    }
  };

  useEffect(() => {
    // Check if user is already logged in
    const initAuth = async () => {
      const token = authService.getToken();
      const savedUser = authService.getUser();

      if (token && savedUser) {
        try {
          // Verify token is still valid by fetching current user
          const currentUser = await authService.getCurrentUser();
          setUser(currentUser);
          // Fetch organization
          await fetchOrganization();
        } catch (error) {
          // Token is invalid, clear storage
          authService.logout();
          setUser(null);
          setOrganizationId(null);
        }
      }
      setIsLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      setIsLoading(true);
      await authService.login(email, password);

      // Fetch user data after login
      const userData = await authService.getCurrentUser();
      setUser(userData);

      // Fetch organization
      await fetchOrganization();

      toast.success('Login successful!');
      navigate('/dashboard');
    } catch (error: any) {
      const message =
        error.response?.data?.detail ||
        'Login failed. Please check your credentials.';
      toast.error(message);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const signup = async (
    email: string,
    password: string,
    fullName?: string,
    organizationName?: string
  ) => {
    try {
      setIsLoading(true);
      const response = await authService.register(
        email,
        password,
        fullName,
        organizationName
      );

      setUser(response.user);
      
      // If organization was created during signup, use it
      if (response.organization && response.organization.id) {
        setOrganizationId(response.organization.id);
      } else {
        // Otherwise fetch organizations
        await fetchOrganization();
      }

      toast.success('Account created successfully!');
      navigate('/dashboard');
    } catch (error: any) {
      const message =
        error.response?.data?.detail || 'Signup failed. Please try again.';
      toast.error(message);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    authService.logout();
    setUser(null);
    setOrganizationId(null);
    toast.success('Logged out successfully');
    navigate('/login');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        organizationId,
        isAuthenticated: !!user,
        isLoading,
        login,
        signup,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
