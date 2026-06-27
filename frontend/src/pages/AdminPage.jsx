import { useState, useRef, useEffect } from 'react';
import { UploadCloud, CheckCircle, FileText, Loader2, Database } from 'lucide-react';
import apiClient from '../api/client';
import { useToast } from '../context/ToastContext';

const AdminPage = () => {
  const [isUploading, setIsUploading] = useState(false);
  const [history, setHistory] = useState(() => {
    const saved = localStorage.getItem('intleq_admin_ingest_history');
    return saved ? JSON.parse(saved) : [];
  });
  
  const fileInputRef = useRef(null);
  const { showToast } = useToast();

  useEffect(() => {
    localStorage.setItem('intleq_admin_ingest_history', JSON.stringify(history));
  }, [history]);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.md') && !file.name.endsWith('.txt')) {
      showToast("Only .md and .txt files are supported.", "error");
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    setIsUploading(true);
    try {
      const response = await apiClient.post('/api/admin/ingest-faq', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      showToast(response.data.message, "success");
      
      // Prepend to mock history to show immediate feedback
      setHistory([{
        id: Date.now(),
        name: file.name,
        status: "Ingested",
        date: new Date().toISOString().split('T')[0],
        chunks: "Auto"
      }, ...history]);
      
    } catch (error) {
      showToast(error.response?.data?.detail || "Failed to ingest document.", "error");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="flex-1 p-8 md:p-12 overflow-y-auto">
      <div className="max-w-5xl mx-auto space-y-12">
        
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-text-main flex items-center gap-3">
            <Database className="text-accent-primary" size={28} />
            RAG Ingestion Center
          </h1>
          <p className="text-text-muted max-w-2xl text-lg">
            Upload institutional documents to securely vectorize and inject them into the global INTLEQ knowledge base.
          </p>
        </div>

        {/* Upload Zone */}
        <div 
          onClick={() => !isUploading && fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-3xl p-12 text-center transition-all cursor-pointer ${isUploading ? 'border-border-subtle bg-bg-elevated/20' : 'border-accent-primary/40 bg-accent-primary/5 hover:bg-accent-primary/10 hover:border-accent-primary shadow-lg shadow-accent-primary/5'}`}
        >
          <input 
            type="file" 
            ref={fileInputRef}
            onChange={handleUpload}
            className="hidden"
            accept=".txt,.md"
          />
          <div className="flex flex-col items-center gap-4">
            {isUploading ? (
              <Loader2 size={48} className="text-accent-primary animate-spin" />
            ) : (
              <UploadCloud size={48} className="text-accent-primary" />
            )}
            <div>
              <h3 className="text-xl font-semibold text-text-main mb-1">
                {isUploading ? 'Vectorizing Document...' : 'Select Document for Ingestion'}
              </h3>
              <p className="text-text-muted text-sm">
                Supported formats: .txt, .md. Max size: 5MB.
              </p>
            </div>
          </div>
        </div>

        {/* History Table */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-text-main">Ingestion History</h2>
          <div className="bg-bg-elevated border border-border-subtle rounded-2xl overflow-hidden shadow-lg">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border-subtle bg-bg-base/50">
                  <th className="p-5 text-xs font-bold uppercase tracking-widest text-text-muted">Document Name</th>
                  <th className="p-5 text-xs font-bold uppercase tracking-widest text-text-muted">Date</th>
                  <th className="p-5 text-xs font-bold uppercase tracking-widest text-text-muted">Chunks Vectorized</th>
                  <th className="p-5 text-xs font-bold uppercase tracking-widest text-text-muted">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {history.map((doc) => (
                  <tr key={doc.id} className="hover:bg-bg-base/30 transition-colors">
                    <td className="p-5 flex items-center gap-3">
                      <FileText size={18} className="text-text-muted" />
                      <span className="font-medium text-text-main">{doc.name}</span>
                    </td>
                    <td className="p-5 text-sm text-text-muted font-mono">{doc.date}</td>
                    <td className="p-5 text-sm text-text-muted font-mono">{doc.chunks}</td>
                    <td className="p-5">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-green-500/10 text-green-500 text-xs font-medium border border-green-500/20">
                        <CheckCircle size={12} />
                        {doc.status}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
};

export default AdminPage;
