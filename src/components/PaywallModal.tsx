import React from 'react';
import { X, Check, Crown, RefreshCw } from 'lucide-react';
import { SUBSCRIPTION_PLANS, TRIAL_COPY } from '../billing/plans';
import type { SubscriptionState } from '../billing/useSubscription';

interface PaywallModalProps {
  isOpen: boolean;
  onClose: () => void;
  sub: SubscriptionState;
  /**
   * Hard-gate mode: rendered as the app's subscription screen with no
   * way to dismiss it (used when the Android app has no active
   * subscription). Hides the close button.
   */
  blocking?: boolean;
}

function formatPrice(
  sub: SubscriptionState,
  itemId: string,
  fallback: string,
): string {
  const detail = sub.details[itemId];
  if (detail?.price) {
    try {
      return new Intl.NumberFormat(undefined, {
        style: 'currency',
        currency: detail.price.currency,
      }).format(Number(detail.price.value));
    } catch {
      return fallback;
    }
  }
  return fallback;
}

/**
 * NOESIS Premium paywall (ported from the EqualiF.I. Planner).
 *
 * Inside the Google Play app this drives Play Billing through the
 * Digital Goods API. On the open web it explains the subscription and
 * points to the Android app; the web app itself stays ungated.
 *
 * Offer: 7-day free trial, then $15.99/month. The trial is an
 * introductory offer configured in Play Console, not code.
 */
export const PaywallModal: React.FC<PaywallModalProps> = ({
  isOpen,
  onClose,
  sub,
  blocking,
}) => {
  if (!isOpen) return null;

  const inPlay = sub.status === 'free' || sub.status === 'premium';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm">
      <div className="relative w-full max-w-lg bg-[#0c0e17] border border-cyan-500/30 rounded-xl shadow-2xl overflow-hidden text-slate-200 max-h-[92vh] overflow-y-auto">
        <div className="bg-gradient-to-r from-cyan-600 to-violet-600 px-6 py-5 text-white relative">
          {!blocking && (
            <button
              type="button"
              onClick={onClose}
              className="absolute top-4 right-4 text-white/80 hover:text-white cursor-pointer"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          )}
          <div className="flex items-center gap-2">
            <Crown className="w-6 h-6" />
            <h2 className="text-xl font-bold font-mono tracking-wide uppercase">
              NOESIS Premium
            </h2>
          </div>
          <p className="text-sm text-white/85 mt-1">
            {blocking
              ? 'NOESIS requires an active subscription in the Android app. Start your free trial to continue.'
              : 'Unlock the full exploration engine — six visual modes, generative soundscapes, and your session history.'}
          </p>
          <p className="text-sm font-bold text-white mt-2 font-mono">{TRIAL_COPY}</p>
        </div>

        <div className="px-6 py-5 space-y-4">
          {sub.status === 'premium' ? (
            <div className="flex items-start gap-3 bg-emerald-950/40 border border-emerald-500/30 rounded-xl p-4">
              <Check className="w-5 h-5 text-emerald-400 mt-0.5" />
              <div>
                <p className="font-bold text-emerald-200">You&apos;re Premium.</p>
                <p className="text-sm text-emerald-200/80">
                  Your Google Play subscription is active. Manage or cancel it
                  anytime in Google Play &gt; Subscriptions.
                </p>
              </div>
            </div>
          ) : (
            <>
              <div className="grid gap-3">
                {SUBSCRIPTION_PLANS.map((plan) => (
                  <div
                    key={plan.itemId}
                    className="border border-slate-800 rounded-xl p-4 flex flex-col gap-2 hover:border-cyan-500/60 transition-colors bg-[#121624]"
                  >
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-500 font-mono">
                      {plan.name}
                    </div>
                    <div className="text-2xl font-bold text-white font-mono">
                      {formatPrice(sub, plan.itemId, plan.fallbackPrice)}
                      <span className="text-sm font-semibold text-slate-400">
                        {plan.periodLabel}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 flex-1">{plan.blurb}</p>
                    <button
                      type="button"
                      disabled={!inPlay || sub.purchasingItemId !== null}
                      onClick={() => void sub.purchase(plan.itemId)}
                      className="mt-1 w-full py-2.5 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black text-sm font-bold font-mono uppercase tracking-wider disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-cyan-950/50 cursor-pointer"
                    >
                      {sub.purchasingItemId === plan.itemId
                        ? 'Opening Google Play…'
                        : inPlay
                          ? 'Start 7-day free trial'
                          : 'Available in the Android app'}
                    </button>
                  </div>
                ))}
              </div>

              {!inPlay && (
                <p className="text-xs text-slate-400 bg-[#121624] border border-slate-800 rounded-lg p-3">
                  Subscriptions are sold through Google Play inside the
                  NOESIS Android app. This web version stays open so you can
                  explore the engine first.
                </p>
              )}

              <button
                type="button"
                onClick={() => void sub.refresh()}
                className="inline-flex items-center gap-1.5 text-xs font-semibold font-mono text-cyan-400 hover:text-cyan-300 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Restore purchase
              </button>

              {sub.error && (
                <p className="text-xs text-red-400">{sub.error}</p>
              )}

              <p className="text-[11px] leading-relaxed text-slate-500">
                {TRIAL_COPY}. Auto-renews until cancelled. Payment is charged
                to your Google Play account; manage or cancel anytime in
                Google Play subscriptions. NOESIS is an experimental
                perception and relaxation tool, not a medical device.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
