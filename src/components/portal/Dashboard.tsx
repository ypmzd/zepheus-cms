import { useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  FileText,
  Calculator,
  Receipt,
  FolderOpen,
  Clock,
  PenLine,
  ChevronRight,
  Users,
  Copy,
  Check,
  Loader2,
  Mail,
  Building2,
  Sparkles,
  ArrowRight,
  Bell,
  X,
  AlertCircle,
  FileSignature,
  Calendar
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { SubscriptionModal, UpgradePrompt } from './SubscriptionModal';
import { usePortalData } from '../../context/PortalDataContext';
import { Modal, SlidePanel } from '../ui/modal';
import type { ModuleType } from './PortalApp';
import type { UserRole } from '../../types/portal';

interface DashboardProps {
  onNavigate: (module: ModuleType) => void;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 }
};

const cardHover = {
  scale: 1.02,
  transition: { type: "spring" as const, stiffness: 400, damping: 25 }
};

export function Dashboard({ onNavigate }: DashboardProps) {
  const { user, company, inviteServiceProvider } = useAuth();
  const { 
    notifications, 
    complianceDeadlines, 
    secretarialRequests,
    accountingDocuments,
    taxObligations,
    markNotificationRead,
    clearNotification
  } = usePortalData();
  
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [inviteRole, setInviteRole] = useState<UserRole>('company_secretary');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteCode, setInviteCode] = useState<string | null>(null);
  const [isInviting, setIsInviting] = useState(false);
  const [copied, setCopied] = useState(false);

  // Calculate real stats from actual data - ONLY if company exists
  const stats = useMemo(() => {
    if (!company) {
      return {
        pendingSignatures: 0,
        upcomingDeadlines: 0,
        documentsToProcess: 0,
        taxFilingsDue: 0
      };
    }

    const pendingSignatures = secretarialRequests.filter(
      r => r.status === 'pending_signature'
    ).length;

    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const upcomingDeadlines = complianceDeadlines.filter(d => {
      const deadline = new Date(d.dueDate);
      return deadline <= thirtyDaysFromNow && d.status !== 'completed';
    }).length;

    const documentsToProcess = accountingDocuments.filter(
      d => d.status === 'pending' || d.status === 'need_info'
    ).length;

    const taxFilingsDue = taxObligations.filter(
      t => t.status !== 'filed' && t.status !== 'approved'
    ).length;

    return {
      pendingSignatures,
      upcomingDeadlines,
      documentsToProcess,
      taxFilingsDue
    };
  }, [company, secretarialRequests, complianceDeadlines, accountingDocuments, taxObligations]);

  // Get unread notifications - ONLY from actual data
  const unreadNotifications = useMemo(() => {
    return notifications.filter(n => !n.read);
  }, [notifications]);

  const handleInvite = async () => {
    setIsInviting(true);
    const result = await inviteServiceProvider(inviteRole, inviteEmail);
    if (result.success && result.inviteCode) {
      setInviteCode(result.inviteCode);
    }
    setIsInviting(false);
  };

  const copyInviteCode = useCallback(() => {
    if (inviteCode) {
      navigator.clipboard.writeText(inviteCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [inviteCode]);

  const resetInviteModal = () => {
    setShowInviteModal(false);
    setInviteCode(null);
    setInviteEmail('');
  };

  const quickActions = [
    { label: 'Corporate Secretarial', icon: FileText, module: 'secretarial' as ModuleType, color: 'blue' },
    { label: 'Accounting', icon: Calculator, module: 'accounting' as ModuleType, color: 'emerald' },
    { label: 'Taxation', icon: Receipt, module: 'taxation' as ModuleType, color: 'amber' },
    { label: 'Document Vault', icon: FolderOpen, module: 'vault' as ModuleType, color: 'purple' },
  ];

  // No company registered yet - show onboarding
  if (!company) {
    return (
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="min-h-[60vh] flex items-center justify-center"
      >
        <motion.div 
          variants={itemVariants}
          className="max-w-lg w-full text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
            className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-3xl mb-8 shadow-xl shadow-indigo-500/25"
          >
            <Building2 className="w-12 h-12 text-white" />
          </motion.div>
          
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">
            Welcome, {user?.name}!
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400 mb-8">
            Let's get started by registering your company. Once registered, you'll have access to all modules.
          </p>

          <motion.div
            className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 mb-6"
            whileHover={{ scale: 1.02 }}
          >
            <div className="flex items-start gap-4 text-left">
              <div className="p-3 bg-indigo-100 dark:bg-indigo-900/30 rounded-xl">
                <Sparkles className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 dark:text-white mb-1">
                  What you'll get
                </h3>
                <ul className="text-sm text-slate-600 dark:text-slate-400 space-y-1">
                  <li>• Compliance calendar with Malaysian statutory deadlines</li>
                  <li>• Digital document signing workflow</li>
                  <li>• Accounting document processing queue</li>
                  <li>• Tax computation tracking (Form C-S, GST)</li>
                  <li>• Secure document vault with metadata</li>
                </ul>
              </div>
            </div>
          </motion.div>

          <motion.button
            onClick={() => onNavigate('register-company')}
            className="inline-flex items-center gap-3 px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl transition-colors shadow-lg shadow-indigo-500/25"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.98 }}
          >
            <Building2 className="w-5 h-5" />
            Register Your Company
            <ArrowRight className="w-5 h-5" />
          </motion.button>

          {user?.role !== 'owner' && (
            <p className="mt-6 text-sm text-slate-500 dark:text-slate-400">
              As a service provider, wait for a client to send you an invite code to access their company.
            </p>
          )}
        </motion.div>
      </motion.div>
    );
  }

  // Company registered - show full dashboard
  const hasAnyActivity = stats.pendingSignatures > 0 || stats.upcomingDeadlines > 0 || 
                         stats.documentsToProcess > 0 || stats.taxFilingsDue > 0;

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-8"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
            <div className="p-2 bg-indigo-100 dark:bg-indigo-900/30 rounded-xl">
              <LayoutDashboard className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            </div>
            Dashboard
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Welcome back, {user?.name || 'User'}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <motion.button
            onClick={() => setShowNotifications(true)}
            className="relative p-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Bell className="w-5 h-5 text-slate-600 dark:text-slate-400" />
            {unreadNotifications.length > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                {unreadNotifications.length}
              </span>
            )}
          </motion.button>
          
          {user?.role === 'owner' && (
            <motion.button
              onClick={() => setShowInviteModal(true)}
              className="flex items-center gap-2 px-4 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-colors"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Users className="w-5 h-5" />
              Invite Provider
            </motion.button>
          )}
        </div>
      </motion.div>

      {/* Company Info */}
      <motion.div
        variants={itemVariants}
        className="p-6 bg-gradient-to-r from-indigo-600 to-blue-700 rounded-2xl text-white"
      >
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold">{company.name}</h2>
            <p className="text-indigo-100 mt-1">SSM: {company.registrationNumber}</p>
          </div>
          <div className="flex flex-wrap gap-4 text-sm">
            <div className="px-4 py-2 bg-white/10 rounded-lg">
              <span className="text-indigo-200">Status:</span>{' '}
              <span className="font-medium capitalize">{company.status}</span>
            </div>
            <div className="px-4 py-2 bg-white/10 rounded-lg">
              <span className="text-indigo-200">FYE:</span>{' '}
              <span className="font-medium">{company.financialYearEnd}</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <motion.div variants={itemVariants} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Pending Signatures', value: stats.pendingSignatures, icon: PenLine, color: 'red', onClick: () => onNavigate('secretarial') },
          { label: 'Upcoming Deadlines', value: stats.upcomingDeadlines, icon: Clock, color: 'amber', onClick: () => onNavigate('secretarial') },
          { label: 'Documents to Process', value: stats.documentsToProcess, icon: FileText, color: 'blue', onClick: () => onNavigate('accounting') },
          { label: 'Tax Filings Due', value: stats.taxFilingsDue, icon: Receipt, color: 'emerald', onClick: () => onNavigate('taxation') },
        ].map((stat, index) => (
          <motion.button
            key={stat.label}
            onClick={stat.onClick}
            className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-left hover:shadow-lg transition-shadow"
            whileHover={cardHover}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <div className={`inline-flex p-3 rounded-xl mb-4 ${
              stat.color === 'red' ? 'bg-red-100 dark:bg-red-900/30' :
              stat.color === 'amber' ? 'bg-amber-100 dark:bg-amber-900/30' :
              stat.color === 'blue' ? 'bg-indigo-100 dark:bg-indigo-900/30' :
              'bg-emerald-100 dark:bg-emerald-900/30'
            }`}>
              <stat.icon className={`w-6 h-6 ${
                stat.color === 'red' ? 'text-red-600 dark:text-red-400' :
                stat.color === 'amber' ? 'text-amber-600 dark:text-amber-400' :
                stat.color === 'blue' ? 'text-indigo-600 dark:text-indigo-400' :
                'text-emerald-600 dark:text-emerald-400'
              }`} />
            </div>
            <p className="text-3xl font-bold text-slate-900 dark:text-white">{stat.value}</p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{stat.label}</p>
          </motion.button>
        ))}
      </motion.div>

      {/* Quick Actions */}
      <motion.div variants={itemVariants}>
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Quick Access</h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action, index) => (
            <motion.button
              key={action.module}
              onClick={() => onNavigate(action.module)}
              className="group p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-indigo-500 dark:hover:border-indigo-500 transition-all"
              whileHover={cardHover}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 + index * 0.1 }}
            >
              <div className={`inline-flex p-3 rounded-xl mb-4 transition-colors ${
                action.color === 'blue' ? 'bg-indigo-100 dark:bg-indigo-900/30 group-hover:bg-indigo-200 dark:group-hover:bg-indigo-900/50' :
                action.color === 'emerald' ? 'bg-emerald-100 dark:bg-emerald-900/30 group-hover:bg-emerald-200 dark:group-hover:bg-emerald-900/50' :
                action.color === 'amber' ? 'bg-amber-100 dark:bg-amber-900/30 group-hover:bg-amber-200 dark:group-hover:bg-amber-900/50' :
                'bg-purple-100 dark:bg-purple-900/30 group-hover:bg-purple-200 dark:group-hover:bg-purple-900/50'
              }`}>
                <action.icon className={`w-6 h-6 ${
                  action.color === 'blue' ? 'text-indigo-600 dark:text-indigo-400' :
                  action.color === 'emerald' ? 'text-emerald-600 dark:text-emerald-400' :
                  action.color === 'amber' ? 'text-amber-600 dark:text-amber-400' :
                  'text-purple-600 dark:text-purple-400'
                }`} />
              </div>
              <p className="font-medium text-slate-900 dark:text-white">{action.label}</p>
              <div className="flex items-center gap-1 text-sm text-indigo-600 dark:text-indigo-400 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                Open <ChevronRight className="w-4 h-4" />
              </div>
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* Empty State or Activity Feed */}
      <motion.div variants={itemVariants}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Recent Activity</h3>
        </div>
        
        {!hasAnyActivity && notifications.length === 0 ? (
          <div className="p-12 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full mb-4">
              <Calendar className="w-8 h-8 text-slate-400" />
            </div>
            <h4 className="text-lg font-medium text-slate-900 dark:text-white mb-2">
              No Activity Yet
            </h4>
            <p className="text-slate-500 dark:text-slate-400 max-w-md mx-auto mb-6">
              Your dashboard will show pending tasks, upcoming deadlines, and notifications here once you start using the portal.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <motion.button
                onClick={() => onNavigate('secretarial')}
                className="px-4 py-2 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-lg font-medium hover:bg-indigo-200 dark:hover:bg-indigo-900/50 transition-colors"
                whileHover={{ scale: 1.02 }}
              >
                Add Compliance Deadline
              </motion.button>
              <motion.button
                onClick={() => onNavigate('vault')}
                className="px-4 py-2 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-lg font-medium hover:bg-purple-200 dark:hover:bg-purple-900/50 transition-colors"
                whileHover={{ scale: 1.02 }}
              >
                Upload Documents
              </motion.button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {/* Show upcoming deadlines */}
            {complianceDeadlines.slice(0, 3).map((deadline) => (
              <motion.div
                key={deadline.id}
                className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center gap-4"
                whileHover={{ x: 4 }}
              >
                <div className="p-2 bg-amber-100 dark:bg-amber-900/30 rounded-lg">
                  <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-slate-900 dark:text-white">{deadline.title}</p>
                  <p className="text-sm text-slate-500">Due: {new Date(deadline.dueDate).toLocaleDateString('en-MY')}</p>
                </div>
                <span className={`px-3 py-1 text-xs font-medium rounded-full ${
                  deadline.status === 'completed' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' :
                  deadline.status === 'overdue' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                  'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                }`}>
                  {deadline.status}
                </span>
              </motion.div>
            ))}

            {/* Show pending signature requests */}
            {secretarialRequests.filter(r => r.status === 'pending_signature').slice(0, 2).map((request) => (
              <motion.div
                key={request.id}
                className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center gap-4"
                whileHover={{ x: 4 }}
              >
                <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-lg">
                  <FileSignature className="w-5 h-5 text-red-600 dark:text-red-400" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-slate-900 dark:text-white">{request.title}</p>
                  <p className="text-sm text-slate-500">Requires your signature</p>
                </div>
                <motion.button
                  onClick={() => onNavigate('secretarial')}
                  className="px-3 py-1.5 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 transition-colors"
                  whileHover={{ scale: 1.05 }}
                >
                  Sign Now
                </motion.button>
              </motion.div>
            ))}

            {complianceDeadlines.length === 0 && secretarialRequests.length === 0 && (
              <div className="p-8 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 text-center">
                <p className="text-slate-500 dark:text-slate-400">No recent activity to display</p>
              </div>
            )}
          </div>
        )}
      </motion.div>

      {/* Invite Service Provider Modal */}
      <Modal
        isOpen={showInviteModal}
        onClose={resetInviteModal}
        title="Invite Service Provider"
      >
        <div className="space-y-6">
          {!inviteCode ? (
            <>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Service Type
                </label>
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value as UserRole)}
                  className="w-full px-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                >
                  <option value="company_secretary">Company Secretary</option>
                  <option value="accountant">Accountant</option>
                  <option value="tax_agent">Tax Agent</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Email Address (optional)
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="email"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                    placeholder="provider@email.com"
                  />
                </div>
              </div>
              <motion.button
                onClick={handleInvite}
                disabled={isInviting}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl flex items-center justify-center gap-2 disabled:opacity-50"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {isInviting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    Generate Invite Code
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </motion.button>
            </>
          ) : (
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 rounded-full mb-4">
                <Check className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                Invite Code Generated
              </h3>
              <p className="text-slate-500 dark:text-slate-400 mb-4">
                Share this code with your service provider
              </p>
              <div className="flex items-center gap-2 p-4 bg-slate-100 dark:bg-slate-800 rounded-xl mb-4">
                <code className="flex-1 text-lg font-mono font-bold text-indigo-600 dark:text-indigo-400">
                  {inviteCode}
                </code>
                <motion.button
                  onClick={copyInviteCode}
                  className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  {copied ? (
                    <Check className="w-5 h-5 text-emerald-600" />
                  ) : (
                    <Copy className="w-5 h-5 text-slate-500" />
                  )}
                </motion.button>
              </div>
              <button
                onClick={resetInviteModal}
                className="text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
              >
                Close
              </button>
            </div>
          )}
        </div>
      </Modal>

      {/* Notifications Panel */}
      <SlidePanel
        isOpen={showNotifications}
        onClose={() => setShowNotifications(false)}
        title="Notifications"
      >
        <div className="space-y-3">
          {notifications.length === 0 ? (
            <div className="text-center py-12">
              <div className="inline-flex items-center justify-center w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-full mb-3">
                <Bell className="w-6 h-6 text-slate-400" />
              </div>
              <p className="text-slate-500 dark:text-slate-400">No notifications yet</p>
              <p className="text-sm text-slate-400 dark:text-slate-500 mt-1">
                You'll see alerts for deadlines and signature requests here
              </p>
            </div>
          ) : (
            notifications.map((notification) => (
              <motion.div
                key={notification.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className={`p-4 rounded-xl border ${
                  notification.read
                    ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                    : 'bg-indigo-50 dark:bg-indigo-900/20 border-indigo-200 dark:border-indigo-800'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg ${
                    notification.type === 'signature' ? 'bg-red-100 dark:bg-red-900/30' :
                    notification.type === 'deadline' ? 'bg-amber-100 dark:bg-amber-900/30' :
                    'bg-blue-100 dark:bg-blue-900/30'
                  }`}>
                    {notification.type === 'signature' ? (
                      <FileSignature className="w-4 h-4 text-red-600 dark:text-red-400" />
                    ) : notification.type === 'deadline' ? (
                      <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    ) : (
                      <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-slate-900 dark:text-white text-sm">
                      {notification.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {notification.message}
                    </p>
                    <p className="text-xs text-slate-400 mt-2">
                      {new Date(notification.createdAt).toLocaleDateString('en-MY')}
                    </p>
                  </div>
                  <button
                    onClick={() => clearNotification(notification.id)}
                    className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </SlidePanel>
    </motion.div>
  );
}
