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

export const STUDIO_MEDIA = {
  kraftCartons: '/images/studio/kraft-cartons.jpg',
  cottonTwill: '/images/studio/cotton-twill.jpg',
  anodizedFasteners: '/images/studio/anodized-fasteners.jpg',
  polyMailers: '/images/studio/poly-mailers.jpg',
  ss316Flanges: '/images/studio/ss316-flanges.jpg',
  damaskLabels: '/images/studio/damask-labels.jpg',
  ergonomicChair: '/images/studio/ergonomic-chair.jpg',
  acousticWorkstation: '/images/studio/acoustic-workstation.jpg',
  packagingPallets: '/images/studio/packaging-pallets.jpg',
  textileMill: '/images/studio/textile-mill.jpg',
  corrugatorMill: '/images/studio/corrugator-mill.jpg',
  alloyFactory: '/images/studio/alloy-factory.jpg',
  warehouseInspection: '/images/studio/warehouse-inspection.jpg',
  hardwareCollection: '/images/studio/hardware-collection.jpg',
  textileCollection: '/images/studio/textile-collection.jpg',
} as const;

export const PROCUREMENT_STAGES: ProcurementStagePreview[] = [
  {
    step: '01',
    title: 'Sealed BOQ RFQ Tender',
    caption: 'Upload itemized specifications and receive blind, landed USD unit quotes from audited mills.',
    badge: 'RFQ TENDER MATRIX',
    imageUrl: STUDIO_MEDIA.warehouseInspection,
    highlightMetricLabel: '48h Avg. Quote Window',
    highlightMetricValue: '48h Avg. Quote Window',
    statusLine: 'Blind vendor bidding active · Corporate KYB & Tax ID verified',
  },
  {
    step: '02',
    title: 'Escrow-Backed Purchase Order',
    caption: 'Fund the PO into a ring-fenced USD escrow account via Stripe Checkout or Corporate ACH / SWIFT Wire.',
    badge: 'MILESTONE ESCROW',
    imageUrl: STUDIO_MEDIA.packagingPallets,
    highlightMetricLabel: '100% Capital Protected',
    highlightMetricValue: '100% Capital Protected',
    statusLine: 'Capital locked in ring-fenced USD escrow · Stripe & ACH/Wire',
  },
  {
    step: '03',
    title: 'Goods Receipt Note (GRN) Inspection',
    caption: 'Verify carton count, GSM/ECT tolerances, and defect ratios on delivery before sign-off.',
    badge: 'GRN QUALITY GATE',
    imageUrl: STUDIO_MEDIA.warehouseInspection,
    highlightMetricLabel: '98.4% On-Time GRN Pass',
    highlightMetricValue: '98.4% On-Time GRN Pass',
    statusLine: 'AQL 2.5 physical sampling & quantity audit logged prior to acceptance',
  },
  {
    step: '04',
    title: 'Verified Payout & Tax Settlement',
    caption: 'Escrow settles automatically in USD to the manufacturer via Stripe Connect or Corporate ACH upon buyer GRN approval.',
    badge: 'STRIPE & ACH SETTLEMENT',
    imageUrl: STUDIO_MEDIA.corrugatorMill,
    highlightMetricLabel: 'T+1 USD Settlement',
    highlightMetricValue: 'T+1 USD Settlement',
    statusLine: 'GRN signed · Net USD payout & commercial invoice released to supplier',
  },
];
