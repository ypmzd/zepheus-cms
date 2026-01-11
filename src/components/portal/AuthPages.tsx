import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Building2, 
  User, 
  Briefcase, 
  ArrowRight, 
  ArrowLeft,
  Mail,
  Lock,
  Phone,
  Calendar,
  MapPin,
  Hash,
  Eye,
  EyeOff,
  CheckCircle2,
  Loader2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import type { UserRole } from '../../types/portal';

type AuthStep = 'welcome' | 'login' | 'register-type' | 'register-form' | 'register-company' | 'register-complete';
type UserType = 'owner' | 'service_provider';

interface AuthPagesProps {
  onAuthComplete: () => void;
}

const pageVariants = {
  initial: { opacity: 0, x: 50 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -50 }
};

const transition = {
  type: "spring" as const,
  stiffness: 300,
  damping: 30
};

const inputClasses = "w-full px-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 outline-none";

const buttonPrimary = "w-full py-3 px-6 bg-gradient-to-r from-indigo-600 to-blue-700 hover:from-indigo-700 hover:to-blue-800 text-white font-medium rounded-xl shadow-lg shadow-indigo-500/25 hover:shadow-xl hover:shadow-indigo-500/30 transform hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none";

const buttonSecondary = "w-full py-3 px-6 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-medium rounded-xl transition-all duration-200 flex items-center justify-center gap-2";

export function AuthPages({ onAuthComplete }: AuthPagesProps) {
  const { login, register, registerCompany } = useAuth();
  
  const [step, setStep] = useState<AuthStep>('welcome');
  const [userType, setUserType] = useState<UserType | null>(null);
  const [serviceRole, setServiceRole] = useState<UserRole>('company_secretary');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  
  // Form data
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [registerData, setRegisterData] = useState({ name: '', email: '', password: '', phone: '' });
  const [companyData, setCompanyData] = useState({
    name: '',
    registrationNumber: '',
    incorporationDate: '',
    registeredAddress: '',
    financialYearEnd: ''
  });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    
    const result = await login(loginData.email, loginData.password);
    
    if (result.success) {
      onAuthComplete();
    } else {
      setError(result.error || 'Login failed');
    }
    setIsLoading(false);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const role: UserRole = userType === 'owner' ? 'owner' : serviceRole;
    
    const result = await register({
      name: registerData.name,
      email: registerData.email,
      password: registerData.password,
      phone: registerData.phone,
      role
    });

    if (result.success) {
      if (userType === 'owner') {
        setStep('register-company');
      } else {
        setStep('register-complete');
      }
    } else {
      setError(result.error || 'Registration failed');
    }
    setIsLoading(false);
  };

  const handleCompanyRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const result = await registerCompany(companyData);

    if (result.success) {
      setStep('register-complete');
    } else {
      setError(result.error || 'Company registration failed');
    }
    setIsLoading(false);
  };

  const goBack = () => {
    setError(null);
    switch (step) {
      case 'login':
      case 'register-type':
        setStep('welcome');
        break;
      case 'register-form':
        setStep('register-type');
        break;
      case 'register-company':
        setStep('register-form');
        break;
      default:
        setStep('welcome');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 flex items-center justify-center p-4">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20viewBox%3D%220%200%2060%2060%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cg%20fill%3D%22none%22%20fill-rule%3D%22evenodd%22%3E%3Cg%20fill%3D%22%239C92AC%22%20fill-opacity%3D%220.05%22%3E%3Cpath%20d%3D%22M36%2034v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6%2034v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6%204V0H4v4H0v2h4v4h2V6h4V4H6z%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fsvg%3E')] opacity-50" />
      
      <div className="relative w-full max-w-md">
        {/* Logo */}
        <motion.div 
          className="text-center mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-indigo-600 to-blue-700 rounded-2xl shadow-lg shadow-indigo-500/30 mb-4">
            <span className="text-white font-bold text-2xl">Z</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Zepheus</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Client Management Portal</p>
          
        </motion.div>

        {/* Card */}
        <motion.div 
          className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl shadow-slate-200/50 dark:shadow-none border border-slate-200 dark:border-slate-800 overflow-hidden"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <AnimatePresence mode="wait">
            {/* Welcome */}
            {step === 'welcome' && (
              <motion.div
                key="welcome"
                variants={pageVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={transition}
                className="p-8"
              >
                <h2 className="text-xl font-semibold text-slate-900 dark:text-white text-center mb-2">
                  Welcome
                </h2>
                <p className="text-slate-500 dark:text-slate-400 text-center mb-8">
                  Sign in to manage your company or register a new account
                </p>

                <div className="space-y-4">
                  <button
                    onClick={() => setStep('login')}
                    className={buttonPrimary}
                  >
                    Sign In to Your Account
                    <ArrowRight className="w-5 h-5" />
                  </button>
                  
                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-slate-200 dark:border-slate-700" />
                    </div>
                    <div className="relative flex justify-center text-sm">
                      <span className="px-4 bg-white dark:bg-slate-900 text-slate-500">
                        New here?
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => setStep('register-type')}
                    className={buttonSecondary}
                  >
                    Create an Account
                  </button>
                </div>
              </motion.div>
            )}

            {/* Login */}
            {step === 'login' && (
              <motion.div
                key="login"
                variants={pageVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={transition}
                className="p-8"
              >
                <button
                  onClick={goBack}
                  className="flex items-center gap-2 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 mb-6 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back
                </button>

                <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-6">
                  Sign In
                </h2>

                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-700 dark:text-red-400 text-sm mb-6"
                  >
                    {error}
                  </motion.div>
                )}

                <form onSubmit={handleLogin} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                      <input
                        type="email"
                        value={loginData.email}
                        onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                        className={`${inputClasses} pl-12`}
                        placeholder="you@company.com"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={loginData.password}
                        onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                        className={`${inputClasses} pl-12 pr-12`}
                        placeholder="Enter your password"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                      >
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>

                  <button type="submit" disabled={isLoading} className={buttonPrimary}>
                    {isLoading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Signing in...
                      </>
                    ) : (
                      <>
                        Sign In
                        <ArrowRight className="w-5 h-5" />
                      </>
                    )}
                  </button>
                </form>
              </motion.div>
            )}

            {/* Register Type Selection */}
            {step === 'register-type' && (
              <motion.div
                key="register-type"
                variants={pageVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={transition}
                className="p-8"
              >
                <button
                  onClick={goBack}
                  className="flex items-center gap-2 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 mb-6 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back
                </button>

                <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
                  Choose Account Type
                </h2>
                <p className="text-slate-500 dark:text-slate-400 mb-6">
                  Select how you will use the portal
                </p>

                <div className="space-y-4">
                  <motion.button
                    onClick={() => { setUserType('owner'); setStep('register-form'); }}
                    className="w-full p-6 bg-slate-50 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-slate-700 border-2 border-slate-200 dark:border-slate-700 hover:border-indigo-500 rounded-xl text-left transition-all duration-200 group"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className="flex items-start gap-4">
                      <div className="p-3 bg-indigo-100 dark:bg-indigo-900/30 rounded-xl group-hover:bg-indigo-200 dark:group-hover:bg-indigo-900/50 transition-colors">
                        <User className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-slate-900 dark:text-white mb-1">
                          Business Owner / Staff
                        </h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                          Register your Sdn Bhd company and manage documents, compliance, and tax matters
                        </p>
                      </div>
                    </div>
                  </motion.button>

                  <motion.button
                    onClick={() => { setUserType('service_provider'); setStep('register-form'); }}
                    className="w-full p-6 bg-slate-50 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-slate-700 border-2 border-slate-200 dark:border-slate-700 hover:border-emerald-500 rounded-xl text-left transition-all duration-200 group"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className="flex items-start gap-4">
                      <div className="p-3 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl group-hover:bg-emerald-200 dark:group-hover:bg-emerald-900/50 transition-colors">
                        <Briefcase className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-slate-900 dark:text-white mb-1">
                          Service Provider
                        </h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                          Company Secretary, Accountant, or Tax Agent serving multiple clients
                        </p>
                      </div>
                    </div>
                  </motion.button>
                </div>
              </motion.div>
            )}

            {/* Register Form */}
            {step === 'register-form' && (
              <motion.div
                key="register-form"
                variants={pageVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={transition}
                className="p-8"
              >
                <button
                  onClick={goBack}
                  className="flex items-center gap-2 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 mb-6 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back
                </button>

                <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-6">
                  {userType === 'owner' ? 'Business Owner Registration' : 'Service Provider Registration'}
                </h2>

                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-700 dark:text-red-400 text-sm mb-6"
                  >
                    {error}
                  </motion.div>
                )}

                <form onSubmit={handleRegister} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                      <input
                        type="text"
                        value={registerData.name}
                        onChange={(e) => setRegisterData({ ...registerData, name: e.target.value })}
                        className={`${inputClasses} pl-12`}
                        placeholder="Your full name"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                      <input
                        type="email"
                        value={registerData.email}
                        onChange={(e) => setRegisterData({ ...registerData, email: e.target.value })}
                        className={`${inputClasses} pl-12`}
                        placeholder="you@company.com"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                      Phone Number
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                      <input
                        type="tel"
                        value={registerData.phone}
                        onChange={(e) => setRegisterData({ ...registerData, phone: e.target.value })}
                        className={`${inputClasses} pl-12`}
                        placeholder="+60 12-345 6789"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={registerData.password}
                        onChange={(e) => setRegisterData({ ...registerData, password: e.target.value })}
                        className={`${inputClasses} pl-12 pr-12`}
                        placeholder="Create a password"
                        required
                        minLength={6}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                      >
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>

                  {userType === 'service_provider' && (
                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                        Service Type
                      </label>
                      <select
                        value={serviceRole}
                        onChange={(e) => setServiceRole(e.target.value as UserRole)}
                        className={inputClasses}
                      >
                        <option value="company_secretary">Company Secretary</option>
                        <option value="accountant">Accountant</option>
                        <option value="tax_agent">Tax Agent</option>
                      </select>
                    </div>
                  )}

                  <button type="submit" disabled={isLoading} className={buttonPrimary}>
                    {isLoading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Creating account...
                      </>
                    ) : (
                      <>
                        {userType === 'owner' ? 'Continue to Company Registration' : 'Create Account'}
                        <ArrowRight className="w-5 h-5" />
                      </>
                    )}
                  </button>
                </form>
              </motion.div>
            )}

            {/* Company Registration */}
            {step === 'register-company' && (
              <motion.div
                key="register-company"
                variants={pageVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={transition}
                className="p-8"
              >
                <button
                  onClick={goBack}
                  className="flex items-center gap-2 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 mb-6 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back
                </button>

                <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
                  Register Your Company
                </h2>
                <p className="text-slate-500 dark:text-slate-400 mb-6">
                  Enter your Sdn Bhd company details
                </p>

                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-700 dark:text-red-400 text-sm mb-6"
                  >
                    {error}
                  </motion.div>
                )}

                <form onSubmit={handleCompanyRegister} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                      Company Name
                    </label>
                    <div className="relative">
                      <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                      <input
                        type="text"
                        value={companyData.name}
                        onChange={(e) => setCompanyData({ ...companyData, name: e.target.value })}
                        className={`${inputClasses} pl-12`}
                        placeholder="ABC Company Sdn Bhd"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                      SSM Registration Number
                    </label>
                    <div className="relative">
                      <Hash className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                      <input
                        type="text"
                        value={companyData.registrationNumber}
                        onChange={(e) => setCompanyData({ ...companyData, registrationNumber: e.target.value })}
                        className={`${inputClasses} pl-12`}
                        placeholder="202401012345 (12 digits)"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                      Incorporation Date
                    </label>
                    <div className="relative">
                      <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                      <input
                        type="date"
                        value={companyData.incorporationDate}
                        onChange={(e) => setCompanyData({ ...companyData, incorporationDate: e.target.value })}
                        className={`${inputClasses} pl-12`}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                      Registered Address
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-4 top-3 w-5 h-5 text-slate-400" />
                      <textarea
                        value={companyData.registeredAddress}
                        onChange={(e) => setCompanyData({ ...companyData, registeredAddress: e.target.value })}
                        className={`${inputClasses} pl-12 min-h-[80px] resize-none`}
                        placeholder="Full registered address as per SSM"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                      Financial Year End
                    </label>
                    <select
                      value={companyData.financialYearEnd}
                      onChange={(e) => setCompanyData({ ...companyData, financialYearEnd: e.target.value })}
                      className={inputClasses}
                      required
                    >
                      <option value="">Select month</option>
                      <option value="January">January</option>
                      <option value="February">February</option>
                      <option value="March">March</option>
                      <option value="April">April</option>
                      <option value="May">May</option>
                      <option value="June">June</option>
                      <option value="July">July</option>
                      <option value="August">August</option>
                      <option value="September">September</option>
                      <option value="October">October</option>
                      <option value="November">November</option>
                      <option value="December">December</option>
                    </select>
                  </div>

                  <button type="submit" disabled={isLoading} className={buttonPrimary}>
                    {isLoading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Registering company...
                      </>
                    ) : (
                      <>
                        Complete Registration
                        <ArrowRight className="w-5 h-5" />
                      </>
                    )}
                  </button>
                </form>
              </motion.div>
            )}

            {/* Registration Complete */}
            {step === 'register-complete' && (
              <motion.div
                key="register-complete"
                variants={pageVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={transition}
                className="p-8 text-center"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
                  className="inline-flex items-center justify-center w-20 h-20 bg-emerald-100 dark:bg-emerald-900/30 rounded-full mb-6"
                >
                  <CheckCircle2 className="w-10 h-10 text-emerald-600 dark:text-emerald-400" />
                </motion.div>

                <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
                  Registration Complete!
                </h2>
                <p className="text-slate-500 dark:text-slate-400 mb-8">
                  {userType === 'owner' 
                    ? 'Your company has been registered. You can now access all portal features.'
                    : 'Your account is ready. Wait for a client to send you an invite code to access their company.'}
                </p>

                <button
                  onClick={onAuthComplete}
                  className={buttonPrimary}
                >
                  Go to Dashboard
                  <ArrowRight className="w-5 h-5" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* EPARC Branding Footer - Updated */}
        <motion.div 
          className="text-center mt-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <span className="text-xs text-slate-400 transition-colors">Software Systems by <a
            href="https://eparc.io"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 underline"
          >
            EPARC
          </a></span>
        </motion.div>
      </div>
    </div>
  );
}

// Standalone Company Registration Component (for use within the portal)
interface CompanyRegistrationProps {
  onComplete: () => void;
  onBack: () => void;
}

export function CompanyRegistration({ onComplete, onBack }: CompanyRegistrationProps) {
  const { registerCompany } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [companyData, setCompanyData] = useState({
    name: '',
    registrationNumber: '',
    incorporationDate: '',
    registeredAddress: '',
    financialYearEnd: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const result = await registerCompany(companyData);

    if (result.success) {
      onComplete();
    } else {
      setError(result.error || 'Company registration failed');
    }
    setIsLoading(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto"
    >
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Dashboard
      </button>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8">
        <div className="flex items-center gap-4 mb-6">
          <div className="p-3 bg-indigo-100 dark:bg-indigo-900/30 rounded-xl">
            <Building2 className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              Register Your Company
            </h2>
            <p className="text-slate-500 dark:text-slate-400">
              Enter your Malaysian Sdn Bhd company details
            </p>
          </div>
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-700 dark:text-red-400 text-sm mb-6"
          >
            {error}
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Company Name
              </label>
              <input
                type="text"
                value={companyData.name}
                onChange={(e) => setCompanyData({ ...companyData, name: e.target.value })}
                className={inputClasses}
                placeholder="ABC Company Sdn Bhd"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                SSM Registration Number
              </label>
              <input
                type="text"
                value={companyData.registrationNumber}
                onChange={(e) => setCompanyData({ ...companyData, registrationNumber: e.target.value })}
                className={inputClasses}
                placeholder="202401012345"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Incorporation Date
              </label>
              <input
                type="date"
                value={companyData.incorporationDate}
                onChange={(e) => setCompanyData({ ...companyData, incorporationDate: e.target.value })}
                className={inputClasses}
                required
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Registered Address
              </label>
              <textarea
                value={companyData.registeredAddress}
                onChange={(e) => setCompanyData({ ...companyData, registeredAddress: e.target.value })}
                className={`${inputClasses} min-h-[100px] resize-none`}
                placeholder="Full registered address as per SSM records"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Financial Year End
              </label>
              <select
                value={companyData.financialYearEnd}
                onChange={(e) => setCompanyData({ ...companyData, financialYearEnd: e.target.value })}
                className={inputClasses}
                required
              >
                <option value="">Select month</option>
                <option value="January">January</option>
                <option value="February">February</option>
                <option value="March">March</option>
                <option value="April">April</option>
                <option value="May">May</option>
                <option value="June">June</option>
                <option value="July">July</option>
                <option value="August">August</option>
                <option value="September">September</option>
                <option value="October">October</option>
                <option value="November">November</option>
                <option value="December">December</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-4 pt-4">
            <button
              type="button"
              onClick={onBack}
              className="px-6 py-3 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              Cancel
            </button>
            <motion.button
              type="submit"
              disabled={isLoading}
              className="px-8 py-3 bg-gradient-to-r from-indigo-600 to-blue-700 hover:from-indigo-700 hover:to-blue-800 text-white font-medium rounded-xl shadow-lg shadow-indigo-500/25 flex items-center gap-2 disabled:opacity-50"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Registering...
                </>
              ) : (
                <>
                  <Building2 className="w-5 h-5" />
                  Register Company
                </>
              )}
            </motion.button>
          </div>
        </form>
      </div>
    </motion.div>
  );
}
