import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import {
  CreditCard,
  Plus,
  Search,
  Filter,
  Calendar,
  DollarSign,
  AlertTriangle,
  RefreshCw,
  X,
  Check,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { api } from '../lib/api';
import { formatCurrency, formatDate, cn } from '../lib/utils';
import { useAuth } from '../contexts/AuthContext';

interface Subscription {
  _id: string;
  name: string;
  amount: number;
  currency: string;
  billingCycle: string;
  nextChargeDate: string;
  trialEndDate?: string;
  status: string;
  category?: string;
}

const quickAddSchema = z.object({
  name: z.string().min(1, 'Service name is required'),
  amount: z.coerce.number().min(0, 'Amount must be positive'),
  billingCycle: z.enum(['monthly', 'yearly', 'weekly', 'quarterly']),
  nextChargeDate: z.string().min(1, 'Date is required'),
});

type QuickAddForm = z.infer<typeof quickAddSchema>;

export function Subscriptions() {
  const [filter, setFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { data, isLoading } = useQuery({
    queryKey: ['subscriptions', filter],
    queryFn: async () => {
      const params = filter !== 'all' ? `?status=${filter}` : '';
      const { data } = await api.get(`/api/subscriptions${params}`);
      return data.subscriptions as Subscription[];
    },
  });

  const subscriptions = (data || []).filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase())
  );

  const monthlyTotal = subscriptions
    .filter((s) => s.status === 'active' || s.status === 'trial')
    .reduce((sum, s) => {
      if (s.billingCycle === 'monthly') return sum + s.amount;
      if (s.billingCycle === 'yearly') return sum + s.amount / 12;
      if (s.billingCycle === 'weekly') return sum + s.amount * 4.33;
      return sum + s.amount;
    }, 0);

  const activeCount = subscriptions.filter((s) => s.status === 'active' || s.status === 'trial').length;
  const trialsEndingSoon = subscriptions.filter((s) => {
    if (!s.trialEndDate || s.status !== 'trial') return false;
    const daysLeft = Math.ceil((new Date(s.trialEndDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return daysLeft <= 7 && daysLeft >= 0;
  }).length;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<QuickAddForm>({
    resolver: zodResolver(quickAddSchema),
    defaultValues: {
      billingCycle: 'monthly',
      nextChargeDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    },
  });

  const handleQuickAdd = async (data: QuickAddForm) => {
    try {
      await api.post('/api/subscriptions', {
        ...data,
        currency: user?.currency || 'USD',
        nextChargeDate: new Date(data.nextChargeDate).toISOString(),
      });
      queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
      setShowQuickAdd(false);
      reset();
    } catch (err) {
      console.error('Failed to add subscription', err);
    }
  };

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
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-text-primary">Subscriptions</h1>
          <p className="text-sm text-text-secondary mt-0.5">
            {activeCount} active · ~{formatCurrency(monthlyTotal, user?.currency)}/mo
          </p>
        </div>
        <button
          onClick={() => setShowQuickAdd(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-white text-sm font-medium hover:bg-accent-hover transition-colors"
        >
          <Plus className="w-4 h-4" />
          Quick Add
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-bg-surface border border-border rounded-lg p-4">
          <p className="text-xs text-text-secondary mb-1">Monthly Spend</p>
          <p className="text-lg font-semibold text-text-primary">
            {formatCurrency(monthlyTotal, user?.currency)}
          </p>
        </div>
        <div className="bg-bg-surface border border-border rounded-lg p-4">
          <p className="text-xs text-text-secondary mb-1">Yearly Projected</p>
          <p className="text-lg font-semibold text-text-primary">
            {formatCurrency(monthlyTotal * 12, user?.currency)}
          </p>
        </div>
        <div className="bg-bg-surface border border-border rounded-lg p-4">
          <p className="text-xs text-text-secondary mb-1">Trials Ending Soon</p>
          <p className="text-lg font-semibold text-text-primary">
            {trialsEndingSoon}
          </p>
        </div>
      </div>

      {/* Search and filter */}
      <div className="flex items-center gap-3 mb-4">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
          <input
            type="text"
            placeholder="Search subscriptions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-3 py-2 rounded-lg border border-border bg-bg-surface text-sm text-text-primary placeholder:text-text-secondary focus:outline-none focus:ring-2 focus:ring-accent/30"
          />
        </div>
        <div className="flex items-center gap-1 bg-bg-surface border border-border rounded-lg p-1">
          {['all', 'active', 'trial', 'cancelled'].map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={cn(
                'px-3 py-1.5 rounded-md text-xs font-medium transition-colors capitalize',
                filter === tab ? 'bg-accent text-white' : 'text-text-secondary hover:text-text-primary'
              )}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-accent border-t-transparent" />
        </div>
      ) : subscriptions.length === 0 ? (
        <div className="text-center py-20 bg-bg-surface border border-border rounded-lg">
          <CreditCard className="w-12 h-12 text-border mx-auto mb-4" />
          <h3 className="text-base font-medium text-text-primary mb-1">No subscriptions yet</h3>
          <p className="text-sm text-text-secondary mb-4">
            Add a subscription manually or connect Gmail to scan for existing ones
          </p>
          <button
            onClick={() => setShowQuickAdd(true)}
            className="px-4 py-2 rounded-lg bg-accent text-white text-sm font-medium hover:bg-accent-hover transition-colors"
          >
            Add your first subscription
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {subscriptions.map((sub) => (
            <div
              key={sub._id}
              onClick={() => navigate(`/subscriptions/${sub._id}`)}
              className="bg-bg-surface border border-border rounded-lg p-4 flex items-center justify-between hover:bg-bg-secondary/50 cursor-pointer transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0">
                  <CreditCard className="w-5 h-5 text-accent" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-medium text-text-primary truncate">{sub.name}</h3>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className={cn('text-[10px] font-medium px-1.5 py-0.5 rounded-full capitalize', getStatusColor(sub.status))}>
                      {sub.status}
                    </span>
                    <span className="text-xs text-text-secondary capitalize">{sub.billingCycle}</span>
                  </div>
                </div>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-sm font-semibold text-text-primary">
                  {formatCurrency(sub.amount, sub.currency)}
                </p>
                <p className="text-xs text-text-secondary">
                  {sub.trialEndDate && sub.status === 'trial'
                    ? `Trial ends ${formatDate(sub.trialEndDate, 'relative')}`
                    : `Next: ${formatDate(sub.nextChargeDate, 'relative')}`
                  }
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Quick Add Modal */}
      {showQuickAdd && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 p-4">
          <div className="bg-bg-surface border border-border rounded-lg w-full max-w-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-text-primary">Quick Add</h2>
              <button onClick={() => { setShowQuickAdd(false); reset(); }}>
                <X className="w-4 h-4 text-text-secondary" />
              </button>
            </div>
            <form onSubmit={handleSubmit(handleQuickAdd)} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-text-primary mb-1">Service Name</label>
                <input
                  type="text"
                  {...register('name')}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-bg-primary text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-accent/30"
                  placeholder="Netflix, Spotify, etc."
                />
                {errors.name && <p className="text-xs text-danger mt-0.5">{errors.name.message}</p>}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-text-primary mb-1">Amount</label>
                  <input
                    type="number"
                    step="0.01"
                    {...register('amount')}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-bg-primary text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-accent/30"
                    placeholder="9.99"
                  />
                  {errors.amount && <p className="text-xs text-danger mt-0.5">{errors.amount.message}</p>}
                </div>
                <div>
                  <label className="block text-xs font-medium text-text-primary mb-1">Cycle</label>
                  <select
                    {...register('billingCycle')}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-bg-primary text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-accent/30"
                  >
                    <option value="monthly">Monthly</option>
                    <option value="yearly">Yearly</option>
                    <option value="weekly">Weekly</option>
                    <option value="quarterly">Quarterly</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-text-primary mb-1">Next Charge Date</label>
                <input
                  type="date"
                  {...register('nextChargeDate')}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-bg-primary text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-accent/30"
                />
                {errors.nextChargeDate && <p className="text-xs text-danger mt-0.5">{errors.nextChargeDate.message}</p>}
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => { setShowQuickAdd(false); reset(); }}
                  className="flex-1 py-2 rounded-lg border border-border text-sm text-text-primary hover:bg-bg-secondary transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-2 rounded-lg bg-accent text-white text-sm font-medium hover:bg-accent-hover transition-colors disabled:opacity-50"
                >
                  {isSubmitting ? 'Adding...' : 'Add'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
