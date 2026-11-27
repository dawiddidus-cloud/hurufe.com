import React, { useEffect } from "react";
import { Printer, X } from "lucide-react";
import { useStore } from "../context/StoreContext";
import { buildLegalDocuments } from "../legal/legalDocuments";

export const LegalModal: React.FC = () => {
  const { activeLegalDoc, setActiveLegalDoc, serverConfig } = useStore();

  useEffect(() => {
    if (!activeLegalDoc) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveLegalDoc(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeLegalDoc, setActiveLegalDoc]);

  if (!activeLegalDoc) return null;

  const docs = buildLegalDocuments(
    serverConfig?.legal ?? {
      entityName: "HURUFÉ Fine Jewelry Atelier",
      crNumber: "Commercial Registration Pending Issuance",
      vatNumber: "VAT Registration Pending Issuance",
      address: "Olaya District, Riyadh, Kingdom of Saudi Arabia",
      supportEmail: "concierge@hurufe.com",
    }
  );

  const doc = docs[activeLegalDoc];

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1E1A17]/50 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={doc.title}
      onClick={() => setActiveLegalDoc(null)}
    >
      <div
        className="w-full max-w-2xl max-h-[85vh] overflow-y-auto bg-[#FAF7F2] text-[#1E1A17] border border-[#D8CEBE] p-7 sm:p-10 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#DFD5C5] pb-4 mb-6">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#85663E] font-medium">
              HURUFÉ Legal & Compliance · Effective {doc.effectiveDate}
            </p>
            <h2 className="font-serif text-3xl text-[#1E1A17] mt-1">{doc.title}</h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="grid h-9 w-9 place-items-center border border-[#D8CEBE] bg-[#FFFDF9] text-[#5F574F] hover:text-[#5B1F26]"
              aria-label="Print policy"
            >
              <Printer className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setActiveLegalDoc(null)}
              className="grid h-9 w-9 place-items-center border border-[#D8CEBE] bg-[#FFFDF9] text-[#5F574F] hover:text-[#5B1F26]"
              aria-label="Close legal dialog"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="space-y-6 text-sm leading-relaxed text-[#423C35]">
          {doc.sections.map((sec) => (
            <section key={sec.heading} className="space-y-2">
              <h3 className="font-serif text-xl text-[#1E1A17]">{sec.heading}</h3>
              {sec.paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </section>
          ))}
        </div>
      </div>
    </div>
  );
};
