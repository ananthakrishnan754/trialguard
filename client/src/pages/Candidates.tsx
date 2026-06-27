import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Check,
  X,
  Edit3,
  AlertTriangle,
  Clock,
  DollarSign,
  Mail,
  ExternalLink,
  Filter,
  RefreshCw,
} from 'lucide-react';
import { api } from '../lib/api';
import { formatCurrency, formatDate, cn } from '../lib/utils';

interface Candidate {
  _id: string;
  emailSubject: string;
  emailSnippet: string;
  emailDate: string;
  emailFrom: string;
  merchantName: string;
  merchantNormalized: string;
  amount?: number;
  currency: string;
  trialEndDate?: string;
  renewalDate?: string;
  confidence: 'high' | 'medium' | 'low';
  confidenceScore: number;
  matchedKeywords: string[];
  status: string;
}

export function Candidates() {
  const [filter, setFilter] = useState<string>('pending');
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { data, isLoading } = useQuery({
    queryKey: ['candidates', filter],
    queryFn: async () => {
      const { data } = await api.get(`/api/candidates?status=${filter}`);
      return data.candidates as Candidate[];
    },
  });

  const confirmMutation = useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.post(`/api/candidates/${id}/confirm`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['candidates'] });
      queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
    },
  });

  const ignoreMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.post(`/api/candidates/${id}/ignore`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['candidates'] });
    },
  });

  const candidates = data || [];

  const getConfidenceColor = (confidence: string) => {
    switch (confidence) {
      case 'high': return 'text-sage bg-sage/10';
      case 'medium': return 'text-amber bg-amber/10';
      case 'low': return 'text-danger bg-danger/10';
      default: return 'text-text-secondary bg-bg-secondary';
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-text-primary">Review Candidates</h1>
          <p className="text-sm text-text-secondary mt-0.5">
            Confirm or ignore detected subscriptions
          </p>
        </div>
        <button
          onClick={() => queryClient.invalidateQueries({ queryKey: ['candidates'] })}
          className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border text-sm text-text-primary hover:bg-bg-secondary transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      {/* Filter tabs */}
      <div className="flex items-center gap-1 mb-6 bg-bg-surface border border-border rounded-lg p-1">
        {['pending', 'confirmed', 'ignored'].map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={cn(
              'flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors capitalize',
              filter === tab
                ? 'bg-accent text-white'
                : 'text-text-secondary hover:text-text-primary'
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-accent border-t-transparent" />
        </div>
      ) : candidates.length === 0 ? (
        <div className="text-center py-20 bg-bg-surface border border-border rounded-lg">
          <Search className="w-12 h-12 text-border mx-auto mb-4" />
          <h3 className="text-base font-medium text-text-primary mb-1">No candidates {filter === 'pending' ? 'to review' : ''}</h3>
          <p className="text-sm text-text-secondary">
            {filter === 'pending'
              ? 'Connect Gmail and scan your inbox to find subscriptions'
              : `No ${filter} candidates found`}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {candidates.map((candidate) => (
            <div
              key={candidate._id}
              className="bg-bg-surface border border-border rounded-lg p-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-sm font-medium text-text-primary truncate">
                      {candidate.merchantName}
                    </h3>
                    <span className={cn(
                      'text-[10px] font-medium px-1.5 py-0.5 rounded-full',
                      getConfidenceColor(candidate.confidence)
                    )}>
                      {candidate.confidence}
                    </span>
                    {candidate.amount && (
                      <span className="text-sm font-semibold text-text-primary ml-auto">
                        {formatCurrency(candidate.amount, candidate.currency)}
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-text-secondary line-clamp-2 mb-2">
                    {candidate.emailSnippet}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-text-secondary">
                    <span className="flex items-center gap-1">
                      <Mail className="w-3 h-3" />
                      {candidate.emailFrom}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatDate(candidate.emailDate)}
                    </span>
                    {candidate.trialEndDate && (
                      <span className="flex items-center gap-1 text-amber">
                        <AlertTriangle className="w-3 h-3" />
                        Trial ends {formatDate(candidate.trialEndDate, 'relative')}
                      </span>
                    )}
                    {candidate.renewalDate && (
                      <span className="flex items-center gap-1">
                        <DollarSign className="w-3 h-3" />
                        Renews {formatDate(candidate.renewalDate, 'relative')}
                      </span>
                    )}
                  </div>
                </div>

                {candidate.status === 'pending' && (
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      onClick={() => confirmMutation.mutate(candidate._id)}
                      disabled={confirmMutation.isPending}
                      className="p-2 rounded-lg bg-sage/10 text-sage hover:bg-sage/20 transition-colors disabled:opacity-50"
                      title="Confirm as subscription"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        navigate(`/subscriptions/new?from=${candidate._id}`);
                      }}
                      className="p-2 rounded-lg bg-info/10 text-info hover:bg-info/20 transition-colors"
                      title="Edit details"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => ignoreMutation.mutate(candidate._id)}
                      disabled={ignoreMutation.isPending}
                      className="p-2 rounded-lg bg-danger/10 text-danger hover:bg-danger/20 transition-colors disabled:opacity-50"
                      title="Ignore"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {candidate.status !== 'pending' && (
                  <span className={cn(
                    'text-xs font-medium px-2 py-1 rounded-full capitalize',
                    candidate.status === 'confirmed' ? 'bg-sage/10 text-sage' : 'bg-bg-secondary text-text-secondary'
                  )}>
                    {candidate.status}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
