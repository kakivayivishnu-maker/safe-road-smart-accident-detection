import { useMemo, useState, type FormEvent } from 'react';
import { Pencil, Plus, Search, Star, Trash2, Users, X } from 'lucide-react';
import { DemoNoticeBanner } from '../components/DemoNoticeBanner';
import type { EmergencyContact } from '../types/safeguard';
import { validateEmergencyContact, type FieldErrors } from '../utils/validation';

interface EmergencyContactsPageProps {
  contacts: EmergencyContact[];
  onSaveContacts: (next: EmergencyContact[]) => void;
}

interface ContactDraft {
  id: string | null;
  name: string;
  relationship: string;
  phone: string;
  email: string;
  priority: 1 | 2 | 3;
  notifyBySms: boolean;
  notifyByCall: boolean;
  isPrimary: boolean;
}

const EMPTY_DRAFT: ContactDraft = {
  id: null,
  name: '',
  relationship: '',
  phone: '',
  email: '',
  priority: 1,
  notifyBySms: true,
  notifyByCall: true,
  isPrimary: false,
};

export function EmergencyContactsPage({
  contacts,
  onSaveContacts,
}: EmergencyContactsPageProps) {
  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [draft, setDraft] = useState<ContactDraft>(EMPTY_DRAFT);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const sortedAndFiltered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...contacts]
      .filter((c) => {
        if (!q) return true;
        return (
          c.name.toLowerCase().includes(q) ||
          c.relationship.toLowerCase().includes(q) ||
          c.phone.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary) || a.priority - b.priority);
  }, [contacts, query]);

  const openAddModal = () => {
    setDraft({
      ...EMPTY_DRAFT,
      isPrimary: contacts.length === 0,
    });
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (contact: EmergencyContact) => {
    setDraft({
      id: contact.id,
      name: contact.name,
      relationship: contact.relationship,
      phone: contact.phone,
      email: contact.email,
      priority: contact.priority,
      notifyBySms: contact.notifyBySms,
      notifyByCall: contact.notifyByCall,
      isPrimary: contact.isPrimary,
    });
    setErrors({});
    setModalOpen(true);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validateEmergencyContact({
      name: draft.name,
      relationship: draft.relationship,
      phone: draft.phone,
      email: draft.email,
    });
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    let next: EmergencyContact[];
    if (draft.id) {
      next = contacts.map((item) => {
        if (item.id === draft.id) {
          return {
            ...item,
            name: draft.name.trim(),
            relationship: draft.relationship.trim(),
            phone: draft.phone.trim(),
            email: draft.email.trim(),
            priority: draft.priority,
            notifyBySms: draft.notifyBySms,
            notifyByCall: draft.notifyByCall,
            isPrimary: draft.isPrimary,
          };
        }
        return draft.isPrimary ? { ...item, isPrimary: false } : item;
      });
    } else {
      const created: EmergencyContact = {
        id: `contact-${Date.now()}`,
        name: draft.name.trim(),
        relationship: draft.relationship.trim(),
        phone: draft.phone.trim(),
        email: draft.email.trim(),
        priority: draft.priority,
        notifyBySms: draft.notifyBySms,
        notifyByCall: draft.notifyByCall,
        isPrimary: draft.isPrimary || contacts.length === 0,
        isDemo: false,
      };
      next = created.isPrimary
        ? [created, ...contacts.map((c) => ({ ...c, isPrimary: false }))]
        : [...contacts, created];
    }

    onSaveContacts(next);
    setModalOpen(false);
  };

  const handleSetPrimary = (id: string) => {
    const next = contacts.map((c) => ({
      ...c,
      isPrimary: c.id === id,
      priority: c.id === id ? (1 as const) : c.priority,
    }));
    onSaveContacts(next);
  };

  const handleDelete = (id: string) => {
    const remaining = contacts.filter((c) => c.id !== id);
    if (remaining.length > 0 && !remaining.some((c) => c.isPrimary)) {
      remaining[0] = { ...remaining[0], isPrimary: true };
    }
    onSaveContacts(remaining);
    setConfirmDeleteId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#38BDF8]">
            Escalation Tree &amp; Dispatch Recipients
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-white">
            Emergency Contacts
          </h2>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#1D4ED8] cursor-pointer whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Emergency Contact</span>
        </button>
      </div>

      <DemoNoticeBanner
        title="Starter Contacts Labelled as Demo · Full Local Persistence Enabled"
        description="Starter contacts are marked Demo Contact so you can test SAFEGUARD right away. Contacts you add or edit are saved locally and structured for Firestore sync."
      />

      {/* Search & Count */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="relative sm:w-80">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7088B0]"
            aria-hidden="true"
          />
          <label htmlFor="contacts-search" className="sr-only">
            Search emergency contacts
          </label>
          <input
            id="contacts-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, relationship, phone..."
            className="w-full rounded-lg border border-[#1D3564] bg-[#0B152C] pl-9 pr-3 py-2 text-xs text-white placeholder-[#60769C] focus:border-[#3B82F6] focus:outline-none"
          />
        </div>

        <p className="text-xs text-[#8DA4C8] tabular-nums">
          Showing {sortedAndFiltered.length} of {contacts.length} contact
          {contacts.length === 1 ? '' : 's'}
        </p>
      </div>

      {/* Contacts Table */}
      {sortedAndFiltered.length === 0 ? (
        <div className="rounded-xl border border-[#16294F] bg-[#0B152C] p-12 text-center space-y-4">
          <Users className="h-8 w-8 text-[#7088B0] mx-auto" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-display text-base font-semibold text-white">
              {contacts.length === 0 ? 'No emergency contacts added' : 'No contacts match your search'}
            </p>
            <p className="text-xs text-[#8DA4C8]">
              {contacts.length === 0
                ? 'Add a trusted family member, friend, or doctor to receive alerts.'
                : 'Clear your search query to view all configured contacts.'}
            </p>
          </div>
          <button
            type="button"
            onClick={contacts.length === 0 ? openAddModal : () => setQuery('')}
            className="rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-medium text-white hover:bg-[#1D4ED8] cursor-pointer"
          >
            {contacts.length === 0 ? 'Add First Contact' : 'Clear Search'}
          </button>
        </div>
      ) : (
        <div className="rounded-xl border border-[#16294F] bg-[#0B152C] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#16294F] text-xs text-[#7D94BA]">
                  <th className="px-6 py-3 font-medium">Contact</th>
                  <th className="px-4 py-3 font-medium">Phone &amp; Email</th>
                  <th className="px-4 py-3 font-medium">Escalation</th>
                  <th className="px-6 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#132447] text-sm">
                {sortedAndFiltered.map((contact) => (
                  <tr key={contact.id} className="hover:bg-[#0F1D3A]/70">
                    <td className="px-6 py-4">
                      <p className="font-medium text-white">
                        {contact.name}
                        {contact.isPrimary && (
                          <span className="text-xs font-medium text-[#38BDF8] ml-2">
                            · Primary
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-[#8DA4C8] mt-0.5">
                        {contact.relationship}
                        {contact.isDemo ? ' · Demo Contact' : ' · Saved Locally'}
                      </p>
                    </td>
                    <td className="px-4 py-4">
                      <p className="font-mono text-xs text-[#E6EEF9] tabular-nums">
                        {contact.phone}
                      </p>
                      <p className="text-xs text-[#7D94BA] mt-0.5">
                        {contact.email || 'No email provided'}
                      </p>
                    </td>
                    <td className="px-4 py-4 text-xs text-[#94A9CA] whitespace-nowrap">
                      <span>Priority {contact.priority}</span>
                      <span aria-hidden="true"> · </span>
                      <span>
                        {[
                          contact.notifyBySms ? 'SMS' : null,
                          contact.notifyByCall ? 'Voice Call' : null,
                        ]
                          .filter(Boolean)
                          .join(' + ') || 'Manual only'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-2">
                        {!contact.isPrimary && (
                          <button
                            type="button"
                            onClick={() => handleSetPrimary(contact.id)}
                            aria-label={`Set ${contact.name} as primary contact`}
                            className="inline-flex items-center gap-1 rounded-md border border-[#1D3564] bg-[#060D1F] px-2.5 py-1.5 text-xs text-[#C5D5EE] hover:border-[#3B82F6] hover:text-white cursor-pointer"
                          >
                            <Star className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
                            <span>Primary</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openEditModal(contact)}
                          aria-label={`Edit ${contact.name}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#1D3564] bg-[#060D1F] text-[#C5D5EE] hover:border-[#3B82F6] hover:text-white cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        {confirmDeleteId === contact.id ? (
                          <button
                            type="button"
                            onClick={() => handleDelete(contact.id)}
                            aria-label={`Confirm delete ${contact.name}`}
                            className="rounded-md bg-[#DC2626] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-[#B91C1C] cursor-pointer"
                          >
                            Confirm
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(contact.id)}
                            aria-label={`Delete ${contact.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#1D3564] bg-[#060D1F] text-[#94A9CA] hover:border-[#EF4444]/60 hover:text-[#F87171] cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Contact Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="contact-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#030712]/80 p-4"
        >
          <div className="w-full max-w-lg rounded-xl border border-[#294680] bg-[#0B152C] p-6 space-y-5">
            <div className="flex items-center justify-between gap-4">
              <h3
                id="contact-modal-title"
                className="font-display text-lg font-semibold text-white"
              >
                {draft.id ? 'Edit Emergency Contact' : 'Add Emergency Contact'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close contact dialog"
                className="flex h-8 w-8 items-center justify-center rounded-md text-[#8DA4C8] hover:bg-[#132447] hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="contact-name" className="block text-xs font-medium text-[#C5D5EE]">
                    Full Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={draft.name}
                    onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                    placeholder="Ravi Kumar"
                    className="w-full rounded-lg border border-[#1D3564] bg-[#060D1F] px-3 py-2 text-sm text-white placeholder-[#60769C] focus:border-[#3B82F6] focus:outline-none"
                  />
                  {errors.name && <p className="text-xs text-[#F87171]">{errors.name}</p>}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-rel" className="block text-xs font-medium text-[#C5D5EE]">
                    Relationship
                  </label>
                  <input
                    id="contact-rel"
                    type="text"
                    value={draft.relationship}
                    onChange={(e) => setDraft({ ...draft, relationship: e.target.value })}
                    placeholder="Father / Spouse / Doctor"
                    className="w-full rounded-lg border border-[#1D3564] bg-[#060D1F] px-3 py-2 text-sm text-white placeholder-[#60769C] focus:border-[#3B82F6] focus:outline-none"
                  />
                  {errors.relationship && (
                    <p className="text-xs text-[#F87171]">{errors.relationship}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="contact-phone" className="block text-xs font-medium text-[#C5D5EE]">
                    Phone Number
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    value={draft.phone}
                    onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                    placeholder="+91 98480 55441"
                    className="w-full rounded-lg border border-[#1D3564] bg-[#060D1F] px-3 py-2 text-sm text-white placeholder-[#60769C] focus:border-[#3B82F6] focus:outline-none"
                  />
                  {errors.phone && <p className="text-xs text-[#F87171]">{errors.phone}</p>}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-email" className="block text-xs font-medium text-[#C5D5EE]">
                    Email (Optional)
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={draft.email}
                    onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                    placeholder="contact@example.com"
                    className="w-full rounded-lg border border-[#1D3564] bg-[#060D1F] px-3 py-2 text-sm text-white placeholder-[#60769C] focus:border-[#3B82F6] focus:outline-none"
                  />
                  {errors.email && <p className="text-xs text-[#F87171]">{errors.email}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-priority"
                    className="block text-xs font-medium text-[#C5D5EE]"
                  >
                    Alert Priority Tier
                  </label>
                  <select
                    id="contact-priority"
                    value={draft.priority}
                    onChange={(e) =>
                      setDraft({ ...draft, priority: Number(e.target.value) as 1 | 2 | 3 })
                    }
                    className="w-full rounded-lg border border-[#1D3564] bg-[#060D1F] px-3 py-2 text-sm text-white focus:border-[#3B82F6] focus:outline-none"
                  >
                    <option value={1} className="bg-[#0B152C]">
                      Priority 1 (Immediate)
                    </option>
                    <option value={2} className="bg-[#0B152C]">
                      Priority 2 (Secondary)
                    </option>
                    <option value={3} className="bg-[#0B152C]">
                      Priority 3 (Backup)
                    </option>
                  </select>
                </div>

                <div className="space-y-2 pt-1">
                  <span className="block text-xs font-medium text-[#C5D5EE]">
                    Notification Channels
                  </span>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-[#C5D5EE]">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={draft.notifyBySms}
                        onChange={(e) => setDraft({ ...draft, notifyBySms: e.target.checked })}
                        className="accent-[#2563EB]"
                      />
                      <span>SMS Alert</span>
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={draft.notifyByCall}
                        onChange={(e) => setDraft({ ...draft, notifyByCall: e.target.checked })}
                        className="accent-[#2563EB]"
                      />
                      <span>Voice Call</span>
                    </label>
                  </div>
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-[#C5D5EE] cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={draft.isPrimary}
                  onChange={(e) => setDraft({ ...draft, isPrimary: e.target.checked })}
                  className="accent-[#2563EB]"
                />
                <span>Designate as Primary Emergency Contact</span>
              </label>

              <div className="flex justify-end gap-3 pt-3 border-t border-[#16294F]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-[#294680] px-4 py-2 text-xs font-medium text-[#C5D5EE] hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-medium text-white hover:bg-[#1D4ED8] cursor-pointer"
                >
                  {draft.id ? 'Save Changes' : 'Save Contact'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
