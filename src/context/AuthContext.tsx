import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { signInWithEmail, signUpWithEmail, signOutUser, useSession } from '@/lib/auth-client';
import type { User, Company, UserRole } from '../types/portal';

export type SubscriptionTier = 'free' | 'pro';

interface Subscription {
  tier: SubscriptionTier;
  billingCycle?: 'monthly' | 'annual';
  expiresAt?: string;
  promoCode?: string;
}

interface AuthContextType {
  isAuthenticated: boolean;
  user: User | null;
  company: Company | null;
  companies: Company[];
  users: User[];
  subscription: Subscription;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (data: RegisterData) => Promise<{ success: boolean; error?: string }>;
  registerCompany: (data: CompanyRegisterData) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  switchCompany: (companyId: string) => void;
  inviteServiceProvider: (role: UserRole, email: string) => Promise<{ success: boolean; inviteCode?: string; error?: string }>;
  joinAsServiceProvider: (inviteCode: string) => Promise<{ success: boolean; error?: string }>;
  upgradeToPro: (billingCycle: 'monthly' | 'annual', promoCode?: string) => Promise<{ success: boolean; error?: string }>;
  applyPromoCode: (code: string) => Promise<{ success: boolean; discount?: string; error?: string }>;
  isPro: boolean;
  isCreator: boolean;
  isLoading: boolean;
}

interface RegisterData {
  name: string;
  email: string;
  password: string;
  phone?: string;
  role: UserRole;
}

interface CompanyRegisterData {
  name: string;
  registrationNumber: string;
  incorporationDate: string;
  registeredAddress: string;
  financialYearEnd: string;
}

const AuthContext = createContext<AuthContextType | null>(null);

// Promo codes configuration with limits
const PROMO_CODES: Record<string, { type: 'lifetime' | 'discount'; discount?: number; description: string; maxUses: number }> = {
  'EPARC-FOUNDER': { type: 'lifetime', description: 'Lifetime Pro Access', maxUses: 1 },
  'WELCOME50': { type: 'discount', discount: 50, description: '50% off first year', maxUses: 10 },
  'BETA25': { type: 'discount', discount: 25, description: '25% off first year', maxUses: 10 },
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data: session, isPending: sessionLoading } = useSession();
  const currentUser = useQuery(api.auth.getCurrentUser, session ? {} : "skip");
  
  // Get subscription from database
  const subscriptions = useQuery(api.queries.listSubscriptions, session ? {} : "skip");
  const couponUsage = useQuery(api.queries.listCouponUsage, {});
  
  // Mutations
  const createSubscription = useMutation(api.mutations.createSubscription);
  const createCouponUsage = useMutation(api.mutations.createCouponUsage);
  
  const [company, setCompany] = useState<Company | null>(null);
  const [companies, setCompanies] = useState<Company[]>([]);
  
  // Build user object from Better Auth session
  const user: User | null = currentUser ? {
    id: currentUser.id,
    name: currentUser.name || 'User',
    email: currentUser.email,
    role: 'owner' as UserRole,
    companyIds: [],
  } : null;

  // Get active subscription
  const activeSubscription = subscriptions?.find(s => s.status === 'active');
  
  const subscription: Subscription = activeSubscription ? {
    tier: activeSubscription.plan === 'pro' ? 'pro' : 'free',
    billingCycle: activeSubscription.endDate ? 'annual' : undefined,
    expiresAt: activeSubscription.endDate || undefined,
    promoCode: activeSubscription.couponCode || undefined,
  } : { tier: 'free' };

  const isCreator = user?.email?.toLowerCase() === 'founder@eparc.com' || subscription.promoCode === 'EPARC-FOUNDER';
  const isPro = subscription.tier === 'pro' || isCreator;
  const isLoading = sessionLoading || currentUser === undefined;

  const login = useCallback(async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    const result = await signInWithEmail(email, password);
    
    if (!result.success && result.error) {
      return { success: false, error: result.error.message };
    }
    
    return { success: true };
  }, []);

  const register = useCallback(async (data: RegisterData): Promise<{ success: boolean; error?: string }> => {
    const result = await signUpWithEmail(data.email, data.password, data.name);
    
    if (!result.success && result.error) {
      return { success: false, error: result.error.message };
    }
    
    return { success: true };
  }, []);

  const registerCompany = useCallback(async (data: CompanyRegisterData): Promise<{ success: boolean; error?: string }> => {
    // For now, just mark registration complete
    // Company management can be added later as a feature
    return { success: true };
  }, []);

  const logout = useCallback(async () => {
    await signOutUser();
    setCompany(null);
    setCompanies([]);
  }, []);

  const switchCompany = useCallback((companyId: string) => {
    const targetCompany = companies.find(c => c.id === companyId);
    if (targetCompany) {
      setCompany(targetCompany);
    }
  }, [companies]);

  const inviteServiceProvider = useCallback(async (role: UserRole, email: string): Promise<{ success: boolean; inviteCode?: string; error?: string }> => {
    const code = `INV-${Date.now().toString(36).toUpperCase()}`;
    return { success: true, inviteCode: code };
  }, []);

  const joinAsServiceProvider = useCallback(async (inviteCode: string): Promise<{ success: boolean; error?: string }> => {
    return { success: true };
  }, []);

  const applyPromoCode = useCallback(async (code: string): Promise<{ success: boolean; discount?: string; error?: string }> => {
    const upperCode = code.toUpperCase();
    const promo = PROMO_CODES[upperCode];
    
    if (!promo) {
      return { success: false, error: 'Invalid promo code.' };
    }
    
    // Check usage from database
    const usedCount = couponUsage?.filter(u => u.couponCode === upperCode).length || 0;
    if (usedCount >= promo.maxUses) {
      return { success: false, error: 'This promo code has reached its maximum uses.' };
    }
    
    return { success: true, discount: promo.description };
  }, [couponUsage]);

  const upgradeToPro = useCallback(async (billingCycle: 'monthly' | 'annual', promoCode?: string): Promise<{ success: boolean; error?: string }> => {
    if (!user) {
      return { success: false, error: 'You must be logged in.' };
    }

    const upperPromo = promoCode?.toUpperCase();
    const promo = upperPromo ? PROMO_CODES[upperPromo] : null;
    
    // Check and track usage for limited codes
    if (promo && upperPromo) {
      const usedCount = couponUsage?.filter(u => u.couponCode === upperPromo).length || 0;
      if (usedCount >= promo.maxUses) {
        return { success: false, error: 'This promo code has reached its maximum uses.' };
      }
      
      // Record usage
      await createCouponUsage({
        couponCode: upperPromo,
        usedAt: new Date().toISOString(),
      });
    }
    
    // Calculate end date
    let endDate: string | undefined;
    if (promo?.type === 'lifetime') {
      endDate = undefined; // Never expires
    } else {
      const expiry = new Date();
      expiry.setFullYear(expiry.getFullYear() + (billingCycle === 'annual' ? 1 : 0));
      expiry.setMonth(expiry.getMonth() + (billingCycle === 'monthly' ? 1 : 0));
      endDate = expiry.toISOString();
    }

    // Create subscription in database
    await createSubscription({
      plan: 'pro',
      status: 'active',
      couponCode: upperPromo,
      discountPercent: promo?.discount,
      startDate: new Date().toISOString(),
      endDate,
    });

    return { success: true };
  }, [user, couponUsage, createSubscription, createCouponUsage]);

  return (
    <AuthContext.Provider value={{
      isAuthenticated: !!session && !!currentUser,
      user,
      company,
      companies,
      users: [],
      subscription,
      login,
      register,
      registerCompany,
      logout,
      switchCompany,
      inviteServiceProvider,
      joinAsServiceProvider,
      upgradeToPro,
      applyPromoCode,
      isPro,
      isCreator,
      isLoading,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
