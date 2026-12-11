import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  FlaskConical,
  Microscope,
  ShieldCheck,
  Sparkles,
  X,
  ZoomIn,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { STUDIO_MEDIA } from '../data/catalog';
import { ResilientImage } from '../components/ResilientImage';

const PILLARS = [
  {
    icon: FlaskConical,
    title: 'Disclosed Clinical Dosages',
    body: 'Zero proprietary blends. Every milligram of amino acid, standardized root extract, and carotenoid is listed alongside its assay standardization.',
  },
  {
    icon: Microscope,
    title: 'ISO 17025 Batch Verification',
    body: 'Independent accredited labs screen each production lot for active potency, dissolution rate, and microbiological purity.',
  },
  {
    icon: ShieldCheck,
    title: 'Aluminium Foil Strip Barrier',
    body: 'Instead of bulk jars exposed to humid air daily, COREAA™ tablets are individually sealed to protect oxidation-sensitive Astaxanthin and Lycopene.',
  },
  {
    icon: Award,
    title: 'Bio-Enhanced Uptake',
    body: 'Standardized 95% Piperine and chelated trace minerals are paired intentionally to maximize cellular absorption without gastric irritation.',
  },
];

const ASSAY_CHECKS = [
  { label: 'HPLC Active Potency Assay', value: '99.4% – 101.2% Target Spec' },
  { label: 'Disintegration & Dissolution', value: '< 28 Minutes Gastric Release' },
  { label: 'Excipient Transparency', value: 'Zero Titanium Dioxide · Zero Synthetic Dyes' },
];

export const AboutPage: React.FC = () => {
  const { setStoreRoute } = useStore();
  const [labelZoomOpen, setLabelZoomOpen] = useState(false);

  return (
    <div className="bg-[#F9F9FF] text-[#061B3A]">
      {/* Clinical Narrative Hero */}
      <section className="border-b border-[#D8E2EA] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#008FD3]">
                Our Clinical Narrative
              </p>
              <h1 className="mt-3 font-display text-3xl font-bold leading-tight tracking-tight text-[#061B3A] sm:text-5xl">
                Engineered for Measurable Human Vitality.
              </h1>
              <p className="mt-5 text-base leading-relaxed text-[#465970]">
                TBD Wellness was founded to replace vague, under-dosed lifestyle supplements with
                transparent, evidence-led nutraceuticals. We work alongside biochemists, clinical
                nutritionists, and certified nutraceutical manufacturers to craft daily regimens
                built for sustained physical and cognitive performance.
              </p>

              {/* 3 Clinical Proof Metrics */}
              <div className="mt-8 grid grid-cols-3 gap-4 border-t border-[#E6EEF5] pt-7">
                <div>
                  <p className="font-display text-2xl font-bold text-[#075CA8] tabular-nums sm:text-3xl">
                    100%
                  </p>
                  <p className="mt-1 text-xs font-medium text-[#465970]">Bioavailable Core</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-bold text-[#061B3A] tabular-nums sm:text-3xl">
                    0.00
                  </p>
                  <p className="mt-1 text-xs font-medium text-[#465970]">Synthetic Fillers</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-bold text-[#008FD3] tabular-nums sm:text-3xl">
                    ISO 17025
                  </p>
                  <p className="mt-1 text-xs font-medium text-[#465970]">Third-Party Tested</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="mx-auto max-w-[440px] overflow-hidden rounded-2xl border border-[#D8E2EA] bg-[#06234C] shadow-[0_20px_50px_rgba(6,27,58,0.12)]">
                <ResilientImage
                  src={STUDIO_MEDIA.coreaaElevenCompounds}
                  alt="COREAA Daily Vitality 11 active compounds front and back packaging with reddish-brown coated tablets"
                  className="aspect-[3/4] w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Vision & Commitment Split */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-[#D8E2EA] bg-white p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#008FD3]">
              Our Vision
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold text-[#061B3A]">
              Clarity Over Hype in Everyday Nutrition
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#465970]">
              Wellness should never rely on opaque marketing claims or megadose stimulants that mask
              fatigue. We envision a standard where every adult can inspect the exact biochemical
              rationale, source standardization, and safety profile behind what they take each morning.
            </p>
          </div>
          <div className="rounded-2xl bg-[#061B3A] p-8 text-white">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#16B5E6]">
              Our Commitment
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold text-white">
              Nutraceuticals, Daily Usability
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#B8CDE4]">
              From sourcing standardized Panax Ginseng and Haematococcus pluvialis Astaxanthin to
              moisture-sealed Aluminium Foil Strip packaging, every operational step is designed so your
              10th tablet delivers the exact same potency as your first.
            </p>
          </div>
        </div>
      </section>

      {/* 4-Column Why Choose TBD Wellness */}
      <section className="border-y border-[#D8E2EA] bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#008FD3]">
              Formulation Standards
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#061B3A]">
              Why High-Performers Choose TBD Wellness
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PILLARS.map((pillar) => {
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

      {/* Laboratory Assay Verification */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="mx-auto max-w-[440px] overflow-hidden rounded-2xl border border-[#D8E2EA] bg-white p-4 sm:p-5 shadow-[0_14px_36px_rgba(6,27,58,0.08)]">
              <button
                type="button"
                onClick={() => setLabelZoomOpen(true)}
                aria-label="Inspect full COREAA nutritional and batch verification label"
                className="group relative block w-full cursor-zoom-in overflow-hidden rounded-xl bg-white text-left"
              >
                <ResilientImage
                  src={STUDIO_MEDIA.coreaaBoxBack}
                  alt="COREAA Daily Vitality back-of-pack Nutritional Information, exact milligram dosages, FSSAI license, WHO-GMP and batch verification panel"
                  className="h-auto w-full object-contain"
                />
                <span className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#D8E2EA] bg-[#F5F9FD] px-4 py-2.5 text-xs font-semibold text-[#075CA8] transition group-hover:border-[#075CA8] group-hover:bg-[#E9F6FD]">
                  <ZoomIn className="h-4 w-4" />
                  <span>Click to Inspect Full Label</span>
                </span>
              </button>
            </div>
          </div>
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#008FD3]">
              Laboratory Assay Verification
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#061B3A] sm:text-4xl">
              Verified Lot-by-Lot Before Cold-Chain Dispatch
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#2D4059]">
              Every production batch undergoes independent analytical checkpoints before release
              to our fulfillment center. Batch verification codes are printed directly on every carton
              and aluminium foil strip.
            </p>

            <div className="mt-7 divide-y divide-[#D8E2EA] rounded-2xl border border-[#D8E2EA] bg-white shadow-xs">
              {ASSAY_CHECKS.map((check) => (
                <div
                  key={check.label}
                  className="flex flex-col justify-between gap-2 px-5 py-4 sm:flex-row sm:items-center sm:gap-4"
                >
                  <div className="flex items-center gap-2.5 text-[15px] font-semibold text-[#061B3A]">
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-[#075CA8]" />
                    <span>{check.label}</span>
                  </div>
                  <span className="inline-flex w-fit items-center rounded-lg bg-[#E9F6FD] px-3 py-1 font-mono text-xs font-semibold text-[#075CA8] tabular-nums sm:text-sm">
                    {check.value}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => setStoreRoute('products')}
                className="inline-flex items-center gap-2 rounded-xl bg-[#075CA8] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#004481] cursor-pointer"
              >
                <span>Explore Clinical Formulations</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setStoreRoute('journal')}
                className="inline-flex items-center gap-2 rounded-xl border border-[#D8E2EA] bg-white px-6 py-3 text-sm font-semibold text-[#061B3A] transition hover:border-[#075CA8] hover:text-[#075CA8] cursor-pointer"
              >
                <Sparkles className="h-4 w-4 text-[#008FD3]" />
                <span>Read Research Journal</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {labelZoomOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#061B3A]/80 p-4 backdrop-blur-xs"
          onClick={() => setLabelZoomOpen(false)}
        >
          <div
            className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-4 sm:p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between gap-4 border-b border-[#E6EEF5] pb-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#008FD3]">
                  Full Label Disclosure
                </p>
                <h3 className="font-display text-lg font-bold text-[#061B3A]">
                  COREAA™ Nutritional &amp; Batch Verification Panel
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLabelZoomOpen(false)}
                aria-label="Close full label view"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#D8E2EA] text-[#061B3A] hover:bg-[#F5F7FA] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <ResilientImage
              src={STUDIO_MEDIA.coreaaBoxBack}
              alt="Full-resolution COREAA Daily Vitality nutritional table, FSSAI license, WHO-GMP and batch details"
              className="mx-auto h-auto w-full object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
};
