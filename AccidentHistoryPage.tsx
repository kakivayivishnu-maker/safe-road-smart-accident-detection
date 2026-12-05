import { useMemo, useState } from 'react';
import { FileText, Search, ShieldAlert } from 'lucide-react';
import { DemoNoticeBanner } from '../components/DemoNoticeBanner';
import type {
  AccidentRecord,
  IncidentSeverity,
  IncidentStatus,
} from '../types/safeguard';
import {
  filterAccidents,
  formatTimestamp,
  type AccidentFilterTab,
} from '../utils/safetyLogic';

interface AccidentHistoryPageProps {
  accidents: AccidentRecord[];
  onUpdateAccident: (
    id: string,
    updates: Partial<Pick<AccidentRecord, 'status' | 'notes'>>,
  ) => void;
  onOpenAlertDrill: () => void;
}

const FILTER_TABS: AccidentFilterTab[] = [
  'All',
  'Live Phone Sensor',
  'Demo Record',
  'Simulated Drill',
  'Resolved',
  'False Alarm',
];

const SEVERITIES: Array<IncidentSeverity | 'All'> = ['All', 'High', 'Moderate', 'Low'];
const STATUS_OPTIONS: IncidentStatus[] = ['Resolved', 'False Alarm', 'Under Review', 'Simulated'];

export function AccidentHistoryPage({
  accidents,
  onUpdateAccident,
  onOpenAlertDrill,
}: AccidentHistoryPageProps) {
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState<AccidentFilterTab>('All');
  const [severityFilter, setSeverityFilter] = useState<IncidentSeverity | 'All'>('All');
  const [selectedId, setSelectedId] = useState<string | null>(accidents[0]?.id ?? null);
  const [noteDraft, setNoteDraft] = useState('');
  const [editingNotesFor, setEditingNotesFor] = useState<string | null>(null);

  const filtered = useMemo(
    () => filterAccidents(accidents, query, activeTab, severityFilter),
    [accidents, query, activeTab, severityFilter],
  );

  const selectedRecord =
    filtered.find((item) => item.id === selectedId) ?? filtered[0] ?? null;

  const handleResetFilters = () => {
    setQuery('');
    setActiveTab('All');
    setSeverityFilter('All');
  };

  const handleStartEditNote = (record: AccidentRecord) => {
    setEditingNotesFor(record.id);
    setNoteDraft(record.notes);
  };

  const handleSaveNote = (id: string) => {
    onUpdateAccident(id, { notes: noteDraft.trim() || 'No review notes recorded.' });
    setEditingNotesFor(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#38BDF8]">
            Incident Audit &amp; Alert Review Ledger
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-white">
            Accident History
          </h2>
        </div>

        <button
          type="button"
          onClick={onOpenAlertDrill}
          className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#1D4ED8] cursor-pointer whitespace-nowrap self-start sm:self-auto"
        >
          <ShieldAlert className="h-4 w-4" aria-hidden="true" />
          <span>Run Alert Drill</span>
        </button>
      </div>

      <DemoNoticeBanner
        title="Clearly Labelled Demo Records & User-Triggered Drills"
        description="Pre-populated entries are marked Demo Record to illustrate post-incident reporting. Any alert drills you execute are saved locally as Simulated Drill entries."
      />

      {/* Search & Segmented Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#0B152C] border border-[#16294F]">
          {FILTER_TABS.map((tab) => {
            const active = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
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
          <div className="relative flex-1 sm:w-64">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7088B0]"
              aria-hidden="true"
            />
            <label htmlFor="history-search" className="sr-only">
              Search accident history
            </label>
            <input
              id="history-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search ID, location, notes..."
              className="w-full rounded-lg border border-[#1D3564] bg-[#0B152C] pl-9 pr-3 py-2 text-xs text-white placeholder-[#60769C] focus:border-[#3B82F6] focus:outline-none"
            />
          </div>

          <label htmlFor="severity-select" className="sr-only">
            Filter by severity
          </label>
          <select
            id="severity-select"
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value as IncidentSeverity | 'All')}
            className="rounded-lg border border-[#1D3564] bg-[#0B152C] px-3 py-2 text-xs text-white focus:border-[#3B82F6] focus:outline-none"
          >
            {SEVERITIES.map((sev) => (
              <option key={sev} value={sev} className="bg-[#0B152C]">
                {sev === 'All' ? 'All Severities' : `${sev} Severity`}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Populated vs Empty State */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[#16294F] bg-[#0B152C] p-12 text-center space-y-4">
          <FileText className="h-8 w-8 text-[#7088B0] mx-auto" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-display text-base font-semibold text-white">
              No matching incident records
            </p>
            <p className="text-xs text-[#8DA4C8]">
              Adjust your search terms or filter tabs to view logged demo records and drills.
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetFilters}
            className="rounded-lg border border-[#294680] bg-[#132447] px-4 py-2 text-xs font-medium text-white hover:border-[#3B82F6] cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
          {/* Incident Table */}
          <div className="xl:col-span-2 rounded-xl border border-[#16294F] bg-[#0B152C] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#16294F] text-xs text-[#7D94BA]">
                    <th className="px-5 py-3 font-medium">Incident</th>
                    <th className="px-4 py-3 font-medium">Severity</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 font-medium text-right">Recorded</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#132447] text-sm">
                  {filtered.map((record) => {
                    const isSelected = selectedRecord?.id === record.id;
                    return (
                      <tr
                        key={record.id}
                        className={isSelected ? 'bg-[#132447]' : 'hover:bg-[#0F1D3A]/80'}
                      >
                        <td className="px-5 py-3.5">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedId(record.id);
                              setEditingNotesFor(null);
                            }}
                            className="text-left w-full cursor-pointer group"
                          >
                            <p className="font-medium text-white group-hover:text-[#60A5FA]">
                              {record.title}
                            </p>
                            <p className="text-xs text-[#8DA4C8] mt-0.5">
                              <span className="font-mono">{record.id}</span> · {record.source} ·{' '}
                              {record.locationLabel}
                            </p>
                          </button>
                        </td>
                        <td className="px-4 py-3.5 text-xs whitespace-nowrap">
                          <span
                            className={
                              record.severity === 'High'
                                ? 'text-[#F87171] font-medium'
                                : record.severity === 'Moderate'
                                  ? 'text-[#FBBF24] font-medium'
                                  : 'text-[#94A9CA]'
                            }
                          >
                            {record.severity}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-xs whitespace-nowrap">
                          <span
                            className={
                              record.status === 'Resolved'
                                ? 'text-[#4ADE80] font-medium'
                                : record.status === 'Simulated'
                                  ? 'text-[#38BDF8] font-medium'
                                  : record.status === 'False Alarm'
                                    ? 'text-[#FBBF24] font-medium'
                                    : 'text-[#F87171] font-medium'
                            }
                          >
                            {record.status}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right font-mono text-xs text-[#8DA4C8] whitespace-nowrap tabular-nums">
                          {formatTimestamp(record.occurredAt)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Selected Incident Detail Inspector */}
          {selectedRecord && (
            <aside
              aria-label="Incident detail inspector"
              className="rounded-xl border border-[#1D3564] bg-[#0B152C] p-6 space-y-5"
            >
              <div className="space-y-1">
                <p className="text-xs font-mono text-[#38BDF8]">
                  {selectedRecord.id} · {selectedRecord.source}
                </p>
                <h3 className="font-display text-lg font-semibold text-white">
                  {selectedRecord.title}
                </h3>
                <p className="text-xs text-[#8DA4C8]">
                  {formatTimestamp(selectedRecord.occurredAt)}
                </p>
              </div>

              <dl className="space-y-3 border-t border-[#16294F] pt-4 text-xs">
                <div className="flex justify-between gap-4">
                  <dt className="text-[#8DA4C8]">Location Reference</dt>
                  <dd className="text-right text-[#E6EEF9]">{selectedRecord.locationLabel}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#8DA4C8]">Threshold Context</dt>
                  <dd className="text-right text-[#E6EEF9]">
                    {selectedRecord.impactThresholdNote}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#8DA4C8]">Response Outcome</dt>
                  <dd className="text-right text-[#E6EEF9]">{selectedRecord.responseTimeLabel}</dd>
                </div>
                <div className="space-y-1 pt-1">
                  <dt className="text-[#8DA4C8]">Notified Contacts</dt>
                  <dd className="text-[#E6EEF9]">
                    {selectedRecord.notifiedContacts.join(', ')}
                  </dd>
                </div>
              </dl>

              <div className="space-y-2 border-t border-[#16294F] pt-4">
                <label
                  htmlFor="incident-status-select"
                  className="block text-xs font-medium text-[#C5D5EE]"
                >
                  Update Record Status
                </label>
                <select
                  id="incident-status-select"
                  value={selectedRecord.status}
                  onChange={(e) =>
                    onUpdateAccident(selectedRecord.id, {
                      status: e.target.value as IncidentStatus,
                    })
                  }
                  className="w-full rounded-lg border border-[#1D3564] bg-[#060D1F] px-3 py-2 text-xs text-white focus:border-[#3B82F6] focus:outline-none"
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt} value={opt} className="bg-[#0B152C]">
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2 border-t border-[#16294F] pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#C5D5EE]">Review Notes</span>
                  {editingNotesFor !== selectedRecord.id && (
                    <button
                      type="button"
                      onClick={() => handleStartEditNote(selectedRecord)}
                      className="text-xs text-[#38BDF8] hover:text-[#60A5FA] cursor-pointer"
                    >
                      Edit Note
                    </button>
                  )}
                </div>

                {editingNotesFor === selectedRecord.id ? (
                  <div className="space-y-2">
                    <textarea
                      rows={3}
                      value={noteDraft}
                      onChange={(e) => setNoteDraft(e.target.value)}
                      aria-label="Incident review notes"
                      className="w-full rounded-lg border border-[#1D3564] bg-[#060D1F] p-3 text-xs text-white focus:border-[#3B82F6] focus:outline-none"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingNotesFor(null)}
                        className="rounded-md border border-[#294680] px-3 py-1.5 text-xs text-[#C5D5EE] hover:text-white cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSaveNote(selectedRecord.id)}
                        className="rounded-md bg-[#2563EB] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#1D4ED8] cursor-pointer"
                      >
                        Save Note
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs leading-relaxed text-[#94A9CA]">{selectedRecord.notes}</p>
                )}
              </div>
            </aside>
          )}
        </div>
      )}
    </div>
  );
}
