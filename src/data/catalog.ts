import mensFavorImg from '../assets/images/product_mens_favor_1795250623377.jpg';
import smartTrackerImg from '../assets/images/product_smart_tracker_1795250603383.jpg';
import nadResveratrolImg from '../assets/images/product_nad_resveratrol_1795250603731.jpg';
import coreaaCountertopLifestyleImg from '../assets/images/coreaa_countertop_lifestyle_1795688675630.jpg';
import heroPodiumReddishPillsImg from '../assets/images/hero_podium_reddish_pills_1795258739877.jpg';
import coreaaHeroDualStudioImg from '../assets/images/coreaa_hero_dual_studio_1795259648116.jpg';
import coreaaDualCleanPackshotImg from '../assets/images/coreaa_dual_clean_packshot_1795259648163.jpg';
import ingZincVialImg from '../assets/images/ing_zinc_vial_1795784264558.jpg';
import ingSeleniumVialImg from '../assets/images/ing_selenium_vial_1795784266393.jpg';
import ingMagnesiumVialImg from '../assets/images/ing_magnesium_vial_1795784266635.jpg';
import coreaaEmpiricalTransparencyImg from '../assets/images/coreaa_product_editorial_sunlit_1796979807640.jpg';
import hepatoxHeroStudioImg from '../assets/images/hepatox_a_hero_studio_1796981177690.jpg';
import hepatoxCleanPackshotImg from '../assets/images/hepatox_a_clean_packshot_1796981178828.jpg';
import ingMilkThistleImg from '../assets/images/ing_milk_thistle_1796982039617.jpg';
import ingNacVialImg from '../assets/images/ing_nac_vial_1796982038273.jpg';
import ingCurcuminExtractImg from '../assets/images/ing_curcumin_extract_1796982040179.jpg';
import ingDandelionExtractImg from '../assets/images/ing_dandelion_extract_1796982039573.jpg';
import ingMakoiExtractImg from '../assets/images/ing_makoi_extract_1796982041437.jpg';
import ingKalmeghExtractImg from '../assets/images/ing_kalmegh_extract_1796982043066.jpg';
import type { IngredientItem, JournalArticle, OrderRecord, Product, ReviewItem } from '../types';

type StaticAsset = string | { src: string };

function resolveAssetSrc(asset: StaticAsset): string {
  return typeof asset === 'string' ? asset : asset.src;
}

export const STUDIO_MEDIA = {
  coreaaBoxPrimary: resolveAssetSrc(coreaaDualCleanPackshotImg),
  coreaaBoxSecondary: '/images/coreaa-box-2.png',
  coreaaBoxBack: '/images/coreaa-box-back.png',
  heroStudioBg: resolveAssetSrc(heroPodiumReddishPillsImg),
  heroDualShowcase: resolveAssetSrc(coreaaHeroDualStudioImg),
  heroMobileBg: '/images/hero-mobile-bg.png',
  mensFavor: resolveAssetSrc(mensFavorImg),
  smartTracker: resolveAssetSrc(smartTrackerImg),
  nadResveratrol: resolveAssetSrc(nadResveratrolImg),
  clinicalLifestyle: resolveAssetSrc(coreaaCountertopLifestyleImg),
  ingAshwagandha: '/images/ing-ashwagandha.png',
  ingAstaxanthin: '/images/ing-astaxanthin.png',
  ingLArginine: '/images/ing-l-arginine.png',
  ingLCitrulline: '/images/ing-l-citrulline.png',
  ingLTheanine: '/images/ing-l-theanine.png',
  ingLycopene: '/images/ing-lycopene.png',
  ingMultiminerals: '/images/ing-multiminerals.png',
  ingMultivitamins: '/images/ing-multivitamins.png',
  ingPanaxGinseng: '/images/ing-panax-ginseng.png',
  ingPiperine: '/images/ing-piperine.png',
  ingTaurine: '/images/ing-taurine.png',
  ingZinc: resolveAssetSrc(ingZincVialImg),
  ingSelenium: resolveAssetSrc(ingSeleniumVialImg),
  ingMagnesium: resolveAssetSrc(ingMagnesiumVialImg),
  coreaaElevenCompounds: '/assets/aistudio/coreaa_11_compounds_hd.webp',
  coreaaLabelDisclosure: '/assets/aistudio/coreaa_label_disclosure_hd.webp',
  coreaaDailyStripEditorial: '/assets/aistudio/coreaa_daily_strip_hd.webp',
  coreaaAfternoonRoutine: '/assets/aistudio/coreaa_afternoon_routine_hd.webp',
  coreaaStripPodium: '/assets/aistudio/WhatsApp_Image_2026-11-28_at_7.31.47_PM_345c3f73.jpeg',
  empiricalTransparencyEditorial: resolveAssetSrc(coreaaEmpiricalTransparencyImg),
  hepatoxHeroStudio: resolveAssetSrc(hepatoxHeroStudioImg),
  hepatoxCleanPackshot: resolveAssetSrc(hepatoxCleanPackshotImg),
  hepatoxBackLabel: '/assets/aistudio/hepatox_a_back_label.webp',
  ingMilkThistle: resolveAssetSrc(ingMilkThistleImg),
  ingNac: resolveAssetSrc(ingNacVialImg),
  ingCurcumin: resolveAssetSrc(ingCurcuminExtractImg),
  ingDandelion: resolveAssetSrc(ingDandelionExtractImg),
  ingMakoi: resolveAssetSrc(ingMakoiExtractImg),
  ingKalmegh: resolveAssetSrc(ingKalmeghExtractImg),
};

export const JOURNAL_COVER_PRESETS = [
  {
    label: 'Daily Supplement Strip Flat-Lay',
    url: STUDIO_MEDIA.coreaaDailyStripEditorial,
  },
  {
    label: '11 Active Compounds Studio',
    url: STUDIO_MEDIA.coreaaElevenCompounds,
  },
  {
    label: 'Supplement Label Transparency',
    url: STUDIO_MEDIA.coreaaLabelDisclosure,
  },
  {
    label: 'Afternoon Energy Routine',
    url: STUDIO_MEDIA.coreaaAfternoonRoutine,
  },
  {
    label: 'Astaxanthin Assay Visual',
    url: STUDIO_MEDIA.ingAstaxanthin,
  },
  {
    label: 'Ashwagandha Botanical Visual',
    url: STUDIO_MEDIA.ingAshwagandha,
  },
  {
    label: 'Zinc Mineral Vial',
    url: STUDIO_MEDIA.ingZinc,
  },
  {
    label: 'Magnesium Bisglycinate Vial',
    url: STUDIO_MEDIA.ingMagnesium,
  },
];

export function resolveJournalImage(imageUrl?: string): string {
  if (!imageUrl) return STUDIO_MEDIA.coreaaDailyStripEditorial;
  const legacyMap: Record<string, string> = {
    '/images/ing-l-citrulline.png': STUDIO_MEDIA.coreaaElevenCompounds,
    '/images/ing-ashwagandha.png': STUDIO_MEDIA.coreaaLabelDisclosure,
    '/images/ing-astaxanthin.png': STUDIO_MEDIA.coreaaDailyStripEditorial,
    '/images/ing-panax-ginseng.png': STUDIO_MEDIA.coreaaAfternoonRoutine,
    '/images/ing-multivitamins.png': STUDIO_MEDIA.coreaaElevenCompounds,
  };
  return legacyMap[imageUrl] || imageUrl;
}

export interface HeroProductImage {
  id?: string;
  src: string;
  alt: string;
}

export interface HeroMediaInput {
  id?: string;
  src: string;
  alt?: string;
}

const DEFAULT_HERO_ALT =
  'COREAA Daily Vitality 1x10 tablets front and back packaging side-by-side on navy studio podium with reddish-brown coated tablets';

export function getValidHeroImages(
  images?: ReadonlyArray<HeroMediaInput | string | null | undefined>
): HeroProductImage[] {
  if (!Array.isArray(images)) return [];
  const valid: HeroProductImage[] = [];
  for (const entry of images) {
    if (typeof entry === 'string') {
      const trimmed = entry.trim();
      if (trimmed) {
        valid.push({ src: trimmed, alt: DEFAULT_HERO_ALT });
      }
    } else if (entry && typeof entry.src === 'string') {
      const trimmed = entry.src.trim();
      if (trimmed) {
        valid.push({
          id: entry.id,
          src: trimmed,
          alt: entry.alt?.trim() || DEFAULT_HERO_ALT,
        });
      }
    }
  }
  return valid;
}

export const COREAA_HERO_IMAGES: HeroProductImage[] = [
  {
    id: 'coreaa',
    src: STUDIO_MEDIA.heroDualShowcase,
    alt: DEFAULT_HERO_ALT,
  },
  {
    id: 'hepatox-a',
    src: STUDIO_MEDIA.hepatoxHeroStudio,
    alt: 'HEPATOX-A Liver Health Support 1x10 tablets horizontal carton with silver aluminium foil strip on dark navy studio podium',
  },
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'coreaa-daily-vitality',
    sku: 'TBD-CR-001',
    name: 'COREAA™ Daily Vitality',
    subtitle: 'Advance Balanced Wellness Formula',
    slug: 'coreaa-daily-vitality',
    category: 'Daily Vitality',
    shortDescription:
      'Comprehensive multivitamin, botanical, and amino acid strip featuring L-Arginine, Panax Ginseng, Ashwagandha, and marine Astaxanthin.',
    fullDescription:
      'COREAA™ Daily Vitality is engineered as an all-in-one daily nutraceutical protocol for active adults, professionals, and athletes seeking steady cellular energy without stimulant crashes. Each Aluminium Foil Strip seals 10 coated tablets containing 11 synergistic compounds—combining nitric-oxide amino precursors, standardized botanical roots, lipid-soluble antioxidants, and 95% Piperine for measurable bio-absorption.',
    regularPrice: 320,
    salePrice: 270,
    costPrice: 185,
    subscriptionPrice: 270,
    stock: 142,
    lowStockThreshold: 25,
    status: 'Published',
    rating: 4.4,
    reviewCount: 3420,
    image: STUDIO_MEDIA.coreaaBoxPrimary,
    gallery: [
      STUDIO_MEDIA.coreaaBoxPrimary,
      STUDIO_MEDIA.heroDualShowcase,
      STUDIO_MEDIA.coreaaBoxBack,
    ],
    packSize: '1 × 10 Coated Tablets',
    dosageNote: '₹27.00 / dose',
    keyActives: ['L-Arginine 100mg', 'Panax Ginseng 100mg', 'Ashwagandha 200mg', 'Astaxanthin 8mg'],
    biomarkers: ['Nitric Oxide', 'Cortisol Control', 'Cellular NAD+'],
    clinicalCertified: true,
    createdAt: '18 Feb 2025',
    featuredTag: 'Flagship Bestseller',
  },
  {
    id: 'hepatox-a-liver-support',
    sku: 'TBD-HP-002',
    name: 'HEPATOX-A Liver Health Support',
    subtitle: 'Advanced Herbal & Nutrient Formula',
    slug: 'hepatox-a',
    category: 'Botanicals',
    shortDescription:
      'Targeted 12-compound liver health and detoxification strip combining Milk Thistle 80%, N-Acetyl L-Cysteine (NAC), Curcumin 95%, Choline, and hepatic botanicals.',
    fullDescription:
      'HEPATOX-A Liver Health Support is an advanced herbal and nutrient formula crafted for comprehensive hepatic detoxification, fatty liver management, digestive metabolism, and cellular antioxidant defense. Each moisture-sealed Aluminium Foil Strip contains 10 coated tablets uniting standardized Milk Thistle (150mg), NAC (100mg), Curcumin 95% (50mg), Choline, L-Taurine, L-Methionine, Makoi, Dandelion, Punarnava, Kalmegh, 95% Piperine, and 100% RDA Vitamin B12.',
    regularPrice: 340,
    salePrice: 290,
    costPrice: 175,
    subscriptionPrice: 290,
    stock: 160,
    lowStockThreshold: 25,
    status: 'Published',
    rating: 4.4,
    reviewCount: 410,
    image: STUDIO_MEDIA.hepatoxCleanPackshot,
    gallery: [
      STUDIO_MEDIA.hepatoxCleanPackshot,
      STUDIO_MEDIA.hepatoxHeroStudio,
      STUDIO_MEDIA.hepatoxBackLabel,
    ],
    packSize: '1 × 10 Coated Tablets',
    dosageNote: '₹29.00 / dose',
    keyActives: [
      'Milk Thistle 80% 150mg',
      'N-Acetyl L-Cysteine 100mg',
      'Curcumin 95% 50mg',
      'Choline 50mg',
    ],
    biomarkers: ['Liver Detoxification', 'Fatty Liver Support', 'Digestive Metabolism'],
    clinicalCertified: true,
    createdAt: '10 Dec 2026',
    featuredTag: 'New Launch',
  },
  {
    id: 'mens-favor-stamina',
    sku: 'TBD-MF-013',
    name: "Men's Favor Daily Stamina Complex",
    subtitle: 'Bio-Fermented Endocrine & Cellular Fuel',
    slug: 'mens-favor-daily-stamina',
    category: 'Energy & Stamina',
    shortDescription:
      'Advanced bio-fermentation daily complex formulated for physical stamina, endocrine equilibrium, and sustained mitochondrial output.',
    fullDescription:
      "Formulated under cGMP protocols, Men's Favor combines standardized Peruvian Maca root extract, chelated Zinc Picolinate, and targeted botanical precursors to support free vitality markers, endurance training recovery, and restorative stress response.",
    regularPrice: 2499,
    salePrice: 1499,
    costPrice: 520,
    subscriptionPrice: 1274,
    stock: 86,
    lowStockThreshold: 25,
    status: 'Published',
    rating: 4.4,
    reviewCount: 890,
    image: STUDIO_MEDIA.mensFavor,
    gallery: [STUDIO_MEDIA.mensFavor, STUDIO_MEDIA.ingPanaxGinseng, STUDIO_MEDIA.ingAshwagandha],
    packSize: '60 Vegetarian Capsules',
    dosageNote: '₹49.96 / serving',
    keyActives: ['Maca Root Extract', 'Zinc Picolinate', 'Standardized Ginseng', 'Piperine 95%'],
    biomarkers: ['Free Testosterone', 'Nitric Oxide'],
    clinicalCertified: true,
    createdAt: '14 Feb 2025',
    featuredTag: 'Bio-Fermented',
  },
  {
    id: 'cellular-nad-resveratrol',
    sku: 'TBD-NAD-008',
    name: 'TBD Cellular NAD+ & Resveratrol',
    subtitle: 'Micronized Longevity Co-Factor',
    slug: 'cellular-nad-resveratrol',
    category: 'Cellular Health',
    shortDescription:
      '99.8% pure micronized Trans-Resveratrol and bioavailable cellular NAD+ precursors engineered to activate SIRT1 longevity pathways.',
    fullDescription:
      'Designed for longevity-focused protocols, TBD Cellular NAD+ & Resveratrol pairs pharmaceutical-grade nicotinamide precursors with 250mg micronized Trans-Resveratrol and BioPerine® to sustain intracellular ATP synthesis and DNA repair resilience.',
    regularPrice: 3499,
    salePrice: 2999,
    costPrice: 1120,
    subscriptionPrice: 2549,
    stock: 64,
    lowStockThreshold: 20,
    status: 'Published',
    rating: 4.4,
    reviewCount: 1150,
    image: STUDIO_MEDIA.nadResveratrol,
    gallery: [STUDIO_MEDIA.nadResveratrol, STUDIO_MEDIA.ingAstaxanthin, STUDIO_MEDIA.ingLArginine],
    packSize: '60 Delayed-Release Capsules',
    dosageNote: '₹99.96 / serving',
    keyActives: ['99.8% Pure NMN', 'Trans-Resveratrol 250mg', 'Piperine Enhancer'],
    biomarkers: ['Cellular NAD+', 'Cortisol Control'],
    clinicalCertified: true,
    createdAt: '09 Feb 2025',
    featuredTag: 'Mitochondrial',
  },
  {
    id: 'smart-vitality-tracker',
    sku: 'TBD-HW-003',
    name: 'TBD Health & Vitality Smart Tracker',
    subtitle: 'Continuous HRV & Sleep Architecture Hardware',
    slug: 'tbd-smart-vitality-tracker',
    category: 'Daily Vitality',
    shortDescription:
      'Grade-5 brushed titanium biometric sensor with 7-day battery runtime, continuous HRV spectrum tracking, and 50m waterproofing.',
    fullDescription:
      'Close the feedback loop on your supplementation regimen. The TBD Health & Vitality Smart Tracker measures resting heart rate variability, deep-stage sleep recovery, and circadian readiness with dual-wavelength optical plethysmography.',
    regularPrice: 6499,
    salePrice: 4999,
    costPrice: 2350,
    stock: 18,
    lowStockThreshold: 25,
    status: 'Published',
    rating: 4.4,
    reviewCount: 420,
    image: STUDIO_MEDIA.smartTracker,
    gallery: [STUDIO_MEDIA.smartTracker, STUDIO_MEDIA.heroStudioBg],
    packSize: 'Titanium Sensor + Dock',
    dosageNote: '7-day battery',
    keyActives: ['HRV Spectrum', 'Sleep Architecture', '50m Waterproof', 'USB-C Magnetic Dock'],
    biomarkers: ['Cortisol Control', 'Cellular NAD+'],
    clinicalCertified: true,
    createdAt: '02 Feb 2025',
    featuredTag: 'Bio-Device',
  },
  {
    id: 'ashwagandha-ksm66',
    sku: 'TBD-AS-009',
    name: 'TBD Ashwagandha Root Extract',
    subtitle: '500mg KSM-66 Standardized Root Extract',
    slug: 'tbd-ashwagandha-root-extract',
    category: 'Botanicals',
    shortDescription:
      'Full-spectrum root-only Withania Somnifera extract standardized to 5% withanolides for calm daytime clarity and stress resilience.',
    fullDescription:
      'Extracted using a clean green-chemistry aqueous process without chemical solvents, our KSM-66 Ashwagandha supports balanced diurnal cortisol curves, physical strength output, and restful evening recovery.',
    regularPrice: 1299,
    salePrice: 999,
    costPrice: 310,
    subscriptionPrice: 849,
    stock: 210,
    lowStockThreshold: 30,
    status: 'Published',
    rating: 4.4,
    reviewCount: 640,
    image: STUDIO_MEDIA.ingAshwagandha,
    gallery: [STUDIO_MEDIA.ingAshwagandha, STUDIO_MEDIA.ingLTheanine],
    packSize: '60 Vegan Capsules',
    dosageNote: '₹16.65 / capsule',
    keyActives: ['500mg KSM-66 Root', '5% Withanolides', 'Solvent-Free Extraction'],
    biomarkers: ['Cortisol Control'],
    clinicalCertified: true,
    createdAt: '28 Jan 2025',
  },
  {
    id: 'multivitamin-softgels',
    sku: 'TBD-MV-004',
    name: 'TBD Multivitamin Softgels',
    subtitle: 'Cold-Pressed Omega + Bioactive B-Complex & D3',
    slug: 'tbd-multivitamin-softgels',
    category: 'Multivitamins',
    shortDescription:
      'Lipid-suspended methylated vitamins D3, K2 (MK-7), active B-complex, and chelated trace minerals for complete daily coverage.',
    fullDescription:
      'Formulated in cold-pressed softgels to preserve fat-soluble stability, TBD Multivitamin bridges foundational dietary gaps with methylated folate, B12, Vitamin D3 + K2, and highly bioavailable Selenium and Zinc.',
    regularPrice: 2199,
    salePrice: 1799,
    costPrice: 680,
    subscriptionPrice: 1529,
    stock: 14,
    lowStockThreshold: 25,
    status: 'Published',
    rating: 4.4,
    reviewCount: 515,
    image: STUDIO_MEDIA.ingMultivitamins,
    gallery: [STUDIO_MEDIA.ingMultivitamins, STUDIO_MEDIA.ingMultiminerals],
    packSize: '60 Lipid Softgels',
    dosageNote: '₹29.98 / softgel',
    keyActives: ['Vitamin D3 + K2', 'Methylated B-Complex', 'Chelated Zinc & Selenium'],
    biomarkers: ['Cellular NAD+', 'Nitric Oxide'],
    clinicalCertified: true,
    createdAt: '21 Jan 2025',
  },
];

export const COREAA_INGREDIENTS: IngredientItem[] = [
  {
    id: 'l-arginine',
    name: 'L-Arginine',
    dosage: '100 mg',
    category: 'Amino Acids',
    image: STUDIO_MEDIA.ingLArginine,
    benefits: ['Supports vascular blood circulation', 'Aids physical energy & stamina'],
    clinicalNote: 'Direct substrate for endothelial nitric oxide synthase (eNOS).',
  },
  {
    id: 'l-citrulline',
    name: 'L-Citrulline',
    dosage: '100 mg',
    category: 'Amino Acids',
    image: STUDIO_MEDIA.ingLCitrulline,
    benefits: ['Sustains nitric oxide (NO) synthesis', 'Supports blood flow & endurance output'],
    clinicalNote: 'Bypasses hepatic first-pass metabolism for steady plasma arginine elevation.',
  },
  {
    id: 'l-theanine',
    name: 'L-Theanine',
    dosage: '100 mg',
    category: 'Amino Acids',
    image: STUDIO_MEDIA.ingLTheanine,
    benefits: ['Promotes alpha-wave mental calmness', 'Supports composed focus without sedation'],
    clinicalNote: 'Derived from Camellia sinensis green tea polyphenols.',
  },
  {
    id: 'taurine',
    name: 'Taurine',
    dosage: '100 mg',
    category: 'Amino Acids',
    image: STUDIO_MEDIA.ingTaurine,
    benefits: ['Supports cardiovascular osmoregulation', 'Helps maintain cellular hydration & endurance'],
    clinicalNote: 'Conditionally essential sulfonic amino acid concentrated in cardiac tissue.',
  },
  {
    id: 'panax-ginseng',
    name: 'Panax Ginseng',
    dosage: '100 mg',
    category: 'Botanicals',
    image: STUDIO_MEDIA.ingPanaxGinseng,
    benefits: ['Natural vitality & stamina botanical', 'Helps counter mental and physical fatigue'],
    clinicalNote: 'Standardized ginsenoside root extract assayed via HPLC.',
  },
  {
    id: 'ashwagandha',
    name: 'Ashwagandha',
    dosage: '200 mg',
    category: 'Botanicals',
    image: STUDIO_MEDIA.ingAshwagandha,
    benefits: ['Modulates everyday stress response', 'Supports strength, stamina & equilibrium'],
    clinicalNote: 'Withania Somnifera root extract standardized for active withanolides.',
  },
  {
    id: 'lycopene',
    name: 'Lycopene',
    dosage: '10 mg',
    category: 'Antioxidants',
    image: STUDIO_MEDIA.ingLycopene,
    benefits: ['Potent carotenoid free-radical defense', 'Supports cardiovascular & cellular health'],
    clinicalNote: 'Lipid-soluble natural vine carotenoid stabilized against oxidation.',
  },
  {
    id: 'astaxanthin',
    name: 'Astaxanthin',
    dosage: '8 mg',
    category: 'Antioxidants',
    image: STUDIO_MEDIA.ingAstaxanthin,
    benefits: ['Spans full phospholipid cell membrane', 'Defends skin, ocular & neural mitochondria'],
    clinicalNote: 'Derived from Haematococcus pluvialis microalgae.',
  },
  {
    id: 'multivitamins',
    name: 'Multivitamins',
    dosage: 'B-Complex, C, D3, K2',
    category: 'Micros & Bio-Enhancer',
    image: STUDIO_MEDIA.ingMultivitamins,
    benefits: ['Fuels daily cellular energy metabolism', 'Supports immune defense & bone density'],
    clinicalNote: 'Calibrated to bioavailable daily reference intakes without megadose excess.',
  },
  {
    id: 'zinc',
    name: 'Zinc',
    dosage: 'Zn',
    category: 'Micros & Bio-Enhancer',
    image: STUDIO_MEDIA.ingZinc,
    imageAlt: 'Zinc concept image with a labeled vial and a silver-toned sample.',
    benefits: ['Supports normal immune function', 'Supports normal cellular metabolism'],
    clinicalNote: 'Immune & Cellular Support',
  },
  {
    id: 'selenium-spe',
    name: 'Selenium (SPE)',
    dosage: 'Se',
    category: 'Micros & Bio-Enhancer',
    image: STUDIO_MEDIA.ingSelenium,
    imageAlt: 'Selenium concept image with an amber vial labeled Se and a glass dish.',
    benefits: ['Supports antioxidant enzyme activity', 'Supports normal thyroid function'],
    clinicalNote: 'Antioxidant Defense',
  },
  {
    id: 'magnesium-bisglycinate',
    name: 'Magnesium Bisglycinate',
    dosage: 'Mg',
    category: 'Micros & Bio-Enhancer',
    image: STUDIO_MEDIA.ingMagnesium,
    imageAlt: 'Magnesium concept image with a labeled vial and a ceramic sample dish.',
    benefits: ['Supports normal energy metabolism', 'Supports normal muscle relaxation & function'],
    clinicalNote: 'Relaxation, Energy & Muscle Support',
  },
  {
    id: 'piperine',
    name: 'Piperine 95%',
    dosage: '3 mg',
    category: 'Micros & Bio-Enhancer',
    image: STUDIO_MEDIA.ingPiperine,
    benefits: ['Enhances nutrient bio-absorption', 'Amplifies carotenoid & botanical uptake'],
    clinicalNote: 'Standardized black pepper alkaloid extract inhibiting premature glucuronidation.',
  },
];

export interface HepatoxIngredient {
  id: string;
  name: string;
  dosage: string;
  rda?: string;
  pillar: 'Detox & Glutathione' | 'Hepatic Botanicals' | 'Lipotropic & Metabolic' | 'Bio-Enhancer & Vitamin';
  image: string;
  imageAlt: string;
  benefits: [string, string];
  clinicalNote: string;
}

export const HEPATOX_A_INGREDIENTS: HepatoxIngredient[] = [
  {
    id: 'milk-thistle',
    name: 'Milk Thistle Extract 80%',
    dosage: '150 mg',
    pillar: 'Hepatic Botanicals',
    image: STUDIO_MEDIA.ingMilkThistle,
    imageAlt: 'Fresh purple Milk Thistle flower beside a porcelain bowl of seeds and standardized silymarin extract powder',
    benefits: [
      'Standardized to 80% Silymarin for hepatocyte membrane protection',
      'Supports natural liver cell regeneration and detoxification pathways',
    ],
    clinicalNote: 'Primary standardized botanical hepatoprotectant.',
  },
  {
    id: 'nac',
    name: 'N-Acetyl L-Cysteine (NAC)',
    dosage: '100 mg',
    pillar: 'Detox & Glutathione',
    image: STUDIO_MEDIA.ingNac,
    imageAlt: 'Laboratory glass vial labeled NAC beside a frosted watch dish of pure white N-Acetyl L-Cysteine crystalline powder',
    benefits: [
      'Direct precursor for intracellular glutathione synthesis',
      'Neutralizes oxidative stress inside liver tissue',
    ],
    clinicalNote: 'Master hepatic antioxidant precursor.',
  },
  {
    id: 'makoi',
    name: 'Makoi Extract',
    dosage: '50 mg',
    pillar: 'Hepatic Botanicals',
    image: STUDIO_MEDIA.ingMakoi,
    imageAlt: 'Fresh Solanum nigrum Makoi botanical sprig with green leaves, tiny white blossoms, and glossy dark berries beside herbal extract powder',
    benefits: [
      'Traditional Solanum nigrum hepatic botanical extract',
      'Supports calm liver enzyme balance and digestive comfort',
    ],
    clinicalNote: 'Standardized herbal liver-soothing extract.',
  },
  {
    id: 'dandelion',
    name: 'Dandelion Extract',
    dosage: '50 mg',
    pillar: 'Hepatic Botanicals',
    image: STUDIO_MEDIA.ingDandelion,
    imageAlt: 'Fresh yellow dandelion flowers, green serrated leaves, and dried dandelion root cross-sections on clean travertine stone',
    benefits: [
      'Promotes healthy bile flow and fat emulsification',
      'Aids post-meal digestion and natural fluid balance',
    ],
    clinicalNote: 'Bitter botanical supporting hepatobiliary clearance.',
  },
  {
    id: 'curcumin-95',
    name: 'Curcumin (95% Curcuminoids)',
    dosage: '50 mg',
    pillar: 'Detox & Glutathione',
    image: STUDIO_MEDIA.ingCurcumin,
    imageAlt: 'Fresh sliced golden turmeric rhizome beside a white ceramic bowl of 95% standardized curcuminoid extract powder',
    benefits: [
      'High-potency 95% standardized curcuminoid antioxidant complex',
      'Supports balanced inflammatory signaling in liver cells',
    ],
    clinicalNote: 'Bio-paired with 95% Piperine for enhanced absorption.',
  },
  {
    id: 'choline',
    name: 'Choline',
    dosage: '50 mg',
    pillar: 'Lipotropic & Metabolic',
    image: STUDIO_MEDIA.ingLArginine,
    imageAlt: 'Molecular lipotropic structure visual representing Choline phospholipid cofactor',
    benefits: [
      'Essential lipotropic nutrient for fatty liver management',
      'Supports healthy lipid transport out of hepatic tissue',
    ],
    clinicalNote: 'Critical structural phospholipid & VLDL cofactor.',
  },
  {
    id: 'l-taurine-hep',
    name: 'L-Taurine',
    dosage: '50 mg',
    pillar: 'Lipotropic & Metabolic',
    image: STUDIO_MEDIA.ingTaurine,
    imageAlt: 'Pure crystalline L-Taurine amino acid powder in a glass laboratory petri dish with micro-spatula',
    benefits: [
      'Conjugates bile acids for smoother fat digestion',
      'Protects hepatic mitochondria from metabolic stress',
    ],
    clinicalNote: 'Sulfur-containing amino acid supporting bile conjugation.',
  },
  {
    id: 'l-methionine',
    name: 'L-Methionine',
    dosage: '50 mg',
    pillar: 'Lipotropic & Metabolic',
    image: STUDIO_MEDIA.ingLCitrulline,
    imageAlt: 'Pure white crystalline L-Methionine sulfur amino acid powder in a frosted laboratory dish with ceramic spoon',
    benefits: [
      'Essential methyl donor supporting Phase II liver detoxification',
      'Works alongside Choline to support fat metabolism in the liver',
    ],
    clinicalNote: 'Essential sulfur amino acid & lipotropic cofactor.',
  },
  {
    id: 'punarnava',
    name: 'Punarnava Extract',
    dosage: '50 mg',
    pillar: 'Hepatic Botanicals',
    image: STUDIO_MEDIA.ingAshwagandha,
    imageAlt: 'Dried Punarnava botanical roots alongside fresh green leaves on a clean off-white studio surface',
    benefits: [
      'Boerhavia diffusa root extract supporting hepatic renewal',
      'Helps maintain healthy metabolic and digestive vitality',
    ],
    clinicalNote: 'Classical rejuvenative botanical for hepatic wellness.',
  },
  {
    id: 'kalmegh',
    name: 'Kalmegh Extract',
    dosage: '50 mg',
    pillar: 'Hepatic Botanicals',
    image: STUDIO_MEDIA.ingKalmegh,
    imageAlt: 'Fresh green Kalmegh Andrographis paniculata leaves and tiny white-violet blossoms beside fine standardized herbal extract powder',
    benefits: [
      'Andrographis paniculata extract rich in active andrographolides',
      'Supports liver enzyme resilience and immune defense',
    ],
    clinicalNote: 'Bitter hepatic tonic standardized for bioactive potency.',
  },
  {
    id: 'piperine-hep',
    name: 'Piperine 95%',
    dosage: '2.5 mg',
    pillar: 'Bio-Enhancer & Vitamin',
    image: STUDIO_MEDIA.ingPiperine,
    imageAlt: 'Whole dried black peppercorns in a matte white porcelain dish representing 95% Piperine extract',
    benefits: [
      'Standardized to NLT 95% Piperine content',
      'Amplifies intestinal bioavailability of Curcumin & botanicals',
    ],
    clinicalNote: 'Clinically calibrated botanical absorption enhancer.',
  },
  {
    id: 'vitamin-b12',
    name: 'Vitamin B12',
    dosage: '2.2 mcg',
    rda: '100% RDA',
    pillar: 'Bio-Enhancer & Vitamin',
    image: STUDIO_MEDIA.ingMultivitamins,
    imageAlt: 'Studio vitamin micronutrient showcase representing Vitamin B12 100% RDA metabolic support',
    benefits: [
      'Delivers 100% daily RDA for cellular energy metabolism',
      'Supports methylation pathways and red blood cell formation',
    ],
    clinicalNote: 'Essential hepatic methylation and metabolic vitamin.',
  },
];

export const INITIAL_REVIEWS: ReviewItem[] = [
  {
    id: 'rev-1',
    author: 'Rahul Sharma',
    initials: 'RS',
    location: 'Bengaluru, IN',
    role: 'Product Architect',
    rating: 5,
    productName: 'COREAA™ Daily Vitality',
    title: 'Steady clarity from 9 AM through evening training',
    quote:
      'Really smooth shopping experience and noticeable daily consistency. The ingredient transparency made it easy to evaluate dosages before ordering, and the amino-botanical profile replaced my afternoon espresso.',
    batchCode: 'LOT-2025-CR9',
    date: 'February 2025',
    verified: true,
  },
  {
    id: 'rev-2',
    author: 'Priya Verma',
    initials: 'PV',
    location: 'Mumbai, IN',
    role: 'Clinical Researcher',
    rating: 5,
    productName: 'COREAA™ Daily Vitality',
    title: 'Zero gastric discomfort and clean Aluminium Foil Strip format',
    quote:
      'I appreciate the clean formulation specs and compact Aluminium Foil Strip that travels easily in my work bag. Having Astaxanthin, L-Theanine, and Ashwagandha calibrated together simplifies my morning protocol.',
    batchCode: 'LOT-2025-CR9',
    date: 'January 2025',
    verified: true,
  },
  {
    id: 'rev-3',
    author: 'Aman Gupta',
    initials: 'AG',
    location: 'New Delhi, IN',
    role: 'Endurance Cyclist',
    rating: 4,
    productName: "Men's Favor Daily Stamina Complex",
    title: 'Clear labeling and measurable recovery consistency',
    quote:
      'The product details and clinical dosing notes are presented clearly without exaggerated hype. Recovery between long weekend rides improved steadily over my first four weeks.',
    batchCode: 'LOT-2025-MF2',
    date: 'January 2025',
    verified: true,
  },
  {
    id: 'rev-4',
    author: 'Neha Singh',
    initials: 'NS',
    location: 'Hyderabad, IN',
    role: 'Operations Director',
    rating: 5,
    productName: 'COREAA™ Daily Vitality',
    title: 'Thoughtfully organized transparency in one place',
    quote:
      'Everything was nicely organized from ingredient verification to cold-chain delivery updates. Within three weeks my afternoon fatigue flattened out completely without any jittery edge.',
    batchCode: 'LOT-2025-CR8',
    date: 'December 2024',
    verified: true,
  },
  {
    id: 'rev-5',
    author: 'Vikram Deshmukh',
    initials: 'VD',
    location: 'Pune, IN',
    role: 'Software Lead',
    rating: 3,
    productName: 'COREAA™ Daily Vitality',
    title: 'Solid formulation, though tablets are slightly large',
    quote:
      'The transparent milligram disclosure and aluminium foil strip packaging are genuinely reassuring. Energy feels steady after two weeks, though I wish the coated tablet size was slightly smaller to swallow.',
    batchCode: 'LOT-2025-CR8',
    date: 'January 2025',
    verified: true,
  },
  {
    id: 'rev-6',
    author: 'Karan Mehta',
    initials: 'KM',
    location: 'Ahmedabad, IN',
    role: 'Consultant',
    rating: 2,
    productName: 'COREAA™ Daily Vitality',
    title: 'Expected faster results within the first strip',
    quote:
      'Label clarity and COA access are great, but over my first 10-tablet strip I noticed only mild changes in afternoon focus. Courier delivery to my pincode also took two days longer than estimated.',
    batchCode: 'LOT-2025-CR7',
    date: 'December 2024',
    verified: true,
  },
  {
    id: 'rev-7',
    author: 'Ritu Kapoor',
    initials: 'RK',
    location: 'Jaipur, IN',
    role: 'Verified Buyer',
    rating: 1,
    productName: 'COREAA™ Daily Vitality',
    title: 'Outer carton arrived dented during transit',
    quote:
      'The inner aluminium foil strip was intact, but the outer carton was crushed during courier transit. Support responded quickly for a replacement, though transit packaging should be sturdier.',
    batchCode: 'LOT-2025-CR7',
    date: 'November 2024',
    verified: true,
  },
];

export const JOURNAL_ARTICLES: JournalArticle[] = [
  {
    id: 'synergistic-bioavailability',
    digestNumber: 'Featured Assay #882',
    title: 'The Science of Synergistic Bioavailability: Why L-Citrulline and Astaxanthin Belong Together',
    category: 'Ingredients',
    readTime: '6 min read',
    author: 'Dr. Rhea Sen',
    authorRole: 'Chief Formulation Scientist',
    date: 'May 2025',
    studyRef: 'Clinical Study Ref #882',
    image: STUDIO_MEDIA.ingAstaxanthin,
    excerpt:
      'Understanding how combining nitric oxide amino precursors with microalgae carotenoids protects vascular endothelium and drives sustained daytime alertness without adrenal burnout.',
    featured: true,
    body: [
      'True cellular vitality depends on two interdependent bottlenecks: microvascular delivery of oxygen and nutrients, and protection of mitochondrial membranes from the oxidative byproducts of ATP generation. Most single-ingredient supplements address one side of the equation while ignoring the other.',
      'L-Citrulline paired with L-Arginine provides both immediate and sustained substrate availability for endothelial nitric oxide synthase. Unlike L-Arginine alone—which undergoes rapid arginase breakdown in the gut—L-Citrulline bypasses hepatic first-pass clearance and converts steadily inside renal pathways, maintaining smoother plasma levels across the workday.',
      'Once circulation carries metabolic fuel into active muscle and neural tissue, lipid-soluble Haematococcus pluvialis Astaxanthin spans both polar and non-polar layers of the cell membrane. Paired with 3mg of standardized 95% Piperine to enhance intestinal uptake, the combined matrix sustains physical stamina while shielding cellular membranes against oxidative stress.',
    ],
  },
  {
    id: 'everyday-nutrition',
    digestNumber: 'Digest #01',
    title: 'Understanding the Importance of Everyday Micronutrient Density',
    category: 'Nutrition',
    readTime: '4 min read',
    author: 'Dr. Kavita Menon',
    authorRole: 'Nutritional Biochemist',
    date: 'April 2025',
    image: STUDIO_MEDIA.clinicalLifestyle,
    excerpt:
      'Consistent foundational nutrition supports enzymatic pathways, immune readiness, and cognitive resilience. Small, repeatable daily habits outperform drastic short-term overhauls.',
    body: [
      'Modern urban diets frequently satisfy caloric requirements while leaving silent gaps in trace minerals such as Magnesium, Zinc, Selenium, and fat-soluble Vitamins D3 and K2. Because these micronutrients serve as essential cofactors for over 300 metabolic enzymes, even mild subclinical deficiencies manifest as afternoon mental fog and sluggish recovery.',
      'Closing micronutrient gaps requires consistency rather than megadosing. Pairing whole-food meals rich in polyphenols with a calibrated daily multivitamin and multimineral complex stabilizes baseline metabolic output across weeks and months.',
    ],
  },
  {
    id: 'consistent-fitness-routine',
    digestNumber: 'Digest #02',
    title: 'Building a Sustainable Kinetic Routine Without Cortisol Overload',
    category: 'Fitness & Lifestyle',
    readTime: '5 min read',
    author: 'Arjun Malhotra',
    authorRole: 'Performance Physiologist',
    date: 'April 2025',
    image: STUDIO_MEDIA.ingPanaxGinseng,
    excerpt:
      'Structuring Zone 2 aerobic base work, resistance sessions, and structured recovery windows to build lasting stamina without overtraining.',
    body: [
      'High-performing professionals often treat training like another deadline—stacking high-intensity workouts on top of sleep debt and excessive caffeine. Over time, chronically elevated cortisol blunts muscular adaptation and disrupts deep sleep architecture.',
      'Anchor your weekly schedule with three 40-minute Zone 2 aerobic sessions, two structured resistance blocks, and intentional morning hydration paired with botanicals like standardized Panax Ginseng and Ashwagandha. Consistency compounds far faster than sporadic exhaustion.',
    ],
  },
  {
    id: 'understanding-ingredients',
    digestNumber: 'Digest #03',
    title: 'Why Reading Standardization Assays & Batch COAs Matters',
    category: 'Ingredients',
    readTime: '7 min read',
    author: 'Dr. Rhea Sen',
    authorRole: 'Chief Formulation Scientist',
    date: 'March 2025',
    image: STUDIO_MEDIA.coreaaLabelDisclosure,
    excerpt:
      'Proprietary blends hide sub-clinical dusting. Learn how HPLC standardization, root-only botanical sourcing, and ISO 17025 lab verification protect efficacy.',
    body: [
      'Two labels can both claim "Ashwagandha" or "Black Pepper Extract" while delivering wildly different biological activity. Unstandardized raw root powders vary dramatically by harvest season, soil quality, and drying temperature.',
      'At TBD Wellness, every botanical and amino compound is specified down to exact milligram dosage and active biomarker percentage—such as 95% Piperine and standardized Withania Somnifera—with every production lot independently assayed for purity and quality compliance.',
    ],
  },
  {
    id: 'simple-daily-habits',
    digestNumber: 'Digest #04',
    title: 'Simple Circadian Habits for a Sharper Morning & Deeper Rest',
    category: 'Wellness',
    readTime: '4 min read',
    author: 'Meera Nair',
    authorRole: 'Chronobiology Advisor',
    date: 'March 2025',
    image: STUDIO_MEDIA.ingLTheanine,
    excerpt:
      'Morning daylight exposure, timed hydration, and evening light hygiene align your biological clock so nutritional protocols work at peak efficiency.',
    body: [
      'Your circadian rhythm governs everything from cortisol awakening response to mitochondrial glucose uptake. Stepping outside into natural daylight for ten minutes within half an hour of waking sets a clean 16-hour countdown to natural melatonin release.',
      'Pair your morning meal with clean hydration and your daily vitality tablet, then taper bright overhead blue light ninety minutes before bed. Small environmental cues create compounding returns in daytime focus and restorative sleep.',
    ],
  },
];

export const INITIAL_ORDERS: OrderRecord[] = [
  {
    id: '#TBD-10492',
    customerName: 'Aarav Mehta',
    customerEmail: 'aarav.mehta@biohack.in',
    customerCity: 'Mumbai',
    date: '14 May 2025, 10:42 AM',
    amount: 4890,
    paymentMethod: 'UPI',
    paymentStatus: 'Paid',
    status: 'Delivered',
    items: [
      { name: 'TBD Cellular NAD+ & Resveratrol', qty: 1, price: 2999 },
      { name: 'COREAA™ Daily Vitality (3-Pack)', qty: 1, price: 1891 },
    ],
  },
  {
    id: '#TBD-10491',
    customerName: 'Priya Nair',
    customerEmail: 'priya.nair@wellnessstudio.co',
    customerCity: 'Bengaluru',
    date: '14 May 2025, 09:15 AM',
    amount: 7250,
    paymentMethod: 'Razorpay Card',
    paymentStatus: 'Paid',
    status: 'Processing',
    items: [
      { name: 'TBD Health & Vitality Smart Tracker', qty: 1, price: 4999 },
      { name: 'TBD Multivitamin Softgels', qty: 1, price: 1799 },
      { name: 'COREAA™ Daily Vitality', qty: 1, price: 452 },
    ],
  },
  {
    id: '#TBD-10490',
    customerName: 'Rohan Kulkarni',
    customerEmail: 'rohan.k@gmail.com',
    customerCity: 'Pune',
    date: '13 May 2025, 06:50 PM',
    amount: 1850,
    paymentMethod: 'COD',
    paymentStatus: 'Pending',
    status: 'Pending',
    items: [
      { name: "Men's Favor Daily Stamina Complex", qty: 1, price: 1499 },
      { name: 'COREAA™ Daily Vitality', qty: 1, price: 351 },
    ],
  },
  {
    id: '#TBD-10489',
    customerName: 'Ananya Sharma',
    customerEmail: 'ananya.sharma@outlook.com',
    customerCity: 'New Delhi',
    date: '13 May 2025, 02:20 PM',
    amount: 3499,
    paymentMethod: 'UPI',
    paymentStatus: 'Paid',
    status: 'Shipped',
    items: [
      { name: 'TBD Cellular NAD+ & Resveratrol', qty: 1, price: 2999 },
      { name: 'COREAA™ Daily Vitality', qty: 1, price: 500 },
    ],
  },
  {
    id: '#TBD-10488',
    customerName: 'Vikramaditya Rao',
    customerEmail: 'v.rao@medtech.org',
    customerCity: 'Hyderabad',
    date: '12 May 2025, 04:05 PM',
    amount: 6100,
    paymentMethod: 'Razorpay Card',
    paymentStatus: 'Refunded',
    status: 'Cancelled',
    items: [{ name: 'TBD Health & Vitality Smart Tracker', qty: 1, price: 6100 }],
  },
  {
    id: '#TBD-10487',
    customerName: 'Siddharth Kapoor',
    customerEmail: 'sid.kapoor@proton.me',
    customerCity: 'Chennai',
    date: '12 May 2025, 11:30 AM',
    amount: 2498,
    paymentMethod: 'NetBanking',
    paymentStatus: 'Paid',
    status: 'Delivered',
    items: [
      { name: "Men's Favor Daily Stamina Complex", qty: 1, price: 1499 },
      { name: 'TBD Ashwagandha Root Extract', qty: 1, price: 999 },
    ],
  },
];

export function formatINR(value: number): string {
  return `₹${Math.round(value).toLocaleString('en-IN')}`;
}

export function computeDosageNote(product: {
  salePrice?: number;
  regularPrice?: number;
  packSize?: string;
  dosageNote?: string;
}): string {
  const effectivePrice =
    Number(product.salePrice) > 0
      ? Number(product.salePrice)
      : Number(product.regularPrice) > 0
        ? Number(product.regularPrice)
        : 0;
  const pack = String(product.packSize || '');

  let doseCount = 0;
  const multiMatch = pack.match(/(\d+)\s*[×xX*]\s*(\d+)/);
  if (multiMatch) {
    doseCount = Number(multiMatch[1]) * Number(multiMatch[2]);
  } else {
    const singleMatch = pack.match(
      /(\d+)\s+(?:coated\s+|film[- ]coated\s+|vegetarian\s+|vegan\s+|delayed[- ]release\s+|lipid\s+)?(tablets?|tabs?|capsules?|caps?|softgels?|servings?|doses?|sachets?|gummies?|strips?)/i
    );
    if (singleMatch) {
      doseCount = Number(singleMatch[1]);
    }
  }

  if (effectivePrice > 0 && doseCount > 0) {
    const perDose = effectivePrice / doseCount;
    const lowerPack = pack.toLowerCase();
    const unit = lowerPack.includes('capsule')
      ? 'capsule'
      : lowerPack.includes('softgel')
        ? 'softgel'
        : lowerPack.includes('serving')
          ? 'serving'
          : 'dose';
    return `₹${perDose.toFixed(2)} / ${unit}`;
  }

  return product.dosageNote || '';
}
