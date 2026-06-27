import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  CreditCard,
  Calendar,
  DollarSign,
  Clock,
  AlertTriangle,
  Shield,
  ExternalLink,
  Trash2,
  Edit3,
  X,
  Check,
  Upload,
  FileText,
  Download,
  Globe,
  Bell,
  MoreHorizontal,
} from 'lucide-react';
import { api } from '../lib/api';
import { formatCurrency, formatDate, cn } from '../lib/utils';

interface Subscription {
  _id: string;
  name: string;
  amount: number;
  currency: string;
  billingCycle: string;
  nextChargeDate: string;
  trialEndDate?: string;
  startDate: string;
  cancellationDate?: string;
  cancellationUrl?: string;
  cancellationConfirmed: boolean;
  status: string;
  category?: string;
  notes?: string;
  reminderEnabled: boolean;
  source: string;
  cancellationProofFileId?: any;
}

export function SubscriptionDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['subscription', id],
    queryFn: async () => {
      const { data } = await api.get(`/api/subscriptions/${id}`);
      return data.subscription as Subscription;
    },
  });

  const cancelMutation = useMutation({
    mutationFn: async () => {
      await api.post(`/api/subscriptions/${id}/cancelled`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subscription', id] });
      queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      await api.delete(`/api/subscriptions/${id}`);
    },
    onSuccess: () => {
      navigate('/subscriptions');
    },
  });

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-accent border-t-transparent" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-20">
        <h2 className="text-base font-medium text-text-primary">Subscription not found</h2>
        <button onClick={() => navigate('/subscriptions')} className="mt-2 text-sm text-accent hover:underline">
          Back to subscriptions
        </button>
      </div>
    );
  }

  const sub = data;
  const daysUntilCharge = Math.ceil((new Date(sub.nextChargeDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  const daysUntilTrialEnd = sub.trialEndDate
    ? Math.ceil((new Date(sub.trialEndDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    : null;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-sage/10 text-sage';
      case 'trial': return 'bg-info/10 text-info';
      case 'cancelled': return 'bg-bg-secondary text-text-secondary';
      case 'expired': return 'bg-danger/10 text-danger';
      default: return 'bg-bg-secondary text-text-secondary';
    }
  };

  return (
    <div className="max-w-2xl">
      <button
        onClick={() => navigate('/subscriptions')}
        className="flex items-center gap-1.5 text-sm text-text-secondary hover:text-text-primary mb-4 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to subscriptions
      </button>

      <div className="bg-bg-surface border border-border rounded-lg p-6 mb-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center">
              <CreditCard className="w-6 h-6 text-accent" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-semibold text-text-primary">{sub.name}</h1>
                <span className={cn('text-xs font-medium px-2 py-0.5 rounded-full capitalize', getStatusColor(sub.status))}>
                  {sub.status}
                </span>
              </div>
              <p className="text-sm text-text-secondary capitalize">{sub.billingCycle} · {sub.source}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xl font-bold text-text-primary">{formatCurrency(sub.amount, sub.currency)}</p>
            <p className="text-xs text-text-secondary capitalize">{sub.billingCycle}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 mt-4 pt-4 border-t border-border">
          {sub.status !== 'cancelled' && (
            <button
              onClick={() => cancelMutation.mutate()}
              disabled={cancelMutation.isPending}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-danger/10 text-danger text-xs font-medium hover:bg-danger/20 transition-colors disabled:opacity-50"
            >
              <X className="w-3.5 h-3.5" />
              Mark Cancelled
            </button>
          )}
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-text-secondary text-xs font-medium hover:text-danger hover:border-danger/30 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="bg-bg-surface border border-border rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Calendar className="w-4 h-4 text-text-secondary" />
            <span className="text-xs text-text-secondary">Next Charge</span>
          </div>
          <p className="text-sm font-medium text-text-primary">{formatDate(sub.nextChargeDate, 'long')}</p>
          <p className="text-xs text-text-secondary mt-0.5">
            {daysUntilCharge > 0 ? `${daysUntilCharge} days away` : daysUntilCharge === 0 ? 'Today' : `${Math.abs(daysUntilCharge)} days ago`}
          </p>
        </div>

        {sub.trialEndDate ? (
          <div className="bg-bg-surface border border-border rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-4 h-4 text-amber" />
              <span className="text-xs text-text-secondary">Trial Ends</span>
            </div>
            <p className="text-sm font-medium text-text-primary">{formatDate(sub.trialEndDate, 'long')}</p>
            <p className={cn('text-xs mt-0.5', daysUntilTrialEnd! <= 3 ? 'text-danger' : 'text-amber')}>
              {daysUntilTrialEnd! > 0 ? `${daysUntilTrialEnd} days remaining` : 'Ended'}
            </p>
          </div>
        ) : (
          <div className="bg-bg-surface border border-border rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <DollarSign className="w-4 h-4 text-text-secondary" />
              <span className="text-xs text-text-secondary">Started</span>
            </div>
            <p className="text-sm font-medium text-text-primary">{formatDate(sub.startDate, 'long')}</p>
            <p className="text-xs text-text-secondary mt-0.5">Subscription start</p>
          </div>
        )}

        <div className="bg-bg-surface border border-border rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Globe className="w-4 h-4 text-text-secondary" />
            <span className="text-xs text-text-secondary">Cancellation</span>
          </div>
          {sub.cancellationUrl ? (
            <a
              href={sub.cancellationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium text-accent hover:underline flex items-center gap-1"
            >
              Cancellation page
              <ExternalLink className="w-3 h-3" />
            </a>
          ) : (
            <p className="text-sm text-text-secondary">No URL saved</p>
          )}
          {sub.cancellationDate && (
            <p className="text-xs text-text-secondary mt-0.5">
              Cancelled {formatDate(sub.cancellationDate, 'short')}
            </p>
          )}
        </div>

        <div className="bg-bg-surface border border-border rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Bell className="w-4 h-4 text-text-secondary" />
            <span className="text-xs text-text-secondary">Reminders</span>
          </div>
          <p className="text-sm font-medium text-text-primary">
            {sub.reminderEnabled ? 'Enabled' : 'Disabled'}
          </p>
          <p className="text-xs text-text-secondary mt-0.5">
            7, 3, and 1 day before
          </p>
        </div>
      </div>

      {sub.notes && (
        <div className="bg-bg-surface border border-border rounded-lg p-4 mb-4">
          <h3 className="text-xs font-medium text-text-secondary mb-2">Notes</h3>
          <p className="text-sm text-text-primary">{sub.notes}</p>
        </div>
      )}

      <div className="bg-bg-surface border border-border rounded-lg p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-text-primary flex items-center gap-2">
            <Shield className="w-4 h-4" />
            Proof Vault
          </h3>
          <label className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent text-white text-xs font-medium cursor-pointer hover:bg-accent-hover transition-colors">
            <Upload className="w-3.5 h-3.5" />
            Upload Proof
            <input type="file" className="hidden" accept="image/*,.pdf" />
          </label>
        </div>
        {sub.cancellationProofFileId ? (
          <div className="flex items-center gap-3 p-3 rounded-lg bg-bg-secondary">
            <FileText className="w-8 h-8 text-text-secondary" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-text-primary truncate">Cancellation proof</p>
              <p className="text-xs text-text-secondary">Uploaded file</p>
            </div>
            <button className="p-2 rounded-lg hover:bg-bg-surface transition-colors">
              <Download className="w-4 h-4 text-text-secondary" />
            </button>
          </div>
        ) : (
          <div className="text-center py-6 border-2 border-dashed border-border rounded-lg">
            <Upload className="w-8 h-8 text-border mx-auto mb-2" />
            <p className="text-xs text-text-secondary">Upload cancellation confirmation or screenshot</p>
          </div>
        )}
      </div>

      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 p-4">
          <div className="bg-bg-surface border border-border rounded-lg w-full max-w-sm p-6">
            <h3 className="text-base font-semibold text-text-primary mb-2">Delete subscription?</h3>
            <p className="text-sm text-text-secondary mb-4">
              This will permanently remove "{sub.name}" and all associated data.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 py-2 rounded-lg border border-border text-sm text-text-primary hover:bg-bg-secondary transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => deleteMutation.mutate()}
                disabled={deleteMutation.isPending}
                className="flex-1 py-2 rounded-lg bg-danger text-white text-sm font-medium hover:bg-danger/80 transition-colors disabled:opacity-50"
              >
                {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
