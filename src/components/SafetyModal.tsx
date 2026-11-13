import React from 'react';
import { AlertTriangle, ShieldCheck, Eye, Activity, X } from 'lucide-react';

interface SafetyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAcknowledge?: () => void;
  isFirstTime?: boolean;
}

export const SafetyModal: React.FC<SafetyModalProps> = ({
  isOpen,
  onClose,
  onAcknowledge,
  isFirstTime = false,
}) => {
  if (!isOpen) return null;

  const handleAccept = () => {
    if (onAcknowledge) onAcknowledge();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl bg-[#0c0e17] border border-cyan-500/30 rounded-xl shadow-2xl p-6 sm:p-8 text-slate-200">
        {!isFirstTime && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-lg transition-colors"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        <div className="flex items-center gap-3 mb-5 border-b border-slate-800 pb-4">
          <div className="p-2.5 rounded-lg bg-cyan-950/60 border border-cyan-500/40 text-cyan-400">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-semibold tracking-wide text-white uppercase font-mono">
              Research Safety & Protocol Notice
            </h2>
            <p className="text-xs text-slate-400">
              NOESIS Visual Consciousness Exploration Engine — Ethics & Safety Protocol
            </p>
          </div>
        </div>

        <div className="space-y-4 text-sm leading-relaxed text-slate-300 max-h-[60vh] overflow-y-auto pr-2">
          <div className="p-3.5 rounded-lg bg-amber-950/30 border border-amber-500/30 text-amber-200/90 flex gap-3 text-xs leading-5">
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-amber-300 uppercase font-mono block mb-1">
                Important Photosensitivity & Neurological Precaution
              </strong>
              This experimental application generates moving geometric, harmonic, and luminous visual patterns.
              Individuals with a history of photosensitive epilepsy, light-triggered migraines, or acute vertigo
              should avoid provocative modes and consult a medical professional before engaging.
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex gap-3">
              <Eye className="w-5 h-5 text-cyan-400 shrink-0 mt-1" />
              <div>
                <h4 className="font-semibold text-white text-sm">Experimental Perception & Relaxation Tool</h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  NOESIS is designed for self-directed visual contemplation, perceptual psychology exploration, and
                  relaxation. It is <em>not a medical device or diagnostic treatment</em> and does not claim to induce
                  clinical altered states or substitute for mental healthcare.
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <Activity className="w-5 h-5 text-purple-400 shrink-0 mt-1" />
              <div>
                <h4 className="font-semibold text-white text-sm">Subjective Variability & Self-Regulation</h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Subjective perceptual experiences vary widely across individuals. If at any time you feel visual
                  strain, lightheadedness, or discomfort, immediately press the <strong>BLACKOUT</strong> button,
                  press the <strong>Spacebar</strong> to pause, or close the browser window.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-[#121624] p-3.5 rounded-lg border border-slate-800 text-xs text-slate-300 space-y-1.5 font-mono">
            <div className="text-cyan-300 font-semibold uppercase tracking-wider mb-1">Built-in Safety Safeguards:</div>
            <p>✓ Zero high-contrast alternating flicker or stroboscopic transitions (&gt; 2 Hz prevented).</p>
            <p>✓ Automatic pause when the browser tab loses focus or is minimized.</p>
            <p>✓ Instant emergency blackout hotkey (Esc or Spacebar).</p>
            <p>✓ Reduced-motion mode available at all times to constrain velocities and contrast.</p>
            <p>✓ Low-motion and gentle contrast initialized by default.</p>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="text-xs text-slate-500 font-mono">
            Protocol: PERCEPT-2026-NSS // Rev. 4
          </span>
          <button
            onClick={handleAccept}
            className="w-full sm:w-auto px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-semibold text-sm rounded-lg transition-all shadow-lg shadow-cyan-950/50 uppercase tracking-wider font-mono cursor-pointer"
          >
            {isFirstTime ? 'I Understand & Agree — Enter NOESIS' : 'Close Notice'}
          </button>
        </div>
      </div>
    </div>
  );
};
