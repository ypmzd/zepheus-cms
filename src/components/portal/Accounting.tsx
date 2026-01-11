import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calculator,
  Upload,
  FileText,
  MessageSquare,
  Filter,
  Search,
  Plus,
  X,
  Loader2,
  Send,
  CheckCircle2,
  AlertCircle,
  Clock
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { usePortalData } from '../../context/PortalDataContext';
import { Modal, SlidePanel } from '../ui/modal';
import type { AccountingDocument } from '../../types/portal';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 }
};

const documentTypes = [
  { value: 'bank_statement', label: 'Bank Statement' },
  { value: 'sales_invoice', label: 'Sales Invoice' },
  { value: 'purchase_invoice', label: 'Purchase Invoice' },
  { value: 'expense_receipt', label: 'Expense Receipt' },
  { value: 'payroll', label: 'Payroll' },
  { value: 'other', label: 'Other' },
];

export function Accounting() {
  const { user, company } = useAuth();
  const { 
    accountingDocuments, 
    addAccountingDocument, 
    updateAccountingDocument,
    addDocumentComment 
  } = usePortalData();

  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<AccountingDocument | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [newComment, setNewComment] = useState('');

  // Upload form
  const [uploadForm, setUploadForm] = useState({
    fileName: '',
    type: 'bank_statement' as AccountingDocument['type'],
    period: ''
  });

  const handleUpload = async () => {
    if (!uploadForm.fileName.trim()) return;
    setIsLoading(true);
    
    await new Promise(resolve => setTimeout(resolve, 500));
    
    addAccountingDocument({
      companyId: company?.id || '',
      fileName: uploadForm.fileName,
      type: uploadForm.type,
      status: 'pending',
      period: uploadForm.period,
      uploadedBy: user?.name || '',
      fileSize: `${Math.floor(Math.random() * 900 + 100)} KB`
    });

    setUploadForm({ fileName: '', type: 'bank_statement', period: '' });
    setShowUploadModal(false);
    setIsLoading(false);
  };

  const handleAddComment = () => {
    if (!newComment.trim() || !selectedDocument) return;
    
    addDocumentComment(selectedDocument.id, {
      author: user?.name || '',
      text: newComment
    });
    
    setNewComment('');
    // Refresh selected document
    const updated = accountingDocuments.find(d => d.id === selectedDocument.id);
    if (updated) setSelectedDocument(updated);
  };

  const handleStatusChange = (docId: string, status: AccountingDocument['status']) => {
    updateAccountingDocument(docId, { status });
    if (selectedDocument?.id === docId) {
      setSelectedDocument({ ...selectedDocument, status });
    }
  };

  // Filter documents
  const filteredDocuments = accountingDocuments.filter(doc => {
    if (filterStatus !== 'all' && doc.status !== filterStatus) return false;
    if (filterType !== 'all' && doc.type !== filterType) return false;
    if (searchQuery && !doc.fileName.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const isOwner = user?.role === 'owner';
  const isAccountant = user?.role === 'accountant';

  const statusConfig: Record<string, { color: string; icon: any; label: string }> = {
    pending: { color: 'amber', icon: Clock, label: 'Pending' },
    categorized: { color: 'blue', icon: CheckCircle2, label: 'Categorized' },
    need_info: { color: 'orange', icon: AlertCircle, label: 'Need Info' },
    processed: { color: 'emerald', icon: CheckCircle2, label: 'Processed' }
  };

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-6">
      {/* Header */}
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
            <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl">
              <Calculator className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            </div>
            Accounting
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Upload and manage accounting documents
          </p>
        </div>
        {isOwner && (
          <motion.button
            onClick={() => setShowUploadModal(true)}
            className="flex items-center gap-2 px-4 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl transition-colors"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Upload className="w-5 h-5" />
            Upload Document
          </motion.button>
        )}
      </motion.div>

      {/* Filters */}
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search documents..."
            className="w-full pl-12 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
        >
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="categorized">Categorized</option>
          <option value="need_info">Need Info</option>
          <option value="processed">Processed</option>
        </select>
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
        >
          <option value="all">All Types</option>
          {documentTypes.map(t => (
            <option key={t.value} value={t.value}>{t.label}</option>
          ))}
        </select>
      </motion.div>

      {/* Documents Table */}
      <motion.div variants={itemVariants} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        {filteredDocuments.length === 0 ? (
          <div className="p-12 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full mb-4">
              <FileText className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="font-semibold text-slate-900 dark:text-white mb-2">No Documents Yet</h3>
            <p className="text-slate-500 dark:text-slate-400 mb-4">
              {isOwner 
                ? 'Upload bank statements, invoices, and receipts for your accountant to process.'
                : 'Documents uploaded by your client will appear here.'}
            </p>
            {isOwner && (
              <button
                onClick={() => setShowUploadModal(true)}
                className="text-emerald-600 dark:text-emerald-400 font-medium hover:underline"
              >
                Upload your first document →
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 dark:bg-slate-800/50">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-medium text-slate-500 dark:text-slate-400">File Name</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-slate-500 dark:text-slate-400">Type</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-slate-500 dark:text-slate-400">Upload Date</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-slate-500 dark:text-slate-400">Status</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-slate-500 dark:text-slate-400">Comments</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredDocuments.map((doc, index) => {
                  const status = statusConfig[doc.status];
                  return (
                    <motion.tr
                      key={doc.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: index * 0.05 }}
                      onClick={() => setSelectedDocument(doc)}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <FileText className="w-5 h-5 text-slate-400" />
                          <span className="font-medium text-slate-900 dark:text-white">{doc.fileName}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-600 dark:text-slate-400 capitalize">
                        {doc.type.replace(/_/g, ' ')}
                      </td>
                      <td className="px-6 py-4 text-slate-600 dark:text-slate-400">
                        {new Date(doc.uploadedAt).toLocaleDateString('en-MY')}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium ${
                          status.color === 'amber' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' :
                          status.color === 'blue' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                          status.color === 'orange' ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' :
                          'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                        }`}>
                          <status.icon className="w-3.5 h-3.5" />
                          {status.label}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-slate-500">
                          <MessageSquare className="w-4 h-4" />
                          {doc.comments?.length || 0}
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>

      {/* Upload Modal */}
      <Modal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        title="Upload Document"
        description="Add a new accounting document"
        size="md"
      >
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              File Name
            </label>
            <input
              type="text"
              value={uploadForm.fileName}
              onChange={(e) => setUploadForm({ ...uploadForm, fileName: e.target.value })}
              className="w-full px-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
              placeholder="e.g., Bank Statement Jan 2025.pdf"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Document Type
            </label>
            <select
              value={uploadForm.type}
              onChange={(e) => setUploadForm({ ...uploadForm, type: e.target.value as any })}
              className="w-full px-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
            >
              {documentTypes.map(t => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Period (Month/Year)
            </label>
            <input
              type="month"
              value={uploadForm.period}
              onChange={(e) => setUploadForm({ ...uploadForm, period: e.target.value })}
              className="w-full px-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              onClick={() => setShowUploadModal(false)}
              className="flex-1 py-3 px-6 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-medium rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleUpload}
              disabled={isLoading || !uploadForm.fileName.trim()}
              className="flex-1 py-3 px-6 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Upload className="w-5 h-5" />}
              Upload
            </button>
          </div>
        </div>
      </Modal>

      {/* Document Detail Panel */}
      <SlidePanel
        isOpen={!!selectedDocument}
        onClose={() => setSelectedDocument(null)}
        title={selectedDocument?.fileName || ''}
        description={`Type: ${selectedDocument?.type.replace(/_/g, ' ')}`}
        side="right"
        size="lg"
      >
        {selectedDocument && (
          <div className="p-6 space-y-6">
            {/* Document Info */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-xl">
                <p className="text-sm text-slate-500 mb-1">Uploaded By</p>
                <p className="font-medium text-slate-900 dark:text-white">{selectedDocument.uploadedBy}</p>
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-xl">
                <p className="text-sm text-slate-500 mb-1">Upload Date</p>
                <p className="font-medium text-slate-900 dark:text-white">
                  {new Date(selectedDocument.uploadedAt).toLocaleDateString('en-MY')}
                </p>
              </div>
            </div>

            {/* Status Update (Accountant only) */}
            {isAccountant && (
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Update Status
                </label>
                <div className="flex gap-2">
                  {(['pending', 'categorized', 'need_info', 'processed'] as const).map(status => (
                    <button
                      key={status}
                      onClick={() => handleStatusChange(selectedDocument.id, status)}
                      className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                        selectedDocument.status === status
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {status.replace(/_/g, ' ')}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Comments Thread */}
            <div>
              <h4 className="font-medium text-slate-900 dark:text-white mb-4">Comments</h4>
              <div className="space-y-3 max-h-64 overflow-y-auto mb-4">
                {(!selectedDocument.comments || selectedDocument.comments.length === 0) ? (
                  <p className="text-slate-500 dark:text-slate-400 text-sm">No comments yet.</p>
                ) : (
                  selectedDocument.comments.map(comment => (
                    <div key={comment.id} className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                      <div className="flex items-center justify-between mb-1">
                        <p className="font-medium text-slate-900 dark:text-white text-sm">{comment.author}</p>
                        <p className="text-xs text-slate-400">
                          {new Date(comment.createdAt).toLocaleDateString('en-MY')}
                        </p>
                      </div>
                      <p className="text-slate-600 dark:text-slate-400 text-sm">{comment.text}</p>
                    </div>
                  ))
                )}
              </div>
              
              {/* Add Comment */}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddComment()}
                  placeholder="Add a comment..."
                  className="flex-1 px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                />
                <button
                  onClick={handleAddComment}
                  disabled={!newComment.trim()}
                  className="p-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl transition-colors disabled:opacity-50"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        )}
      </SlidePanel>
    </motion.div>
  );
}
