"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { settingsService } from "../../../service/settings/settingsService";

const FALLBACK_PRIVACY = `# Privacy Policy

**Last Updated:** November 2026  
**Platform:** Voltline Electrical E-Commerce & On-Site Technician Network

At **Voltline**, we respect your privacy and are committed to protecting your personal, contractor, and transaction details. This Privacy Policy outlines our data collection, usage, and protection practices.

---

### 1. Information We Collect
We collect only the information necessary to fulfill your orders, ensure job site deliveries, and dispatch certified electricians:
* **Identity & Contact Details:** Full name, phone number, email address, and contractor business/firm name.
* **Delivery & Job Site Information:** Street address, landmark, city, state, postal code, and optional GPS coordinates for accurate dispatch.
* **Tax Identification:** GSTIN (Goods and Services Tax Identification Number) for issuing tax invoices.
* **Service Notes:** Site access notes, specific delivery instructions, and installation photos uploaded for service scoping.
* **Device & Usage Data:** IP address, operating system, app logs, and session activity to ensure platform security and optimize checkout performance.

---

### 2. How We Use Your Information
* **Order Fulfillment & Logistics:** Delivering electrical supplies and wiring materials directly to your site or warehouse.
* **Technician Allocation:** Sharing relevant site address and task requirements with the assigned technician.
* **Tax Invoicing:** Generating government-compliant GST tax invoices with HSN/SAC breakdowns.
* **Real-time Communication:** Sending SMS, WhatsApp, and email alerts regarding dispatch tracking, invoice download links, and order status updates.
* **Customer Support:** Resolving material inquiries, warranty claims, and contractor trade rate requests.

---

### 3. Payment Processing & Financial Security
* **Zero Card Storage:** Voltline **never** stores your debit/credit card numbers, CVVs, net banking credentials, or UPI PINs on our servers.
* **PCI-DSS Compliance:** All digital transactions are routed through certified, bank-grade encrypted payment gateways utilizing end-to-end TLS 1.3 encryption.
* **Cash On Delivery (COD):** For COD orders, payment is collected directly by our logistics personnel at the job site.

---

### 4. Data Sharing & Third Parties
We do not sell, rent, or trade your personal information. Data is only shared with:
* **Logistics Partners:** Trusted freight and parcel carriers strictly for delivery execution.
* **Field Technicians:** Assigned service contractors to contact you and locate the job site.
* **Legal Compliance:** Statutory and law enforcement authorities when required under Indian legal regulations or tax audits.

---

### 5. Cookies & Local Storage
* Our web platform uses essential session cookies to keep you signed in and maintain your active cart.
* Our mobile app uses secure device storage (AsyncStorage) to cache authentication tokens and offline cart items. You can clear local app data at any time via device settings.

---

### 6. Data Security Measures
* We implement industry-standard administrative, technical, and physical safeguards including SSL/TLS encrypted traffic, bcrypt password hashing, and role-based database access controls.

---

### 7. Your Rights & Control
* **Access & Update:** You can review and edit your profile details, GSTIN, and saved site addresses directly in the app.
* **Account Deletion:** You may request complete deletion of your account and personal data by contacting our privacy team at support@voltline.in.

---

### 8. Policy Updates
* We may revise this Privacy Policy periodically. Significant changes will be announced via our platform banner or direct notification. Continued use of Voltline constitutes acceptance of the revised policy.

---

### 9. Privacy Grievance Officer
If you have any questions, concerns, or grievances regarding our privacy practices:
* **Grievance Officer:** Privacy & Compliance Team
* **Email:** privacy@voltline.in / support@voltline.in
* **Phone:** +91 98765 43210
* **Address:** Voltline Store, Sector V, Salt Lake, Kolkata, West Bengal - 700091, India`;

export default function PrivacyPage() {
  const [privacy, setPrivacy] = useState(null);
  const [storeInfo, setStoreInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPrivacy() {
      try {
        setLoading(true);
        const data = await settingsService.get();
        if (data) {
          setStoreInfo(data);
          if (data.privacyPolicy && data.privacyPolicy.content) {
            setPrivacy(data.privacyPolicy);
          }
        }
      } catch (err) {
        console.warn("Using offline fallback privacy policy:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchPrivacy();
  }, []);

  const contentText = privacy?.content || FALLBACK_PRIVACY;
  const titleText = privacy?.title || "Privacy Policy";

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
              Data Protection
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/terms" className="text-xs font-semibold text-base-content/70 hover:text-primary transition">
              Terms & Conditions →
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
                <span className="badge badge-success font-bold text-xs uppercase text-white">
                  Privacy & Data Security
                </span>
                <span className="text-xs text-base-content/50">Official Document</span>
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight text-base-content">
                {titleText}
              </h1>
              <p className="text-sm text-base-content/70 mt-1">
                How we protect your contractor profiles, delivery addresses, GSTIN data, and payment confidentiality.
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
                    <span>🔒</span> {trimmed.replace("### ", "")}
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

          {/* Grievance & Entity Box */}
          <div className="p-5 rounded-2xl bg-base-200/60 border border-base-300 mt-8 space-y-3">
            <h4 className="font-bold text-sm text-base-content flex items-center gap-2">
              <span>🛡️</span> Data Protection & Privacy Grievance Officer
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
                  <strong>Privacy Officer Email:</strong>{" "}
                  <a href={`mailto:${storeInfo?.supportEmail || "privacy@voltline.in"}`} className="text-primary hover:underline">
                    {storeInfo?.supportEmail || "privacy@voltline.in"}
                  </a>
                </span>
                <span className="block">
                  <strong>Direct Phone:</strong> {storeInfo?.supportPhone || "+91 98765 43210"}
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
            <Link href="/terms" className="hover:underline">
              Terms & Conditions
            </Link>
            <Link href="/privacy" className="text-primary font-semibold hover:underline">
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

