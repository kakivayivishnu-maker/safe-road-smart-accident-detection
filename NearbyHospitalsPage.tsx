import { useMemo, useState } from 'react';
import { Building2, Check, Copy, PhoneCall, Search } from 'lucide-react';
import { DemoNoticeBanner } from '../components/DemoNoticeBanner';
import { DEMO_HOSPITALS } from '../data/demoData';
import type { HospitalSpecialty } from '../types/safeguard';
import { filterHospitals } from '../utils/safetyLogic';

interface NearbyHospitalsPageProps {
  preferredHospitalId: string | null;
  onSelectPreferredHospital: (id: string) => void;
  onOpenSettings: () => void;
}

const SPECIALTIES: Array<HospitalSpecialty | 'All'> = [
  'All',
  '24/7 Trauma',
  'Cardiac Care',
  'Emergency ER',
];

export function NearbyHospitalsPage({
  preferredHospitalId,
  onSelectPreferredHospital,
  onOpenSettings,
}: NearbyHospitalsPageProps) {
  const [query, setQuery] = useState('');
  const [specialty, setSpecialty] = useState<HospitalSpecialty | 'All'>('All');
  const [sortBy, setSortBy] = useState<'distance' | 'name'>('distance');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const hospitals = useMemo(
    () => filterHospitals(DEMO_HOSPITALS, query, specialty, sortBy),
    [query, specialty, sortBy],
  );

  const handleCopyInfo = (id: string, text: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <p className="text-xs font-medium text-[#38BDF8]">
          Emergency Trauma &amp; Medical Directory (Demo Data)
        </p>
        <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-white">
          Nearby Hospitals
        </h2>
      </div>

      <DemoNoticeBanner
        title="Demo Hospital Directory · Live Proximity Lookup Not Configured"
        description="Distances and ETA estimates shown below are clearly labelled Demo Data until a Maps/Places API key (VITE_MAPS_API_KEY) and live GPS integration are configured."
        actionLabel="Integration Settings"
        onAction={onOpenSettings}
      />

      {/* Filter & Search Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#0B152C] border border-[#16294F]">
          {SPECIALTIES.map((tab) => {
            const active = specialty === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setSpecialty(tab)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#2563EB] text-white'
                    : 'text-[#94A9CA] hover:text-white hover:bg-[#132447]'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative sm:w-64">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7088B0]"
              aria-hidden="true"
            />
            <label htmlFor="hospital-search" className="sr-only">
              Search hospitals
            </label>
            <input
              id="hospital-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search hospital, trauma capability..."
              className="w-full rounded-lg border border-[#1D3564] bg-[#0B152C] pl-9 pr-3 py-2 text-xs text-white placeholder-[#60769C] focus:border-[#3B82F6] focus:outline-none"
            />
          </div>

          <label htmlFor="hospital-sort" className="sr-only">
            Sort hospitals
          </label>
          <select
            id="hospital-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'distance' | 'name')}
            className="rounded-lg border border-[#1D3564] bg-[#0B152C] px-3 py-2 text-xs text-white focus:border-[#3B82F6] focus:outline-none"
          >
            <option value="distance" className="bg-[#0B152C]">
              Sort: Demo Distance
            </option>
            <option value="name" className="bg-[#0B152C]">
              Sort: Alphabetical
            </option>
          </select>
        </div>
      </div>

      {/* Directory Grid */}
      {hospitals.length === 0 ? (
        <div className="rounded-xl border border-[#16294F] bg-[#0B152C] p-12 text-center space-y-3">
          <Building2 className="h-8 w-8 text-[#7088B0] mx-auto" aria-hidden="true" />
          <p className="font-display text-base font-semibold text-white">No hospitals match filter</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSpecialty('All');
            }}
            className="rounded-lg border border-[#294680] bg-[#132447] px-4 py-2 text-xs font-medium text-white hover:border-[#3B82F6] cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {hospitals.map((hospital) => {
            const isPreferred = preferredHospitalId === hospital.id;
            return (
              <article
                key={hospital.id}
                className={`rounded-xl border p-6 flex flex-col justify-between gap-5 ${
                  isPreferred
                    ? 'border-[#3B82F6] bg-[#0E1E40]'
                    : 'border-[#16294F] bg-[#0B152C]'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <p className="text-xs text-[#8DA4C8]">
                        {hospital.specialty} · {hospital.traumaLevel} · Demo Data
                      </p>
                      <h3 className="font-display text-lg font-semibold text-white">
                        {hospital.name}
                      </h3>
                    </div>
                    <div className="text-right shrink-0 font-mono text-xs tabular-nums">
                      <p className="text-[#38BDF8] font-medium">
                        {hospital.demoDistanceKm.toFixed(1)} km
                      </p>
                      <p className="text-[#7D94BA]">Demo ~{hospital.demoEtaMinutes} min</p>
                    </div>
                  </div>

                  <p className="text-xs text-[#94A9CA]">{hospital.address}</p>

                  <p className="text-xs text-[#C5D5EE]">
                    {hospital.capabilities.join(' · ')}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#16294F]">
                  <a
                    href={`tel:${hospital.phone.replace(/\s+/g, '')}`}
                    className="inline-flex items-center gap-1.5 font-mono text-xs text-[#E6EEF9] hover:text-[#38BDF8] tabular-nums"
                  >
                    <PhoneCall className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
                    <span>{hospital.phone}</span>
                  </a>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        handleCopyInfo(
                          hospital.id,
                          `${hospital.name} — ${hospital.phone} — ${hospital.address}`,
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#1D3564] bg-[#060D1F] px-3 py-1.5 text-xs text-[#C5D5EE] hover:border-[#3B82F6] hover:text-white cursor-pointer whitespace-nowrap"
                    >
                      {copiedId === hospital.id ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#4ADE80]" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copy Info</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onSelectPreferredHospital(hospital.id)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer whitespace-nowrap ${
                        isPreferred
                          ? 'bg-[#2563EB]/25 text-[#93C5FD] border border-[#3B82F6]/50'
                          : 'bg-[#2563EB] text-white hover:bg-[#1D4ED8]'
                      }`}
                    >
                      {isPreferred ? 'Preferred Hospital' : 'Set Preferred'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
