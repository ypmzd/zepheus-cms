import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, Crown, Zap, Shield, Bell, FileText, Users, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface SubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const FREE_FEATURES = [
  { icon: FileText, text: 'View Document Vault (read-only)' },
  { icon: Bell, text: 'View Compliance Calendar' },
  { icon: Zap, text: 'Basic Dashboard Stats' },
];

const PRO_FEATURES = [
  { icon: FileText, text: 'Full Document Vault Access' },
  { icon: Shield, text: 'Digital Signature Requests' },
  { icon: Bell, text: 'Compliance Deadline Alerts (SMS + Email)' },
  { icon: Zap, text: 'Accounting Document Processing' },
  { icon: Check, text: 'Tax Computation Approval Workflow' },
  { icon: Users, text: 'Invite Unlimited Service Providers' },
  { icon: Sparkles, text: 'Comment Threads & Queries' },
];

export function SubscriptionModal({ isOpen, onClose }: SubscriptionModalProps) {
  const { upgradeToPro, applyPromoCode, subscription, isPro, isCreator } = useAuth();
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('annual');
  const [promoCode, setPromoCode] = useState('');
  const [promoStatus, setPromoStatus] = useState<{ valid: boolean; message: string } | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const monthlyPrice = 99;
  const annualPrice = 990; // Save 2 months
  const annualMonthly = Math.round(annualPrice / 12);

  const handleApplyPromo = async () => {
    if (!promoCode.trim()) return;
    const result = await applyPromoCode(promoCode);
    if (result.success) {
      setPromoStatus({ valid: true, message: result.discount || 'Code applied!' });
    } else {
      setPromoStatus({ valid: false, message: result.error || 'Invalid code' });
    }
  };

  const handleUpgrade = async () => {
    setIsLoading(true);
    const result = await upgradeToPro(billingCycle, promoStatus?.valid ? promoCode : undefined);
    setIsLoading(false);
    if (result.success) {
      onClose();
    }
  };

  if (isPro || isCreator) {
    return (
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={onClose}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="bg-white dark:bg-slate-800 rounded-2xl p-8 max-w-md w-full shadow-2xl text-center"
            >
              <div className="w-16 h-16 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Crown className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
                {isCreator ? 'Founder Access' : 'Pro Member'}
              </h2>
              <p className="text-slate-600 dark:text-slate-400 mb-4">
                {isCreator 
                  ? 'You have lifetime Pro access as the founder of EPARC.'
                  : `Your Pro subscription is active${subscription.expiresAt ? ` until ${new Date(subscription.expiresAt).toLocaleDateString()}` : ''}.`
                }
              </p>
              <button
                onClick={onClose}
                className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                Close
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            onClick={e => e.stopPropagation()}
            className="bg-white dark:bg-slate-800 rounded-2xl max-w-4xl w-full shadow-2xl overflow-hidden my-8"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-6 text-white relative">
              <button
                onClick={onClose}
                className="absolute top-4 right-4 p-2 hover:bg-white/20 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              <h2 className="text-2xl font-bold mb-1">Upgrade to Pro</h2>
              <p className="text-indigo-100">Unlock all features for your business</p>
            </div>

            <div className="p-6">
              {/* Billing Toggle */}
              <div className="flex justify-center mb-8">
                <div className="bg-slate-100 dark:bg-slate-700 p-1 rounded-full flex">
                  <button
                    onClick={() => setBillingCycle('monthly')}
                    className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${
                      billingCycle === 'monthly'
                        ? 'bg-white dark:bg-slate-600 text-slate-900 dark:text-white shadow'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    Monthly
                  </button>
                  <button
                    onClick={() => setBillingCycle('annual')}
                    className={`px-6 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-2 ${
                      billingCycle === 'annual'
                        ? 'bg-white dark:bg-slate-600 text-slate-900 dark:text-white shadow'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    Annual
                    <span className="bg-green-500 text-white text-xs px-2 py-0.5 rounded-full">Save 17%</span>
                  </button>
                </div>
              </div>

              {/* Plans */}
              <div className="grid md:grid-cols-2 gap-6 mb-6">
                {/* Free Plan */}
                <div className="border border-slate-200 dark:border-slate-700 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-1">Free</h3>
                  <div className="text-3xl font-bold text-slate-900 dark:text-white mb-4">
                    RM 0<span className="text-sm font-normal text-slate-500">/month</span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-400 text-sm mb-6">Basic access for viewing</p>
                  <ul className="space-y-3">
                    {FREE_FEATURES.map((feature, i) => (
                      <li key={i} className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-400">
                        <feature.icon className="w-4 h-4 text-slate-400" />
                        {feature.text}
                      </li>
                    ))}
                  </ul>
                  <button
                    disabled
                    className="w-full mt-6 py-2.5 border border-slate-300 dark:border-slate-600 text-slate-500 rounded-lg cursor-not-allowed"
                  >
                    Current Plan
                  </button>
                </div>

                {/* Pro Plan */}
                <div className="border-2 border-indigo-500 rounded-xl p-6 relative bg-indigo-50/50 dark:bg-indigo-900/20">
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-indigo-600 text-white text-xs font-semibold px-3 py-1 rounded-full">
                    RECOMMENDED
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-1 flex items-center gap-2">
                    Pro <Crown className="w-4 h-4 text-amber-500" />
                  </h3>
                  <div className="text-3xl font-bold text-slate-900 dark:text-white mb-1">
                    RM {billingCycle === 'annual' ? annualMonthly : monthlyPrice}
                    <span className="text-sm font-normal text-slate-500">/month</span>
                  </div>
                  {billingCycle === 'annual' && (
                    <p className="text-green-600 text-sm mb-4">
                      Billed RM {annualPrice}/year (save RM {monthlyPrice * 12 - annualPrice})
                    </p>
                  )}
                  {billingCycle === 'monthly' && (
                    <p className="text-slate-500 text-sm mb-4">Billed monthly</p>
                  )}
                  <ul className="space-y-3">
                    {PRO_FEATURES.map((feature, i) => (
                      <li key={i} className="flex items-center gap-3 text-sm text-slate-700 dark:text-slate-300">
                        <div className="w-4 h-4 bg-indigo-600 rounded-full flex items-center justify-center">
                          <Check className="w-3 h-3 text-white" />
                        </div>
                        {feature.text}
                      </li>
                    ))}
                  </ul>
                  <button
                    onClick={handleUpgrade}
                    disabled={isLoading}
                    className="w-full mt-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50"
                  >
                    {isLoading ? 'Processing...' : `Upgrade to Pro`}
                  </button>
                </div>
              </div>

              {/* Promo Code */}
              <div className="border-t border-slate-200 dark:border-slate-700 pt-6">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Have a promo code?
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoCode}
                    onChange={e => { setPromoCode(e.target.value); setPromoStatus(null); }}
                    placeholder="Enter code"
                    className="flex-1 px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                  <button
                    onClick={handleApplyPromo}
                    className="px-4 py-2 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
                  >
                    Apply
                  </button>
                </div>
                {promoStatus && (
                  <p className={`mt-2 text-sm ${promoStatus.valid ? 'text-green-600' : 'text-red-500'}`}>
                    {promoStatus.message}
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// Feature gate component
export function ProFeature({ children, fallback }: { children: React.ReactNode; fallback?: React.ReactNode }) {
  const { isPro } = useAuth();
  if (isPro) return <>{children}</>;
  return fallback ? <>{fallback}</> : null;
}

// Upgrade prompt for locked features
export function UpgradePrompt({ feature, onUpgrade }: { feature: string; onUpgrade: () => void }) {
  return (
    <div className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 border border-indigo-200 dark:border-indigo-800 rounded-xl p-6 text-center">
      <Crown className="w-10 h-10 text-indigo-600 mx-auto mb-3" />
      <h3 className="font-semibold text-slate-900 dark:text-white mb-1">Pro Feature</h3>
      <p className="text-slate-600 dark:text-slate-400 text-sm mb-4">
        Upgrade to Pro to {feature}
      </p>
      <button
        onClick={onUpgrade}
        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors"
      >
        Upgrade Now
      </button>
    </div>
  );
}
