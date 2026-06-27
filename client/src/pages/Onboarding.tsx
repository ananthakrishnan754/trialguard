import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Mail, Check, ArrowRight, ArrowLeft, Globe, DollarSign } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';

const CURRENCIES = ['USD', 'EUR', 'GBP', 'INR', 'CAD', 'AUD', 'JPY', 'BRL'];
const TIMEZONES = Intl.supportedValuesOf?.('timeZone') || [
  'UTC', 'America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles',
  'Europe/London', 'Europe/Paris', 'Asia/Tokyo', 'Asia/Kolkata', 'Australia/Sydney',
];

export function Onboarding() {
  const [step, setStep] = useState(1);
  const [currency, setCurrency] = useState('USD');
  const [timezone, setTimezone] = useState(Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC');
  const [saving, setSaving] = useState(false);
  const { updateUser } = useAuth();
  const navigate = useNavigate();

  const savePreferences = async () => {
    setSaving(true);
    try {
      const { data } = await api.patch('/api/auth/profile', { currency, timezone });
      updateUser(data.user);
    } catch (err) {
      console.error('Failed to save preferences', err);
    } finally {
      setSaving(false);
    }
  };

  const handleGmailConnect = () => {
    window.location.href = '/api/gmail/connect';
  };

  const handleFinish = async () => {
    await savePreferences();
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-bg-primary flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {/* Progress */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`w-2.5 h-2.5 rounded-full transition-colors ${
                s <= step ? 'bg-accent' : 'bg-border'
              }`}
            />
          ))}
        </div>

        {step === 1 && (
          <div className="bg-bg-surface border border-border rounded-lg p-8">
            <div className="text-center mb-6">
              <h1 className="text-xl font-semibold text-text-primary">Welcome to TrialGuard</h1>
              <p className="text-sm text-text-secondary mt-1">Set your preferences to get started</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-text-primary mb-2">
                  <DollarSign className="w-4 h-4" />
                  Currency
                </label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg border border-border bg-bg-primary text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-accent/30"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-text-primary mb-2">
                  <Globe className="w-4 h-4" />
                  Timezone
                </label>
                <select
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg border border-border bg-bg-primary text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-accent/30"
                >
                  {TIMEZONES.map((tz) => (
                    <option key={tz} value={tz}>{tz}</option>
                  ))}
                </select>
              </div>
            </div>

            <button
              onClick={() => { savePreferences(); setStep(2); }}
              className="w-full mt-6 py-2.5 rounded-lg bg-accent text-white text-sm font-medium hover:bg-accent-hover transition-colors flex items-center justify-center gap-2"
            >
              Continue <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="bg-bg-surface border border-border rounded-lg p-8">
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-accent/10 mb-4">
                <Mail className="w-6 h-6 text-accent" />
              </div>
              <h1 className="text-xl font-semibold text-text-primary">Connect Gmail (Optional)</h1>
              <p className="text-sm text-text-secondary mt-1">We'll scan billing emails to find your subscriptions</p>
            </div>

            <div className="bg-bg-secondary rounded-lg p-4 mb-6 space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <Check className="w-4 h-4 text-sage mt-0.5 flex-shrink-0" />
                <span className="text-text-secondary">Read-only access — we never modify or delete emails</span>
              </div>
              <div className="flex items-start gap-3">
                <Check className="w-4 h-4 text-sage mt-0.5 flex-shrink-0" />
                <span className="text-text-secondary">We only search billing-related emails (receipts, invoices, trials)</span>
              </div>
              <div className="flex items-start gap-3">
                <Check className="w-4 h-4 text-sage mt-0.5 flex-shrink-0" />
                <span className="text-text-secondary">No bank data, no passwords, no personal emails read</span>
              </div>
              <div className="flex items-start gap-3">
                <Check className="w-4 h-4 text-sage mt-0.5 flex-shrink-0" />
                <span className="text-text-secondary">You can disconnect anytime — all data stays yours</span>
              </div>
            </div>

            <div className="space-y-3">
              <button
                onClick={handleGmailConnect}
                className="w-full py-2.5 rounded-lg bg-accent text-white text-sm font-medium hover:bg-accent-hover transition-colors"
              >
                Connect Gmail
              </button>
              <button
                onClick={() => setStep(3)}
                className="w-full py-2.5 rounded-lg border border-border text-text-primary text-sm font-medium hover:bg-bg-secondary transition-colors"
              >
                Skip for now
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="bg-bg-surface border border-border rounded-lg p-8 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-sage/10 mb-4">
              <Check className="w-8 h-8 text-sage" />
            </div>
            <h1 className="text-xl font-semibold text-text-primary mb-2">You're all set!</h1>
            <p className="text-sm text-text-secondary mb-6">
              Your dashboard is ready. Start tracking subscriptions and never miss a cancellation deadline.
            </p>
            <button
              onClick={handleFinish}
              disabled={saving}
              className="w-full py-2.5 rounded-lg bg-accent text-white text-sm font-medium hover:bg-accent-hover transition-colors disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Go to Dashboard'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
