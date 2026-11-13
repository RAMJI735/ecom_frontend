"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { settingsService } from "../../../service/settings/settingsService";

const FALLBACK_TERMS = `# Terms & Conditions

**Last Updated:** November 2026  
**Platform:** Voltline Electrical E-Commerce & On-Site Technician Network

Welcome to **Voltline**. These Terms and Conditions ("Terms") govern your use of the Voltline mobile application, website, and services. By browsing our catalog, booking an installation service, or placing an order, you agree to be bound by these Terms.

---

### 1. General & Account Eligibility
* You must be at least 18 years old or possess legal business authority (e.g. licensed electrical contractor, commercial builder, or registered trade firm) to place orders.
* You are responsible for maintaining the confidentiality of your account credentials, job site delivery addresses, and GSTIN identification.

---

### 2. Products, Certifications & Quality Assurance
* **100% Genuine ISI Mark:** All electrical goods, including wires, heavy-duty armored cables, circuit breakers (MCBs/MCCBs), switchgears, and conduits, are brand new, genuine, and sourced directly from certified manufacturers and authorized brand distributors.
* Product specifications, dimensions, amperages, and voltage ratings are provided based on manufacturer datasheets. Customers are advised to verify site load requirements before placing orders.

---

### 3. Pricing, GST & Billing
* **GST Pricing Transparency:** Prices may be configured as either **GST Inclusive** (tax included in unit price) or **GST Exclusive** (tax calculated and added separately at checkout) according to store financial policy.
* **Official Tax Invoice:** Every completed order generates a full GST-compliant Tax Invoice displaying our official GSTIN, product HSN/SAC codes, and itemized breakdown of CGST, SGST, or IGST.
* Contractors and B2B buyers must provide a valid GSTIN at checkout or in their profile to claim input tax credits.

---

### 4. Site Delivery & Logistics
* **On-Site Dispatch:** Voltline provides direct dispatch to residential premises, commercial job sites, and industrial construction yards.
* **Delivery Fees:** When enabled by store administration, delivery fees apply to orders below the free delivery minimum threshold. Free delivery applies automatically once the minimum order price is reached.
* **Customer Site Unloading:** The buyer or designated site supervisor must ensure safe vehicular access for delivery vehicles and inspect material packages for seal tampering before signing the delivery proof.

---

### 5. Electrical Installation & Technician Services
* **Certified Technicians:** Technician services are performed by vetted, trade-certified electrical professionals.
* **Safe Working Environment:** Customers must ensure mains power can be isolated at the distribution board during wiring or high-voltage work.
* **Scope of Work:** Any additional concealed conduit drilling, structural alterations, or extra cable meters discovered beyond original booking parameters will be quoted and billed as supplemental work.

---

### 6. Returns, Replacements & Cancellations
* **Return Period:** Eligible unopened electrical accessories and standard devices in original factory packaging may be returned within 7 days of delivery.
* **Non-Returnable Items:** Custom-cut cables/wires (measured by the meter), custom switchboard assemblies, chemical joint kits, and materials damaged by incorrect external voltage surges or third-party tampering are strictly non-returnable.
* **Cancellations:** Orders may be cancelled prior to dispatch without penalty. Once a dispatch vehicle is en route or technicians are mobilized, a standard logistics fee may be retained.

---

### 7. Warranty & Manufacturer Support
* Warranty claims on electrical appliances, inverters, and switchgears are backed by original equipment manufacturers (OEM).
* Keep your Voltline GST invoice as official proof of purchase for all warranty claims at authorized service centers.

---

### 8. Limitation of Liability & Safety Disclaimer
* Voltline is not liable for secondary damages, electrical fires, equipment burnouts, or power failures resulting from faulty existing premises wiring, improper contractor handling, lightning surges, or bypass of safety earthing standards.

---

### 9. Governing Law & Dispute Jurisdiction
* These Terms are governed by the laws of India. Any legal dispute or claim arising shall be subject to the exclusive jurisdiction of the competent courts in Kolkata, West Bengal.

---

### 10. Contact Us
For questions regarding these Terms or wholesale contractor agreements:
* **Support Email:** support@voltline.in
* **Hotline:** +91 98765 43210
* **Headquarters:** Sector V, Salt Lake, Kolkata, West Bengal - 700091`;

export default function TermsPage() {
  const [terms, setTerms] = useState(null);
  const [storeInfo, setStoreInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchTerms() {
      try {
        setLoading(true);
        const data = await settingsService.get();
        if (data) {
          setStoreInfo(data);
          if (data.termsAndConditions && data.termsAndConditions.content) {
            setTerms(data.termsAndConditions);
          }
        }
      } catch (err) {
        console.warn("Using offline fallback terms:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchTerms();
  }, []);

  const contentText = terms?.content || FALLBACK_TERMS;
  const titleText = terms?.title || "Terms & Conditions";

  return (
    <div className="min-h-screen bg-base-200/40 text-base-content flex flex-col justify-between">
      {/* Top Header Bar */}
      <header className="bg-base-100 border-b border-base-300 sticky top-0 z-30 shadow-xs">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2 font-bold text-lg text-primary tracking-tight">
              <span className="w-8 h-8 rounded-lg bg-primary text-primary-content flex items-center justify-center font-black">
                ⚡
              </span>
              <span>{storeInfo?.storeName || "VOLTLINE"}</span>
            </Link>
            <span className="hidden sm:inline-block badge badge-sm badge-ghost text-xs">
              Legal Compliance
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/privacy" className="text-xs font-semibold text-base-content/70 hover:text-primary transition">
              Privacy Policy →
            </Link>
            <button
              type="button"
              onClick={() => window.print()}
              className="btn btn-xs sm:btn-sm btn-ghost gap-1.5 border border-base-300"
            >
              <span>🖨️</span> Print / Save PDF
            </button>
          </div>
        </div>
      </header>

      {/* Main Document Body */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10 flex-1 w-full">
        <div className="card bg-base-100 border border-base-300 shadow-sm p-6 sm:p-10 space-y-8">
          {/* Header Banner */}
          <div className="border-b border-base-200 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="badge badge-primary font-bold text-xs uppercase">Contractor & Consumer Terms</span>
                <span className="text-xs text-base-content/50">Official Document</span>
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight text-base-content">
                {titleText}
              </h1>
              <p className="text-sm text-base-content/70 mt-1">
                Governing platform use, material dispatches, warranty guidelines, and certified electrician installations.
              </p>
            </div>

            <div className="text-right shrink-0">
              <span className="text-xs text-base-content/60 block font-mono">
                Jurisdiction: India
              </span>
              <span className="text-xs text-base-content/60 block font-mono">
                GSTIN: {storeInfo?.gstin || "19AAACV1234F1Z5"}
              </span>
            </div>
          </div>

          {/* Render Sections */}
          <div className="prose prose-sm sm:prose max-w-none text-base-content/90 space-y-6 leading-relaxed">
            {contentText.split("\n\n").map((block, idx) => {
              const trimmed = block.trim();
              if (!trimmed) return null;
              if (trimmed.startsWith("# ")) return null;

              if (trimmed.startsWith("### ")) {
                return (
                  <h3
                    key={idx}
                    className="text-lg font-bold text-base-content pt-4 border-t border-base-200 flex items-center gap-2"
                  >
                    <span>⚡</span> {trimmed.replace("### ", "")}
                  </h3>
                );
              }

              if (trimmed.startsWith("---")) {
                return <hr key={idx} className="border-base-200 my-4" />;
              }

              if (trimmed.startsWith("* ") || trimmed.startsWith("- ")) {
                const items = trimmed.split("\n");
                return (
                  <ul key={idx} className="list-disc list-inside space-y-1.5 pl-2 text-sm text-base-content/85">
                    {items.map((item, itemIdx) => (
                      <li key={itemIdx} className="leading-relaxed">
                        {item.replace(/^[\*\-]\s+/, "")}
                      </li>
                    ))}
                  </ul>
                );
              }

              return (
                <p key={idx} className="text-sm text-base-content/80 leading-relaxed">
                  {trimmed}
                </p>
              );
            })}
          </div>

          {/* Official Sign-off Box */}
          <div className="p-5 rounded-2xl bg-base-200/60 border border-base-300 mt-8 space-y-3">
            <h4 className="font-bold text-sm text-base-content flex items-center gap-2">
              <span>🏢</span> Operating Business Entity & Contact
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-base-content/80">
              <div>
                <span className="font-semibold block text-base-content">
                  {storeInfo?.storeName || "VOLTLINE STORE"}
                </span>
                <span className="block">{storeInfo?.officeAddress || "Sector V, Salt Lake"}</span>
                <span className="block">
                  {storeInfo?.city || "Kolkata"}, {storeInfo?.state || "West Bengal"} - {storeInfo?.pincode || "700091"}
                </span>
              </div>
              <div className="space-y-1">
                <span className="block">
                  <strong>Support Email:</strong>{" "}
                  <a href={`mailto:${storeInfo?.supportEmail || "support@voltline.in"}`} className="text-primary hover:underline">
                    {storeInfo?.supportEmail || "support@voltline.in"}
                  </a>
                </span>
                <span className="block">
                  <strong>Support Hotline:</strong> {storeInfo?.supportPhone || "+91 98765 43210"}
                </span>
                <span className="block">
                  <strong>Official GSTIN:</strong> {storeInfo?.gstin || "19AAACV1234F1Z5"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-base-100 border-t border-base-300 py-6 text-center text-xs text-base-content/60">
        <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <span>
            © {new Date().getFullYear()} {storeInfo?.storeName || "Voltline"}. All rights reserved.
          </span>
          <div className="flex items-center gap-4">
            <Link href="/terms" className="text-primary font-semibold hover:underline">
              Terms & Conditions
            </Link>
            <Link href="/privacy" className="hover:underline">
              Privacy Policy
            </Link>
            <Link href="/auth" className="hover:underline">
              Sign In
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

