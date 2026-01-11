import { useState, useCallback } from 'react';
import { Sidebar } from './Sidebar';
import { Dashboard } from './Dashboard';
import { CorporateSecretarial } from './CorporateSecretarial';
import { Accounting } from './Accounting';
import { Taxation } from './Taxation';
import { DocumentVault } from './DocumentVault';
import { AuthPages, CompanyRegistration } from './AuthPages';
import { useAuth } from '../../context/AuthContext';
import { PortalDataProvider } from '../../context/PortalDataContext';
import { AnimatePresence, motion } from 'framer-motion';

export type ModuleType = 'dashboard' | 'secretarial' | 'accounting' | 'taxation' | 'vault' | 'register-company';

const pageVariants = {
  initial: { opacity: 0, x: 20, scale: 0.98 },
  animate: { opacity: 1, x: 0, scale: 1 },
  exit: { opacity: 0, x: -20, scale: 0.98 }
};

const pageTransition = {
  type: "spring" as const,
  stiffness: 300,
  damping: 30,
  mass: 0.8
};

export function PortalApp() {
  const { isAuthenticated, company } = useAuth();
  const [activeModule, setActiveModule] = useState<ModuleType>('dashboard');

  const handleModuleChange = useCallback((module: ModuleType) => {
    setActiveModule(module);
  }, []);

  if (!isAuthenticated) {
    return <AuthPages onAuthComplete={() => setActiveModule('dashboard')} />;
  }

  const renderModule = () => {
    const props = { onNavigate: handleModuleChange };
    
    // If trying to access register-company, show registration form
    if (activeModule === 'register-company') {
      return <CompanyRegistration onComplete={() => setActiveModule('dashboard')} onBack={() => setActiveModule('dashboard')} />;
    }
    
    switch (activeModule) {
      case 'dashboard':
        return <Dashboard {...props} />;
      case 'secretarial':
        return <CorporateSecretarial />;
      case 'accounting':
        return <Accounting />;
      case 'taxation':
        return <Taxation />;
      case 'vault':
        return <DocumentVault />;
      default:
        return <Dashboard {...props} />;
    }
  };

  return (
    <PortalDataProvider>
      <div className="flex h-screen bg-slate-50 dark:bg-slate-950 overflow-hidden">
        <Sidebar activeModule={activeModule} onModuleChange={handleModuleChange} />
        <main className="flex-1 overflow-auto">
          <div className="max-w-7xl mx-auto p-6 lg:p-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeModule}
                initial="initial"
                animate="animate"
                exit="exit"
                variants={pageVariants}
                transition={pageTransition}
              >
                {renderModule()}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>
    </PortalDataProvider>
  );
}
