import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Receipt,
  Plus,
  FileText,
  CheckCircle2,
  Clock,
  AlertCircle,
  Upload,
  Loader2,
  Eye
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { usePortalData } from '../../context/PortalDataContext';
import { Modal } from '../ui/modal';
import type { TaxObligation } from '../../types/portal';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 }
};

export function Taxation() {
  const { user, company } = useAuth();
  const { taxObligations, addTaxObligation, updateTaxObligation } = usePortalData();

  const [showNewModal, setShowNewModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [newObligation, setNewObligation] = useState({
    type: 'corporate_tax' as TaxObligation['type'],
    title: '',
    assessmentYear: new Date().getFullYear().toString(),
    dueDate: ''
  });

  const handleCreate = async () => {
    if (!newObligation.title.trim() || !newObligation.dueDate) return;
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 500));
    
    addTaxObligation({
      companyId: company?.id || '',
      type: newObligation.type,
      title: newObligation.title,
      assessmentYear: newObligation.assessmentYear,
      dueDate: newObligation.dueDate,
      status: 'not_started',
      documents: []
    });

    setNewObligation({ type: 'corporate_tax', title: '', assessmentYear: new Date().getFullYear().toString(), dueDate: '' });
    setShowNewModal(false);
    setIsLoading(false);
  };

  const isOwner = user?.role === 'owner';
  const isTaxAgent = user?.role === 'tax_agent';

  const statusConfig: Record<string, { color: string; label: string }> = {
    not_started: { color: 'slate', label: 'Not Started' },
    in_progress: { color: 'blue', label: 'In Progress' },
    pending_review: { color: 'amber', label: 'Pending Review' },
    approved: { color: 'emerald', label: 'Approved' },
    filed: { color: 'emerald', label: 'Filed' }
  };

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-6">
      {/* Header */}
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
            <div className="p-2 bg-amber-100 dark:bg-amber-900/30 rounded-xl">
              <Receipt className="w-6 h-6 text-amber-600 dark:text-amber-400" />
            </div>
            Taxation
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Corporate Tax (Form C-S) and GST filing management
          </p>
        </div>
        {isTaxAgent && (
          <motion.button
            onClick={() => setShowNewModal(true)}
            className="flex items-center gap-2 px-4 py-3 bg-amber-600 hover:bg-amber-700 text-white rounded-xl transition-colors"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Plus className="w-5 h-5" />
            Add Tax Obligation
          </motion.button>
        )}
      </motion.div>

      {/* Tax Obligations */}
      <motion.div variants={itemVariants} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        {taxObligations.length === 0 ? (
          <div className="p-12 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full mb-4">
              <Receipt className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="font-semibold text-slate-900 dark:text-white mb-2">No Tax Obligations Yet</h3>
            <p className="text-slate-500 dark:text-slate-400 mb-4">
              {isTaxAgent 
                ? 'Add tax obligations for your client to track Form C-S and GST filings.'
                : 'Your tax agent will add tax obligations here for review and approval.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {taxObligations.map((obligation, index) => {
              const status = statusConfig[obligation.status];
              const dueDate = new Date(obligation.dueDate);
              const now = new Date();
              const daysLeft = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

              return (
                <motion.div
                  key={obligation.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="p-6"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <div className={`p-3 rounded-xl ${
                        obligation.type === 'corporate_tax' ? 'bg-blue-100 dark:bg-blue-900/30' :
                        obligation.type === 'gst' ? 'bg-purple-100 dark:bg-purple-900/30' :
                        'bg-amber-100 dark:bg-amber-900/30'
                      }`}>
                        <Receipt className={`w-6 h-6 ${
                          obligation.type === 'corporate_tax' ? 'text-blue-600 dark:text-blue-400' :
                          obligation.type === 'gst' ? 'text-purple-600 dark:text-purple-400' :
                          'text-amber-600 dark:text-amber-400'
                        }`} />
                      </div>
                      <div>
                        <h3 className="font-semibold text-slate-900 dark:text-white">{obligation.title}</h3>
                        <p className="text-sm text-slate-500">
                          Assessment Year: {obligation.assessmentYear} • Due: {dueDate.toLocaleDateString('en-MY')}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {daysLeft <= 30 && daysLeft > 0 && obligation.status !== 'filed' && (
                        <span className="px-3 py-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 text-sm font-medium rounded-full">
                          {daysLeft} days left
                        </span>
                      )}
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                        status.color === 'slate' ? 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300' :
                        status.color === 'blue' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                        status.color === 'amber' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' :
                        'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                      }`}>
                        {status.label}
                      </span>
                    </div>
                  </div>

                  {/* Amount if available */}
                  {obligation.amount && (
                    <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-xl mb-4">
                      <p className="text-sm text-slate-500 mb-1">Tax Payable</p>
                      <p className="text-2xl font-bold text-slate-900 dark:text-white">
                        RM {obligation.amount.toLocaleString()}
                      </p>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex gap-2">
                    {isTaxAgent && obligation.status === 'not_started' && (
                      <button
                        onClick={() => updateTaxObligation(obligation.id, { status: 'in_progress' })}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors"
                      >
                        Start Working
                      </button>
                    )}
                    {isTaxAgent && obligation.status === 'in_progress' && (
                      <button
                        onClick={() => updateTaxObligation(obligation.id, { status: 'pending_review', amount: Math.floor(Math.random() * 50000 + 5000) })}
                        className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
                      >
                        <Upload className="w-4 h-4" />
                        Upload Computation
                      </button>
                    )}
                    {isOwner && obligation.status === 'pending_review' && (
                      <button
                        onClick={() => updateTaxObligation(obligation.id, { status: 'approved' })}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Approve
                      </button>
                    )}
                    {isTaxAgent && obligation.status === 'approved' && (
                      <button
                        onClick={() => updateTaxObligation(obligation.id, { status: 'filed', filedDate: new Date().toISOString() })}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition-colors"
                      >
                        Mark as Filed
                      </button>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.div>

      {/* New Obligation Modal */}
      <Modal
        isOpen={showNewModal}
        onClose={() => setShowNewModal(false)}
        title="Add Tax Obligation"
        size="md"
      >
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Type</label>
            <select
              value={newObligation.type}
              onChange={(e) => setNewObligation({ ...newObligation, type: e.target.value as any })}
              className="w-full px-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none"
            >
              <option value="corporate_tax">Corporate Tax (Form C-S)</option>
              <option value="gst">GST (GST-03)</option>
              <option value="withholding_tax">Withholding Tax</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Title</label>
            <input
              type="text"
              value={newObligation.title}
              onChange={(e) => setNewObligation({ ...newObligation, title: e.target.value })}
              className="w-full px-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none"
              placeholder="e.g., Form C-S YA2024"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Assessment Year</label>
            <input
              type="text"
              value={newObligation.assessmentYear}
              onChange={(e) => setNewObligation({ ...newObligation, assessmentYear: e.target.value })}
              className="w-full px-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Due Date</label>
            <input
              type="date"
              value={newObligation.dueDate}
              onChange={(e) => setNewObligation({ ...newObligation, dueDate: e.target.value })}
              className="w-full px-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none"
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={() => setShowNewModal(false)} className="flex-1 py-3 px-6 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium rounded-xl">Cancel</button>
            <button onClick={handleCreate} disabled={isLoading || !newObligation.title.trim()} className="flex-1 py-3 px-6 bg-amber-600 hover:bg-amber-700 text-white font-medium rounded-xl disabled:opacity-50 flex items-center justify-center gap-2">
              {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Plus className="w-5 h-5" />}
              Add
            </button>
          </div>
        </div>
      </Modal>
    </motion.div>
  );
}
