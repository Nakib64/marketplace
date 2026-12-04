export interface ShowcasePriceTier {
  minQty: number;
  maxQty: number | null;
  unitPrice: number;
}

export interface ShowcaseProduct {
  id: string;
  slug: string;
  sku: string;
  title: string;
  materialSpec: string;
  category: string;
  unit: string;
  moq: number;
  basePrice: number;
  leadTimeDays: number;
  incoterms: string;
  supplierName: string;
  supplierLocation: string;
  kybVerified: boolean;
  onTimeRate: number;
  imageUrl: string;
  tiers: ShowcasePriceTier[];
  specs: Array<{ label: string; value: string }>;
}

export interface CategoryLookbookItem {
  title: string;
  subtitle: string;
  slug: string;
  skuCount: string;
  imageUrl: string;
}

export interface ProcurementStagePreview {
  step: string;
  title: string;
  caption: string;
  badge: string;
  imageUrl: string;
  highlightMetricLabel: string;
  highlightMetricValue: string;
  statusLine: string;
}

export const HERO_MOSAIC_PRODUCTS = [
  {
    title: 'Double-Wall Kraft Shipping Cartons',
    meta: '৳48 / pc · MOQ 500',
    tag: 'ISO 9001 · EXW DHAKA',
    imageUrl: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=900&q=85',
  },
  {
    title: 'Combed Ring-Spun Cotton Twill Fabric',
    meta: '৳310 / yd · MOQ 300',
    tag: 'OEKO-TEX · GAZIPUR',
    imageUrl: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=800&q=85',
  },
  {
    title: 'Anodized Aluminum Precision Fasteners',
    meta: '৳14 / pc · MOQ 2,000',
    tag: 'KYB VERIFIED MILL',
    imageUrl: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=85',
  },
];

export const CATEGORY_LOOKBOOKS: CategoryLookbookItem[] = [
  {
    title: 'Packaging & Corrugated',
    subtitle: 'Kraft mailers, rigid export boxes & custom die-cut inserts',
    slug: 'packaging',
    skuCount: '420+ Verified SKUs',
    imageUrl: 'https://images.unsplash.com/photo-1607166452427-7e4477079cb9?auto=format&fit=crop&w=900&q=85',
  },
  {
    title: 'Textiles & RMG Trim',
    subtitle: 'Woven cottons, combed knits, zippers & garment hardware',
    slug: 'textiles',
    skuCount: '680+ Verified SKUs',
    imageUrl: 'https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?auto=format&fit=crop&w=900&q=85',
  },
  {
    title: 'Industrial Hardware',
    subtitle: 'CNC fasteners, stainless valves & precision steel assemblies',
    slug: 'hardware',
    skuCount: '310+ Verified SKUs',
    imageUrl: 'https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=900&q=85',
  },
  {
    title: 'Corporate IT & Workspace',
    subtitle: 'Enterprise monitors, rack hardware & ergonomic studio desks',
    slug: 'corporate-it',
    skuCount: '195+ Verified SKUs',
    imageUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=900&q=85',
  },
];

export const CURATED_PRODUCTS: ShowcaseProduct[] = [
  {
    id: 'sku-kraft-01',
    slug: '5-ply-export-kraft-carton',
    sku: 'PKG-KRF-500',
    title: '5-Ply Export Corrugated Carton',
    materialSpec: '350 GSM Virgin Kraft · Moisture Sealed',
    category: 'packaging',
    unit: 'pc',
    moq: 500,
    basePrice: 54,
    leadTimeDays: 6,
    incoterms: 'EXW Dhaka',
    supplierName: 'Bengal Corrugation Works Ltd.',
    supplierLocation: 'Tejgaon Industrial Area, Dhaka',
    kybVerified: true,
    onTimeRate: 98.4,
    imageUrl: 'https://images.unsplash.com/photo-1607166452427-7e4477079cb9?auto=format&fit=crop&w=900&q=85',
    tiers: [
      { minQty: 500, maxQty: 1999, unitPrice: 54 },
      { minQty: 2000, maxQty: 4999, unitPrice: 46 },
      { minQty: 5000, maxQty: null, unitPrice: 39 },
    ],
    specs: [
      { label: 'Board Grade', value: '5-Ply BC Flute · 350 GSM' },
      { label: 'Dimensions', value: '450 × 350 × 300 mm' },
      { label: 'Burst Strength', value: '18.5 kg/cm²' },
      { label: 'Certifications', value: 'ISO 9001 · FSC Certified' },
    ],
  },
  {
    id: 'sku-txt-02',
    slug: 'organic-twill-cotton-roll',
    sku: 'TXT-TWL-300',
    title: 'Organic Brushed Cotton Twill Roll',
    materialSpec: '280 GSM · Reactive Vat Dyed',
    category: 'textiles',
    unit: 'yd',
    moq: 300,
    basePrice: 340,
    leadTimeDays: 10,
    incoterms: 'FOB Gazipur',
    supplierName: 'Padma Textile Mills PLC',
    supplierLocation: 'Tongi, Gazipur',
    kybVerified: true,
    onTimeRate: 97.2,
    imageUrl: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=900&q=85',
    tiers: [
      { minQty: 300, maxQty: 999, unitPrice: 340 },
      { minQty: 1000, maxQty: 2999, unitPrice: 305 },
      { minQty: 3000, maxQty: null, unitPrice: 278 },
    ],
    specs: [
      { label: 'Composition', value: '100% Combed Organic Cotton' },
      { label: 'Width / Weight', value: '58 in · 280 GSM' },
      { label: 'Shrinkage', value: '< 2.0% Sanforized' },
      { label: 'Certifications', value: 'OEKO-TEX Standard 100 · GOTS' },
    ],
  },
  {
    id: 'sku-hw-03',
    slug: 'ss316-flange-bolt-assembly',
    sku: 'HRD-316-2K',
    title: 'SS316 Precision Flange Bolt Set',
    materialSpec: 'Marine Grade Stainless · DIN 933',
    category: 'hardware',
    unit: 'set',
    moq: 1000,
    basePrice: 28,
    leadTimeDays: 5,
    incoterms: 'EXW Chattogram',
    supplierName: 'Karnaphuli Precision Forge',
    supplierLocation: 'Nasirabad Industrial Zone, Chattogram',
    kybVerified: true,
    onTimeRate: 99.1,
    imageUrl: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=900&q=85',
    tiers: [
      { minQty: 1000, maxQty: 4999, unitPrice: 28 },
      { minQty: 5000, maxQty: 14999, unitPrice: 23 },
      { minQty: 15000, maxQty: null, unitPrice: 19 },
    ],
    specs: [
      { label: 'Alloy', value: 'AISI 316L Stainless Steel' },
      { label: 'Thread Standard', value: 'M10 × 45mm Metric Coarse' },
      { label: 'Tensile Class', value: 'A4-80 Certified' },
      { label: 'Test Report', value: 'Mill Batch Certificate Included' },
    ],
  },
  {
    id: 'sku-it-04',
    slug: 'minimal-oak-acoustic-desk-pod',
    sku: 'OFC-OAK-020',
    title: 'Architectural Oak & Steel Workstation',
    materialSpec: 'Powder-Coated Frame · Solid Veneer',
    category: 'corporate-it',
    unit: 'unit',
    moq: 10,
    basePrice: 24500,
    leadTimeDays: 14,
    incoterms: 'DDP Dhaka Metro',
    supplierName: 'Nordic Form Bangladesh',
    supplierLocation: 'Banani / Savar Factory',
    kybVerified: true,
    onTimeRate: 96.8,
    imageUrl: 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=900&q=85',
    tiers: [
      { minQty: 10, maxQty: 24, unitPrice: 24500 },
      { minQty: 25, maxQty: 74, unitPrice: 22100 },
      { minQty: 75, maxQty: null, unitPrice: 19800 },
    ],
    specs: [
      { label: 'Surface', value: '1600 × 800 mm Matte Oak Veneer' },
      { label: 'Cable Channel', value: 'Concealed Anodized Tray' },
      { label: 'Load Capacity', value: '140 kg Static Frame' },
      { label: 'Warranty', value: '5-Year Structural Guarantee' },
    ],
  },
];

export const PROCUREMENT_STAGES: ProcurementStagePreview[] = [
  {
    step: '01',
    title: 'Source & Verify',
    caption: 'Compare photographed SKUs, studio specs, and KYB factory credentials.',
    badge: 'CATALOG & KYB',
    imageUrl: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1000&q=85',
    highlightMetricLabel: 'Verified Tier Price',
    highlightMetricValue: '৳39 / pc · MOQ 5,000',
    statusLine: 'Trade License · e-TIN · VAT/BIN Verified',
  },
  {
    step: '02',
    title: 'Multi-Line Quote Matrix',
    caption: 'Receive sealed itemized vendor quotes ranked cleanly by landed unit cost.',
    badge: 'RFQ TENDER MATRIX',
    imageUrl: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1000&q=85',
    highlightMetricLabel: 'Landed Savings vs Target',
    highlightMetricValue: '-14.2% Across 3 Vendors',
    statusLine: 'Sealed Bid Window · Side-by-Side VAT & Freight',
  },
  {
    step: '03',
    title: 'Escrow Purchase Order',
    caption: 'Fund via SSLCommerz or Corporate Bank EFT/RTGS inside an isolated escrow vault.',
    badge: 'MILESTONE ESCROW',
    imageUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=1000&q=85',
    highlightMetricLabel: 'Vault Allocation',
    highlightMetricValue: '30% Advance · 70% Upon GRN',
    statusLine: 'PO-2026-0142 · Finance Sign-Off Complete',
  },
  {
    step: '04',
    title: 'Deliver & GRN Inspection',
    caption: 'Verify challans and inspection photos before releasing funds and VAT invoices.',
    badge: 'GRN SETTLEMENT',
    imageUrl: 'https://images.unsplash.com/photo-1553413077-190dd305871c?auto=format&fit=crop&w=1000&q=85',
    highlightMetricLabel: 'Inspection Result',
    highlightMetricValue: '5,000 / 5,000 Units Accepted',
    statusLine: 'Bank EFT Payout Triggered · Tax Invoice Issued',
  },
];
