import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import type {
  ComplianceDeadline,
  SecretarialRequest,
  AccountingDocument,
  TaxObligation,
  VaultDocument,
  VaultFolder,
  Notification,
} from '../types/portal';
import { useAuth } from './AuthContext';

interface PortalDataContextType {
  // Data
  complianceDeadlines: ComplianceDeadline[];
  secretarialRequests: SecretarialRequest[];
  accountingDocuments: AccountingDocument[];
  taxObligations: TaxObligation[];
  vaultFolders: VaultFolder[];
  vaultDocuments: VaultDocument[];
  notifications: Notification[];

  // Compliance Deadlines
  addComplianceDeadline: (deadline: Omit<ComplianceDeadline, 'id'>) => void;
  updateComplianceDeadline: (id: string, updates: Partial<ComplianceDeadline>) => void;
  deleteComplianceDeadline: (id: string) => void;

  // Secretarial Requests
  addSecretarialRequest: (request: Omit<SecretarialRequest, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateSecretarialRequest: (id: string, updates: Partial<SecretarialRequest>) => void;
  deleteSecretarialRequest: (id: string) => void;

  // Accounting Documents
  addAccountingDocument: (doc: Omit<AccountingDocument, 'id' | 'uploadedAt'>) => void;
  updateAccountingDocument: (id: string, updates: Partial<AccountingDocument>) => void;
  deleteAccountingDocument: (id: string) => void;
  addDocumentComment: (docId: string, comment: { author: string; text: string }) => void;

  // Tax Obligations
  addTaxObligation: (obligation: Omit<TaxObligation, 'id'>) => void;
  updateTaxObligation: (id: string, updates: Partial<TaxObligation>) => void;
  deleteTaxObligation: (id: string) => void;

  // Vault
  addVaultFolder: (folder: Omit<VaultFolder, 'id'>) => void;
  addVaultDocument: (doc: Omit<VaultDocument, 'id' | 'uploadedAt'>) => void;
  updateVaultDocument: (id: string, updates: Partial<VaultDocument>) => void;
  deleteVaultDocument: (id: string) => void;

  // Notifications
  addNotification: (notification: Omit<Notification, 'id' | 'createdAt' | 'read'>) => void;
  markNotificationRead: (id: string) => void;
  clearNotification: (id: string) => void;
  clearAllNotifications: () => void;
}

const PortalDataContext = createContext<PortalDataContextType | null>(null);

// Storage per company
const companyData: Map<string, {
  complianceDeadlines: ComplianceDeadline[];
  secretarialRequests: SecretarialRequest[];
  accountingDocuments: AccountingDocument[];
  taxObligations: TaxObligation[];
  vaultFolders: VaultFolder[];
  vaultDocuments: VaultDocument[];
  notifications: Notification[];
}> = new Map();

function getOrCreateCompanyData(companyId: string) {
  if (!companyData.has(companyId)) {
    companyData.set(companyId, {
      complianceDeadlines: [],
      secretarialRequests: [],
      accountingDocuments: [],
      taxObligations: [],
      vaultFolders: [
        { id: 'folder-statutory', name: 'Statutory Records', parentId: null, type: 'statutory' },
        { id: 'folder-financial', name: 'Financial Statements', parentId: null, type: 'financial' },
        { id: 'folder-tax', name: 'Tax Records', parentId: null, type: 'tax' },
      ],
      vaultDocuments: [],
      notifications: [],
    });
  }
  return companyData.get(companyId)!;
}

export function PortalDataProvider({ children }: { children: ReactNode }) {
  const { company } = useAuth();
  const [refreshKey, setRefreshKey] = useState(0);

  const refresh = useCallback(() => setRefreshKey(k => k + 1), []);

  const getData = useCallback(() => {
    if (!company) {
      return {
        complianceDeadlines: [],
        secretarialRequests: [],
        accountingDocuments: [],
        taxObligations: [],
        vaultFolders: [],
        vaultDocuments: [],
        notifications: [],
      };
    }
    return getOrCreateCompanyData(company.id);
  }, [company, refreshKey]);

  const data = getData();

  // Compliance Deadlines
  const addComplianceDeadline = useCallback((deadline: Omit<ComplianceDeadline, 'id'>) => {
    if (!company) return;
    const companyDataRef = getOrCreateCompanyData(company.id);
    const newDeadline: ComplianceDeadline = {
      ...deadline,
      id: `deadline-${Date.now()}`,
    };
    companyDataRef.complianceDeadlines.push(newDeadline);
    
    // Add notification if due within 30 days
    const dueDate = new Date(deadline.dueDate);
    const now = new Date();
    const daysUntilDue = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    if (daysUntilDue <= 30 && daysUntilDue > 0) {
      companyDataRef.notifications.push({
        id: `notif-${Date.now()}`,
        type: 'deadline',
        title: `${deadline.title} due in ${daysUntilDue} days`,
        message: `Deadline: ${dueDate.toLocaleDateString('en-MY')}`,
        createdAt: new Date().toISOString(),
        read: false,
        urgent: daysUntilDue <= 7,
      });
    }
    refresh();
  }, [company, refresh]);

  const updateComplianceDeadline = useCallback((id: string, updates: Partial<ComplianceDeadline>) => {
    if (!company) return;
    const companyDataRef = getOrCreateCompanyData(company.id);
    const index = companyDataRef.complianceDeadlines.findIndex(d => d.id === id);
    if (index !== -1) {
      companyDataRef.complianceDeadlines[index] = { ...companyDataRef.complianceDeadlines[index], ...updates };
      refresh();
    }
  }, [company, refresh]);

  const deleteComplianceDeadline = useCallback((id: string) => {
    if (!company) return;
    const companyDataRef = getOrCreateCompanyData(company.id);
    companyDataRef.complianceDeadlines = companyDataRef.complianceDeadlines.filter(d => d.id !== id);
    refresh();
  }, [company, refresh]);

  // Secretarial Requests
  const addSecretarialRequest = useCallback((request: Omit<SecretarialRequest, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (!company) return;
    const companyDataRef = getOrCreateCompanyData(company.id);
    const now = new Date().toISOString();
    const newRequest: SecretarialRequest = {
      ...request,
      id: `request-${Date.now()}`,
      createdAt: now,
      updatedAt: now,
    };
    companyDataRef.secretarialRequests.push(newRequest);
    refresh();
  }, [company, refresh]);

  const updateSecretarialRequest = useCallback((id: string, updates: Partial<SecretarialRequest>) => {
    if (!company) return;
    const companyDataRef = getOrCreateCompanyData(company.id);
    const index = companyDataRef.secretarialRequests.findIndex(r => r.id === id);
    if (index !== -1) {
      companyDataRef.secretarialRequests[index] = { 
        ...companyDataRef.secretarialRequests[index], 
        ...updates,
        updatedAt: new Date().toISOString(),
      };
      
      // Add notification for signature requests
      if (updates.status === 'pending_signature') {
        companyDataRef.notifications.push({
          id: `notif-${Date.now()}`,
          type: 'signature',
          title: 'Document requires your signature',
          message: `${companyDataRef.secretarialRequests[index].title} is ready for signing`,
          createdAt: new Date().toISOString(),
          read: false,
          urgent: true,
          relatedId: id,
        });
      }
      refresh();
    }
  }, [company, refresh]);

  const deleteSecretarialRequest = useCallback((id: string) => {
    if (!company) return;
    const companyDataRef = getOrCreateCompanyData(company.id);
    companyDataRef.secretarialRequests = companyDataRef.secretarialRequests.filter(r => r.id !== id);
    refresh();
  }, [company, refresh]);

  // Accounting Documents
  const addAccountingDocument = useCallback((doc: Omit<AccountingDocument, 'id' | 'uploadedAt'>) => {
    if (!company) return;
    const companyDataRef = getOrCreateCompanyData(company.id);
    const newDoc: AccountingDocument = {
      ...doc,
      id: `accdoc-${Date.now()}`,
      uploadedAt: new Date().toISOString(),
    };
    companyDataRef.accountingDocuments.push(newDoc);
    refresh();
  }, [company, refresh]);

  const updateAccountingDocument = useCallback((id: string, updates: Partial<AccountingDocument>) => {
    if (!company) return;
    const companyDataRef = getOrCreateCompanyData(company.id);
    const index = companyDataRef.accountingDocuments.findIndex(d => d.id === id);
    if (index !== -1) {
      companyDataRef.accountingDocuments[index] = { ...companyDataRef.accountingDocuments[index], ...updates };
      
      // Add notification if need info
      if (updates.status === 'need_info') {
        companyDataRef.notifications.push({
          id: `notif-${Date.now()}`,
          type: 'document',
          title: 'Document needs additional information',
          message: `Your accountant has a query about ${companyDataRef.accountingDocuments[index].fileName}`,
          createdAt: new Date().toISOString(),
          read: false,
          urgent: false,
          relatedId: id,
        });
      }
      refresh();
    }
  }, [company, refresh]);

  const deleteAccountingDocument = useCallback((id: string) => {
    if (!company) return;
    const companyDataRef = getOrCreateCompanyData(company.id);
    companyDataRef.accountingDocuments = companyDataRef.accountingDocuments.filter(d => d.id !== id);
    refresh();
  }, [company, refresh]);

  const addDocumentComment = useCallback((docId: string, comment: { author: string; text: string }) => {
    if (!company) return;
    const companyDataRef = getOrCreateCompanyData(company.id);
    const doc = companyDataRef.accountingDocuments.find(d => d.id === docId);
    if (doc) {
      if (!doc.comments) doc.comments = [];
      doc.comments.push({
        id: `comment-${Date.now()}`,
        ...comment,
        createdAt: new Date().toISOString(),
      });
      refresh();
    }
  }, [company, refresh]);

  // Tax Obligations
  const addTaxObligation = useCallback((obligation: Omit<TaxObligation, 'id'>) => {
    if (!company) return;
    const companyDataRef = getOrCreateCompanyData(company.id);
    const newObligation: TaxObligation = {
      ...obligation,
      id: `tax-${Date.now()}`,
    };
    companyDataRef.taxObligations.push(newObligation);
    refresh();
  }, [company, refresh]);

  const updateTaxObligation = useCallback((id: string, updates: Partial<TaxObligation>) => {
    if (!company) return;
    const companyDataRef = getOrCreateCompanyData(company.id);
    const index = companyDataRef.taxObligations.findIndex(t => t.id === id);
    if (index !== -1) {
      companyDataRef.taxObligations[index] = { ...companyDataRef.taxObligations[index], ...updates };
      
      // Add notification for pending review
      if (updates.status === 'pending_review') {
        companyDataRef.notifications.push({
          id: `notif-${Date.now()}`,
          type: 'document',
          title: 'Tax computation ready for review',
          message: `${companyDataRef.taxObligations[index].type} computation uploaded by tax agent`,
          createdAt: new Date().toISOString(),
          read: false,
          urgent: false,
          relatedId: id,
        });
      }
      refresh();
    }
  }, [company, refresh]);

  const deleteTaxObligation = useCallback((id: string) => {
    if (!company) return;
    const companyDataRef = getOrCreateCompanyData(company.id);
    companyDataRef.taxObligations = companyDataRef.taxObligations.filter(t => t.id !== id);
    refresh();
  }, [company, refresh]);

  // Vault
  const addVaultFolder = useCallback((folder: Omit<VaultFolder, 'id'>) => {
    if (!company) return;
    const companyDataRef = getOrCreateCompanyData(company.id);
    const newFolder: VaultFolder = {
      ...folder,
      id: `folder-${Date.now()}`,
    };
    companyDataRef.vaultFolders.push(newFolder);
    refresh();
  }, [company, refresh]);

  const addVaultDocument = useCallback((doc: Omit<VaultDocument, 'id' | 'uploadedAt'>) => {
    if (!company) return;
    const companyDataRef = getOrCreateCompanyData(company.id);
    const newDoc: VaultDocument = {
      ...doc,
      id: `vaultdoc-${Date.now()}`,
      uploadedAt: new Date().toISOString(),
    };
    companyDataRef.vaultDocuments.push(newDoc);
    refresh();
  }, [company, refresh]);

  const updateVaultDocument = useCallback((id: string, updates: Partial<VaultDocument>) => {
    if (!company) return;
    const companyDataRef = getOrCreateCompanyData(company.id);
    const index = companyDataRef.vaultDocuments.findIndex(d => d.id === id);
    if (index !== -1) {
      companyDataRef.vaultDocuments[index] = { ...companyDataRef.vaultDocuments[index], ...updates };
      refresh();
    }
  }, [company, refresh]);

  const deleteVaultDocument = useCallback((id: string) => {
    if (!company) return;
    const companyDataRef = getOrCreateCompanyData(company.id);
    companyDataRef.vaultDocuments = companyDataRef.vaultDocuments.filter(d => d.id !== id);
    refresh();
  }, [company, refresh]);

  // Notifications
  const addNotification = useCallback((notification: Omit<Notification, 'id' | 'createdAt' | 'read'>) => {
    if (!company) return;
    const companyDataRef = getOrCreateCompanyData(company.id);
    const newNotification: Notification = {
      ...notification,
      id: `notif-${Date.now()}`,
      createdAt: new Date().toISOString(),
      read: false,
    };
    companyDataRef.notifications.unshift(newNotification);
    refresh();
  }, [company, refresh]);

  const markNotificationRead = useCallback((id: string) => {
    if (!company) return;
    const companyDataRef = getOrCreateCompanyData(company.id);
    const notification = companyDataRef.notifications.find(n => n.id === id);
    if (notification) {
      notification.read = true;
      refresh();
    }
  }, [company, refresh]);

  const clearNotification = useCallback((id: string) => {
    if (!company) return;
    const companyDataRef = getOrCreateCompanyData(company.id);
    companyDataRef.notifications = companyDataRef.notifications.filter(n => n.id !== id);
    refresh();
  }, [company, refresh]);

  const clearAllNotifications = useCallback(() => {
    if (!company) return;
    const companyDataRef = getOrCreateCompanyData(company.id);
    companyDataRef.notifications = [];
    refresh();
  }, [company, refresh]);

  return (
    <PortalDataContext.Provider value={{
      ...data,
      addComplianceDeadline,
      updateComplianceDeadline,
      deleteComplianceDeadline,
      addSecretarialRequest,
      updateSecretarialRequest,
      deleteSecretarialRequest,
      addAccountingDocument,
      updateAccountingDocument,
      deleteAccountingDocument,
      addDocumentComment,
      addTaxObligation,
      updateTaxObligation,
      deleteTaxObligation,
      addVaultFolder,
      addVaultDocument,
      updateVaultDocument,
      deleteVaultDocument,
      addNotification,
      markNotificationRead,
      clearNotification,
      clearAllNotifications,
    }}>
      {children}
    </PortalDataContext.Provider>
  );
}

export function usePortalData() {
  const context = useContext(PortalDataContext);
  if (!context) {
    throw new Error('usePortalData must be used within a PortalDataProvider');
  }
  return context;
}
