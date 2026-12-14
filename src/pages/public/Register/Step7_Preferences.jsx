import { useState, useEffect } from 'react';
import { Sliders } from 'lucide-react';
import { profileApi } from '../../../api/profile.api';
import { getErrorMessage } from '../../../utils/format.utils';
import CommunitySelector from '../../../components/ui/CommunitySelector';
import toast from 'react-hot-toast';

export default function Step7Preferences({ onComplete, onBack }) {
  const [form, setForm] = useState({
    pref_sub_sect: 'No Bar',
    pref_primary_sect: 'No Bar',
    pref_primary_sect_id: null,
    pref_sub_sect_id: null,
    pref_location: '',
    pref_age_diff_min: '',
    pref_age_diff_max: '',
  });
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    profileApi.me().then((r) => {
      const p = r.data.data?.profile;
      if (p) {
        setForm((prev) => ({
          ...prev,
          pref_primary_sect: p.pref_primary_sect || 'No Bar',
          pref_sub_sect: p.pref_sub_sect || 'No Bar',
          pref_location: p.pref_location || '',
          pref_age_diff_min: p.pref_age_diff_min != null ? String(p.pref_age_diff_min) : '',
          pref_age_diff_max: p.pref_age_diff_max != null ? String(p.pref_age_diff_max) : '',
        }));
      }
    }).catch(() => {}).finally(() => setLoadingProfile(false));
  }, []);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    try {
      await profileApi.step7({
        pref_primary_sect: form.pref_primary_sect || 'No Bar',
        pref_sub_sect: form.pref_sub_sect || 'No Bar',
        pref_location: form.pref_location || null,
        pref_age_diff_min: form.pref_age_diff_min !== '' ? parseInt(form.pref_age_diff_min, 10) : null,
        pref_age_diff_max: form.pref_age_diff_max !== '' ? parseInt(form.pref_age_diff_max, 10) : null,
      });
      toast.success('Application submitted successfully!');
      onComplete();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2 className="section-title">Step 5 — Matchmaking Preferences &amp; Submission</h2>
      <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-6)' }}>
        Specify your partner preferences and submit your application for verification.
      </p>

      {/* Preferences Form */}
      <div className="alert alert-info" style={{ marginBottom: 'var(--space-6)', display: 'flex', alignItems: 'flex-start', gap: 'var(--space-3)' }}>
        <Sliders size={16} style={{ flexShrink: 0, marginTop: '2px', color: 'var(--color-primary)' }} />
        <span style={{ fontSize: 'var(--text-sm)' }}>
          Preferences are used as soft ranking signals and do not replace the core Gotra restrictions enforced by our system.
        </span>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="form-grid">
          {/* Preferred Community — Two-Level Cascading */}
          <div className="input-group col-span-2">
            <label className="input-label">Preferred Community <span style={{ color: 'var(--color-text-light)', fontWeight: 400 }}>(optional)</span></label>
            <p className="input-hint" style={{ marginBottom: 'var(--space-2)' }}>Leave unset to see all compatible matches regardless of community.</p>
            <CommunitySelector
              primarySect={form.pref_primary_sect}
              subSect={form.pref_sub_sect}
              primarySectId={form.pref_primary_sect_id}
              subSectId={form.pref_sub_sect_id}
              required={false}
              allowNoBar={true}
              onChangePrimary={(id, name) => setForm((f) => ({
                ...f,
                pref_primary_sect: name,
                pref_primary_sect_id: id,
                pref_sub_sect: 'No Bar',
                pref_sub_sect_id: null,
              }))}
              onChangeSubSect={(id, name) => setForm((f) => ({
                ...f,
                pref_sub_sect: name,
                pref_sub_sect_id: id,
              }))}
            />
          </div>

          {/* Preferred Location */}
          <div className="input-group">
            <label className="input-label" htmlFor="pref_location">Preferred Place / Location</label>
            <input id="pref_location" type="text" className="input" value={form.pref_location}
              onChange={(e) => set('pref_location', e.target.value)}
              placeholder="e.g. Hyderabad, Andhra Pradesh, Bangalore" />
            <p className="input-hint">City, state, or region where you prefer your partner to be from.</p>
          </div>

          {/* Preferred Age Difference */}
          <div className="input-group">
            <label className="input-label" htmlFor="pref_age_diff_min">
              Preferred Age Difference — Minimum (years)
            </label>
            <input id="pref_age_diff_min" type="number" className="input"
              value={form.pref_age_diff_min} min={0} max={20}
              onChange={(e) => set('pref_age_diff_min', e.target.value)}
              placeholder="e.g. 0" />
          </div>
          <div className="input-group">
            <label className="input-label" htmlFor="pref_age_diff_max">
              Preferred Age Difference — Maximum (years)
            </label>
            <input id="pref_age_diff_max" type="number" className="input"
              value={form.pref_age_diff_max} min={0} max={20}
              onChange={(e) => set('pref_age_diff_max', e.target.value)}
              placeholder="e.g. 5" />
            <p className="input-hint">Acceptable age gap between you and your partner.</p>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'var(--space-8)', flexWrap: 'wrap', gap: 'var(--space-3)' }}>
          <button type="button" className="btn btn-ghost btn-lg" onClick={onBack}>
            ← Back
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
            <button
              id="step7-submit"
              type="submit"
              className="btn btn-primary btn-lg"
              disabled={loading || loadingProfile}
              style={{
                opacity: loading ? 0.65 : 1,
                cursor: 'pointer',
              }}
            >
              {loading ? <span className="spinner spinner-sm" style={{ borderTopColor: 'white' }} /> : null}
              {loading ? 'Submitting Application…' : '🎉 Submit Application'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
