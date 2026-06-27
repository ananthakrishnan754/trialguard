import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import {
  Shield,
  Upload,
  FileText,
  Image,
  File,
  ExternalLink,
  Trash2,
  Search,
  FolderOpen,
} from 'lucide-react';
import { api } from '../lib/api';
import { formatDate, cn } from '../lib/utils';

interface ProofFile {
  _id: string;
  subscriptionId: {
    _id: string;
    name: string;
  };
  originalName: string;
  mimeType: string;
  size: number;
  category: string;
  notes?: string;
  createdAt: string;
}

export function ProofVault() {
  const navigate = useNavigate();

  const { data, isLoading } = useQuery({
    queryKey: ['proof-files'],
    queryFn: async () => {
      const { data: subsData } = await api.get('/api/subscriptions');
      const allFiles: ProofFile[] = [];

      for (const sub of subsData.subscriptions) {
        if (sub.cancellationProofFileId) {
          allFiles.push({
            _id: sub.cancellationProofFileId._id,
            subscriptionId: { _id: sub._id, name: sub.name },
            originalName: sub.cancellationProofFileId.originalName || 'Proof file',
            mimeType: sub.cancellationProofFileId.mimeType || 'application/octet-stream',
            size: sub.cancellationProofFileId.size || 0,
            category: sub.cancellationProofFileId.category || 'other',
            notes: sub.cancellationProofFileId.notes,
            createdAt: sub.cancellationProofFileId.createdAt,
          });
        }
      }

      return allFiles;
    },
  });

  const files = data || [];

  const getFileIcon = (mimeType: string) => {
    if (mimeType.startsWith('image/')) return Image;
    if (mimeType.includes('pdf')) return FileText;
    return File;
  };

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case 'cancellation_screenshot': return 'Cancellation Screenshot';
      case 'confirmation_email': return 'Confirmation Email';
      case 'invoice': return 'Invoice';
      case 'receipt': return 'Receipt';
      default: return 'Other';
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-text-primary">Proof Vault</h1>
          <p className="text-sm text-text-secondary mt-0.5">
            Store cancellation confirmations and receipts
          </p>
        </div>
      </div>

      <div className="bg-bg-surface border border-border rounded-lg p-8 mb-6 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-accent/10 mb-4">
          <Upload className="w-8 h-8 text-accent" />
        </div>
        <h2 className="text-base font-medium text-text-primary mb-1">Upload cancellation proof</h2>
        <p className="text-sm text-text-secondary mb-4 max-w-md mx-auto">
          Upload screenshots, PDFs, or confirmation emails as proof of cancellation — linked to each subscription.
        </p>
        <p className="text-xs text-text-secondary">
          Go to a subscription's detail page to upload files.
        </p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-accent border-t-transparent" />
        </div>
      ) : files.length === 0 ? (
        <div className="text-center py-16 bg-bg-surface border border-border rounded-lg">
          <FolderOpen className="w-12 h-12 text-border mx-auto mb-4" />
          <h3 className="text-base font-medium text-text-primary mb-1">No proof files yet</h3>
          <p className="text-sm text-text-secondary">
            Upload cancellation confirmations from any subscription's detail page
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {files.map((file) => {
            const FileIcon = getFileIcon(file.mimeType);
            return (
              <div
                key={file._id}
                className="bg-bg-surface border border-border rounded-lg p-4 hover:border-accent/30 transition-colors"
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-bg-secondary flex items-center justify-center flex-shrink-0">
                    <FileIcon className="w-5 h-5 text-text-secondary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-text-primary truncate">{file.originalName}</p>
                    <p className="text-xs text-text-secondary">{getCategoryLabel(file.category)}</p>
                    <button
                      onClick={() => navigate(`/subscriptions/${file.subscriptionId._id}`)}
                      className="text-xs text-accent hover:underline mt-1 inline-flex items-center gap-1"
                    >
                      {file.subscriptionId.name}
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-border">
                  <span className="text-xs text-text-secondary">
                    {formatDate(file.createdAt, 'short')}
                  </span>
                  <button className="p-1.5 rounded-lg hover:bg-bg-secondary text-text-secondary hover:text-danger transition-colors">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
