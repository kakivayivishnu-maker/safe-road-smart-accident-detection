import { useMemo, useState } from 'react';
import { Check, Copy, PhoneCall, Search, Siren } from 'lucide-react';
import { DemoNoticeBanner } from '../components/DemoNoticeBanner';
import { DEMO_POLICE_STATIONS } from '../data/demoData';
import type { PoliceDivision } from '../types/safeguard';
import { filterPoliceStations } from '../utils/safetyLogic';

interface PoliceStationsPageProps {
  preferredPoliceStationId: string | null;
  onSelectPreferredPolice: (id: string) => void;
  onOpenSettings: () => void;
}

const DIVISIONS: Array<PoliceDivision | 'All'> = [
  'All',
  'Highway Patrol',
  'Traffic Division',
  'Central Precinct',
];

export function PoliceStationsPage({
  preferredPoliceStationId,
  onSelectPreferredPolice,
  onOpenSettings,
}: PoliceStationsPageProps) {
  const [query, setQuery] = useState('');
  const [division, setDivision] = useState<PoliceDivision | 'All'>('All');
  const [sortBy, setSortBy] = useState<'distance' | 'name'>('distance');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const stations = useMemo(
    () => filterPoliceStations(DEMO_POLICE_STATIONS, query, division, sortBy),
    [query, division, sortBy],
  );

  const handleCopyDispatch = (id: string, text: string) => {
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
          Highway Patrol &amp; Emergency Dispatch Directory (Demo Data)
        </p>
        <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-white">
          Police Stations
        </h2>
      </div>

      <DemoNoticeBanner
        title="Demo Police Directory · Regional Dispatch Integration Standby"
        description="Station listings, jurisdictions, and distance estimates below are clearly labelled Demo Data until regional emergency lookup and Maps APIs are configured."
        actionLabel="Integration Settings"
        onAction={onOpenSettings}
      />

      {/* Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#0B152C] border border-[#16294F]">
          {DIVISIONS.map((tab) => {
            const active = division === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setDivision(tab)}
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
            <label htmlFor="police-search" className="sr-only">
              Search police stations
            </label>
            <input
              id="police-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search station, sector, code..."
              className="w-full rounded-lg border border-[#1D3564] bg-[#0B152C] pl-9 pr-3 py-2 text-xs text-white placeholder-[#60769C] focus:border-[#3B82F6] focus:outline-none"
            />
          </div>

          <label htmlFor="police-sort" className="sr-only">
            Sort police stations
          </label>
          <select
            id="police-sort"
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

      {/* Stations Grid */}
      {stations.length === 0 ? (
        <div className="rounded-xl border border-[#16294F] bg-[#0B152C] p-12 text-center space-y-3">
          <Siren className="h-8 w-8 text-[#7088B0] mx-auto" aria-hidden="true" />
          <p className="font-display text-base font-semibold text-white">
            No stations match filter
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setDivision('All');
            }}
            className="rounded-lg border border-[#294680] bg-[#132447] px-4 py-2 text-xs font-medium text-white hover:border-[#3B82F6] cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {stations.map((station) => {
            const isPreferred = preferredPoliceStationId === station.id;
            return (
              <article
                key={station.id}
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
                        {station.division} · Code{' '}
                        <span className="font-mono text-[#E6EEF9]">{station.dispatchCode}</span> ·
                        Demo Data
                      </p>
                      <h3 className="font-display text-lg font-semibold text-white">
                        {station.name}
                      </h3>
                    </div>
                    <div className="text-right shrink-0 font-mono text-xs tabular-nums">
                      <p className="text-[#38BDF8] font-medium">
                        {station.demoDistanceKm.toFixed(1)} km
                      </p>
                      <p className="text-[#7D94BA]">Demo ~{station.demoEtaMinutes} min</p>
                    </div>
                  </div>

                  <p className="text-xs text-[#C5D5EE]">{station.jurisdiction}</p>
                  <p className="text-xs text-[#94A9CA]">{station.address}</p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#16294F]">
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#E6EEF9] tabular-nums">
                    <PhoneCall className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
                    <span>{station.helpline}</span>
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        handleCopyDispatch(
                          station.id,
                          `${station.name} (${station.dispatchCode}) — ${station.helpline} — ${station.address}`,
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#1D3564] bg-[#060D1F] px-3 py-1.5 text-xs text-[#C5D5EE] hover:border-[#3B82F6] hover:text-white cursor-pointer whitespace-nowrap"
                    >
                      {copiedId === station.id ? (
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
                      onClick={() => onSelectPreferredPolice(station.id)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer whitespace-nowrap ${
                        isPreferred
                          ? 'bg-[#2563EB]/25 text-[#93C5FD] border border-[#3B82F6]/50'
                          : 'bg-[#2563EB] text-white hover:bg-[#1D4ED8]'
                      }`}
                    >
                      {isPreferred ? 'Primary Patrol' : 'Set Primary'}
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
