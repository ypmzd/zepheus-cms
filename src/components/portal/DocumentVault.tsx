import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  FolderOpen,
  FileText,
  Upload,
  Plus,
  Search,
  Grid,
  List,
  Loader2,
  Folder
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { usePortalData } from '../../context/PortalDataContext';
import { Modal } from '../ui/modal';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 }
};

export function DocumentVault() {
  const { user, company } = useAuth();
  const { vaultFolders, vaultDocuments, addVaultDocument } = usePortalData();

  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterYear, setFilterYear] = useState('all');
  const [isLoading, setIsLoading] = useState(false);

  const [uploadForm, setUploadForm] = useState({
    name: '',
    category: 'statutory' as 'statutory' | 'financial' | 'tax',
    documentType: '',
    financialYear: new Date().getFullYear().toString()
  });

  const handleUpload = async () => {
    if (!uploadForm.name.trim()) return;
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 500));
    
    addVaultDocument({
      companyId: company?.id || '',
      name: uploadForm.name,
      category: uploadForm.category,
      documentType: uploadForm.documentType,
      financialYear: uploadForm.financialYear,
      uploadedBy: user?.name || '',
      fileSize: `${Math.floor(Math.random() * 900 + 100)} KB`,
      mimeType: 'application/pdf',
      tags: []
    });

    setUploadForm({ name: '', category: 'statutory', documentType: '', financialYear: new Date().getFullYear().toString() });
    setShowUploadModal(false);
    setIsLoading(false);
  };

  const filteredDocuments = vaultDocuments.filter(doc => {
    if (selectedFolder && doc.category !== selectedFolder) return false;
    if (filterYear !== 'all' && doc.financialYear !== filterYear) return false;
    if (searchQuery && !doc.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const years = [...new Set(vaultDocuments.map(d => d.financialYear))].sort().reverse();

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-6">
      {/* Header */}
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
            <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-xl">
              <FolderOpen className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
            Document Vault
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Secure storage for all company documents
          </p>
        </div>
        <motion.button
          onClick={() => setShowUploadModal(true)}
          className="flex items-center gap-2 px-4 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl transition-colors"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <Upload className="w-5 h-5" />
          Upload Document
        </motion.button>
      </motion.div>

      {/* Folders */}
      <motion.div variants={itemVariants} className="grid grid-cols-3 gap-4">
        {vaultFolders.map(folder => {
          const count = vaultDocuments.filter(d => d.category === folder.type).length;
          const isSelected = selectedFolder === folder.type;
          
          return (
            <button
              key={folder.id}
              onClick={() => setSelectedFolder(isSelected ? null : folder.type)}
              className={`p-4 rounded-xl border-2 transition-all ${
                isSelected
                  ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20'
                  : 'border-slate-200 dark:border-slate-800 hover:border-purple-300 dark:hover:border-purple-700'
              }`}
            >
              <Folder className={`w-8 h-8 mb-2 ${isSelected ? 'text-purple-600' : 'text-slate-400'}`} />
              <p className={`font-medium ${isSelected ? 'text-purple-600 dark:text-purple-400' : 'text-slate-700 dark:text-slate-300'}`}>
                {folder.name}
              </p>
              <p className="text-sm text-slate-500">{count} documents</p>
            </button>
          );
        })}
      </motion.div>

      {/* Search & Filters */}
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search documents..."
            className="w-full pl-12 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>
        {years.length > 0 && (
          <select
            value={filterYear}
            onChange={(e) => setFilterYear(e.target.value)}
            className="px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl outline-none"
          >
            <option value="all">All Years</option>
            {years.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        )}
        <div className="flex gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
          <button onClick={() => setViewMode('grid')} className={`p-2 rounded-lg ${viewMode === 'grid' ? 'bg-white dark:bg-slate-900 shadow-sm' : ''}`}>
            <Grid className="w-5 h-5" />
          </button>
          <button onClick={() => setViewMode('list')} className={`p-2 rounded-lg ${viewMode === 'list' ? 'bg-white dark:bg-slate-900 shadow-sm' : ''}`}>
            <List className="w-5 h-5" />
          </button>
        </div>
      </motion.div>

      {/* Documents */}
      <motion.div variants={itemVariants}>
        {filteredDocuments.length === 0 ? (
          <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full mb-4">
              <FileText className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="font-semibold text-slate-900 dark:text-white mb-2">No Documents Yet</h3>
            <p className="text-slate-500 dark:text-slate-400 mb-4">
              Upload your company's Constitution, BizFile, financial statements, and tax records.
            </p>
            <button onClick={() => setShowUploadModal(true)} className="text-purple-600 dark:text-purple-400 font-medium hover:underline">
              Upload your first document →
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredDocuments.map((doc, i) => (
              <motion.div
                key={doc.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 hover:shadow-lg transition-shadow"
              >
                <FileText className="w-10 h-10 text-purple-500 mb-3" />
                <p className="font-medium text-slate-900 dark:text-white truncate">{doc.name}</p>
                <p className="text-sm text-slate-500">{doc.financialYear} • {doc.fileSize}</p>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
            {filteredDocuments.map((doc, i) => (
              <motion.div
                key={doc.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.05 }}
                className="p-4 flex items-center gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/50"
              >
                <FileText className="w-8 h-8 text-purple-500" />
                <div className="flex-1">
                  <p className="font-medium text-slate-900 dark:text-white">{doc.name}</p>
                  <p className="text-sm text-slate-500">{doc.documentType} • {doc.financialYear}</p>
                </div>
                <span className="text-sm text-slate-400">{doc.fileSize}</span>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Upload Modal */}
      <Modal isOpen={showUploadModal} onClose={() => setShowUploadModal(false)} title="Upload Document" size="md">
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">File Name</label>
            <input
              type="text"
              value={uploadForm.name}
              onChange={(e) => setUploadForm({ ...uploadForm, name: e.target.value })}
              className="w-full px-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-purple-500"
              placeholder="e.g., Constitution.pdf"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Category</label>
            <select
              value={uploadForm.category}
              onChange={(e) => setUploadForm({ ...uploadForm, category: e.target.value as any })}
              className="w-full px-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
            >
              <option value="statutory">Statutory Records</option>
              <option value="financial">Financial Statements</option>
              <option value="tax">Tax Records</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Document Type</label>
            <input
              type="text"
              value={uploadForm.documentType}
              onChange={(e) => setUploadForm({ ...uploadForm, documentType: e.target.value })}
              className="w-full px-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
              placeholder="e.g., M&A, Form 9, Audit Report"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Financial Year</label>
            <input
              type="text"
              value={uploadForm.financialYear}
              onChange={(e) => setUploadForm({ ...uploadForm, financialYear: e.target.value })}
              className="w-full px-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={() => setShowUploadModal(false)} className="flex-1 py-3 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium rounded-xl">Cancel</button>
            <button onClick={handleUpload} disabled={isLoading || !uploadForm.name.trim()} className="flex-1 py-3 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-xl disabled:opacity-50 flex items-center justify-center gap-2">
              {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Upload className="w-5 h-5" />}
              Upload
            </button>
          </div>
        </div>
      </Modal>
    </motion.div>
  );
}
