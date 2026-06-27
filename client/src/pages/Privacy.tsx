import { Shield, Mail, Eye, Trash2, Download, Check } from 'lucide-react';

export function Privacy() {
  return (
    <div className="min-h-screen bg-bg-primary py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-accent mb-4">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-semibold text-text-primary">Privacy Policy</h1>
          <p className="text-sm text-text-secondary mt-1">How TrialGuard protects your data</p>
        </div>

        <div className="space-y-6">
          <section className="bg-bg-surface border border-border rounded-lg p-6">
            <h2 className="text-base font-semibold text-text-primary mb-3">Our Commitment</h2>
            <p className="text-sm text-text-secondary leading-relaxed">
              TrialGuard is built with privacy as a core principle. We never sell your data, 
              never share your email contents, and never require access to your bank accounts. 
              Your subscription data belongs to you.
            </p>
          </section>

          <section className="bg-bg-surface border border-border rounded-lg p-6">
            <h2 className="text-base font-semibold text-text-primary mb-3">Data We Collect</h2>
            <ul className="space-y-3">
              <li className="flex items-start gap-3 text-sm text-text-secondary">
                <Check className="w-4 h-4 text-sage mt-0.5 flex-shrink-0" />
                <span><strong>Account info:</strong> Name, email, and password (if using email sign-up)</span>
              </li>
              <li className="flex items-start gap-3 text-sm text-text-secondary">
                <Check className="w-4 h-4 text-sage mt-0.5 flex-shrink-0" />
                <span><strong>Subscriptions:</strong> Services you add or confirm from Gmail scans</span>
              </li>
              <li className="flex items-start gap-3 text-sm text-text-secondary">
                <Check className="w-4 h-4 text-sage mt-0.5 flex-shrink-0" />
                <span><strong>Uploaded files:</strong> Screenshots or PDFs you explicitly upload as proof</span>
              </li>
            </ul>
          </section>

          <section className="bg-bg-surface border border-border rounded-lg p-6">
            <h2 className="text-base font-semibold text-text-primary mb-3">Gmail Data</h2>
            <p className="text-sm text-text-secondary leading-relaxed mb-3">
              If you connect Gmail, we only request read-only access. We:
            </p>
            <ul className="space-y-2">
              <li className="flex items-start gap-3 text-sm text-text-secondary">
                <Check className="w-4 h-4 text-sage mt-0.5 flex-shrink-0" />
                <span>Scan only billing-related emails (receipts, invoices, trials)</span>
              </li>
              <li className="flex items-start gap-3 text-sm text-text-secondary">
                <Check className="w-4 h-4 text-sage mt-0.5 flex-shrink-0" />
                <span>Never read personal emails</span>
              </li>
              <li className="flex items-start gap-3 text-sm text-text-secondary">
                <Check className="w-4 h-4 text-sage mt-0.5 flex-shrink-0" />
                <span>Never modify or delete emails</span>
              </li>
              <li className="flex items-start gap-3 text-sm text-text-secondary">
                <Check className="w-4 h-4 text-sage mt-0.5 flex-shrink-0" />
                <span>Never share email data with third parties</span>
              </li>
              <li className="flex items-start gap-3 text-sm text-text-secondary">
                <Check className="w-4 h-4 text-sage mt-0.5 flex-shrink-0" />
                <span>Allow you to disconnect Gmail anytime — all associated data is removed</span>
              </li>
            </ul>
          </section>

          <section className="bg-bg-surface border border-border rounded-lg p-6">
            <h2 className="text-base font-semibold text-text-primary mb-3">Your Rights</h2>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Download className="w-4 h-4 text-info mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-text-primary">Export Your Data</p>
                  <p className="text-xs text-text-secondary">Download all your data as JSON or CSV from Settings at any time.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Trash2 className="w-4 h-4 text-danger mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-text-primary">Delete Your Account</p>
                  <p className="text-xs text-text-secondary">Permanently delete your account and all associated data from Settings.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Eye className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-text-primary">No Tracking</p>
                  <p className="text-xs text-text-secondary">We do not use analytics trackers, fingerprinting, or sell your data.</p>
                </div>
              </div>
            </div>
          </section>

          <section className="bg-bg-surface border border-border rounded-lg p-6">
            <h2 className="text-base font-semibold text-text-primary mb-3">Contact</h2>
            <p className="text-sm text-text-secondary">
              Questions about privacy? Email us at{' '}
              <a href="mailto:krishnananantha754@gmail.com" className="text-accent hover:underline">
                krishnananantha754@gmail.com
              </a>
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
