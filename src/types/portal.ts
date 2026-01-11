export type UserRole = 'owner' | 'staff' | 'company_secretary' | 'accountant' | 'tax_agent';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  phone?: string;
  companyIds?: string[]; // For service providers who serve multiple companies
}

export interface Company {
  id: string;
  name: string;
  registrationNumber: string;
  incorporationDate: string;
  registeredAddress: string;
  financialYearEnd: string;
  status: 'active' | 'dormant' | 'struck_off';
  ownerId: string;
  serviceProviders?: {
    companySecretaryId?: string;
    accountantId?: string;
    taxAgentId?: string;
  };
}

export interface ComplianceDeadline {
  id: string;
  companyId: string;
  title: string;
  type: 'agm' | 'annual_return' | 'tax_filing' | 'gst_filing' | 'audit' | 'other';
  dueDate: string;
  status: 'upcoming' | 'due_soon' | 'overdue' | 'completed';
  description?: string;
  daysRemaining: number;
}

export interface WorkflowStep {
  id: string;
  title: string;
  status: 'pending' | 'in_progress' | 'completed';
  completedAt?: string;
  completedBy?: string;
}

export interface RequestDocument {
  id: string;
  name: string;
  type: 'resolution' | 'form' | 'supporting' | 'signed';
  uploadedAt: string;
  uploadedBy: string;
  signed: boolean;
  signedAt?: string;
  signedBy?: string;
}

export interface SecretarialRequest {
  id: string;
  companyId: string;
  type: 'appoint_director' | 'remove_director' | 'change_address' | 'allotment_shares' | 'change_name' | 'other';
  title: string;
  description: string;
  status: 'draft' | 'submitted' | 'resolution_uploaded' | 'pending_signature' | 'signed' | 'filed' | 'completed';
  createdAt: string;
  updatedAt: string;
  requestedBy: string;
  documents: RequestDocument[];
  workflow: WorkflowStep[];
}

export interface DocumentComment {
  id: string;
  text: string;
  author: string;
  createdAt: string;
}

export interface AccountingDocument {
  id: string;
  companyId: string;
  fileName: string;
  type: 'bank_statement' | 'sales_invoice' | 'purchase_invoice' | 'expense_receipt' | 'payroll' | 'other';
  uploadedAt: string;
  status: 'pending' | 'categorized' | 'need_info' | 'processed';
  period: string;
  uploadedBy: string;
  fileSize: string;
  comments?: DocumentComment[];
}

export interface TaxDocument {
  id: string;
  name: string;
  type: 'computation' | 'form' | 'receipt' | 'supporting';
  uploadedAt: string;
  uploadedBy: string;
  requiresApproval: boolean;
  approved: boolean;
  approvedAt?: string;
  approvedBy?: string;
}

export interface TaxObligation {
  id: string;
  companyId: string;
  type: 'corporate_tax' | 'gst' | 'withholding_tax' | 'stamp_duty';
  title: string;
  assessmentYear: string;
  dueDate: string;
  status: 'not_started' | 'in_progress' | 'pending_review' | 'approved' | 'filed';
  amount?: number;
  filedDate?: string;
  documents: TaxDocument[];
}

export interface VaultDocument {
  id: string;
  companyId: string;
  name: string;
  category: 'statutory' | 'financial' | 'tax';
  documentType: string;
  financialYear: string;
  uploadedAt: string;
  uploadedBy: string;
  fileSize: string;
  mimeType: string;
  tags: string[];
}

export interface VaultFolder {
  id: string;
  companyId?: string;
  name: string;
  type: 'statutory' | 'financial' | 'tax';
  parentId: string | null;
}

export interface Notification {
  id: string;
  type: 'signature' | 'deadline' | 'document' | 'comment' | 'request';
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  urgent?: boolean;
  relatedId?: string;
}

export interface DashboardStats {
  pendingSignatures: number;
  upcomingDeadlines: number;
  documentsToProcess: number;
  taxFilingsDue: number;
}

// Authentication state
export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  company: Company | null;
}
