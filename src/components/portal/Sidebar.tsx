import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  FileText,
  Calculator,
  Receipt,
  FolderOpen,
  LogOut,
  ChevronLeft,
  Moon,
  Sun,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useState } from 'react';
import { SubscriptionModal } from './SubscriptionModal';
import { useTheme } from '../theme-provider';

import type { ModuleType } from './PortalApp';

interface SidebarProps {
  activeModule: ModuleType;
  onModuleChange: (module: ModuleType) => void;
}

const navItems = [
  { id: 'dashboard' as ModuleType, label: 'Dashboard', icon: LayoutDashboard },
  { id: 'secretarial' as ModuleType, label: 'Secretarial', icon: FileText },
  { id: 'accounting' as ModuleType, label: 'Accounting', icon: Calculator },
  { id: 'taxation' as ModuleType, label: 'Taxation', icon: Receipt },
  { id: 'vault' as ModuleType, label: 'Document Vault', icon: FolderOpen },
];

export function Sidebar({ activeModule, onModuleChange }: SidebarProps) {
  const { user, company, logout, isPro: _isPro } = useAuth();
  const { theme, setTheme } = useTheme();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [showSubscription, setShowSubscription] = useState(false);
  const { isPro } = useAuth();

  return (
    <motion.aside
      initial={false}
      animate={{ width: isCollapsed ? 80 : 280 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="h-screen bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col"
    >
      {/* Header */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-700">
        <div className="flex items-center justify-between">
          <motion.div
            className="flex items-center gap-3"
            animate={{ opacity: isCollapsed ? 0 : 1 }}
          >
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-blue-700 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <span className="text-white font-bold text-lg">Z</span>
            </div>
            {!isCollapsed && (
              <div>
                <h1 className="font-bold text-slate-900 dark:text-white">Zepheus</h1>
                <p className="text-xs text-slate-500">Client Management</p>
              </div>
            )}
          </motion.div>
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
          >
            <motion.div animate={{ rotate: isCollapsed ? 180 : 0 }}>
              <ChevronLeft className="w-5 h-5 text-slate-400" />
            </motion.div>
          </button>
        </div>
      </div>

      {/* Company Info */}
      {company && !isCollapsed && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-4 mt-4 p-3 bg-slate-100 dark:bg-slate-800 rounded-xl"
        >
          <p className="font-medium text-slate-900 dark:text-white text-sm truncate">{company.name}</p>
          <p className="text-xs text-slate-500 truncate">{company.registrationNumber}</p>
        </motion.div>
      )}

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = activeModule === item.id;
          return (
            <motion.button
              key={item.id}
              onClick={() => onModuleChange(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
              }`}
              whileHover={{ x: 4 }}
              whileTap={{ scale: 0.98 }}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {!isCollapsed && (
                <span className="font-medium">{item.label}</span>
              )}
            </motion.button>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-700 space-y-2">
        {/* Theme Toggle */}
        <button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="w-full flex items-center gap-3 px-3 py-3 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
        >
          {theme === 'dark' ? (
            <Sun className="w-5 h-5 flex-shrink-0" />
          ) : (
            <Moon className="w-5 h-5 flex-shrink-0" />
          )}
          {!isCollapsed && <span className="font-medium">{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>}
        </button>

        {/* User Info & Logout */}
        {user && (
          <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'justify-between'} px-3 py-2`}>
            {!isCollapsed && (
              <div className="truncate">
                <p className="font-medium text-slate-900 dark:text-white text-sm truncate">{user.name}</p>
                <p className="text-xs text-slate-500 capitalize">{user.role.replace('_', ' ')}</p>
              </div>
            )}
            <motion.button
              onClick={logout}
              className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              title="Sign out"
            >
              <LogOut className="w-5 h-5" />
            </motion.button>
          </div>
        )}

        {/* Subscription Badge */}
        {!isCollapsed && (
          <button
            onClick={() => setShowSubscription(true)}
            className={`w-full px-3 py-2 rounded-lg text-sm font-medium transition-all ${
              isPro
                ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            {isPro ? '⭐ Pro Member' : 'Upgrade to Pro'}
          </button>
        )}

        {/* EPARC Branding */}
        {!isCollapsed && (
          <div className="pt-2 border-t border-slate-200 dark:border-slate-700">
            <p className="text-[10px] text-slate-400 text-center">
              Software Systems by <a href="https://eparc.io" target="_blank" rel="noopener noreferrer" className="font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 transition-colors">EPARC</a>
            </p>
          </div>
        )}

        <SubscriptionModal isOpen={showSubscription} onClose={() => setShowSubscription(false)} />
      </div>
    </motion.aside>
  );
}
