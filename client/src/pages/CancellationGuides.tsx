import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  BookOpen,
  Search,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Globe,
  Phone,
  MessageCircle,
  Mail,
  CheckCircle,
  Clock,
  ThumbsUp,
  AlertTriangle,
} from 'lucide-react';
import { api } from '../lib/api';
import { cn } from '../lib/utils';

interface Guide {
  _id: string;
  serviceName: string;
  cancellationUrl?: string;
  cancellationInstructions?: string;
  difficulty: string;
  category: string;
  requiresPhoneCall: boolean;
  requiresLiveChat: boolean;
  requiresEmail: boolean;
  canCancelOnline: boolean;
  gracePeriod?: string;
  userNotes?: string;
  lastVerifiedDate: string;
}

export function CancellationGuides() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['guides', search, category],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (category !== 'All') params.set('category', category);
      const { data } = await api.get(`/api/cancellation-guides?${params.toString()}`);
      return data.guides as Guide[];
    },
  });

  const guides = data || [];
  const categories = ['All', ...new Set(guides.map((g) => g.category))];

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'text-sage bg-sage/10';
      case 'medium': return 'text-amber bg-amber/10';
      case 'hard': return 'text-danger bg-danger/10';
      case 'very_hard': return 'text-danger bg-danger/20';
      default: return 'text-text-secondary bg-bg-secondary';
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-text-primary">Cancellation Guides</h1>
          <p className="text-sm text-text-secondary mt-0.5">
            How to cancel popular services — contributed by the community
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-md mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
        <input
          type="text"
          placeholder="Search services..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-3 py-2.5 rounded-lg border border-border bg-bg-surface text-sm text-text-primary placeholder:text-text-secondary focus:outline-none focus:ring-2 focus:ring-accent/30"
        />
      </div>

      {/* Category filter */}
      <div className="flex items-center gap-1 mb-6 overflow-x-auto">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={cn(
              'px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors',
              category === cat
                ? 'bg-accent text-white'
                : 'text-text-secondary bg-bg-surface border border-border hover:bg-bg-secondary'
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-accent border-t-transparent" />
        </div>
      ) : guides.length === 0 ? (
        <div className="text-center py-20 bg-bg-surface border border-border rounded-lg">
          <BookOpen className="w-12 h-12 text-border mx-auto mb-4" />
          <h3 className="text-base font-medium text-text-primary mb-1">No guides found</h3>
          <p className="text-sm text-text-secondary">
            {search ? 'Try a different search term' : 'Guides will appear here'}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {guides.map((guide) => (
            <div
              key={guide._id}
              className="bg-bg-surface border border-border rounded-lg"
            >
              <button
                onClick={() => setExpandedId(expandedId === guide._id ? null : guide._id)}
                className="w-full flex items-center justify-between p-4 text-left"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0">
                    <BookOpen className="w-5 h-5 text-accent" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-medium text-text-primary">{guide.serviceName}</h3>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className={cn('text-[10px] font-medium px-1.5 py-0.5 rounded-full capitalize', getDifficultyColor(guide.difficulty))}>
                        {guide.difficulty.replace('_', ' ')}
                      </span>
                      <span className="text-xs text-text-secondary">{guide.category}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {guide.canCancelOnline && (
                    <span className="text-xs text-sage flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" />
                      Online
                    </span>
                  )}
                  {expandedId === guide._id ? (
                    <ChevronUp className="w-4 h-4 text-text-secondary" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-text-secondary" />
                  )}
                </div>
              </button>

              {expandedId === guide._id && (
                <div className="px-4 pb-4 border-t border-border pt-3">
                  {guide.cancellationInstructions && (
                    <p className="text-sm text-text-primary mb-3">{guide.cancellationInstructions}</p>
                  )}

                  <div className="flex flex-wrap gap-2 mb-3">
                    {guide.canCancelOnline && (
                      <span className="flex items-center gap-1 text-xs text-sage bg-sage/10 px-2 py-1 rounded-full">
                        <Globe className="w-3 h-3" /> Cancel online
                      </span>
                    )}
                    {guide.requiresPhoneCall && (
                      <span className="flex items-center gap-1 text-xs text-danger bg-danger/10 px-2 py-1 rounded-full">
                        <Phone className="w-3 h-3" /> Phone call
                      </span>
                    )}
                    {guide.requiresLiveChat && (
                      <span className="flex items-center gap-1 text-xs text-amber bg-amber/10 px-2 py-1 rounded-full">
                        <MessageCircle className="w-3 h-3" /> Live chat
                      </span>
                    )}
                    {guide.requiresEmail && (
                      <span className="flex items-center gap-1 text-xs text-info bg-info/10 px-2 py-1 rounded-full">
                        <Mail className="w-3 h-3" /> Email
                      </span>
                    )}
                  </div>

                  {guide.gracePeriod && (
                    <div className="flex items-center gap-1.5 text-xs text-text-secondary mb-3">
                      <Clock className="w-3 h-3" />
                      Grace period: {guide.gracePeriod}
                    </div>
                  )}

                  {guide.cancellationUrl && (
                    <a
                      href={guide.cancellationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent text-white text-xs font-medium hover:bg-accent-hover transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Go to cancellation page
                    </a>
                  )}

                  <p className="text-xs text-text-secondary mt-3">
                    Last verified: {new Date(guide.lastVerifiedDate).toLocaleDateString()}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
