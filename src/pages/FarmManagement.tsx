import { useState } from 'react';
import { Tractor, Plus, Pencil, Trash2, Sprout, ClipboardList, Search } from 'lucide-react';
import { PageHeader, Notice, Field, EmptyState, Spinner } from '../components/ui';
import Modal from '../components/Modal';
import { useApp } from '../lib/context';
import type { Farm, Crop, Activity } from '../lib/hooks';
import { CROPS } from '../lib/crops';
import { todayISO } from '../lib/dates';

const SOILS = ['Sandy', 'Sandy Loam', 'Loamy', 'Clay Loam', 'Clay', 'Black'];
const ACTIVITY_TYPES = ['Irrigation', 'Fertilizer', 'Pesticide', 'Sowing', 'Harvest', 'Inspection', 'Other'];

/* ---------------- farm form ---------------- */

function FarmForm({
  open,
  onClose,
  editing,
}: {
  open: boolean;
  onClose: () => void;
  editing: Farm | null;
}) {
  const { addFarm, updateFarm } = useApp();
  const [name, setName] = useState(editing?.name ?? '');
  const [location, setLocation] = useState(editing?.location ?? '');
  const [area, setArea] = useState(editing ? String(editing.area_acres) : '');
  const [soil, setSoil] = useState(editing?.soil_type ?? 'Loamy');
  const [notes, setNotes] = useState(editing?.notes ?? '');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) return setError('Farm name must be at least 2 characters.');
    if (location.trim().length < 2) return setError('Please enter a location (village/district).');
    const a = parseFloat(area);
    if (!Number.isFinite(a) || a <= 0 || a > 100000) return setError('Enter a valid area in acres.');
    setSaving(true);
    const err = editing
      ? await updateFarm(editing.id, { name: name.trim(), location: location.trim(), area_acres: a, soil_type: soil, notes: notes.trim() || null })
      : await addFarm({ name: name.trim(), location: location.trim(), area_acres: a, soil_type: soil, notes: notes.trim() || null });
    setSaving(false);
    if (err) return setError(err);
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={editing ? 'Edit Farm' : 'Register Farm'}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Farm name">
          <input className="input" value={name} maxLength={80} onChange={(e) => setName(e.target.value)} placeholder="e.g. Green Fields Farm" required />
        </Field>
        <Field label="Location">
          <input className="input" value={location} maxLength={120} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Nashik, Maharashtra" required />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Area (acres)">
            <input className="input" type="number" step="0.1" min="0.1" value={area} onChange={(e) => setArea(e.target.value)} required />
          </Field>
          <Field label="Soil type">
            <select className="input" value={soil} onChange={(e) => setSoil(e.target.value)}>
              {SOILS.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </Field>
        </div>
        <Field label="Notes (optional)">
          <textarea className="input min-h-20" value={notes} maxLength={500} onChange={(e) => setNotes(e.target.value)} placeholder="Water source, landmarks, history…" />
        </Field>
        {error && <Notice kind="error">{error}</Notice>}
        <div className="flex justify-end gap-3">
          <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save Farm'}</button>
        </div>
      </form>
    </Modal>
  );
}

/* ---------------- crop form ---------------- */

function CropForm({ open, onClose, editing, farms }: { open: boolean; onClose: () => void; editing: Crop | null; farms: Farm[] }) {
  const { addCrop, updateCrop } = useApp();
  const [farmId, setFarmId] = useState(editing?.farm_id ?? farms[0]?.id ?? '');
  const [name, setName] = useState(editing?.name ?? 'Wheat');
  const [variety, setVariety] = useState(editing?.variety ?? '');
  const [area, setArea] = useState(editing ? String(editing.area_acres) : '');
  const [sowing, setSowing] = useState(editing?.sowing_date ?? '');
  const [harvest, setHarvest] = useState(editing?.expected_harvest_date ?? '');
  const [status, setStatus] = useState<Crop['status']>(editing?.status ?? 'Growing');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!farmId) return setError('Register a farm first.');
    const a = parseFloat(area);
    if (!Number.isFinite(a) || a <= 0) return setError('Enter a valid crop area.');
    if (sowing && harvest && harvest < sowing) return setError('Harvest date cannot be before sowing date.');
    setSaving(true);
    const payload = {
      farm_id: farmId,
      name,
      variety: variety.trim() || null,
      area_acres: a,
      sowing_date: sowing || null,
      expected_harvest_date: harvest || null,
      status,
    };
    const err = editing ? await updateCrop(editing.id, payload) : await addCrop(payload);
    setSaving(false);
    if (err) return setError(err);
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={editing ? 'Edit Crop' : 'Add Crop'}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Farm">
          <select className="input" value={farmId} onChange={(e) => setFarmId(e.target.value)}>
            {farms.map((f) => (
              <option key={f.id} value={f.id}>{f.name}</option>
            ))}
          </select>
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Crop">
            <select className="input" value={name} onChange={(e) => setName(e.target.value)}>
              {CROPS.map((c) => (
                <option key={c.name}>{c.name}</option>
              ))}
            </select>
          </Field>
          <Field label="Variety (optional)">
            <input className="input" value={variety ?? ''} maxLength={60} onChange={(e) => setVariety(e.target.value)} placeholder="e.g. HD-2967" />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Area (acres)">
            <input className="input" type="number" step="0.1" min="0.1" value={area} onChange={(e) => setArea(e.target.value)} required />
          </Field>
          <Field label="Status">
            <select className="input" value={status} onChange={(e) => setStatus(e.target.value as Crop['status'])}>
              <option>Growing</option>
              <option>Ready</option>
              <option>Harvested</option>
            </select>
          </Field>
          <Field label="Sowing date">
            <input className="input" type="date" value={sowing ?? ''} max={todayISO()} onChange={(e) => setSowing(e.target.value)} />
          </Field>
          <Field label="Expected harvest">
            <input className="input" type="date" value={harvest ?? ''} onChange={(e) => setHarvest(e.target.value)} />
          </Field>
        </div>
        {error && <Notice kind="error">{error}</Notice>}
        <div className="flex justify-end gap-3">
          <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save Crop'}</button>
        </div>
      </form>
    </Modal>
  );
}

/* ---------------- activity form ---------------- */

function ActivityForm({ open, onClose, editing, farms }: { open: boolean; onClose: () => void; editing: Activity | null; farms: Farm[] }) {
  const { addActivity, updateActivity } = useApp();
  const [farmId, setFarmId] = useState(editing?.farm_id ?? farms[0]?.id ?? '');
  const [type, setType] = useState(editing?.type ?? 'Irrigation');
  const [title, setTitle] = useState(editing?.title ?? '');
  const [notes, setNotes] = useState(editing?.notes ?? '');
  const [date, setDate] = useState(editing?.activity_date ?? todayISO());
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 3) return setError('Give the activity a short title (3+ characters).');
    if (!date) return setError('Please pick a date.');
    setSaving(true);
    const payload = {
      farm_id: farmId || null,
      type,
      title: title.trim(),
      notes: notes.trim() || null,
      activity_date: date,
    };
    const err = editing ? await updateActivity(editing.id, payload) : await addActivity(payload);
    setSaving(false);
    if (err) return setError(err);
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={editing ? 'Edit Activity' : 'Log Activity'}>
      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Farm (optional)">
            <select className="input" value={farmId} onChange={(e) => setFarmId(e.target.value)}>
              <option value="">General / all farms</option>
              {farms.map((f) => (
                <option key={f.id} value={f.id}>{f.name}</option>
              ))}
            </select>
          </Field>
          <Field label="Type">
            <select className="input" value={type} onChange={(e) => setType(e.target.value)}>
              {ACTIVITY_TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </Field>
        </div>
        <Field label="Title">
          <input className="input" value={title} maxLength={100} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Second irrigation to wheat" required />
        </Field>
        <Field label="Notes (optional)">
          <textarea className="input min-h-20" value={notes ?? ''} maxLength={500} onChange={(e) => setNotes(e.target.value)} placeholder="Observations, quantities, weather…" />
        </Field>
        <Field label="Date">
          <input className="input" type="date" value={date} max={todayISO()} onChange={(e) => setDate(e.target.value)} required />
        </Field>
        {error && <Notice kind="error">{error}</Notice>}
        <div className="flex justify-end gap-3">
          <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save Activity'}</button>
        </div>
      </form>
    </Modal>
  );
}

/* ---------------- main page ---------------- */

type Tab = 'farms' | 'crops' | 'activities';

export default function FarmManagement() {
  const app = useApp();
  const { farms, crops, activities, loading } = app;
  const [tab, setTab] = useState<Tab>('farms');
  const [farmModal, setFarmModal] = useState(false);
  const [cropModal, setCropModal] = useState(false);
  const [activityModal, setActivityModal] = useState(false);
  const [editingFarm, setEditingFarm] = useState<Farm | null>(null);
  const [editingCrop, setEditingCrop] = useState<Crop | null>(null);
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null);
  const [confirm, setConfirm] = useState<{ kind: 'farm' | 'crop' | 'activity'; item: Farm | Crop | Activity } | null>(null);
  const [search, setSearch] = useState('');

  const farmName = (id: string | null) => farms.find((f) => f.id === id)?.name ?? 'General';

  const filteredActivities = activities.filter(
    (a) =>
      search.trim() === '' ||
      a.title.toLowerCase().includes(search.toLowerCase()) ||
      a.type.toLowerCase().includes(search.toLowerCase()) ||
      (a.notes ?? '').toLowerCase().includes(search.toLowerCase()),
  );

  const handleDelete = async () => {
    if (!confirm) return;
    if (confirm.kind === 'farm') await app.deleteFarm(confirm.item.id);
    if (confirm.kind === 'crop') await app.deleteCrop(confirm.item.id);
    if (confirm.kind === 'activity') await app.deleteActivity(confirm.item.id);
    setConfirm(null);
  };

  if (loading) return <Spinner label="Loading farms…" />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Farm Management"
        subtitle="Register farms, track crops and log every activity"
        icon={Tractor}
        actions={
          <button
            className="btn-primary"
            onClick={() => {
              if (tab === 'farms') {
                setEditingFarm(null);
                setFarmModal(true);
              } else if (tab === 'crops') {
                if (farms.length === 0) {
                  app.showToast('Register a farm first, then add crops to it.');
                  setEditingFarm(null);
                  setFarmModal(true);
                } else {
                  setEditingCrop(null);
                  setCropModal(true);
                }
              } else {
                setEditingActivity(null);
                setActivityModal(true);
              }
            }}
          >
            <Plus size={16} /> {tab === 'farms' ? 'Register Farm' : tab === 'crops' ? 'Add Crop' : 'Log Activity'}
          </button>
        }
      />

      {app.error && <Notice kind="error">{app.error}</Notice>}

      <div className="flex w-fit rounded-xl bg-slate-200/70 p-1 dark:bg-slate-800">
        {(['farms', 'crops', 'activities'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-lg px-4 py-1.5 text-sm font-semibold capitalize transition ${
              tab === t
                ? 'bg-white text-slate-900 shadow dark:bg-slate-700 dark:text-white'
                : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'farms' && (
        farms.length === 0 ? (
          <EmptyState
            icon={Tractor}
            title="No farms registered"
            body="Register your first farm to unlock the dashboard, activity logs and analytics."
            action={<button className="btn-primary" onClick={() => setFarmModal(true)}><Plus size={16} /> Register Farm</button>}
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {farms.map((f) => {
              const farmCrops = crops.filter((c) => c.farm_id === f.id);
              return (
                <div key={f.id} className="card p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-bold">{f.name}</h3>
                      <p className="text-xs text-slate-400">{f.location}</p>
                    </div>
                    <div className="flex gap-1">
                      <button onClick={() => { setEditingFarm(f); setFarmModal(true); }} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-700" aria-label={`Edit ${f.name}`}>
                        <Pencil size={14} />
                      </button>
                      <button onClick={() => setConfirm({ kind: 'farm', item: f })} className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10" aria-label={`Delete ${f.name}`}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2 text-xs">
                    <span className="rounded-full bg-emerald-100 px-2.5 py-1 font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">{f.area_acres} acres</span>
                    <span className="rounded-full bg-amber-100 px-2.5 py-1 font-semibold text-amber-700 dark:bg-amber-500/15 dark:text-amber-400">{f.soil_type} soil</span>
                    <span className="rounded-full bg-sky-100 px-2.5 py-1 font-semibold text-sky-700 dark:bg-sky-500/15 dark:text-sky-400">{farmCrops.length} crop{farmCrops.length !== 1 ? 's' : ''}</span>
                  </div>
                  {f.notes && <p className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">{f.notes}</p>}
                </div>
              );
            })}
          </div>
        )
      )}

      {tab === 'crops' && (
        crops.length === 0 ? (
          <EmptyState
            icon={Sprout}
            title="No crops added"
            body="Add crops with sowing and expected harvest dates to track growth progress on the dashboard."
            action={<button className="btn-primary" onClick={() => setCropModal(true)} disabled={farms.length === 0}><Plus size={16} /> Add Crop</button>}
          />
        ) : (
          <div className="card overflow-x-auto">
            <table className="w-full min-w-160 text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wider text-slate-400 dark:border-slate-800">
                  <th className="px-5 py-3">Crop</th>
                  <th className="px-5 py-3">Farm</th>
                  <th className="px-5 py-3">Area</th>
                  <th className="px-5 py-3">Sowing</th>
                  <th className="px-5 py-3">Harvest</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {crops.map((c) => (
                  <tr key={c.id} className="transition hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="px-5 py-3">
                      <p className="font-medium">{c.name}</p>
                      {c.variety && <p className="text-xs text-slate-400">{c.variety}</p>}
                    </td>
                    <td className="px-5 py-3 text-slate-500 dark:text-slate-400">{farmName(c.farm_id)}</td>
                    <td className="px-5 py-3 tabular-nums">{c.area_acres} acres</td>
                    <td className="px-5 py-3 text-slate-500 dark:text-slate-400">{c.sowing_date ?? '—'}</td>
                    <td className="px-5 py-3 text-slate-500 dark:text-slate-400">{c.expected_harvest_date ?? '—'}</td>
                    <td className="px-5 py-3">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          c.status === 'Growing'
                            ? 'bg-lime-100 text-lime-700 dark:bg-lime-500/15 dark:text-lime-400'
                            : c.status === 'Ready'
                              ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400'
                              : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {c.status}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-1">
                        <button onClick={() => { setEditingCrop(c); setCropModal(true); }} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-700" aria-label={`Edit ${c.name}`}>
                          <Pencil size={14} />
                        </button>
                        <button onClick={() => setConfirm({ kind: 'crop', item: c })} className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10" aria-label={`Delete ${c.name}`}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}

      {tab === 'activities' && (
        <>
          <div className="relative max-w-md">
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input className="input pl-10" placeholder="Search activities…" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          {filteredActivities.length === 0 ? (
            <EmptyState
              icon={ClipboardList}
              title={activities.length === 0 ? 'No activities logged' : 'No matching activities'}
              body={activities.length === 0 ? 'Log irrigation, fertilizer, pesticide and other activities to build your farm history.' : 'Try a different search term.'}
              action={<button className="btn-primary" onClick={() => setActivityModal(true)}><Plus size={16} /> Log Activity</button>}
            />
          ) : (
            <div className="card overflow-hidden">
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredActivities.map((a) => (
                  <li key={a.id} className="flex items-center gap-3 px-5 py-3.5 transition hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">{a.type}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{a.title}</p>
                      <p className="text-xs text-slate-400">
                        {farmName(a.farm_id)} · {a.activity_date}
                        {a.notes ? ` · ${a.notes}` : ''}
                      </p>
                    </div>
                    <div className="flex gap-1">
                      <button onClick={() => { setEditingActivity(a); setActivityModal(true); }} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-700" aria-label={`Edit ${a.title}`}>
                        <Pencil size={14} />
                      </button>
                      <button onClick={() => setConfirm({ kind: 'activity', item: a })} className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10" aria-label={`Delete ${a.title}`}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}

      <FarmForm key={`f-${editingFarm?.id ?? 'new'}`} open={farmModal} onClose={() => setFarmModal(false)} editing={editingFarm} />
      <CropForm key={`c-${editingCrop?.id ?? 'new'}`} open={cropModal} onClose={() => setCropModal(false)} editing={editingCrop} farms={farms} />
      <ActivityForm key={`a-${editingActivity?.id ?? 'new'}`} open={activityModal} onClose={() => setActivityModal(false)} editing={editingActivity} farms={farms} />

      <Modal open={confirm !== null} onClose={() => setConfirm(null)} title="Confirm deletion">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {confirm?.kind === 'farm'
            ? `Deleting "${(confirm.item as Farm).name}" also removes its crops and activity log. This cannot be undone.`
            : confirm?.kind === 'crop'
              ? `Delete crop "${(confirm.item as Crop).name}"? This cannot be undone.`
              : confirm
                ? `Delete activity "${(confirm.item as Activity).title}"? This cannot be undone.`
                : ''}
        </p>
        <div className="mt-5 flex justify-end gap-3">
          <button className="btn-secondary" onClick={() => setConfirm(null)}>Cancel</button>
              <button className="btn-danger" onClick={() => { void handleDelete(); }}>
                Delete
              </button>
        </div>
      </Modal>
    </div>
  );
}
