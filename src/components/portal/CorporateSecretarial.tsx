import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText,
  Calendar,
  Plus,
  Clock,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
  Upload,
  PenLine,
  X,
  Loader2,
  Eye,
  Building2,
  UserPlus,
  MapPin,
  Share2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { usePortalData } from '../../context/PortalDataContext';
import { Modal, SlidePanel } from '../ui/modal';
import type { SecretarialRequest, ComplianceDeadline } from '../../types/portal';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 }
};

const requestTypes = [
  { value: 'appoint_director', label: 'Appoint Director', icon: UserPlus },
  { value: 'remove_director', label: 'Remove Director', icon: UserPlus },
  { value: 'change_address', label: 'Change Registered Address', icon: MapPin },
  { value: 'allotment_shares', label: 'Allotment of Shares', icon: Share2 },
  { value: 'change_name', label: 'Change Company Name', icon: Building2 },
  { value: 'other', label: 'Other Request', icon: FileText },
];

export function CorporateSecretarial() {
  const { user, company } = useAuth();
  const { 
    complianceDeadlines, 
    secretarialRequests,
    addComplianceDeadline,
    updateComplianceDeadline,
    addSecretarialRequest,
    updateSecretarialRequest
  } = usePortalData();

  const [activeTab, setActiveTab] = useState<'calendar' | 'requests'>('calendar');
  const [showNewRequestModal, setShowNewRequestModal] = useState(false);
  const [showNewDeadlineModal, setShowNewDeadlineModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<SecretarialRequest | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // New request form
  const [newRequest, setNewRequest] = useState({
    type: 'appoint_director' as SecretarialRequest['type'],
    title: '',
    description: ''
  });

  // New deadline form
  const [newDeadline, setNewDeadline] = useState({
    title: '',
    type: 'agm' as ComplianceDeadline['type'],
    dueDate: '',
    description: ''
  });

  const handleCreateRequest = async () => {
    if (!newRequest.title.trim()) return;
    setIsLoading(true);
    
    await new Promise(resolve => setTimeout(resolve, 500));
    
    addSecretarialRequest({
      companyId: company?.id || '',
      type: newRequest.type,
      title: newRequest.title,
      description: newRequest.description,
      status: 'submitted',
      requestedBy: user?.name || '',
      documents: [],
      workflow: [
        { id: 'w1', title: 'Request Submitted', status: 'completed', completedAt: new Date().toISOString() },
        { id: 'w2', title: 'Resolution Drafted', status: 'pending' },
        { id: 'w3', title: 'Pending Signature', status: 'pending' },
        { id: 'w4', title: 'Filed with SSM', status: 'pending' },
      ]
    });

    setNewRequest({ type: 'appoint_director', title: '', description: '' });
    setShowNewRequestModal(false);
    setIsLoading(false);
  };

  const handleCreateDeadline = async () => {
    if (!newDeadline.title.trim() || !newDeadline.dueDate) return;
    setIsLoading(true);
    
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const dueDate = new Date(newDeadline.dueDate);
    const now = new Date();
    const daysRemaining = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    
    addComplianceDeadline({
      companyId: company?.id || '',
      title: newDeadline.title,
      type: newDeadline.type,
      dueDate: newDeadline.dueDate,
      status: daysRemaining <= 0 ? 'overdue' : daysRemaining <= 14 ? 'due_soon' : 'upcoming',
      description: newDeadline.description,
      daysRemaining
    });

    setNewDeadline({ title: '', type: 'agm', dueDate: '', description: '' });
    setShowNewDeadlineModal(false);
    setIsLoading(false);
  };

  const handleSignDocument = (requestId: string) => {
    updateSecretarialRequest(requestId, {
      status: 'signed',
      workflow: secretarialRequests.find(r => r.id === requestId)?.workflow.map(w => 
        w.id === 'w3' ? { ...w, status: 'completed', completedAt: new Date().toISOString() } : w
      ) as any
    });
    setSelectedRequest(null);
  };

  const isOwner = user?.role === 'owner';
  const isSecretary = user?.role === 'company_secretary';

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-6">
      {/* Header */}
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
            <div className="p-2 bg-indigo-100 dark:bg-indigo-900/30 rounded-xl">
              <FileText className="w-6 h-6 text-indigo-600 dark:text-blue-400" />
            </div>
            Corporate Secretarial
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Manage compliance deadlines and secretarial requests
          </p>
        </div>
      </motion.div>

      {/* Tabs */}
      <motion.div variants={itemVariants} className="flex gap-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl w-fit">
        {[
          { id: 'calendar', label: 'Compliance Calendar', icon: Calendar },
          { id: 'requests', label: 'Requests', icon: FileText },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
              activeTab === tab.id
                ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </motion.div>

      {/* Content */}
      <AnimatePresence mode="wait">
        {activeTab === 'calendar' && (
          <motion.div
            key="calendar"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-4"
          >
            {/* Add Deadline Button (Secretary only) */}
            {isSecretary && (
              <div className="flex justify-end">
                <motion.button
                  onClick={() => setShowNewDeadlineModal(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-colors"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Plus className="w-5 h-5" />
                  Add Deadline
                </motion.button>
              </div>
            )}

            {/* Deadlines List */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
              {complianceDeadlines.length === 0 ? (
                <div className="p-12 text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full mb-4">
                    <Calendar className="w-8 h-8 text-slate-400" />
                  </div>
                  <h3 className="font-semibold text-slate-900 dark:text-white mb-2">No Deadlines Yet</h3>
                  <p className="text-slate-500 dark:text-slate-400 mb-4">
                    {isSecretary 
                      ? 'Add compliance deadlines for your client to track.'
                      : 'Your company secretary will add compliance deadlines here.'}
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {complianceDeadlines.map((deadline, index) => {
                    const dueDate = new Date(deadline.dueDate);
                    const now = new Date();
                    const daysLeft = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
                    const statusColor = daysLeft <= 0 ? 'red' : daysLeft <= 14 ? 'red' : daysLeft <= 30 ? 'amber' : 'emerald';

                    return (
                      <motion.div
                        key={deadline.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className={`p-2 rounded-lg ${
                              statusColor === 'red' ? 'bg-red-100 dark:bg-red-900/30' :
                              statusColor === 'amber' ? 'bg-amber-100 dark:bg-amber-900/30' :
                              'bg-emerald-100 dark:bg-emerald-900/30'
                            }`}>
                              {deadline.status === 'completed' ? (
                                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                              ) : daysLeft <= 0 ? (
                                <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
                              ) : (
                                <Clock className={`w-5 h-5 ${
                                  statusColor === 'red' ? 'text-red-600 dark:text-red-400' :
                                  statusColor === 'amber' ? 'text-amber-600 dark:text-amber-400' :
                                  'text-emerald-600 dark:text-emerald-400'
                                }`} />
                              )}
                            </div>
                            <div>
                              <p className="font-medium text-slate-900 dark:text-white">{deadline.title}</p>
                              <p className="text-sm text-slate-500">
                                Due: {dueDate.toLocaleDateString('en-MY', { day: 'numeric', month: 'short', year: 'numeric' })}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                              deadline.status === 'completed' 
                                ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400'
                                : daysLeft <= 0 
                                ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                                : daysLeft <= 14
                                ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                                : daysLeft <= 30
                                ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'
                                : 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400'
                            }`}>
                              {deadline.status === 'completed' ? 'Completed' : daysLeft <= 0 ? 'Overdue' : `${daysLeft} days`}
                            </span>
                            {isSecretary && deadline.status !== 'completed' && (
                              <button
                                onClick={() => updateComplianceDeadline(deadline.id, { status: 'completed' })}
                                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                              >
                                <CheckCircle2 className="w-5 h-5 text-slate-400 hover:text-emerald-500" />
                              </button>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        )}

        {activeTab === 'requests' && (
          <motion.div
            key="requests"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-4"
          >
            {/* Add Request Button (Owner only) */}
            {isOwner && (
              <div className="flex justify-end">
                <motion.button
                  onClick={() => setShowNewRequestModal(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-colors"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Plus className="w-5 h-5" />
                  New Request
                </motion.button>
              </div>
            )}

            {/* Requests List */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
              {secretarialRequests.length === 0 ? (
                <div className="p-12 text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full mb-4">
                    <FileText className="w-8 h-8 text-slate-400" />
                  </div>
                  <h3 className="font-semibold text-slate-900 dark:text-white mb-2">No Requests Yet</h3>
                  <p className="text-slate-500 dark:text-slate-400 mb-4">
                    {isOwner 
                      ? 'Submit a request for company changes like appointing directors or changing address.'
                      : 'Client requests will appear here for you to process.'}
                  </p>
                  {isOwner && (
                    <button
                      onClick={() => setShowNewRequestModal(true)}
                      className="text-blue-600 dark:text-blue-400 font-medium hover:underline"
                    >
                      Create your first request →
                    </button>
                  )}
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {secretarialRequests.map((request, index) => {
                    const statusColors: Record<string, string> = {
                      draft: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
                      submitted: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
                      resolution_uploaded: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
                      pending_signature: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
                      signed: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
                      filed: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
                      completed: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
                    };

                    return (
                      <motion.div
                        key={request.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        onClick={() => setSelectedRequest(request)}
                        className="p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                              <FileText className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                            </div>
                            <div>
                              <p className="font-medium text-slate-900 dark:text-white">{request.title}</p>
                              <p className="text-sm text-slate-500">
                                {new Date(request.createdAt).toLocaleDateString('en-MY')} • {request.type.replace(/_/g, ' ')}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${statusColors[request.status]}`}>
                              {request.status.replace(/_/g, ' ')}
                            </span>
                            <ChevronRight className="w-5 h-5 text-slate-400" />
                          </div>
                        </div>
                        {/* Progress bar */}
                        <div className="mt-3 flex gap-1">
                          {request.workflow.map((step, i) => (
                            <div
                              key={step.id}
                              className={`h-1 flex-1 rounded-full ${
                                step.status === 'completed' ? 'bg-emerald-500' :
                                step.status === 'in_progress' ? 'bg-blue-500' :
                                'bg-slate-200 dark:bg-slate-700'
                              }`}
                            />
                          ))}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* New Request Modal */}
      <Modal
        isOpen={showNewRequestModal}
        onClose={() => setShowNewRequestModal(false)}
        title="New Secretarial Request"
        description="Submit a request for company changes"
        size="lg"
      >
        <div className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
              Request Type
            </label>
            <div className="grid grid-cols-2 gap-3">
              {requestTypes.map(type => (
                <button
                  key={type.value}
                  onClick={() => setNewRequest({ ...newRequest, type: type.value as any })}
                  className={`p-4 rounded-xl border-2 text-left transition-all ${
                    newRequest.type === type.value
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                      : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                  }`}
                >
                  <type.icon className={`w-5 h-5 mb-2 ${
                    newRequest.type === type.value ? 'text-blue-600' : 'text-slate-400'
                  }`} />
                  <p className={`font-medium ${
                    newRequest.type === type.value ? 'text-blue-600 dark:text-blue-400' : 'text-slate-700 dark:text-slate-300'
                  }`}>
                    {type.label}
                  </p>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Request Title
            </label>
            <input
              type="text"
              value={newRequest.title}
              onChange={(e) => setNewRequest({ ...newRequest, title: e.target.value })}
              className="w-full px-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              placeholder="e.g., Appoint John Doe as Director"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Description
            </label>
            <textarea
              value={newRequest.description}
              onChange={(e) => setNewRequest({ ...newRequest, description: e.target.value })}
              rows={3}
              className="w-full px-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all resize-none"
              placeholder="Provide details about the request..."
            />
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => setShowNewRequestModal(false)}
              className="flex-1 py-3 px-6 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-medium rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleCreateRequest}
              disabled={isLoading || !newRequest.title.trim()}
              className="flex-1 py-3 px-6 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Plus className="w-5 h-5" />}
              Submit Request
            </button>
          </div>
        </div>
      </Modal>

      {/* New Deadline Modal */}
      <Modal
        isOpen={showNewDeadlineModal}
        onClose={() => setShowNewDeadlineModal(false)}
        title="Add Compliance Deadline"
        description="Set up a new compliance deadline for the client"
        size="md"
      >
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Deadline Title
            </label>
            <input
              type="text"
              value={newDeadline.title}
              onChange={(e) => setNewDeadline({ ...newDeadline, title: e.target.value })}
              className="w-full px-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              placeholder="e.g., Annual General Meeting 2025"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Type
            </label>
            <select
              value={newDeadline.type}
              onChange={(e) => setNewDeadline({ ...newDeadline, type: e.target.value as any })}
              className="w-full px-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
            >
              <option value="agm">Annual General Meeting</option>
              <option value="annual_return">Annual Return (SSM)</option>
              <option value="tax_filing">Tax Filing</option>
              <option value="gst_filing">GST Filing</option>
              <option value="audit">Audit</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Due Date
            </label>
            <input
              type="date"
              value={newDeadline.dueDate}
              onChange={(e) => setNewDeadline({ ...newDeadline, dueDate: e.target.value })}
              className="w-full px-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              onClick={() => setShowNewDeadlineModal(false)}
              className="flex-1 py-3 px-6 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-medium rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleCreateDeadline}
              disabled={isLoading || !newDeadline.title.trim() || !newDeadline.dueDate}
              className="flex-1 py-3 px-6 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Plus className="w-5 h-5" />}
              Add Deadline
            </button>
          </div>
        </div>
      </Modal>

      {/* Request Detail Panel */}
      <SlidePanel
        isOpen={!!selectedRequest}
        onClose={() => setSelectedRequest(null)}
        title={selectedRequest?.title || ''}
        description={`Request Type: ${selectedRequest?.type.replace(/_/g, ' ')}`}
        side="right"
        size="lg"
      >
        {selectedRequest && (
          <div className="p-6 space-y-6">
            {/* Status */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-xl">
              <p className="text-sm text-slate-500 mb-1">Current Status</p>
              <p className="font-semibold text-slate-900 dark:text-white capitalize">
                {selectedRequest.status.replace(/_/g, ' ')}
              </p>
            </div>

            {/* Workflow Steps */}
            <div>
              <h4 className="font-medium text-slate-900 dark:text-white mb-4">Workflow Progress</h4>
              <div className="space-y-3">
                {selectedRequest.workflow.map((step, index) => (
                  <div key={step.id} className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      step.status === 'completed' ? 'bg-emerald-100 dark:bg-emerald-900/30' :
                      step.status === 'in_progress' ? 'bg-blue-100 dark:bg-blue-900/30' :
                      'bg-slate-100 dark:bg-slate-800'
                    }`}>
                      {step.status === 'completed' ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <span className="text-sm font-medium text-slate-500">{index + 1}</span>
                      )}
                    </div>
                    <div className="flex-1">
                      <p className={`font-medium ${
                        step.status === 'completed' ? 'text-emerald-600 dark:text-emerald-400' :
                        step.status === 'in_progress' ? 'text-blue-600 dark:text-blue-400' :
                        'text-slate-500'
                      }`}>
                        {step.title}
                      </p>
                      {step.completedAt && (
                        <p className="text-xs text-slate-400">
                          {new Date(step.completedAt).toLocaleDateString('en-MY')}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            {selectedRequest.status === 'pending_signature' && isOwner && (
              <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
                <button
                  onClick={() => handleSignDocument(selectedRequest.id)}
                  className="w-full py-3 px-6 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl transition-colors flex items-center justify-center gap-2"
                >
                  <PenLine className="w-5 h-5" />
                  Sign Document
                </button>
              </div>
            )}

            {selectedRequest.status === 'submitted' && isSecretary && (
              <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
                <button
                  onClick={() => {
                    updateSecretarialRequest(selectedRequest.id, {
                      status: 'pending_signature',
                      workflow: selectedRequest.workflow.map(w => 
                        w.id === 'w2' ? { ...w, status: 'completed', completedAt: new Date().toISOString() } :
                        w.id === 'w3' ? { ...w, status: 'in_progress' } : w
                      ) as any
                    });
                    setSelectedRequest(null);
                  }}
                  className="w-full py-3 px-6 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl transition-colors flex items-center justify-center gap-2"
                >
                  <Upload className="w-5 h-5" />
                  Upload Resolution & Request Signature
                </button>
              </div>
            )}
          </div>
        )}
      </SlidePanel>
    </motion.div>
  );
}
