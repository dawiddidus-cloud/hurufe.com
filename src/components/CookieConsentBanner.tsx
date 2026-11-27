import React, { useState } from "react";
import { Shield, X } from "lucide-react";
import { useStore } from "../context/StoreContext";

export const CookieConsentBanner: React.FC = () => {
  const {
    consent,
    cookieModalOpen,
    setCookieModalOpen,
    saveConsent,
    setActiveLegalDoc,
  } = useStore();

  const [analytics, setAnalytics] = useState(consent.analytics);
  const [marketing, setMarketing] = useState(consent.marketing);

  const showBanner = !consent.decided && !cookieModalOpen;

  return (
    <>
      {/* Non-intrusive Bottom Banner */}
      {showBanner && (
        <div
          role="region"
          aria-label="Cookie and Privacy Consent"
          className="fixed bottom-4 inset-x-4 md:inset-x-auto md:end-6 md:max-w-lg z-40 bg-[#FFFDF9] border border-[#D4C8B8] p-5 text-[#1E1A17] shadow-[0_18px_40px_-15px_rgba(30,26,23,0.22)]"
        >
          <div className="flex items-start gap-3">
            <Shield className="h-4 w-4 text-[#5B1F26] shrink-0 mt-1" />
            <div className="space-y-3 text-xs leading-relaxed">
              <p className="text-[#423C35]">
                HURUFÉ uses strictly necessary storage for your shopping bag and language preference. Optional analytics remain disabled unless you consent.{" "}
                <button
                  type="button"
                  onClick={() => setActiveLegalDoc("cookies")}
                  className="text-[#5B1F26] font-medium underline"
                >
                  Cookie Policy
                </button>
              </p>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => saveConsent(false, false)}
                  className="border border-[#C7B9A6] bg-[#FAF7F2] px-3.5 py-2 text-[11px] uppercase tracking-[0.15em] text-[#1E1A17] hover:border-[#5B1F26]"
                >
                  Reject Non-Essential
                </button>
                <button
                  type="button"
                  onClick={() => setCookieModalOpen(true)}
                  className="border border-[#C7B9A6] bg-[#FAF7F2] px-3.5 py-2 text-[11px] uppercase tracking-[0.15em] text-[#1E1A17] hover:border-[#5B1F26]"
                >
                  Customize
                </button>
                <button
                  type="button"
                  onClick={() => saveConsent(true, true)}
                  className="bg-[#5B1F26] px-4 py-2 text-[11px] uppercase tracking-[0.15em] font-medium text-[#FAF7F2] hover:bg-[#421419]"
                >
                  Accept All
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Granular Preferences Modal */}
      {cookieModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#1E1A17]/45 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Cookie Preferences"
        >
          <div className="w-full max-w-lg bg-[#FAF7F2] border border-[#D8CEBE] p-6 sm:p-8 text-[#1E1A17] space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E0D7C9] pb-4">
              <h2 className="font-serif text-2xl">Privacy & Cookie Preferences</h2>
              <button
                type="button"
                onClick={() => setCookieModalOpen(false)}
                className="text-[#5F574F] hover:text-[#1E1A17]"
                aria-label="Close preferences"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 text-sm">
              <div className="flex items-start justify-between gap-4 border border-[#E0D7C9] bg-[#FFFDF9] p-4">
                <div>
                  <div className="font-medium text-[#1E1A17]">Strictly Necessary</div>
                  <p className="text-xs text-[#5F574F] mt-1">
                    Required for shopping bag persistence, security headers, and consent choices.
                  </p>
                </div>
                <span className="text-[11px] uppercase tracking-[0.15em] text-[#5B1F26] font-medium">
                  Always On
                </span>
              </div>

              <label className="flex items-start justify-between gap-4 border border-[#E0D7C9] bg-[#FFFDF9] p-4 cursor-pointer">
                <div>
                  <div className="font-medium text-[#1E1A17]">Atelier Performance Analytics</div>
                  <p className="text-xs text-[#5F574F] mt-1">
                    Helps measure page speed and typography legibility without personal profiling.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={analytics}
                  onChange={(e) => setAnalytics(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-[#5B1F26]"
                />
              </label>

              <label className="flex items-start justify-between gap-4 border border-[#E0D7C9] bg-[#FFFDF9] p-4 cursor-pointer">
                <div>
                  <div className="font-medium text-[#1E1A17]">Editorial & Campaign Preferences</div>
                  <p className="text-xs text-[#5F574F] mt-1">
                    Optional campaign attribution for seasonal HURUFÉ releases.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={marketing}
                  onChange={(e) => setMarketing(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-[#5B1F26]"
                />
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => saveConsent(false, false)}
                className="border border-[#C7B9A6] bg-[#FFFDF9] px-4 py-2.5 text-xs uppercase tracking-[0.16em] text-[#1E1A17]"
              >
                Reject Optional
              </button>
              <button
                type="button"
                onClick={() => saveConsent(analytics, marketing)}
                className="bg-[#5B1F26] text-[#FAF7F2] px-5 py-2.5 text-xs uppercase tracking-[0.16em] font-medium hover:bg-[#421419]"
              >
                Save Preferences
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
