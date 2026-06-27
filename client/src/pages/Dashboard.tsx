import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import {
  CreditCard,
  AlertTriangle,
  DollarSign,
  Calendar,
  TrendingUp,
  Plus,
  Search,
  Shield,
  Clock,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { api } from '../lib/api';
import { formatCurrency, formatDate } from '../lib/utils';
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

export function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const { data: subsData, isLoading } = useQuery({
    queryKey: ['subscriptions'],
    queryFn: async () => {
      const { data } = await api.get('/api/subscriptions');
      return data.subscriptions as Subscription[];
    },
  });

  const { data: candidatesData } = useQuery({
    queryKey: ['candidates-pending'],
    queryFn: async () => {
      const { data } = await api.get('/api/candidates?status=pending');
      return data.candidates;
    },
  });

  const subscriptions = subsData || [];
  const pendingCandidates = candidatesData || [];

  const activeSubs = subscriptions.filter((s) => s.status === 'active');
  const trialSubs = subscriptions.filter((s) => s.status === 'trial');

  const monthlySpend = subscriptions
    .filter((s) => s.status === 'active' || s.status === 'trial')
    .reduce((sum, s) => {
      const amount = s.amount || 0;
      if (s.billingCycle === 'monthly') return sum + amount;
      if (s.billingCycle === 'yearly') return sum + amount / 12;
      if (s.billingCycle === 'weekly') return sum + amount * 4.33;
      return sum + amount;
    }, 0);

  const upcomingCharges = subscriptions
    .filter((s) => {
      if (s.status === 'cancelled') return false;
      const nextDate = new Date(s.nextChargeDate);
      const now = new Date();
      const diff = nextDate.getTime() - now.getTime();
      return diff > 0 && diff <= 30 * 24 * 60 * 60 * 1000;
    })
    .sort((a, b) => new Date(a.nextChargeDate).getTime() - new Date(b.nextChargeDate).getTime());

  const trialsEndingSoon = trialSubs
    .filter((s) => {
      if (!s.trialEndDate) return false;
      const daysLeft = Math.ceil((new Date(s.trialEndDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
      return daysLeft <= 7 && daysLeft >= 0;
    })
    .sort((a, b) => new Date(a.trialEndDate!).getTime() - new Date(b.trialEndDate!).getTime());

  const nextCharge = activeSubs
    .filter((s) => new Date(s.nextChargeDate) > new Date())
    .sort((a, b) => new Date(a.nextChargeDate).getTime() - new Date(b.nextChargeDate).getTime())[0];

  const categorySpend = activeSubs.reduce<Record<string, number>>((acc, s) => {
    const cat = s.category || 'Other';
    acc[cat] = (acc[cat] || 0) + (s.amount || 0);
    return acc;
  }, {});

  const chartData = Object.entries(categorySpend).map(([name, value]) => ({
    name: name.length > 10 ? name.substring(0, 10) + '...' : name,
    amount: value,
  }));

  const CHART_COLORS = ['#C96442', '#7D8B73', '#D89A3D', '#5C728A', '#9E5A43', '#B85C50'];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-accent border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {pendingCandidates.length > 0 && (
        <button
          onClick={() => navigate('/candidates')}
          className="w-full flex items-center gap-3 p-4 rounded-lg bg-amber/10 border border-amber/20 text-left hover:bg-amber/15 transition-colors"
        >
          <Search className="w-5 h-5 text-amber flex-shrink-0" />
          <div>
            <p className="text-sm font-medium text-text-primary">
              {pendingCandidates.length} possible subscription{pendingCandidates.length > 1 ? 's' : ''} detected
            </p>
            <p className="text-xs text-text-secondary">Review and confirm to start tracking</p>
          </div>
        </button>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-bg-surface border border-border rounded-lg p-4">
          <div className="flex items-center gap-2 mb-1">
            <DollarSign className="w-4 h-4 text-accent" />
            <span className="text-xs text-text-secondary">Monthly Spend</span>
          </div>
          <p className="text-xl font-semibold text-text-primary">
            {formatCurrency(monthlySpend, user?.currency)}
          </p>
          <p className="text-xs text-text-secondary mt-0.5">
            {formatCurrency(monthlySpend * 12, user?.currency)} / year
          </p>
        </div>

        <div className="bg-bg-surface border border-border rounded-lg p-4">
          <div className="flex items-center gap-2 mb-1">
            <CreditCard className="w-4 h-4 text-info" />
            <span className="text-xs text-text-secondary">Active</span>
          </div>
          <p className="text-xl font-semibold text-text-primary">{activeSubs.length + trialSubs.length}</p>
          <p className="text-xs text-text-secondary mt-0.5">{trialSubs.length} in trial</p>
        </div>

        <div className="bg-bg-surface border border-border rounded-lg p-4">
          <div className="flex items-center gap-2 mb-1">
            <AlertTriangle className="w-4 h-4 text-amber" />
            <span className="text-xs text-text-secondary">Trials Ending</span>
          </div>
          <p className="text-xl font-semibold text-text-primary">{trialsEndingSoon.length}</p>
          <p className="text-xs text-text-secondary mt-0.5">Within 7 days</p>
        </div>

        <div className="bg-bg-surface border border-border rounded-lg p-4">
          <div className="flex items-center gap-2 mb-1">
            <Calendar className="w-4 h-4 text-sage" />
            <span className="text-xs text-text-secondary">Next Charge</span>
          </div>
          <p className="text-xl font-semibold text-text-primary">
            {nextCharge ? formatDate(nextCharge.nextChargeDate, 'short') : '—'}
          </p>
          <p className="text-xs text-text-secondary mt-0.5">
            {nextCharge ? nextCharge.name : 'No upcoming'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-bg-surface border border-border rounded-lg p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-text-primary">Upcoming Charges</h2>
            <span className="text-xs text-text-secondary">Next 30 days</span>
          </div>
          {upcomingCharges.length === 0 ? (
            <div className="text-center py-8">
              <Calendar className="w-8 h-8 text-border mx-auto mb-2" />
              <p className="text-xs text-text-secondary">No upcoming charges</p>
            </div>
          ) : (
            <div className="space-y-2">
              {upcomingCharges.slice(0, 5).map((sub) => (
                <div
                  key={sub._id}
                  onClick={() => navigate(`/subscriptions/${sub._id}`)}
                  className="flex items-center justify-between p-3 rounded-lg hover:bg-bg-secondary cursor-pointer transition-colors"
                >
                  <div>
                    <p className="text-sm font-medium text-text-primary">{sub.name}</p>
                    <p className="text-xs text-text-secondary">{formatDate(sub.nextChargeDate, 'relative')}</p>
                  </div>
                  <p className="text-sm font-semibold text-text-primary">
                    {formatCurrency(sub.amount, sub.currency)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-bg-surface border border-border rounded-lg p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-text-primary">Free Trials Ending Soon</h2>
            <span className="text-xs text-text-secondary">Act now to avoid charges</span>
          </div>
          {trialsEndingSoon.length === 0 ? (
            <div className="text-center py-8">
              <Clock className="w-8 h-8 text-border mx-auto mb-2" />
              <p className="text-xs text-text-secondary">No trials ending soon</p>
            </div>
          ) : (
            <div className="space-y-2">
              {trialsEndingSoon.map((sub) => (
                <div
                  key={sub._id}
                  onClick={() => navigate(`/subscriptions/${sub._id}`)}
                  className="flex items-center justify-between p-3 rounded-lg hover:bg-bg-secondary cursor-pointer transition-colors border border-amber/20 bg-amber/5"
                >
                  <div>
                    <p className="text-sm font-medium text-text-primary">{sub.name}</p>
                    <p className="text-xs text-amber">
                      {Math.ceil((new Date(sub.trialEndDate!).getTime() - Date.now()) / (1000 * 60 * 60 * 24))} days left
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-text-primary">
                    {sub.amount > 0 ? formatCurrency(sub.amount, sub.currency) : 'Free'}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-bg-surface border border-border rounded-lg p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-text-primary">Spending Breakdown</h2>
            <TrendingUp className="w-4 h-4 text-text-secondary" />
          </div>
          {chartData.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-xs text-text-secondary">Add subscriptions to see spending breakdown</p>
            </div>
          ) : (
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#6F6861' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#6F6861' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      background: '#FFFDF8',
                      border: '1px solid #DED6C9',
                      borderRadius: '6px',
                      fontSize: '12px',
                    }}
                    formatter={(value: number) => [formatCurrency(value), 'Amount']}
                  />
                  <Bar dataKey="amount" radius={[4, 4, 0, 0]}>
                    {chartData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="bg-bg-surface border border-border rounded-lg p-5">
          <h2 className="text-sm font-semibold text-text-primary mb-4">Quick Actions</h2>
          <div className="space-y-2">
            <button
              onClick={() => navigate('/subscriptions')}
              className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-bg-secondary transition-colors text-left"
            >
              <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center">
                <Plus className="w-4 h-4 text-accent" />
              </div>
              <div>
                <p className="text-sm font-medium text-text-primary">Add Subscription</p>
                <p className="text-xs text-text-secondary">Manually track a service</p>
              </div>
            </button>
            <button
              onClick={() => navigate('/candidates')}
              className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-bg-secondary transition-colors text-left"
            >
              <div className="w-8 h-8 rounded-lg bg-amber/10 flex items-center justify-center">
                <Search className="w-4 h-4 text-amber" />
              </div>
              <div>
                <p className="text-sm font-medium text-text-primary">
                  Review Candidates
                  {pendingCandidates.length > 0 && (
                    <span className="ml-1.5 text-xs text-amber">({pendingCandidates.length})</span>
                  )}
                </p>
                <p className="text-xs text-text-secondary">From email scan</p>
              </div>
            </button>
            <button
              onClick={() => navigate('/calendar')}
              className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-bg-secondary transition-colors text-left"
            >
              <div className="w-8 h-8 rounded-lg bg-sage/10 flex items-center justify-center">
                <Calendar className="w-4 h-4 text-sage" />
              </div>
              <div>
                <p className="text-sm font-medium text-text-primary">View Calendar</p>
                <p className="text-xs text-text-secondary">See all upcoming dates</p>
              </div>
            </button>
            <button
              onClick={() => navigate('/guides')}
              className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-bg-secondary transition-colors text-left"
            >
              <div className="w-8 h-8 rounded-lg bg-info/10 flex items-center justify-center">
                <Shield className="w-4 h-4 text-info" />
              </div>
              <div>
                <p className="text-sm font-medium text-text-primary">Cancellation Guides</p>
                <p className="text-xs text-text-secondary">How to cancel services</p>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
