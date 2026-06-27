import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  User,
  Mail,
  Globe,
  DollarSign,
  Bell,
  Shield,
  Download,
  Trash2,
  RefreshCw,
  Check,
  X,
  AlertTriangle,
  Link,
  Unlink,
  Loader,
} from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import { cn } from '../lib/utils';

const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  timezone: z.string(),
  currency: z.string(),
  notificationPreferences: z.object({
    email: z.boolean(),
    inApp: z.boolean(),
    reminderDaysBefore: z.array(z.number()),
  }),
});

type ProfileForm = z.infer<typeof profileSchema>;

const CURRENCIES = ['USD', 'EUR', 'GBP', 'INR', 'CAD', 'AUD', 'JPY', 'BRL'];
const TIMEZONES = Intl.supportedValuesOf?.('timeZone') || [
  'UTC', 'America/New_York', 'America/Los_Angeles', 'Europe/London', 'Asia/Kolkata',
];

export function Settings() {
  const { user, updateUser } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [gmailStatus, setGmailStatus] = useState<{ connected: boolean; email?: string } | null>(null);
  const [gmailLoading, setGmailLoading] = useState(false);

  const { data: gmailData, refetch: refetchGmail } = useQuery({
    queryKey: ['gmail-status'],
    queryFn: async () => {
      const { data } = await api.get('/api/gmail/status');
      setGmailStatus(data);
      return data;
    },
  });

  const {
    register,
    handleSubmit,
    formState: { isDirty, isSubmitting },
  } = useForm<ProfileForm>({
    defaultValues: {
      name: user?.name || '',
      timezone: user?.timezone || 'UTC',
      currency: user?.currency || 'USD',
      notificationPreferences: user?.notificationPreferences || {
        email: true,
        inApp: true,
        reminderDaysBefore: [7, 3, 1],
      },
    },
  });

  const updateProfileMutation = useMutation({
    mutationFn: async (data: ProfileForm) => {
      const { data: res } = await api.patch('/api/auth/profile', data);
      return res.user;
    },
    onSuccess: (updatedUser) => {
      updateUser(updatedUser);
      queryClient.invalidateQueries({ queryKey: ['user'] });
    },
  });

  const deleteAccountMutation = useMutation({
    mutationFn: async () => {
      await api.delete('/api/settings/account');
    },
    onSuccess: () => {
      navigate('/login');
    },
  });

  const handleGmailConnect = () => {
    window.location.href = '/api/gmail/connect';
  };

  const handleGmailDisconnect = async () => {
    setGmailLoading(true);
    try {
      await api.delete('/api/gmail/disconnect');
      setGmailStatus({ connected: false });
      refetchGmail();
    } catch (err) {
      console.error('Failed to disconnect Gmail', err);
    } finally {
      setGmailLoading(false);
    }
  };

  const handleScan = async () => {
    setGmailLoading(true);
    try {
      await api.post('/api/gmail/scan');
      queryClient.invalidateQueries({ queryKey: ['candidates'] });
    } catch (err) {
      console.error('Scan failed', err);
    } finally {
      setGmailLoading(false);
    }
  };

  const handleExportJSON = async () => {
    try {
      const { data } = await api.get('/api/settings/export');
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `trialguard-export-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Export failed', err);
    }
  };

  const handleExportCSV = async () => {
    try {
      const response = await api.get('/api/settings/export/csv', { responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([response.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `trialguard-subscriptions-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('CSV export failed', err);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-text-primary">Settings</h1>
        <p className="text-sm text-text-secondary mt-0.5">Manage your account and preferences</p>
      </div>

      {/* Profile Section */}
      <form
        onSubmit={handleSubmit((data) => updateProfileMutation.mutate(data))}
        className="bg-bg-surface border border-border rounded-lg p-6"
      >
        <h2 className="text-sm font-semibold text-text-primary mb-4 flex items-center gap-2">
          <User className="w-4 h-4" />
          Profile
        </h2>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-text-primary mb-1">Name</label>
            <input
              type="text"
              {...register('name')}
              className="w-full px-3 py-2 rounded-lg border border-border bg-bg-primary text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-accent/30"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-medium text-text-primary mb-1">
                <Globe className="w-3 h-3" /> Timezone
              </label>
              <select
                {...register('timezone')}
                className="w-full px-3 py-2 rounded-lg border border-border bg-bg-primary text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-accent/30"
              >
                {TIMEZONES.map((tz) => (
                  <option key={tz} value={tz}>{tz}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="flex items-center gap-1.5 text-xs font-medium text-text-primary mb-1">
                <DollarSign className="w-3 h-3" /> Currency
              </label>
              <select
                {...register('currency')}
                className="w-full px-3 py-2 rounded-lg border border-border bg-bg-primary text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-accent/30"
              >
                {CURRENCIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={!isDirty || isSubmitting}
            className="px-4 py-2 rounded-lg bg-accent text-white text-sm font-medium hover:bg-accent-hover transition-colors disabled:opacity-50"
          >
            {isSubmitting ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>

      {/* Gmail Connection */}
      <div className="bg-bg-surface border border-border rounded-lg p-6">
        <h2 className="text-sm font-semibold text-text-primary mb-4 flex items-center gap-2">
          <Mail className="w-4 h-4" />
          Gmail Connection
        </h2>

        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-text-primary">
              {gmailStatus?.connected ? 'Connected' : 'Not connected'}
            </p>
            <p className="text-xs text-text-secondary">
              {gmailStatus?.connected
                ? 'Scanning billing emails to detect subscriptions'
                : 'Connect Gmail to automatically find subscriptions'}
            </p>
          </div>
          {gmailStatus?.connected ? (
            <div className="flex items-center gap-2">
              <button
                onClick={handleScan}
                disabled={gmailLoading}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent text-white text-xs font-medium hover:bg-accent-hover transition-colors disabled:opacity-50"
              >
                <RefreshCw className={cn('w-3.5 h-3.5', gmailLoading && 'animate-spin')} />
                Scan
              </button>
              <button
                onClick={handleGmailDisconnect}
                disabled={gmailLoading}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-xs text-text-secondary hover:text-danger transition-colors disabled:opacity-50"
              >
                <Unlink className="w-3.5 h-3.5" />
                Disconnect
              </button>
            </div>
          ) : (
            <button
              onClick={handleGmailConnect}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent text-white text-xs font-medium hover:bg-accent-hover transition-colors"
            >
              <Link className="w-3.5 h-3.5" />
              Connect
            </button>
          )}
        </div>

        <div className="mt-4 p-3 rounded-lg bg-bg-secondary">
          <p className="text-xs text-text-secondary">
            <strong>Privacy:</strong> TrialGuard only reads billing-related emails (receipts, invoices, trials).
            We never read personal emails, modify messages, or share your data. 
            <a href="/privacy" className="text-accent hover:underline ml-1">Learn more</a>
          </p>
        </div>
      </div>

      {/* Notification Preferences */}
      <div className="bg-bg-surface border border-border rounded-lg p-6">
        <h2 className="text-sm font-semibold text-text-primary mb-4 flex items-center gap-2">
          <Bell className="w-4 h-4" />
          Notifications
        </h2>

        <div className="space-y-3">
          <label className="flex items-center gap-3">
            <input type="checkbox" defaultChecked className="rounded border-border text-accent focus:ring-accent/30" />
            <span className="text-sm text-text-primary">Email notifications</span>
          </label>
          <label className="flex items-center gap-3">
            <input type="checkbox" defaultChecked className="rounded border-border text-accent focus:ring-accent/30" />
            <span className="text-sm text-text-primary">In-app notifications</span>
          </label>
          <div>
            <p className="text-xs text-text-secondary mb-2">Remind me before:</p>
            <div className="flex gap-2">
              {[7, 3, 1].map((days) => (
                <label key={days} className="flex items-center gap-1.5">
                  <input type="checkbox" defaultChecked className="rounded border-border text-accent focus:ring-accent/30" />
                  <span className="text-xs text-text-primary">{days} day{days > 1 ? 's' : ''}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Export Data */}
      <div className="bg-bg-surface border border-border rounded-lg p-6">
        <h2 className="text-sm font-semibold text-text-primary mb-4 flex items-center gap-2">
          <Download className="w-4 h-4" />
          Export Data
        </h2>
        <p className="text-xs text-text-secondary mb-3">Download your subscription data</p>
        <div className="flex gap-2">
          <button
            onClick={handleExportJSON}
            className="px-4 py-2 rounded-lg border border-border text-sm text-text-primary hover:bg-bg-secondary transition-colors"
          >
            Export JSON
          </button>
          <button
            onClick={handleExportCSV}
            className="px-4 py-2 rounded-lg border border-border text-sm text-text-primary hover:bg-bg-secondary transition-colors"
          >
            Export CSV
          </button>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="bg-bg-surface border border-danger/30 rounded-lg p-6">
        <h2 className="text-sm font-semibold text-danger mb-4 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" />
          Danger Zone
        </h2>
        <p className="text-xs text-text-secondary mb-3">
          Permanently delete your account and all data. This action cannot be undone.
        </p>
        <button
          onClick={() => setShowDeleteConfirm(true)}
          className="px-4 py-2 rounded-lg bg-danger/10 text-danger text-sm font-medium hover:bg-danger/20 transition-colors"
        >
          Delete Account
        </button>
      </div>

      {/* Delete confirmation modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 p-4">
          <div className="bg-bg-surface border border-border rounded-lg w-full max-w-sm p-6">
            <h3 className="text-base font-semibold text-text-primary mb-2">Delete account?</h3>
            <p className="text-sm text-text-secondary mb-4">
              All subscriptions, reminders, proof files, and settings will be permanently deleted.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 py-2 rounded-lg border border-border text-sm text-text-primary hover:bg-bg-secondary transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => deleteAccountMutation.mutate()}
                disabled={deleteAccountMutation.isPending}
                className="flex-1 py-2 rounded-lg bg-danger text-white text-sm font-medium hover:bg-danger/80 transition-colors disabled:opacity-50"
              >
                {deleteAccountMutation.isPending ? 'Deleting...' : 'Delete Forever'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
