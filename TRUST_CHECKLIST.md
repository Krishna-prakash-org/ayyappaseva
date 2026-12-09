# Pre-Deployment Official Checklist & Google Business Profile Strategy

**Temple:** Ayyappa Swamy Temple, Esukathageli (అయ్యప్ప స్వామి ఆలయం, ఇసుకతాగేలి)  
**Location:** MHF8+PVP, Village Temple, Esukathageli, Venkatapuram, Andhra Pradesh 517520, India

---

## 1. Official Details & Assets Required from the Temple Trust

Before switching `demo_mode` to `false` in `/admin` and deploying publicly, collect and verify the following items from the Temple Trust:

### A. Banking, Trust & Payment Credentials
- [ ] **Official Trust / Society Registration Name & Number**
- [ ] **Official Trust Bank Account Name, Bank & Branch, Account Number, IFSC Code** (update in `/admin` → *15. Bank & Payment*)
- [ ] **Official Trust UPI ID** (linked strictly to the Trust bank account, not a personal account)
- [ ] **80G / 12A Tax Exemption Certificate Status** (update `trust_reg_note`; never claim 80G unless officially approved)
- [ ] **Authorized Payment Gateway Account** (e.g., Razorpay KYC under the Trust entity; set `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET` in production environment variables)

### B. Financial & Construction Records
- [ ] **Official Construction Target Amount** (update `construction_target` in `/admin`)
- [ ] **Clear Demo Records:** Remove or mark `isDemo` sample donations/expenses/milestones in database before going live
- [ ] **Historical Verified Donations & Expenses:** Enter opening verified construction donations, vendor invoices/vouchers (PDF/images), and real construction stage percentages

### C. Temple History, Schedules & Contacts
- [ ] **Official Sthala Puranam / Temple History** (Telugu & English — update `intro_te`, `intro_en`, `history_placeholder_te`, `history_placeholder_en`)
- [ ] **Confirmed Pooja & Darshan Timings** (Wednesday Abhishekam, Daily Timings, Padi Pooja — toggle `Tentative` to `Confirmed` in `/admin` → *6. Pooja Management*)
- [ ] **Confirmed Irumudi Kattu Dates & Festival Calendar** (`/admin` → *9. Event Calendar*)
- [ ] **Official Contact Phone, WhatsApp Number, and Email** (`/admin` → *15. Bank & Payment*)

### D. Authentic Media & Trust Profiles
- [ ] **Actual Photographs & Videos** of the Esukathageli temple site, construction works, Annadanam, and poojas (upload via `/admin` → *10. Gallery* and replace all `DEMO` placeholder SVGs)
- [ ] **Trust Members Directory:** Official names, designations, photographs, short bios, and explicit consent checkboxes for whether each member's phone/email may be shown publicly (`/admin` → *11. Trust Members*)

### E. Security & Infrastructure Before Go-Live
- [ ] **Change Default Admin Passwords** (`admin@ayyappatempleesukathageli.org` and `treasurer@ayyappatempleesukathageli.org`) and rotate `APP_AUTH_SECRET` (`openssl rand -hex 32`)
- [ ] **Switch Database to Managed PostgreSQL / Supabase** (`provider = "postgresql"` in `prisma/schema.prisma`, enable daily automated backups & Point-in-Time Recovery)
- [ ] **Enable HTTPS** and configure webhook URL `https://<domain>/api/webhooks/payment` in the payment gateway dashboard

---

## 2. Google Business Profile & Local SEO Linking Strategy

1. **Exact NAP Consistency (Name, Address, Phone):**
   - Keep the website's `HinduTemple` / `LocalBusiness` JSON-LD structured data, footer, and contact page **100% consistent** with the existing Google Maps listing (`Ayyappa Swamy Temple, Esukathageli`, `MHF8+PVP, Village Temple, Esukathageli, Venkatapuram, Andhra Pradesh 517520`).
2. **Bidirectional Linking:**
   - Add the deployed production website URL (`https://...`) as the official Website inside the Google Business Profile dashboard.
   - Verify the exact Google Maps pin (`MHF8+PVP`) and keep the direct "Get Directions" & "Open Google Maps Listing" buttons active on the homepage, contact page, and footer.
3. **Genuine Devotee Reviews:**
   - Encourage visiting devotees and Annadanam participants to post authentic photos and honest reviews on the Google Maps listing using the link in the Devotee Reviews section. Never fabricate or incentivize fake reviews.
4. **Search Console & Indexing:**
   - Submit `/sitemap.xml` in Google Search Console once deployed on the custom domain.
   - Use bilingual Telugu + English titles and headings (`అయ్యప్ప స్వామి ఆలయం ఇసుకతాగేలి`, `Ayyappa Swamy Temple Esukathageli`, `Venkatapuram`, `Tirupati` region) naturally across pages.
