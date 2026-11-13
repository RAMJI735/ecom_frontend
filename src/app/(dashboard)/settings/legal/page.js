"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { settingsService } from "../../../../../service/settings/settingsService";

const DEFAULT_TERMS_TEXT = `# Terms & Conditions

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

const DEFAULT_PRIVACY_TEXT = `# Privacy Policy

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

export default function LegalSettingsPage() {
  const [activeTab, setActiveTab] = useState("terms"); // 'terms' | 'privacy'
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form states
  const [termsTitle, setTermsTitle] = useState("Terms & Conditions");
  const [termsContent, setTermsContent] = useState(DEFAULT_TERMS_TEXT);
  const [termsLastUpdated, setTermsLastUpdated] = useState(null);

  const [privacyTitle, setPrivacyTitle] = useState("Privacy Policy");
  const [privacyContent, setPrivacyContent] = useState(DEFAULT_PRIVACY_TEXT);
  const [privacyLastUpdated, setPrivacyLastUpdated] = useState(null);

  useEffect(() => {
    async function loadLegalSettings() {
      try {
        setLoading(true);
        const data = await settingsService.get();
        if (data) {
          if (data.termsAndConditions) {
            setTermsTitle(data.termsAndConditions.title || "Terms & Conditions");
            setTermsContent(data.termsAndConditions.content || DEFAULT_TERMS_TEXT);
            if (data.termsAndConditions.lastUpdated) {
              setTermsLastUpdated(new Date(data.termsAndConditions.lastUpdated));
            }
          }
          if (data.privacyPolicy) {
            setPrivacyTitle(data.privacyPolicy.title || "Privacy Policy");
            setPrivacyContent(data.privacyPolicy.content || DEFAULT_PRIVACY_TEXT);
            if (data.privacyPolicy.lastUpdated) {
              setPrivacyLastUpdated(new Date(data.privacyPolicy.lastUpdated));
            }
          }
        }
      } catch (err) {
        console.error("Failed to load legal settings:", err);
        toast.error("Could not load current legal policies");
      } finally {
        setLoading(false);
      }
    }
    loadLegalSettings();
  }, []);

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    try {
      setSaving(true);
      const payload = {
        termsAndConditions: {
          title: termsTitle.trim() || "Terms & Conditions",
          content: termsContent,
          lastUpdated: new Date(),
        },
        privacyPolicy: {
          title: privacyTitle.trim() || "Privacy Policy",
          content: privacyContent,
          lastUpdated: new Date(),
        },
      };

      const res = await settingsService.update(payload);
      if (res) {
        setTermsLastUpdated(new Date());
        setPrivacyLastUpdated(new Date());
        toast.success("Legal policies saved successfully!");
      }
    } catch (err) {
      console.error("Failed to save legal settings:", err);
      toast.error(err.response?.data?.message || "Failed to update legal policies");
    } finally {
      setSaving(false);
    }
  };

  const handleResetToDefault = (type) => {
    if (type === "terms") {
      setTermsTitle("Terms & Conditions");
      setTermsContent(DEFAULT_TERMS_TEXT);
      toast.success("Reset Terms & Conditions to standard template");
    } else {
      setPrivacyTitle("Privacy Policy");
      setPrivacyContent(DEFAULT_PRIVACY_TEXT);
      toast.success("Reset Privacy Policy to standard template");
    }
  };

  const copyPublicUrl = (path) => {
    if (typeof window !== "undefined") {
      const fullUrl = `${window.location.origin}${path}`;
      navigator.clipboard.writeText(fullUrl);
      toast.success(`Copied: ${fullUrl}`);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <span className="loading loading-spinner loading-lg text-primary" />
        <span className="text-sm text-base-content/60 font-medium">Loading legal policies...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-base-content flex items-center gap-2">
            <span>⚖️ Legal Policies & Compliance</span>
          </h1>
          <p className="text-sm text-base-content/70 mt-1">
            Manage your customer Terms & Conditions and Privacy Policy for your web store and mobile app.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={activeTab === "terms" ? "/terms" : "/privacy"}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-sm btn-outline gap-1.5"
          >
            <span>↗</span> Public Preview
          </Link>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="btn btn-sm btn-primary gap-1.5 shadow-sm"
          >
            {saving ? <span className="loading loading-spinner loading-xs" /> : <span>💾</span>}
            {saving ? "Saving..." : "Save Policies"}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs tabs-boxed bg-base-200 p-1.5 rounded-xl flex max-w-md">
        <button
          type="button"
          onClick={() => setActiveTab("terms")}
          className={`tab flex-1 font-semibold text-xs sm:text-sm py-2 rounded-lg transition ${
            activeTab === "terms" ? "tab-active bg-primary text-primary-content shadow-xs" : ""
          }`}
        >
          📜 Terms & Conditions
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("privacy")}
          className={`tab flex-1 font-semibold text-xs sm:text-sm py-2 rounded-lg transition ${
            activeTab === "privacy" ? "tab-active bg-primary text-primary-content shadow-xs" : ""
          }`}
        >
          🔒 Privacy Policy
        </button>
      </div>

      {/* Main Form Body */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Editor Column */}
        <div className="lg:col-span-7 space-y-4">
          <div className="card bg-base-100 border border-base-300 shadow-sm">
            <div className="card-body p-5 space-y-4">
              {activeTab === "terms" ? (
                <>
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="font-bold text-base text-base-content">
                        Terms & Conditions Editor
                      </h2>
                      <p className="text-xs text-base-content/60 mt-0.5">
                        Covers product certifications, GST billing, cut-cable exclusions, and technician service terms.
                      </p>
                    </div>
                    {termsLastUpdated && (
                      <span className="text-[11px] text-base-content/50 font-mono">
                        Updated {termsLastUpdated.toLocaleDateString("en-IN")}
                      </span>
                    )}
                  </div>

                  <div className="form-control">
                    <label className="label py-1">
                      <span className="label-text font-semibold text-xs">Document Title</span>
                    </label>
                    <input
                      type="text"
                      className="input input-sm input-bordered w-full"
                      value={termsTitle}
                      onChange={(e) => setTermsTitle(e.target.value)}
                    />
                  </div>

                  <div className="form-control">
                    <div className="flex items-center justify-between mb-1">
                      <label className="label py-0">
                        <span className="label-text font-semibold text-xs">Markdown Content</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => handleResetToDefault("terms")}
                        className="text-[11px] text-primary hover:underline font-medium"
                      >
                        Reset to Electrical Standard Template
                      </button>
                    </div>
                    <textarea
                      rows={22}
                      className="textarea textarea-bordered font-mono text-xs w-full leading-relaxed resize-y focus:outline-none focus:border-primary"
                      value={termsContent}
                      onChange={(e) => setTermsContent(e.target.value)}
                      placeholder="Write Terms & Conditions in Markdown..."
                    />
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="font-bold text-base text-base-content">
                        Privacy Policy Editor
                      </h2>
                      <p className="text-xs text-base-content/60 mt-0.5">
                        Covers customer data protection, site address confidentiality, GSTIN storage, and zero card retention.
                      </p>
                    </div>
                    {privacyLastUpdated && (
                      <span className="text-[11px] text-base-content/50 font-mono">
                        Updated {privacyLastUpdated.toLocaleDateString("en-IN")}
                      </span>
                    )}
                  </div>

                  <div className="form-control">
                    <label className="label py-1">
                      <span className="label-text font-semibold text-xs">Document Title</span>
                    </label>
                    <input
                      type="text"
                      className="input input-sm input-bordered w-full"
                      value={privacyTitle}
                      onChange={(e) => setPrivacyTitle(e.target.value)}
                    />
                  </div>

                  <div className="form-control">
                    <div className="flex items-center justify-between mb-1">
                      <label className="label py-0">
                        <span className="label-text font-semibold text-xs">Markdown Content</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => handleResetToDefault("privacy")}
                        className="text-[11px] text-primary hover:underline font-medium"
                      >
                        Reset to Electrical Standard Template
                      </button>
                    </div>
                    <textarea
                      rows={22}
                      className="textarea textarea-bordered font-mono text-xs w-full leading-relaxed resize-y focus:outline-none focus:border-primary"
                      value={privacyContent}
                      onChange={(e) => setPrivacyContent(e.target.value)}
                      placeholder="Write Privacy Policy in Markdown..."
                    />
                  </div>
                </>
              )}

              {/* Bottom Quick Tools */}
              <div className="pt-2 border-t border-base-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => copyPublicUrl(activeTab === "terms" ? "/terms" : "/privacy")}
                    className="btn btn-xs btn-ghost gap-1"
                  >
                    <span>📋</span> Copy Public Link
                  </button>
                  <Link
                    href={activeTab === "terms" ? "/terms" : "/privacy"}
                    target="_blank"
                    className="btn btn-xs btn-ghost gap-1 text-primary"
                  >
                    <span>↗</span> Open Live Page
                  </Link>
                </div>

                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className="btn btn-xs btn-primary gap-1"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Live Reader Preview Column */}
        <div className="lg:col-span-5 space-y-4">
          <div className="card bg-base-100 border border-base-300 shadow-sm sticky top-6">
            <div className="card-body p-5">
              <div className="flex items-center justify-between pb-3 border-b border-base-200">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-success animate-pulse" />
                  <span className="font-semibold text-xs uppercase tracking-wider text-base-content/80">
                    Live Mobile & Web Preview
                  </span>
                </div>
                <span className="badge badge-sm badge-ghost font-mono text-[10px]">
                  {activeTab === "terms" ? "/terms" : "/privacy"}
                </span>
              </div>

              {/* Formatted Reader Preview */}
              <div className="max-h-[600px] overflow-y-auto pr-2 mt-4 space-y-4 text-xs leading-relaxed text-base-content/90 font-sans">
                <div className="p-3 bg-base-200/50 rounded-xl border border-base-300/80 mb-3">
                  <h3 className="text-base font-bold text-base-content">
                    {activeTab === "terms" ? termsTitle : privacyTitle}
                  </h3>
                  <p className="text-[11px] text-base-content/60 mt-0.5">
                    Voltline Electrical E-Commerce & On-Site Technician Network
                  </p>
                </div>

                {/* Render markdown text simply into readable sections */}
                {(activeTab === "terms" ? termsContent : privacyContent)
                  .split("\n\n")
                  .map((paragraph, idx) => {
                    const trimmed = paragraph.trim();
                    if (!trimmed) return null;
                    if (trimmed.startsWith("# ")) {
                      return null; // Skip main title as rendered in header
                    }
                    if (trimmed.startsWith("### ")) {
                      return (
                        <h4
                          key={idx}
                          className="font-bold text-sm text-base-content pt-2 border-t border-base-200"
                        >
                          {trimmed.replace("### ", "")}
                        </h4>
                      );
                    }
                    if (trimmed.startsWith("---")) {
                      return <hr key={idx} className="border-base-200 my-2" />;
                    }
                    if (trimmed.startsWith("* ") || trimmed.startsWith("- ")) {
                      const items = trimmed.split("\n");
                      return (
                        <ul key={idx} className="list-disc list-inside space-y-1 pl-1 text-base-content/80">
                          {items.map((it, iIdx) => (
                            <li key={iIdx}>
                              {it.replace(/^[\*\-]\s+/, "")}
                            </li>
                          ))}
                        </ul>
                      );
                    }
                    return (
                      <p key={idx} className="text-base-content/80 leading-relaxed">
                        {trimmed}
                      </p>
                    );
                  })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

