import type {
  User,
  Company,
  ComplianceDeadline,
  SecretarialRequest,
  AccountingDocument,
  TaxObligation,
  VaultFolder,
  Notification,
  DashboardStats,
} from '../types/portal';

// Empty initial state - users will register and create their own data
export let currentUser: User | null = null;
export let company: Company | null = null;
export let complianceDeadlines: ComplianceDeadline[] = [];
export let secretarialRequests: SecretarialRequest[] = [];
export let accountingDocuments: AccountingDocument[] = [];
export let taxObligations: TaxObligation[] = [];
export let documentVault: VaultFolder[] = [];
export let notifications: Notification[] = [];

export const dashboardStats: DashboardStats = {
  pendingSignatures: 0,
  upcomingDeadlines: 0,
  documentsToProcess: 0,
  taxFilingsDue: 0,
};

// Helper functions
export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    upcoming: 'text-green-600 bg-green-50 dark:text-green-400 dark:bg-green-900/20',
    due_soon: 'text-amber-600 bg-amber-50 dark:text-amber-400 dark:bg-amber-900/20',
    overdue: 'text-red-600 bg-red-50 dark:text-red-400 dark:bg-red-900/20',
    completed: 'text-blue-600 bg-blue-50 dark:text-blue-400 dark:bg-blue-900/20',
    pending: 'text-amber-600 bg-amber-50 dark:text-amber-400 dark:bg-amber-900/20',
    categorized: 'text-blue-600 bg-blue-50 dark:text-blue-400 dark:bg-blue-900/20',
    need_info: 'text-orange-600 bg-orange-50 dark:text-orange-400 dark:bg-orange-900/20',
    processed: 'text-green-600 bg-green-50 dark:text-green-400 dark:bg-green-900/20',
    draft: 'text-gray-600 bg-gray-50 dark:text-gray-400 dark:bg-gray-900/20',
    submitted: 'text-blue-600 bg-blue-50 dark:text-blue-400 dark:bg-blue-900/20',
    resolution_uploaded: 'text-purple-600 bg-purple-50 dark:text-purple-400 dark:bg-purple-900/20',
    pending_signature: 'text-amber-600 bg-amber-50 dark:text-amber-400 dark:bg-amber-900/20',
    signed: 'text-green-600 bg-green-50 dark:text-green-400 dark:bg-green-900/20',
    filed: 'text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-900/20',
    not_started: 'text-gray-600 bg-gray-50 dark:text-gray-400 dark:bg-gray-900/20',
    in_progress: 'text-blue-600 bg-blue-50 dark:text-blue-400 dark:bg-blue-900/20',
    pending_review: 'text-amber-600 bg-amber-50 dark:text-amber-400 dark:bg-amber-900/20',
    approved: 'text-green-600 bg-green-50 dark:text-green-400 dark:bg-green-900/20',
  };
  return colors[status] || 'text-gray-600 bg-gray-50';
}

export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-MY', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(dateString: string): string {
  return new Date(dateString).toLocaleString('en-MY', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatDate(dateString);
}
