import { PrismaClient } from "@prisma/client";
import crypto from "crypto";

const prisma = new PrismaClient();

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export async function runSeed() {
  // 1. Seed Admin Users (idempotent)
  const adminUsers = [
    {
      email: "admin@ayyappatempleesukathageli.org",
      name: "Temple Super Admin (Demo)",
      password: "AyyappaAdmin@2026",
      role: "SUPER_ADMIN",
    },
    {
      email: "treasurer@ayyappatempleesukathageli.org",
      name: "Temple Trust Treasurer (Demo)",
      password: "Treasurer@2026",
      role: "TREASURER",
    },
  ];

  for (const u of adminUsers) {
    await prisma.adminUser.upsert({
      where: { email: u.email },
      update: {},
      create: {
        email: u.email,
        name: u.name,
        passwordHash: hashPassword(u.password),
        role: u.role,
        isActive: true,
      },
    });
  }

  // 2. Seed Site Settings
  const settings = [
    {
      key: "construction_target",
      value: "2500000",
      label: "Total Construction Target (INR)",
      category: "FUNDRAISING",
    },
    {
      key: "demo_mode",
      value: "true",
      label: "Show DEMO Disclaimer Banner",
      category: "GENERAL",
    },
    {
      key: "intro_en",
      value:
        "Located in the serene village surroundings of Esukathageli (Venkatapuram, Andhra Pradesh), Sri Ayyappa Swamy Temple is envisioned as a sacred sanctuary of Dharma, daily worship, Mandala Deeksha support, and Annadanam seva. Currently under active community-supported construction, this digital portal connects devotees everywhere with transparent temple building progress.",
      label: "Temple Introduction (English)",
      category: "CONTENT",
    },
    {
      key: "intro_te",
      value:
        "వెంకటాపురం మండలం, ఇసుకతాగేలి గ్రామంలో వెలసిన శ్రీ అయ్యప్ప స్వామి ఆలయం భక్తి, ధర్మం, మండల దీక్షా సేవ మరియు నిత్య అన్నదానానికి పవిత్ర కేంద్రంగా రూపుదిద్దుకుంటోంది. ప్రస్తుతం భక్తుల సహకారంతో ఆలయ నిర్మాణ పనులు జరుగుతున్నాయి. ఆలయ నిర్మాణ ప్రగతి, విరాళాల పారదర్శకత మరియు సేవా వివరాలను భక్తులకు అందించడమే ఈ వేదిక ప్రధాన ఉద్దేశ్యం.",
      label: "Temple Introduction (Telugu)",
      category: "CONTENT",
    },
    {
      key: "history_placeholder_en",
      value:
        "[Official Temple History & Sthala Puranam: Editable placeholder — to be updated by the Temple Trust with verified local history and consecration details.]",
      label: "History Placeholder (English)",
      category: "CONTENT",
    },
    {
      key: "history_placeholder_te",
      value:
        "[ఆలయ చరిత్ర & స్థల పురాణం: ట్రస్ట్ ద్వారా ధృవీకరించబడిన అధికారిక వివరాలు త్వరలో ఇక్కడ చేర్చబడతాయి.]",
      label: "History Placeholder (Telugu)",
      category: "CONTENT",
    },
    {
      key: "bank_account_name",
      value: "[PENDING OFFICIAL TRUST DETAILS — DEMO PLACEHOLDER]",
      label: "Trust Bank Account Name",
      category: "BANK",
    },
    {
      key: "bank_name",
      value: "[TO BE UPDATED BY TEMPLE TRUST]",
      label: "Bank Name & Branch",
      category: "BANK",
    },
    {
      key: "bank_account_number",
      value: "[NOT PUBLISHED YET — UPDATE IN ADMIN]",
      label: "Bank Account Number",
      category: "BANK",
    },
    {
      key: "bank_ifsc",
      value: "[IFSC PENDING]",
      label: "IFSC Code",
      category: "BANK",
    },
    {
      key: "upi_id",
      value: "[OFFICIAL UPI ID PENDING TRUST VERIFICATION]",
      label: "Official Trust UPI ID",
      category: "BANK",
    },
    {
      key: "trust_reg_note",
      value:
        "Official Trust Registration & 80G tax-exemption status will be published here once confirmed by the Temple Trust.",
      label: "Trust Registration & Tax Note",
      category: "BANK",
    },
    {
      key: "contact_phone",
      value: "[OFFICIAL PHONE TO BE UPDATED BY TRUST]",
      label: "Official Contact Phone",
      category: "CONTACT",
    },
    {
      key: "whatsapp_number",
      value: "",
      label: "WhatsApp Number (digits with country code, e.g. 9198XXXXXXXX)",
      category: "CONTACT",
    },
    {
      key: "contact_email",
      value: "[official-email-pending@temple-trust.org]",
      label: "Official Contact Email",
      category: "CONTACT",
    },
  ];

  for (const s of settings) {
    await prisma.siteSetting.upsert({
      where: { key: s.key },
      update: {},
      create: s,
    });
  }

  // Only seed sample domain rows if DB has no donations yet
  const existingDonations = await prisma.donation.count();
  if (existingDonations > 0) {
    return;
  }

  // 3. Seed Announcements
  await prisma.announcement.createMany({
    data: [
      {
        title: "Temple Construction Phase II (Sanctum & Gopuram) Underway — Support Sacred Seva",
        titleTe: "ఆలయ నిర్మాణం దశ II (గర్భగుడి & గోపుర పనులు) కొనసాగుతున్నాయి — భక్తులు సహకరించగలరు",
        body: "Explore the live fundraising dashboard and verified expense ledger for transparent construction progress.",
        bodyTe: "ఆలయ నిర్మాణ ప్రగతి మరియు పారదర్శక ఖర్చుల వివరాలను లైవ్ డాష్‌బోర్డ్‌లో వీక్షించండి.",
        category: "CONSTRUCTION",
        linkUrl: "/#fundraising",
        priority: 10,
      },
      {
        title: "Wednesday Special Abhishekam (Tentative Schedule — Confirm with Temple Office)",
        titleTe: "ప్రతి బుధవారం ప్రత్యేక అభిషేకం (తాత్కాలిక షెడ్యూల్ — ఆలయ కార్యాలయంలో నిర్ధారించుకోండి)",
        body: "Weekly Wednesday Abhishekam timings are listed as tentative until official trust confirmation.",
        bodyTe: "వారపు బుధవారం అభిషేకం మరియు నిత్య పూజా సమయాలు తాత్కాలికంగా ప్రదర్శించబడుతున్నాయి.",
        category: "POOJA",
        linkUrl: "/#poojas",
        priority: 8,
      },
      {
        title: "Mandala Deeksha & Irumudi Enquiries Now Open Online",
        titleTe: "మండల దీక్ష & ఇరుముడి వివరాల నమోదు ప్రారంభమైంది",
        body: "Devotees planning Irumudi Kattu or Annadanam sponsorship can submit enquiries online.",
        bodyTe: "ఇరుముడి కట్టు లేదా అన్నదాన సేవలో పాల్గొనదలచిన భక్తులు ఆన్‌లైన్‌లో వివరాలు నమోదు చేయవచ్చు.",
        category: "FESTIVAL",
        linkUrl: "/#irumudi",
        priority: 6,
      },
    ],
  });

  // 4. Seed Construction Milestones
  await prisma.constructionMilestone.createMany({
    data: [
      {
        title: "Site Clearing, Bhoomi Pooja & Foundation Plinth (DEMO)",
        titleTe: "భూమి పూజ & పునాది నిర్మాణ పనులు (నమూనా)",
        description:
          "Sample milestone: Sacred Bhoomi Pooja, site leveling, and reinforced concrete foundation base.",
        descriptionTe:
          "నమూనా దశ: పవిత్ర భూమి పూజ, స్థల శుభ్రత మరియు బలమైన పునాది పనులు పూర్తి.",
        stage: "COMPLETED",
        progressPercent: 100,
        targetAmount: 450000,
        spentAmount: 450000,
        completedDate: "Aug 2026 (Demo)",
        photoUrl: "/visuals/construction-sanctum.jpg",
        displayOrder: 1,
        isDemo: true,
      },
      {
        title: "Garbhagriha Stone & Masonry Superstructure (DEMO)",
        titleTe: "గర్భగుడి & ప్రాకార గోడల నిర్మాణం (నమూనా)",
        description:
          "Sample milestone: Sanctum sanctorum walls, traditional Kerala-inspired pillar framing, and sacred 18-step (Pathinettam Padi) base.",
        descriptionTe:
          "నమూనా దశ: గర్భగుడి గోడలు, స్తంభాల ఏర్పాటు మరియు పవిత్ర పదునెట్టాంబడి పునాది పనులు జరుగుతున్నాయి.",
        stage: "ONGOING",
        progressPercent: 55,
        targetAmount: 1200000,
        spentAmount: 165000,
        targetDate: "Early 2027 (Demo)",
        photoUrl: "/visuals/temple-sanctum-concept.jpg",
        displayOrder: 2,
        isDemo: true,
      },
      {
        title: "Gopuram, Copper Roof Kalasam & Annadanam Hall (DEMO)",
        titleTe: "గోపురం, కలశ ప్రతిష్ఠ & అన్నదాన మండపం (నమూనా)",
        description:
          "Sample milestone: Traditional tiered roof, brass kalasam installation, flooring, lighting, and Annadanam dining shed.",
        descriptionTe:
          "నమూనా దశ: సంప్రదాయ గోపుర నిర్మాణం, రాగి కలశాలు, విద్యుద్దీకరణ మరియు అన్నదాన మండప నిర్మాణం.",
        stage: "UPCOMING",
        progressPercent: 0,
        targetAmount: 850000,
        spentAmount: 0,
        targetDate: "Mid 2027 (Demo)",
        photoUrl: "/visuals/hero-temple.jpg",
        displayOrder: 3,
        isDemo: true,
      },
    ],
  });

  // 5. Seed DEMO Donors & Verified Donations summing to exactly ₹8,50,000
  const demoDonationsData = [
    {
      ref: "AST-2026-DEMO01",
      name: "Sri Venkata Rao & Family (DEMO)",
      mobile: "9000000001",
      amount: 250000,
      purpose: "CONSTRUCTION",
      method: "BANK_TRANSFER",
      isAnonymous: false,
      consent: true,
      message: "Swamiye Saranam Ayyappa — For Sanctum Stonework (Demo Entry)",
      daysAgo: 95,
    },
    {
      ref: "AST-2026-DEMO02",
      name: "Smt. Lakshmi Narayana Trust Group (DEMO)",
      mobile: "9000000002",
      amount: 175000,
      purpose: "CONSTRUCTION",
      method: "UPI",
      isAnonymous: false,
      consent: true,
      message: "Sample contribution for 18 Sacred Steps (Demo Entry)",
      daysAgo: 72,
    },
    {
      ref: "AST-2026-DEMO03",
      name: "Anonymous Devotee (DEMO)",
      mobile: "9000000003",
      amount: 125000,
      purpose: "GENERAL",
      method: "NET_BANKING",
      isAnonymous: true,
      consent: true,
      message: "Sarva Jana Sukhino Bhavantu (Demo Entry)",
      daysAgo: 54,
    },
    {
      ref: "AST-2026-DEMO04",
      name: "Sri Subramanyam Reddy (DEMO)",
      mobile: "9000000004",
      amount: 100000,
      purpose: "ANNADANAM",
      method: "UPI",
      isAnonymous: false,
      consent: true,
      message: "Annadanam & Kitchen Shed Support (Demo Entry)",
      daysAgo: 38,
    },
    {
      ref: "AST-2026-DEMO05",
      name: "Sri Srinivasulu & Devotees, Venkatapuram (DEMO)",
      mobile: "9000000005",
      amount: 85000,
      purpose: "CONSTRUCTION",
      method: "BANK_TRANSFER",
      isAnonymous: false,
      consent: true,
      message: "Village devotee group contribution (Demo Entry)",
      daysAgo: 21,
    },
    {
      ref: "AST-2026-DEMO06",
      name: "Smt. Padmavathi Devi (DEMO)",
      mobile: "9000000006",
      amount: 65000,
      purpose: "POOJA_SPONSORSHIP",
      method: "CARD",
      isAnonymous: false,
      consent: true,
      message: "For Brass Nilavilakku & Deepam Seva (Demo Entry)",
      daysAgo: 10,
    },
    {
      ref: "AST-2026-DEMO07",
      name: "Sri Karthikeya Sharma (DEMO)",
      mobile: "9000000007",
      amount: 50000,
      purpose: "SPECIAL",
      method: "UPI",
      isAnonymous: false,
      consent: true,
      message: "Mandala Pooja & Temple Development (Demo Entry)",
      daysAgo: 3,
    },
  ];

  // Total: 250000 + 175000 + 125000 + 100000 + 85000 + 65000 + 50000 = 850,000!
  for (const item of demoDonationsData) {
    const createdAt = new Date(Date.now() - item.daysAgo * 86400000);
    const donor = await prisma.donor.create({
      data: {
        name: item.name,
        mobile: item.mobile,
        totalContributed: item.amount,
        donationCount: 1,
        city: "Esukathageli / Tirupati Region",
      },
    });
    const donation = await prisma.donation.create({
      data: {
        referenceNumber: item.ref,
        donorId: donor.id,
        donorName: item.name,
        mobile: item.mobile,
        amount: item.amount,
        purpose: item.purpose,
        message: item.message,
        isAnonymous: item.isAnonymous,
        consentToPublish: item.consent,
        paymentMethod: item.method,
        status: "VERIFIED",
        verifiedAt: createdAt,
        isDemo: true,
        createdAt,
      },
    });
    await prisma.paymentTransaction.create({
      data: {
        donationId: donation.id,
        gatewayProvider: "DEMO_SEED",
        gatewayOrderId: `order_${item.ref}`,
        gatewayPaymentId: `pay_${item.ref}`,
        webhookVerified: true,
        amount: item.amount,
        status: "CAPTURED",
        createdAt,
      },
    });
  }

  // Add one pending verification demo entry so admin verification queue isn't empty
  await prisma.donation.create({
    data: {
      referenceNumber: "AST-2026-PEND01",
      donorName: "Sri Ramesh Babu (DEMO Pending)",
      mobile: "9000000099",
      amount: 15000,
      purpose: "CONSTRUCTION",
      paymentMethod: "BANK_TRANSFER",
      utrNumber: "DEMO-UTR-40918273",
      status: "PENDING_VERIFICATION",
      isAnonymous: false,
      consentToPublish: true,
      isDemo: true,
    },
  });

  // 6. Seed Verified DEMO Expenses (total ₹6,15,000 -> Balance ₹2,35,000)
  await prisma.expense.createMany({
    data: [
      {
        transactionCode: "EXP-2026-DEMO1",
        title: "Foundation Steel, Cement & Aggregate (DEMO)",
        titleTe: "పునాది స్టీల్, సిమెంట్ & కంకర కొనుగోలు (నమూనా)",
        category: "MATERIALS",
        amount: 280000,
        vendorName: "Sample Building Suppliers (DEMO)",
        description: "Sample expense entry for foundation plinth concrete and steel reinforcement.",
        descriptionTe: "పునాది నిర్మాణానికి అవసరమైన సిమెంట్ మరియు ఇనుము కొనుగోలు (నమూనా).",
        expenseDate: new Date(Date.now() - 80 * 86400000),
        verificationStatus: "VERIFIED",
        isDemo: true,
      },
      {
        transactionCode: "EXP-2026-DEMO2",
        title: "Masonry & Foundation Labor Charges (DEMO)",
        titleTe: "తాపీ మేస్త్రీలు & నిర్మాణ కార్మికుల వేతనాలు (నమూనా)",
        category: "LABOR",
        amount: 170000,
        vendorName: "Local Construction Crew (DEMO)",
        description: "Sample labor settlement for foundation and sanctum base masonry.",
        descriptionTe: "పునాది మరియు గర్భగుడి ప్రాథమిక నిర్మాణ కార్మికుల వేతనాలు (నమూనా).",
        expenseDate: new Date(Date.now() - 45 * 86400000),
        verificationStatus: "VERIFIED",
        isDemo: true,
      },
      {
        transactionCode: "EXP-2026-DEMO3",
        title: "Agama / Vasthu Consultation & Silpi Carving Advance (DEMO)",
        titleTe: "వాస్తు సలహా & శిల్పకళా పనుల అడ్వాన్స్ (నమూనా)",
        category: "ARCHITECTURE",
        amount: 115000,
        vendorName: "Traditional Silpi Guild (DEMO)",
        description: "Sample architectural blueprint and sanctum doorframe carving advance.",
        descriptionTe: "ఆగమ శాస్త్ర నమూనా ప్లాన్ మరియు గర్భగుడి ద్వారబంధం చెక్కుడు అడ్వాన్స్ (నమూనా).",
        expenseDate: new Date(Date.now() - 25 * 86400000),
        verificationStatus: "VERIFIED",
        isDemo: true,
      },
      {
        transactionCode: "EXP-2026-DEMO4",
        title: "Temporary Borewell & Construction Site Power (DEMO)",
        titleTe: "నిర్మాణ స్థలం వద్ద నీరు & విద్యుత్ సదుపాయం (నమూనా)",
        category: "UTILITIES",
        amount: 50000,
        vendorName: "Site Utility Works (DEMO)",
        description: "Sample water & electrical connection setup for construction works.",
        descriptionTe: "ఆలయ నిర్మాణ పనుల కోసం నీటి వసతి మరియు విద్యుత్ ఏర్పాటు (నమూనా).",
        expenseDate: new Date(Date.now() - 12 * 86400000),
        verificationStatus: "VERIFIED",
        isDemo: true,
      },
    ],
  });

  // 7. Seed Poojas & Sevas (marked tentative)
  await prisma.pooja.createMany({
    data: [
      {
        name: "Wednesday Special Abhishekam",
        nameTe: "బుధవారం ప్రత్యేక అభిషేకం",
        scheduleLabel: "Every Wednesday",
        scheduleLabelTe: "ప్రతి బుధవారం",
        timing: "6:30 AM – 8:30 AM (Tentative)",
        timingTe: "ఉదయం 6:30 – 8:30 (తాత్కాలికం)",
        description:
          "Sacred Abhishekam and Archana to Lord Ayyappa Swamy on Wednesdays. Official timing to be confirmed by temple priest/trust.",
        descriptionTe:
          "ప్రతి బుధవారం అయ్యప్ప స్వామికి ప్రత్యేక అభిషేకం మరియు అర్చన. అధికారిక సమయాలు ఆలయ ట్రస్ట్ ద్వారా ధృవీకరించబడతాయి.",
        sevaAmount: 501,
        category: "WEEKLY",
        isTentative: true,
        displayOrder: 1,
        isDemo: true,
      },
      {
        name: "Daily Morning & Evening Darshan",
        nameTe: "నిత్య ఉదయం & సాయంత్రం దర్శనం",
        scheduleLabel: "Daily",
        scheduleLabelTe: "ప్రతిరోజూ",
        timing: "6:00 AM – 11:00 AM & 5:30 PM – 8:00 PM (Tentative)",
        timingTe: "ఉదయం 6:00 – 11:00 & సాయంత్రం 5:30 – 8:00 (తాత్కాలికం)",
        description:
          "Daily Nirmalya Darshanam, Deeparadhana, and Harivarasanam. Timings may adjust during ongoing construction.",
        descriptionTe:
          "నిత్య నిర్మాల్య దర్శనం, దీపారాధన మరియు హరివరాసనం. నిర్మాణ పనుల దృష్ట్యా సమయాలు మారవచ్చు.",
        sevaAmount: null,
        category: "DAILY",
        isTentative: true,
        displayOrder: 2,
        isDemo: true,
      },
      {
        name: "Padi Pooja & Bhajan Seva",
        nameTe: "పడి పూజ & భజన సేవ",
        scheduleLabel: "Special / Mandala Season",
        scheduleLabelTe: "మండల కాలం / ప్రత్యేక రోజులు",
        timing: "Evening 6:30 PM Onwards (By Prior Enquiry)",
        timingTe: "సాయంత్రం 6:30 నుండి (ముందస్తు విచారణ ద్వారా)",
        description:
          "Conducted as per temple trust confirmation during Mandala-Makaravilakku season and auspicious days.",
        descriptionTe:
          "మండల దీక్షా కాలంలో మరియు విశేష దినాలలో ఆలయ ట్రస్ట్ అనుమతితో నిర్వహించబడుతుంది.",
        sevaAmount: 2500,
        category: "SPECIAL",
        isTentative: true,
        displayOrder: 3,
        isDemo: true,
      },
      {
        name: "Mandala & Makara Sankranti Utsavam",
        nameTe: "మండల పూజ & మకర సంక్రాంతి మహోత్సవం",
        scheduleLabel: "Nov – Jan Annual Season",
        scheduleLabelTe: "నవంబర్ – జనవరి వార్షిక దీక్షా కాలం",
        timing: "Full Day Special Sevas (Tentative)",
        timingTe: "రోజంతా ప్రత్యేక సేవలు (తాత్కాలికం)",
        description:
          "Special Abhishekam, Irumudi Kattu facilitation, Bhajans, and Maha Annadanam.",
        descriptionTe:
          "విశేష అభిషేకాలు, ఇరుముడి కట్టు సహాయం, భజనలు మరియు మహా అన్నదాన కార్యక్రమం.",
        sevaAmount: 1116,
        category: "FESTIVAL",
        isTentative: true,
        displayOrder: 4,
        isDemo: true,
      },
    ],
  });

  // 8. Seed Upcoming Events (configurable by admin)
  await prisma.event.createMany({
    data: [
      {
        title: "Wednesday Special Abhishekam",
        titleTe: "బుధవారం ప్రత్యేక అభిషేకం",
        eventDate: new Date("2026-12-16T06:30:00+05:30"),
        timeLabel: "6:30 AM – 8:30 AM (Tentative)",
        timeLabelTe: "ఉదయం 6:30 – 8:30 (తాత్కాలికం)",
        description:
          "Weekly sacred Abhishekam and Sahasranama Archana. Please confirm exact timing with temple organizers before travel.",
        descriptionTe:
          "వారపు ప్రత్యేక అభిషేకం మరియు సహస్రనామ అర్చన. దయచేసి రాకముందు ఆలయ నిర్వాహకులను సంప్రదించి సమయం నిర్ధారించుకోండి.",
        category: "POOJA",
        isTentative: true,
        isRecurring: true,
        isFeatured: true,
        isDemo: true,
      },
      {
        title: "Mandala Pooja Mahotsavam",
        titleTe: "మండల పూజ మహోత్సవం",
        eventDate: new Date("2026-12-27T07:00:00+05:30"),
        timeLabel: "7:00 AM – 1:00 PM (Tentative)",
        timeLabelTe: "ఉదయం 7:00 – మధ్యాహ్నం 1:00 (తాత్కాలికం)",
        description:
          "Mandala season culmination prayers, Ayyappa Bhajans, and community Annadanam.",
        descriptionTe:
          "మండల దీక్షా సమాప్తి ప్రత్యేక పూజలు, అయ్యప్ప భజనలు మరియు భక్తులందరికీ అన్నదానం.",
        category: "FESTIVAL",
        isTentative: true,
        isFeatured: true,
        isDemo: true,
      },
      {
        title: "January 1 – New Year Special Annadanam",
        titleTe: "జనవరి 1 – నూతన సంవత్సర ప్రత్యేక అన్నదానం",
        eventDate: new Date("2027-01-01T11:30:00+05:30"),
        timeLabel: "11:30 AM – 2:30 PM (Tentative)",
        timeLabelTe: "ఉదయం 11:30 – మధ్యాహ్నం 2:30 (తాత్కాలికం)",
        description:
          "Begin the new year with Swami Darshan and sacred Annadanam Seva for devotees and villagers.",
        descriptionTe:
          "నూతన సంవత్సరం సందర్భంగా అయ్యప్ప స్వామి దర్శనం మరియు భక్తులందరికీ పవిత్ర అన్నదాన సేవ.",
        category: "ANNADANAM",
        isTentative: true,
        isFeatured: true,
        isDemo: true,
      },
      {
        title: "Makara Sankranti & Makara Jyothi Celebrations",
        titleTe: "మకర సంక్రాంతి & మకర జ్యోతి ఉత్సవం",
        eventDate: new Date("2027-01-14T06:00:00+05:30"),
        timeLabel: "6:00 AM – 8:30 PM (Tentative)",
        timeLabelTe: "ఉదయం 6:00 – రాత్రి 8:30 (తాత్కాలికం)",
        description:
          "Makara Sankranti special Abhishekam, evening Deeparadhana, and devotee congregation.",
        descriptionTe:
          "మకర సంక్రాంతి పర్వదిన ప్రత్యేక అభిషేకం, సాయంత్రం మహా దీపారాధన మరియు భక్తజన సమ్మేళనం.",
        category: "FESTIVAL",
        isTentative: true,
        isFeatured: true,
        isDemo: true,
      },
    ],
  });

  // 9. Seed Gallery Items (using honest local placeholder artworks)
  await prisma.galleryItem.createMany({
    data: [
      {
        title: "Proposed Sanctum Architectural Concept (DEMO Visual)",
        titleTe: "ఆలయ గర్భగుడి నిర్మాణ నమూనా చిత్రం (నమూనా)",
        caption: "Conceptual architectural artwork until actual Esukathageli temple photos are uploaded.",
        captionTe: "ఇసుకతాగేలి ఆలయ అసలు ఫోటోలు అప్‌లోడ్ చేసే వరకు ఉంచిన నమూనా చిత్రం.",
        category: "TEMPLE",
        mediaType: "IMAGE",
        mediaUrl: "/visuals/temple-sanctum-concept.jpg",
        isDemo: true,
        displayOrder: 1,
      },
      {
        title: "Granite Sanctum & Pillar Works Concept (DEMO)",
        titleTe: "గర్భగుడి & రాతి స్తంభాల నిర్మాణ నమూనా చిత్రం (నమూనా)",
        caption: "Replace with verified site construction photographs from /admin.",
        captionTe: "అడ్మిన్ ద్వారా అసలు నిర్మాణ ఫోటోలను ఇక్కడ అప్‌లోడ్ చేయవచ్చు.",
        category: "CONSTRUCTION",
        mediaType: "IMAGE",
        mediaUrl: "/visuals/construction-sanctum.jpg",
        isDemo: true,
        displayOrder: 2,
      },
      {
        title: "Twilight Temple Entrance & 18 Steps Concept (DEMO)",
        titleTe: "ఆలయ ప్రవేశం & పదునెట్టాంబడి నమూనా దృశ్యం (నమూనా)",
        caption: "Artistic Kerala/South Indian devotional architecture visualization.",
        captionTe: "సంప్రదాయ ఆలయ ప్రవేశ నమూనా దృశ్యం.",
        category: "TEMPLE",
        mediaType: "IMAGE",
        mediaUrl: "/visuals/hero-temple.jpg",
        isDemo: true,
        displayOrder: 3,
      },
      {
        title: "Nilavilakku & Pooja Deepam (DEMO Visual)",
        titleTe: "దీపారాధన & పూజా అలంకరణ నమూనా (నమూనా)",
        caption: "Traditional Kerala lamp & devotional offerings concept.",
        captionTe: "సంప్రదాయ దీపారాధన నమూనా చిత్రం.",
        category: "POOJAS",
        mediaType: "IMAGE",
        mediaUrl: "/visuals/pooja-deepam.jpg",
        isDemo: true,
        displayOrder: 4,
      },
      {
        title: "Annadanam Sacred Prasadam Seva (DEMO Visual)",
        titleTe: "అన్నదాన సేవ నమూనా చిత్రం (నమూనా)",
        caption: "Upload real Annadanam event photographs via Admin Gallery.",
        captionTe: "నిజమైన అన్నదాన కార్యక్రమ ఫోటోలను గ్యాలరీలో అప్‌లోడ్ చేయవచ్చు.",
        category: "ANNADANAM",
        mediaType: "IMAGE",
        mediaUrl: "/visuals/annadanam-seva.jpg",
        isDemo: true,
        displayOrder: 5,
      },
      {
        title: "Irumudi & Mandala Deeksha Concept (DEMO Visual)",
        titleTe: "ఇరుముడి & మండల దీక్షా నమూనా చిత్రం (నమూనా)",
        caption: "Traditional Irumudi bundle & deepam visual concept.",
        captionTe: "సంప్రదాయ ఇరుముడి నమూనా చిత్రం.",
        category: "FESTIVALS",
        mediaType: "IMAGE",
        mediaUrl: "/visuals/irumudi-sacred.jpg",
        isDemo: true,
        displayOrder: 6,
      },
    ],
  });

  // 10. Seed Trust Members (clearly marked DEMO placeholders)
  await prisma.trustMember.createMany({
    data: [
      {
        fullName: "Trust President (Placeholder — Update in Admin)",
        fullNameTe: "ట్రస్ట్ అధ్యక్షులు (నమూనా — అడ్మిన్‌లో మార్చండి)",
        designation: "President, Temple Construction Trust (DEMO)",
        designationTe: "అధ్యక్షులు, ఆలయ నిర్మాణ ట్రస్ట్ (నమూనా)",
        bio: "Placeholder profile for the Temple Trust President. Update with official name, photograph, and biography in /admin.",
        bioTe: "ఆలయ ట్రస్ట్ అధ్యక్షుల అధికారిక పేరు, ఫోటో మరియు వివరాలను అడ్మిన్ ద్వారా అప్‌డేట్ చేయగలరు.",
        showContact: false,
        displayOrder: 1,
        isDemo: true,
      },
      {
        fullName: "Trust Secretary (Placeholder — Update in Admin)",
        fullNameTe: "ట్రస్ట్ కార్యదర్శి (నమూనా — అడ్మిన్‌లో మార్చండి)",
        designation: "General Secretary (DEMO)",
        designationTe: "ప్రధాన కార్యదర్శి (నమూనా)",
        bio: "Coordinates temple construction activities, pooja schedules, and devotee Irumudi enquiries.",
        bioTe: "ఆలయ నిర్మాణ పనులు, పూజా కార్యక్రమాలు మరియు భక్తుల విచారణలను సమన్వయం చేస్తారు.",
        showContact: false,
        displayOrder: 2,
        isDemo: true,
      },
      {
        fullName: "Trust Treasurer (Placeholder — Update in Admin)",
        fullNameTe: "ట్రస్ట్ కోశాధికారి (నమూనా — అడ్మిన్‌లో మార్చండి)",
        designation: "Treasurer & Financial Oversight (DEMO)",
        designationTe: "కోశాధికారి (నమూనా)",
        bio: "Oversees donation verification, construction expense vouchers, and monthly public transparency reports.",
        bioTe: "విరాళాల ధృవీకరణ, నిర్మాణ ఖర్చుల బిల్లులు మరియు నెలవారీ ఆర్థిక నివేదికలను పర్యవేక్షిస్తారు.",
        showContact: false,
        displayOrder: 3,
        isDemo: true,
      },
    ],
  });

  // 11. Seed Reviews (DO NOT fabricate real reviews — only clear guidance + approved sample placeholders clearly labeled)
  await prisma.review.create({
    data: {
      devoteeName: "Google Maps Listing Summary (Verified User Input)",
      rating: 4,
      reviewText:
        "Listed on Google Maps with an aggregate rating of 4.2 / 5 across 25 reviews. Click 'Open Google Maps Listing' to read genuine devotee reviews or share your experience.",
      reviewTextTe:
        "గూగుల్ మ్యాప్స్‌లో 25 సమీక్షలతో 4.2 / 5 రేటింగ్ కలిగి ఉంది. అసలైన భక్తుల సమీక్షలు చదవడానికి లేదా మీ అనుభవాన్ని పంచుకోవడానికి క్రింది బటన్ ద్వారా గూగుల్ మ్యాప్స్‌కు వెళ్ళండి.",
      source: "GOOGLE_MAPS_REFERENCE",
      isApproved: true,
      isDemo: false,
    },
  });

  console.log("Seed completed successfully.");
}

