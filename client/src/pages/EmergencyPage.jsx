import { useState } from 'react';
import {
  AlertTriangle, ShieldCheck, Save, Plus, Trash2, Loader2, Sparkles
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export default function EmergencyPage() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({
    bloodGroup: user?.bloodGroup || '',
    allergies: user?.allergies?.join(', ') || '',
    currentMedications: user?.currentMedications?.join(', ') || '',
    emergencyContacts: user?.emergencyContacts || [],
  });
  const [saving, setSaving] = useState(false);
  const [newContact, setNewContact] = useState({ name: '', phone: '', relation: '' });
  const [drugResult, setDrugResult] = useState('');
  const [checkingDrugs, setCheckingDrugs] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/auth/profile', {
        bloodGroup: form.bloodGroup,
        allergies: form.allergies
          .split(',')
          .map((a) => a.trim())
          .filter(Boolean),
        currentMedications: form.currentMedications
          .split(',')
          .map((m) => m.trim())
          .filter(Boolean),
        emergencyContacts: form.emergencyContacts,
      });
      await refreshUser();
      toast.success('Emergency profile saved!');
    } catch {
      toast.error('Failed to save');
    }
    setSaving(false);
  };

  const addContact = () => {
    if (!newContact.name.trim() || !newContact.phone.trim()) {
      return toast.error('Contact name and phone are required');
    }
    setForm((prev) => ({
      ...prev,
      emergencyContacts: [
        ...prev.emergencyContacts,
        {
          name: newContact.name.trim(),
          phone: newContact.phone.trim(),
          relation: newContact.relation.trim() || 'Contact',
        },
      ],
    }));
    setNewContact({ name: '', phone: '', relation: '' });
  };

  const removeContact = (idx) => {
    setForm((prev) => ({
      ...prev,
      emergencyContacts: prev.emergencyContacts.filter((_, i) => i !== idx),
    }));
  };

  const checkInteractions = async () => {
    if (medsList.length === 0) return toast.error('Add medications first to check interactions');
    setCheckingDrugs(true);
    try {
      const { data } = await api.post('/ai/drug-check', { medications: medsList });
      setDrugResult(data.result);
    } catch {
      toast.error('Drug interaction check unavailable');
    }
    setCheckingDrugs(false);
  };

  const allergiesList = form.allergies
    .split(',')
    .map((a) => a.trim())
    .filter(Boolean);
  const medsList = form.currentMedications
    .split(',')
    .map((m) => m.trim())
    .filter(Boolean);

  return (
    <main className="flex-1 min-w-0 px-gutter-md md:px-gutter-xl py-gutter-lg pb-24 lg:pb-gutter-xl max-w-6xl w-full mx-auto flex flex-col gap-gutter-lg">
      <header className="flex flex-col gap-gutter-xs">
        <h1 className="font-headline text-headline-lg text-on-surface">
          Emergency Medical Profile
        </h1>
        <p className="font-body text-body-md text-on-surface-variant">
          Pinned to the top of every shared doctor view for immediate clinical safety.
        </p>
      </header>

      {/* High-Visibility Medical Alert Card */}
      <section
        aria-label="Critical medical summary"
        className="bg-error-container border border-error/40 rounded-xl p-gutter-lg flex flex-col gap-gutter-md"
      >
        <div className="flex flex-wrap items-center justify-between gap-gutter-md pb-gutter-md border-b border-error/20">
          <div className="flex items-center gap-gutter-sm">
            <span className="w-11 h-11 rounded-md bg-error text-on-error flex items-center justify-center shrink-0">
              <AlertTriangle size={20} aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-headline text-headline-sm text-on-error-container">
                {user?.name || 'Patient'} · Emergency Card
              </h2>
              <p className="font-body text-body-sm text-on-error-container">
                Verified Patient Profile · {form.emergencyContacts.length} Emergency Contact
                {form.emergencyContacts.length === 1 ? '' : 's'}
              </p>
            </div>
          </div>

          <div className="px-4 py-2 rounded-lg bg-error text-on-error flex items-center gap-gutter-xs">
            <span className="font-label text-label-md">Blood Group:</span>
            <span className="font-headline text-title-lg">{form.bloodGroup || '—'}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          {/* Allergies */}
          <div className="bg-surface-container-lowest rounded-lg p-gutter-md flex flex-col gap-gutter-sm">
            <span className="font-label text-label-md text-error">Known Allergies</span>
            <div className="flex flex-wrap gap-gutter-xs">
              {allergiesList.length > 0 ? (
                allergiesList.map((a, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 rounded-full bg-error-container text-on-error-container font-label text-label-md"
                  >
                    {a}
                  </span>
                ))
              ) : (
                <span className="font-body text-body-sm text-on-surface-variant">
                  None listed
                </span>
              )}
            </div>
          </div>

          {/* Current Medications + Drug Interaction Check */}
          <div className="bg-surface-container-lowest rounded-lg p-gutter-md flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-xs flex-wrap">
              <span className="font-label text-label-md text-on-surface">
                Current Medications
              </span>
              {medsList.length > 0 && (
                <button
                  type="button"
                  onClick={checkInteractions}
                  disabled={checkingDrugs}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-tertiary-95 text-tertiary-20 hover:bg-primary-95 font-label text-label-sm transition-colors"
                >
                  {checkingDrugs ? (
                    <Loader2 size={12} className="animate-spin" aria-hidden="true" />
                  ) : (
                    <ShieldCheck size={13} aria-hidden="true" />
                  )}
                  <span>{checkingDrugs ? 'Checking...' : 'Check Interactions'}</span>
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-gutter-xs">
              {medsList.length > 0 ? (
                medsList.map((m, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 rounded-full bg-primary-95 text-primary-20 font-label text-label-md"
                  >
                    {m}
                  </span>
                ))
              ) : (
                <span className="font-body text-body-sm text-on-surface-variant">
                  None listed
                </span>
              )}
            </div>

            {drugResult && (
              <div className="mt-1 p-2.5 rounded-lg bg-ai-indigo-container text-on-ai-indigo-container font-body text-body-sm flex items-start gap-2">
                <Sparkles size={15} className="shrink-0 mt-0.5 text-ai-indigo" aria-hidden="true" />
                <span>{drugResult}</span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Edit / Save Form */}
      <form
        onSubmit={handleSave}
        className="bg-surface-container-lowest border border-outline-variant rounded-xl p-gutter-lg flex flex-col gap-gutter-lg"
      >
        <h2 className="font-headline text-title-lg text-on-surface">Update Emergency Details</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">Blood Group</span>
            <select
              value={form.bloodGroup}
              onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface font-body text-body-md focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/20"
            >
              <option value="">Select Blood Group</option>
              {BLOOD_GROUPS.map((bg) => (
                <option key={bg} value={bg}>
                  {bg}
                </option>
              ))}
            </select>
          </label>

          <label className="md:col-span-2 flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">
              Allergies (comma-separated)
            </span>
            <input
              type="text"
              placeholder="Enter allergies separated by commas"
              value={form.allergies}
              onChange={(e) => setForm({ ...form, allergies: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface placeholder:text-outline/80 font-body text-body-md focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/20"
            />
          </label>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-md text-on-surface">
            Current Medications (comma-separated)
          </span>
          <input
            type="text"
            placeholder="Enter current medications separated by commas"
            value={form.currentMedications}
            onChange={(e) => setForm({ ...form, currentMedications: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface placeholder:text-outline/80 font-body text-body-md focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/20"
          />
        </label>

        {/* Emergency Contacts */}
        <div className="flex flex-col gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
          <h3 className="font-headline text-title-md text-on-surface">Emergency Contacts</h3>

          {form.emergencyContacts.length > 0 && (
            <div className="flex flex-col gap-gutter-xs">
              {form.emergencyContacts.map((c, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between gap-gutter-sm px-3.5 py-2.5 rounded-lg bg-surface-container-low border border-outline-variant"
                >
                  <div className="min-w-0">
                    <p className="font-label text-label-md text-on-surface truncate">
                      {c.name}{' '}
                      <span className="font-body text-body-sm text-on-surface-variant">
                        ({c.relation})
                      </span>
                    </p>
                    <p className="font-mono text-mono-md text-on-surface-variant tabular-nums">
                      {c.phone}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label={`Remove ${c.name}`}
                    onClick={() => removeContact(i)}
                    className="w-8 h-8 rounded flex items-center justify-center text-on-surface-variant hover:bg-error-container hover:text-on-error-container transition-colors shrink-0"
                  >
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Add New Contact Row */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-sm items-end pt-1">
            <label className="md:col-span-4 flex flex-col gap-1">
              <span className="font-label text-label-sm text-on-surface-variant">
                Contact Name
              </span>
              <input
                type="text"
                placeholder="Enter contact name"
                value={newContact.name}
                onChange={(e) => setNewContact({ ...newContact, name: e.target.value })}
                className="w-full px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-on-surface placeholder:text-outline/80 font-body text-body-md focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/20"
              />
            </label>
            <label className="md:col-span-3 flex flex-col gap-1">
              <span className="font-label text-label-sm text-on-surface-variant">Relation</span>
              <input
                type="text"
                placeholder="Enter relation"
                value={newContact.relation}
                onChange={(e) => setNewContact({ ...newContact, relation: e.target.value })}
                className="w-full px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-on-surface placeholder:text-outline/80 font-body text-body-md focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/20"
              />
            </label>
            <label className="md:col-span-4 flex flex-col gap-1">
              <span className="font-label text-label-sm text-on-surface-variant">Phone</span>
              <input
                type="tel"
                placeholder="Enter phone number"
                value={newContact.phone}
                onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })}
                className="w-full px-3 py-2 rounded bg-surface-container-lowest border border-outline-variant text-on-surface placeholder:text-outline/80 font-body text-body-md focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/20"
              />
            </label>
            <button
              type="button"
              onClick={addContact}
              aria-label="Add emergency contact"
              className="md:col-span-1 h-[42px] rounded bg-primary-95 text-primary hover:bg-primary hover:text-on-primary flex items-center justify-center transition-colors duration-state-change"
            >
              <Plus size={18} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-2.5 rounded bg-primary text-on-primary hover:bg-primary-container disabled:opacity-60 font-label text-label-lg transition-colors duration-state-change"
          >
            {saving ? (
              <>
                <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Save size={16} aria-hidden="true" />
                <span>Save Emergency Profile</span>
              </>
            )}
          </button>
        </div>
      </form>
    </main>
  );
}
