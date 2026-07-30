import { useEffect, useState } from 'react';
import { api } from '../../api/client';
import { useToast } from '../../context/ToastContext';

const RIASEC_CODES = ['R', 'I', 'A', 'S', 'E', 'C'];
const GROWTH_OPTIONS = ['Moderate', 'High', 'Very High'];

const emptyForm = {
  title: '', category: '', summary: '', description: '',
  requiredSkills: '', niceToHaveSkills: '', riasec: [],
  educationRequirement: '', salaryMin: '', salaryMax: '', growthOutlook: 'High', demandScore: 70,
};

function careerToForm(c) {
  return {
    id: c.id,
    title: c.title,
    category: c.category,
    summary: c.summary,
    description: c.description,
    requiredSkills: c.requiredSkills.join(', '),
    niceToHaveSkills: c.niceToHaveSkills.join(', '),
    riasec: c.riasec,
    educationRequirement: c.educationRequirement || '',
    salaryMin: c.salaryMin ?? '',
    salaryMax: c.salaryMax ?? '',
    growthOutlook: c.growthOutlook || 'High',
    demandScore: c.demandScore ?? 70,
  };
}

export default function AdminCareers() {
  const [careers, setCareers] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const { showToast } = useToast();

  const load = () => {
    api.get('/admin/careers').then((data) => setCareers(data.careers));
  };
  useEffect(load, []);

  const openCreate = () => {
    setForm(emptyForm);
    setEditingId(null);
    setError('');
    setModalOpen(true);
  };

  const openEdit = (career) => {
    setForm(careerToForm(career));
    setEditingId(career.id);
    setError('');
    setModalOpen(true);
  };

  const toggleRiasec = (code) => {
    setForm((f) => ({
      ...f,
      riasec: f.riasec.includes(code) ? f.riasec.filter((c) => c !== code) : [...f.riasec, code],
    }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    const payload = {
      title: form.title,
      category: form.category,
      summary: form.summary,
      description: form.description,
      requiredSkills: form.requiredSkills.split(',').map((s) => s.trim()).filter(Boolean),
      niceToHaveSkills: form.niceToHaveSkills.split(',').map((s) => s.trim()).filter(Boolean),
      riasec: form.riasec,
      educationRequirement: form.educationRequirement,
      salaryMin: Number(form.salaryMin) || 0,
      salaryMax: Number(form.salaryMax) || 0,
      growthOutlook: form.growthOutlook,
      demandScore: Number(form.demandScore) || 70,
    };
    try {
      if (editingId) {
        await api.put(`/admin/careers/${editingId}`, payload);
        showToast('Career updated', 'success');
      } else {
        await api.post('/admin/careers', payload);
        showToast('Career created', 'success');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this career from the catalogue? This cannot be undone.')) return;
    try {
      await api.del(`/admin/careers/${id}`);
      showToast('Career deleted');
      setCareers((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="stack gap-5">
      <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div className="stack gap-1">
          <span className="eyebrow">Recommendation engine data</span>
          <h1 style={{ fontSize: 28 }}>Careers catalogue</h1>
        </div>
        <button className="btn btn-primary btn-sm" onClick={openCreate}>+ Add career</button>
      </div>

      {!careers ? (
        <div className="page-loading" style={{ minHeight: 200 }}><span className="spinner" /></div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Req. skills</th>
                <th>Salary</th>
                <th>Growth</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {careers.map((c) => (
                <tr key={c.id}>
                  <td style={{ color: 'var(--text-hi)', fontWeight: 600 }}>{c.title}</td>
                  <td>{c.category}</td>
                  <td>{c.requiredSkills.length}</td>
                  <td>₦{Number(c.salaryMin).toLocaleString()}–{Number(c.salaryMax).toLocaleString()}</td>
                  <td>{c.growthOutlook}</td>
                  <td>
                    <div className="row gap-2">
                      <button className="btn btn-ghost btn-sm" onClick={() => openEdit(c)}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => remove(c.id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontSize: 22, marginBottom: 20 }}>{editingId ? 'Edit career' : 'Add a new career'}</h2>
            {error && <div className="form-error">{error}</div>}
            <form onSubmit={submit}>
              <div className="field">
                <label>Title</label>
                <input className="input" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              </div>
              <div className="row gap-3">
                <div className="field" style={{ flex: 1 }}>
                  <label>Category</label>
                  <input className="input" required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
                </div>
                <div className="field" style={{ flex: 1 }}>
                  <label>Growth outlook</label>
                  <select className="select" value={form.growthOutlook} onChange={(e) => setForm({ ...form, growthOutlook: e.target.value })}>
                    {GROWTH_OPTIONS.map((g) => <option key={g} value={g}>{g}</option>)}
                  </select>
                </div>
              </div>
              <div className="field">
                <label>Summary (one line)</label>
                <input className="input" required value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} />
              </div>
              <div className="field">
                <label>Description</label>
                <textarea className="input" required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
              <div className="field">
                <label>Required skills (comma-separated)</label>
                <input className="input" value={form.requiredSkills} onChange={(e) => setForm({ ...form, requiredSkills: e.target.value })} />
              </div>
              <div className="field">
                <label>Nice-to-have skills (comma-separated)</label>
                <input className="input" value={form.niceToHaveSkills} onChange={(e) => setForm({ ...form, niceToHaveSkills: e.target.value })} />
              </div>
              <div className="field">
                <label>RIASEC profile</label>
                <div className="row gap-2">
                  {RIASEC_CODES.map((code) => (
                    <span key={code} className={`chip ${form.riasec.includes(code) ? 'active' : ''}`} onClick={() => toggleRiasec(code)}>
                      {code}
                    </span>
                  ))}
                </div>
              </div>
              <div className="field">
                <label>Education requirement</label>
                <input className="input" value={form.educationRequirement} onChange={(e) => setForm({ ...form, educationRequirement: e.target.value })} />
              </div>
              <div className="row gap-3">
                <div className="field" style={{ flex: 1 }}>
                  <label>Salary min (₦)</label>
                  <input type="number" className="input" value={form.salaryMin} onChange={(e) => setForm({ ...form, salaryMin: e.target.value })} />
                </div>
                <div className="field" style={{ flex: 1 }}>
                  <label>Salary max (₦)</label>
                  <input type="number" className="input" value={form.salaryMax} onChange={(e) => setForm({ ...form, salaryMax: e.target.value })} />
                </div>
              </div>
              <div className="row gap-3" style={{ justifyContent: 'flex-end', marginTop: 12 }}>
                <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? <span className="spinner" /> : editingId ? 'Save changes' : 'Create career'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
