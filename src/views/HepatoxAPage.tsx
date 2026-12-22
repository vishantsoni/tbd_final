import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  FlaskConical,
  Minus,
  Package,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  X,
  ZoomIn,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  HEPATOX_A_INGREDIENTS,
  INITIAL_PRODUCTS,
  STUDIO_MEDIA,
  computeDosageNote,
  formatINR,
  type HepatoxIngredient,
} from '../data/catalog';
import { ResilientImage } from '../components/ResilientImage';

type PillarFilter = 'All' | HepatoxIngredient['pillar'];

const PILLAR_FILTERS: PillarFilter[] = [
  'All',
  'Hepatic Botanicals',
  'Detox & Glutathione',
  'Lipotropic & Metabolic',
  'Bio-Enhancer & Vitamin',
];

const CORE_BENEFITS = [
  {
    icon: ShieldCheck,
    title: 'Supports Liver Detoxification',
    body: 'Milk Thistle 80% (150mg) and N-Acetyl L-Cysteine (100mg) work synergistically to support natural Phase I and Phase II hepatic clearance.',
  },
  {
    icon: Activity,
    title: 'Helps Fatty Liver Management',
    body: 'Choline (50mg) paired with L-Methionine (50mg) and L-Taurine (50mg) supports healthy lipid transport and fat metabolism inside liver tissue.',
  },
  {
    icon: FlaskConical,
    title: 'Improves Digestion & Metabolism',
    body: 'Dandelion, Makoi, Punarnava, and Kalmegh extracts support balanced bile flow, post-meal digestive comfort, and metabolic steadiness.',
  },
  {
    icon: Sparkles,
    title: 'Antioxidant & Cellular Protection',
    body: '95% standardized Curcuminoids amplified with 95% Piperine and 100% RDA Vitamin B12 shield hepatocytes against daily oxidative stress.',
  },
];

const USAGE_SPECS = [
  { label: 'Pack Format', value: '1 × 10 Coated Tablets · Aluminium Foil Strip' },
  { label: 'Recommended Usage', value: '1 tablet daily or as directed by healthcare professional' },
  { label: 'Storage Conditions', value: 'Cool, dry & dark place not exceeding 25°C' },
  { label: 'Manufacturing Quality', value: 'WHO-GMP · ISO 9001:2015 FSMS · HACCP Certified' },
  { label: 'Marketed By', value: 'TBD Wellness · FSSAI Lic. No. 12725057000248' },
  { label: 'Manufactured By', value: 'Bajaj Nutraceuticals · FSSAI Lic. No. 10017012000396' },
];

export const HepatoxAPage: React.FC = () => {
  const { products, addToCart, setStoreRoute, setCartOpen } = useStore();
  const [activeGalleryIdx, setActiveGalleryIdx] = useState(0);
  const [pillarFilter, setPillarFilter] = useState<PillarFilter>('All');
  const [qty, setQty] = useState(1);
  const [labelZoomOpen, setLabelZoomOpen] = useState(false);

  const product = useMemo(() => {
    const fromDb = products.find(
      (p) => p.id === 'hepatox-a-liver-support' || p.slug === 'hepatox-a'
    );
    const fallback =
      INITIAL_PRODUCTS.find((p) => p.id === 'hepatox-a-liver-support') || INITIAL_PRODUCTS[1];
    return fromDb || fallback;
  }, [products]);

  const salePrice = product.salePrice > 0 ? product.salePrice : 290;
  const regularPrice = product.regularPrice > salePrice ? product.regularPrice : 340;
  const savingsPct =
    regularPrice > salePrice
      ? Math.round(((regularPrice - salePrice) / regularPrice) * 100)
      : 0;
  const displayRating = product.rating || 4.4;
  const dosageNote = computeDosageNote({
    salePrice,
    regularPrice,
    packSize: product.packSize || '1 × 10 Coated Tablets',
    dosageNote: product.dosageNote || '₹29.00 / dose',
  });

  const gallery = useMemo(
    () => [
      {
        src: STUDIO_MEDIA.hepatoxHeroStudio,
        label: 'Studio Edition',
        alt: 'HEPATOX-A Liver Health Support 1x10 coated tablets 3D carton and silver aluminium foil strip on navy studio podium',
        contain: false,
      },
      {
        src: STUDIO_MEDIA.hepatoxCleanPackshot,
        label: 'Packshot View',
        alt: 'HEPATOX-A Liver Health Support horizontal box with sealed matte silver aluminium foil strip',
        contain: false,
      },
      {
        src: STUDIO_MEDIA.hepatoxBackLabel,
        label: 'Full Back Label',
        alt: 'HEPATOX-A Nutritional Information table, 12 active ingredients with exact dosages, WHO-GMP and FSSAI license details',
        contain: true,
      },
    ],
    []
  );

  const filteredIngredients = useMemo(() => {
    if (pillarFilter === 'All') return HEPATOX_A_INGREDIENTS;
    return HEPATOX_A_INGREDIENTS.filter((item) => item.pillar === pillarFilter);
  }, [pillarFilter]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleAddToCart = (openCartAfter = false) => {
    addToCart(product, { quantity: qty, isSubscription: false, openDrawer: openCartAfter });
    if (openCartAfter) {
      setCartOpen(true);
    }
  };

  const activeMedia = gallery[activeGalleryIdx] || gallery[0];

  return (
    <div className="w-full bg-[#F9F9FF] text-[#061B3A]">
      {/* Clean Breadcrumb Bar */}
      <div className="border-b border-white/10 bg-[#03132D] text-[#B8CDE4]">
        <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-4 px-5 py-3 text-xs lg:px-10">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setStoreRoute('home')}
              className="inline-flex items-center gap-1.5 text-[#90CDFF] transition-colors hover:text-white cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Home</span>
            </button>
            <ChevronRight className="h-3.5 w-3.5 text-white/30" />
            <button
              type="button"
              onClick={() => setStoreRoute('products')}
              className="transition-colors hover:text-white cursor-pointer"
            >
              Products
            </button>
            <ChevronRight className="h-3.5 w-3.5 text-white/30" />
            <span className="font-medium text-white">HEPATOX-A Liver Health Support</span>
          </nav>
          <span className="hidden font-mono text-[11px] text-[#90CDFF]/90 sm:inline tabular-nums">
            SKU: {product.sku} · 1 × 10 Coated Tablets
          </span>
        </div>
      </div>

      {/* SECTION 1: CINEMATIC PRODUCT HERO */}
      <section className="relative w-full overflow-hidden bg-gradient-to-br from-[#03132D] via-[#06234C] to-[#083B77] text-white">
        <div className="mx-auto max-w-[1320px] px-5 py-10 sm:py-14 lg:px-10 lg:py-16">
          <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Left Copy & Contiguous Purchase Module */}
            <div className="order-2 flex flex-col justify-center space-y-6 lg:order-1 lg:col-span-6">
              <div className="space-y-2">
                <p className="font-mono text-xs tracking-wider text-[#90CDFF]">
                  HEPATOX-A · Advanced Herbal &amp; Nutrient Formula
                </p>
                <h1 className="font-display text-4xl font-bold leading-[1.06] tracking-tight text-white sm:text-5xl">
                  Liver Health.{' '}
                  <span className="text-[#52B9FF]">Protected.</span>
                </h1>
              </div>

              <p className="max-w-xl text-base leading-relaxed text-[#D7E2FF]">
                A targeted 12-compound hepatic formulation uniting Milk Thistle 80% (150mg),
                N-Acetyl L-Cysteine (100mg), Curcumin 95%, Choline, L-Taurine, L-Methionine, and
                five standardized botanicals in one pocket Aluminium Foil Strip.
              </p>

              {/* Rating & Dosage Proof Line */}
              <div className="flex flex-wrap items-center gap-3 text-sm text-[#E9F6FD]">
                <div className="flex items-center gap-1 text-[#FBBF24]">
                  {[1, 2, 3, 4, 5].map((starPos) => {
                    const full = displayRating >= starPos;
                    const half = !full && displayRating >= starPos - 0.7;
                    return (
                      <span key={starPos} className="relative inline-flex h-4 w-4">
                        <Star className="h-4 w-4 text-white/25" />
                        {full && <Star className="absolute inset-0 h-4 w-4 fill-current" />}
                        {half && (
                          <span className="absolute inset-0 w-1/2 overflow-hidden">
                            <Star className="h-4 w-4 fill-current" />
                          </span>
                        )}
                      </span>
                    );
                  })}
                </div>
                <span className="font-semibold text-white tabular-nums">
                  {displayRating.toFixed(1)} / 5.0
                </span>
                <span aria-hidden="true" className="text-white/35">
                  ·
                </span>
                <span className="font-mono text-xs text-[#90CDFF] tabular-nums">
                  {product.packSize} · {dosageNote}
                </span>
              </div>

              {/* 4 Key Highlights from Box */}
              <div className="grid grid-cols-1 gap-2 text-sm text-[#E9F6FD] sm:grid-cols-2">
                {[
                  'Supports Liver Detoxification',
                  'Helps Fatty Liver Management',
                  'Improves Digestion & Metabolism',
                  'Antioxidant & Cellular Protection',
                ].map((point) => (
                  <div key={point} className="flex items-center gap-2">
                    <Check className="h-4 w-4 shrink-0 text-[#16B5E6]" />
                    <span>{point}</span>
                  </div>
                ))}
              </div>

              {/* Price & Purchase Controls */}
              <div className="rounded-2xl border border-white/15 bg-white/6 p-5 backdrop-blur-xs">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <div className="flex items-baseline gap-2.5 tabular-nums">
                    <span className="font-display text-3xl font-bold text-white sm:text-4xl">
                      {formatINR(salePrice)}
                    </span>
                    {regularPrice > salePrice && (
                      <span className="text-base text-[#C5D8EE]/65 line-through decoration-[#C5D8EE]/80">
                        {formatINR(regularPrice)}
                      </span>
                    )}
                    <span className="text-xs font-mono text-[#E9F6FD]/85">/ strip (1 × 10)</span>
                  </div>
                  {savingsPct > 0 && (
                    <span className="font-mono text-xs font-semibold text-[#52B9FF] tabular-nums">
                      Save {formatINR(regularPrice - salePrice)} ({savingsPct}% off MRP)
                    </span>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <div className="inline-flex h-12 items-center rounded-full border border-white/20 bg-[#03132D]/70 px-1.5">
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                      className="flex h-9 w-9 items-center justify-center rounded-full text-white transition-colors hover:bg-white/10 cursor-pointer"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-9 text-center font-mono text-sm font-bold text-white tabular-nums">
                      {qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.min(20, q + 1))}
                      aria-label="Increase quantity"
                      className="flex h-9 w-9 items-center justify-center rounded-full text-white transition-colors hover:bg-white/10 cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAddToCart(true)}
                    className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[#16B5E6] px-6 font-display text-sm font-bold text-[#061B3A] transition-colors hover:bg-[#52B9FF] whitespace-nowrap cursor-pointer"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    <span>Add to Cart · {formatINR(salePrice * qty)}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => scrollToSection('hepatox-ingredients')}
                    className="inline-flex h-12 items-center justify-center rounded-full border border-white/25 px-5 font-display text-sm font-semibold text-white transition-colors hover:bg-white/10 whitespace-nowrap cursor-pointer"
                  >
                    See 12 Ingredients
                  </button>
                </div>
              </div>
            </div>

            {/* Right Interactive Product Showcase */}
            <div className="order-1 flex flex-col gap-3 lg:order-2 lg:col-span-6">
              <div
                className={`relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-white/15 shadow-2xl ${
                  activeMedia.contain ? 'bg-white p-4' : 'bg-[#03132D]'
                }`}
              >
                <ResilientImage
                  src={activeMedia.src}
                  alt={activeMedia.alt}
                  className={`h-full w-full ${
                    activeMedia.contain ? 'object-contain' : 'object-cover object-center'
                  }`}
                />
                {activeMedia.contain && (
                  <button
                    type="button"
                    onClick={() => setLabelZoomOpen(true)}
                    className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-[#061B3A] px-3.5 py-2 text-xs font-semibold text-white shadow-lg transition hover:bg-[#075CA8] cursor-pointer"
                  >
                    <ZoomIn className="h-3.5 w-3.5" />
                    <span>Zoom Label</span>
                  </button>
                )}
              </div>

              {/* Thumbnail Strip */}
              <div className="grid grid-cols-3 gap-3">
                {gallery.map((item, idx) => {
                  const isActive = idx === activeGalleryIdx;
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => setActiveGalleryIdx(idx)}
                      className={`group flex items-center gap-2.5 overflow-hidden rounded-xl border p-2 text-left transition cursor-pointer ${
                        isActive
                          ? 'border-[#16B5E6] bg-white/12'
                          : 'border-white/15 bg-white/5 hover:border-white/35'
                      }`}
                    >
                      <div
                        className={`h-12 w-14 shrink-0 overflow-hidden rounded-lg ${
                          item.contain ? 'bg-white p-0.5' : 'bg-[#03132D]'
                        }`}
                      >
                        <ResilientImage
                          src={item.src}
                          alt={item.label}
                          className={`h-full w-full ${
                            item.contain ? 'object-contain' : 'object-cover'
                          }`}
                        />
                      </div>
                      <span className="truncate text-xs font-semibold text-white">
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: 4-COLUMN CORE BENEFITS */}
      <section className="border-b border-[#D8E2EA] bg-white py-14">
        <div className="mx-auto max-w-[1320px] px-5 lg:px-10">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#008FD3]">
              Targeted Hepatic Architecture
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#061B3A]">
              Four Pillars of Daily Liver Support
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {CORE_BENEFITS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="rounded-2xl border border-[#D8E2EA] bg-[#F9F9FF] p-6"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E9F6FD] text-[#075CA8]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-[#061B3A]">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#465970]">{pillar.body}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 3: 12 ACTIVE INGREDIENTS DOSSIER */}
      <section id="hepatox-ingredients" className="py-16">
        <div className="mx-auto max-w-[1320px] px-5 lg:px-10">
          <div className="flex flex-col gap-5 border-b border-[#D8E2EA] pb-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#008FD3]">
                Full Milligram Disclosure · Serving Size: 1 Tablet
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#061B3A]">
                Inside Every HEPATOX-A Tablet: 12 Active Compounds
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#465970]">
                Every botanical extract, lipotropic nutrient, and antioxidant is listed at its exact
                per-tablet dosage straight from the finished product nutritional panel.
              </p>
            </div>

            {/* Interactive Pillar Filter Controls */}
            <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-[#E9F1F8] p-1">
              {PILLAR_FILTERS.map((filter) => {
                const active = pillarFilter === filter;
                return (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => setPillarFilter(filter)}
                    className={`rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-white text-[#061B3A] shadow-xs'
                        : 'text-[#465970] hover:text-[#061B3A]'
                    }`}
                  >
                    {filter}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredIngredients.map((item, idx) => (
              <article
                key={item.id}
                className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#D8E2EA] bg-white transition-colors hover:border-[#075CA8]/45"
              >
                <div>
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#F2F6FA]">
                    <ResilientImage
                      src={item.image}
                      alt={item.imageAlt}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>

                  <div className="p-5">
                    <div className="flex items-baseline justify-between gap-2 text-xs">
                      <span className="font-mono font-semibold text-[#008FD3] tabular-nums">
                        {String(idx + 1).padStart(2, '0')} · {item.pillar}
                      </span>
                      <span className="shrink-0 font-mono text-sm font-bold text-[#075CA8] tabular-nums">
                        {item.dosage}
                      </span>
                    </div>

                    <h3 className="mt-2 font-display text-[17px] font-bold leading-snug text-[#061B3A]">
                      {item.name}
                    </h3>
                    {item.rda && (
                      <p className="mt-0.5 font-mono text-xs font-medium text-[#075CA8]">
                        {item.rda} per tablet
                      </p>
                    )}

                    <ul className="mt-3.5 space-y-2 text-[13px] text-[#354B66]">
                      {item.benefits.map((b) => (
                        <li key={b} className="flex items-start gap-2">
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#075CA8]" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="border-t border-[#EDF2F7] bg-[#F9F9FF] px-5 py-3 text-xs text-[#5A6C82]">
                  {item.clinicalNote}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4: AUTHENTIC BACK-OF-PACK NUTRITIONAL LABEL & SPECS */}
      <section className="border-y border-[#D8E2EA] bg-white py-16">
        <div className="mx-auto max-w-[1320px] px-5 lg:px-10">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-[#D8E2EA] bg-white p-4 shadow-[0_14px_36px_rgba(6,27,58,0.08)] sm:p-5">
                <button
                  type="button"
                  onClick={() => setLabelZoomOpen(true)}
                  aria-label="Inspect full HEPATOX-A nutritional panel and FSSAI details"
                  className="group block w-full cursor-zoom-in text-left"
                >
                  <ResilientImage
                    src={STUDIO_MEDIA.hepatoxBackLabel}
                    alt="HEPATOX-A authentic back-of-pack Nutritional Information table, ingredients, WHO-GMP and FSSAI licenses"
                    className="h-auto w-full rounded-xl object-contain"
                  />
                  <span className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#D8E2EA] bg-[#F5F9FD] px-4 py-2.5 text-xs font-semibold text-[#075CA8] transition group-hover:border-[#075CA8] group-hover:bg-[#E9F6FD]">
                    <ZoomIn className="h-4 w-4" />
                    <span>Click to Inspect Full Nutritional Label</span>
                  </span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#008FD3]">
                Unaltered Label Disclosure
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#061B3A]">
                Verified Nutrition, Storage &amp; Manufacturing Details
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#2D4059]">
                Every HEPATOX-A strip is sealed in protective Aluminium Foil Strip packaging to
                preserve botanical potency and manufactured in an ISO 9001:2015 FSMS, WHO-GMP, and
                HACCP certified facility.
              </p>

              <div className="mt-6 divide-y divide-[#D8E2EA] rounded-2xl border border-[#D8E2EA] bg-[#F9F9FF]">
                {USAGE_SPECS.map((spec) => (
                  <div
                    key={spec.label}
                    className="flex flex-col justify-between gap-1 px-5 py-3.5 sm:flex-row sm:items-center sm:gap-4"
                  >
                    <span className="text-sm font-semibold text-[#061B3A]">{spec.label}</span>
                    <span className="font-mono text-xs font-medium text-[#465970] sm:text-right">
                      {spec.value}
                    </span>
                  </div>
                ))}
              </div>

              <p className="mt-4 text-xs leading-relaxed text-[#5A6C82]">
                NOT FOR MEDICINAL USE. This product is not intended to diagnose, treat, cure, or
                prevent any disease. Do not exceed the recommended daily usage.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: BOTTOM CONVERSION STRIP + CROSS-LINK TO COREAA */}
      <section className="py-14">
        <div className="mx-auto max-w-[1320px] px-5 lg:px-10">
          <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-[#061B3A] p-8 text-white md:flex-row md:items-center lg:p-10">
            <div className="max-w-xl space-y-2">
              <p className="font-mono text-xs text-[#52B9FF]">
                HEPATOX-A · 1 × 10 Coated Tablets · Aluminium Foil Strip
              </p>
              <h2 className="font-display text-2xl font-bold sm:text-3xl">
                Start Your Daily Liver Support Protocol
              </h2>
              <p className="text-sm text-[#B8CDE4]">
                Order HEPATOX-A at{' '}
                <span className="font-bold text-white">{formatINR(salePrice)}</span>{' '}
                <span className="line-through text-[#90A8C4]">{formatINR(regularPrice)}</span> /
                strip with pan-India dispatch.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => handleAddToCart(true)}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-[#16B5E6] px-6 font-display text-sm font-bold text-[#061B3A] transition-colors hover:bg-[#52B9FF] cursor-pointer"
              >
                <Package className="h-4 w-4" />
                <span>Add HEPATOX-A to Cart</span>
              </button>
              <button
                type="button"
                onClick={() => setStoreRoute('home')}
                className="inline-flex h-12 items-center gap-2 rounded-full border border-white/25 px-5 font-display text-sm font-semibold text-white transition-colors hover:bg-white/10 cursor-pointer"
              >
                <span>Explore COREAA™ Daily Vitality</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Full-Resolution Back Label Lightbox */}
      {labelZoomOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#061B3A]/80 p-4 backdrop-blur-xs"
          onClick={() => setLabelZoomOpen(false)}
        >
          <div
            className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white p-4 shadow-2xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between gap-4 border-b border-[#E6EEF5] pb-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#008FD3]">
                  Unaltered Packaging Panel
                </p>
                <h3 className="font-display text-lg font-bold text-[#061B3A]">
                  HEPATOX-A Nutritional Information &amp; FSSAI Panel
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLabelZoomOpen(false)}
                aria-label="Close label view"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#D8E2EA] text-[#061B3A] hover:bg-[#F5F7FA] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <ResilientImage
              src={STUDIO_MEDIA.hepatoxBackLabel}
              alt="Full-resolution HEPATOX-A Nutritional Information, ingredients, WHO-GMP and FSSAI license panel"
              className="mx-auto h-auto w-full object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
};
