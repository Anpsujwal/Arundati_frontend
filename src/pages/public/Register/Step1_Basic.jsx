import { useState, useEffect, useRef } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';
import { profileApi } from '../../../api/profile.api';
import { getErrorMessage } from '../../../utils/format.utils';
import {
  COUNTRY_GEO_DATA,
  getTimezonesForCountry,
  getCoordsForCountryAndTz,
  searchPlacesWithCoords,
  lookupPlaceCoords,
} from '../../../utils/geoData';
import toast from 'react-hot-toast';

export default function Step1Basic({ onComplete, alreadyRegistered }) {
  const defaultGeo = getCoordsForCountryAndTz('India', 'Asia/Kolkata');

  const [form, setForm] = useState({
    email: '', password: '', confirmPassword: '',
    first_name: '', surname: '',
    gender: '', date_of_birth: '',
    marital_status: 'Never Married',
    profile_managed_by: 'Self',
    phone: '',
    // Birth details
    birth_time: '',
    birth_country: 'India',
    timezone: defaultGeo.timezone,
    birth_place: '',
    latitude: String(defaultGeo.latitude),
    longitude: String(defaultGeo.longitude),
  });
  const [showPw, setShowPw] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [placeSuggestions, setPlaceSuggestions] = useState([]);
  const [showPlaceDropdown, setShowPlaceDropdown] = useState(false);
  const [detectingPlace, setDetectingPlace] = useState(false);
  const placeDebounceRef = useRef(null);
  const placeContainerRef = useRef(null);

  useEffect(() => {
    if (alreadyRegistered) {
      profileApi.me().then((r) => {
        const p = r.data.data?.profile;
        const u = r.data.data?.user;
        const a = r.data.data?.astro;
        if (p) {
          const country = a?.birth_country || 'India';
          const tz = a?.timezone || getTimezonesForCountry(country)[0].tz;
          const fallbackGeo = getCoordsForCountryAndTz(country, tz);
          setForm((prev) => ({
            ...prev,
            first_name: p.first_name || '',
            surname: p.surname || '',
            gender: p.gender || '',
            date_of_birth: p.date_of_birth ? p.date_of_birth.split('T')[0] : '',
            marital_status: p.marital_status || 'Never Married',
            profile_managed_by: u?.profile_managed_by || prev.profile_managed_by || 'Self',
            phone: p.phone || '',
            birth_time: a?.birth_time || '',
            birth_country: country,
            timezone: tz,
            birth_place: a?.birth_place || '',
            latitude: a?.latitude != null ? String(a.latitude) : String(fallbackGeo.latitude),
            longitude: a?.longitude != null ? String(a.longitude) : String(fallbackGeo.longitude),
          }));
        }
      }).catch(() => {});
    }
  }, [alreadyRegistered]);

  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: null }));
  };

  const handleCountryChange = (newCountry) => {
    const tzs = getTimezonesForCountry(newCountry);
    const firstTz = tzs[0];
    setForm((f) => ({
      ...f,
      birth_country: newCountry,
      timezone: firstTz.tz,
      latitude: String(firstTz.lat),
      longitude: String(firstTz.lng),
    }));
    if (errors.timezone) setErrors((e) => ({ ...e, timezone: null }));
  };

  const handleTimezoneChange = (newTz) => {
    const coords = getCoordsForCountryAndTz(form.birth_country, newTz);
    setForm((f) => ({
      ...f,
      timezone: newTz,
      latitude: String(coords.latitude),
      longitude: String(coords.longitude),
    }));
    if (errors.timezone) setErrors((e) => ({ ...e, timezone: null }));
  };

  useEffect(() => {
    const onOutside = (e) => {
      if (placeContainerRef.current && !placeContainerRef.current.contains(e.target)) {
        setShowPlaceDropdown(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const handlePlaceInput = (val) => {
    set('birth_place', val);
    clearTimeout(placeDebounceRef.current);
    if (!val || val.trim().length < 2) {
      setPlaceSuggestions([]);
      setShowPlaceDropdown(false);
      return;
    }
    placeDebounceRef.current = setTimeout(async () => {
      const results = await searchPlacesWithCoords(val, form.birth_country);
      setPlaceSuggestions(results);
      setShowPlaceDropdown(results.length > 0);
    }, 350);
  };

  const handleSelectPlace = (item) => {
    setForm((f) => ({
      ...f,
      birth_place: item.label,
      latitude: String(item.latitude),
      longitude: String(item.longitude),
    }));
    setPlaceSuggestions([]);
    setShowPlaceDropdown(false);
    if (errors.birth_place) setErrors((e) => ({ ...e, birth_place: null }));
  };

  const handlePlaceBlur = async () => {
    if (!form.birth_place || form.birth_place.trim().length < 2) return;
    setDetectingPlace(true);
    try {
      const coords = await lookupPlaceCoords(form.birth_place, form.birth_country);
      if (coords) {
        setForm((f) => ({
          ...f,
          latitude: String(coords.latitude),
          longitude: String(coords.longitude),
        }));
      }
    } finally {
      setDetectingPlace(false);
    }
  };

  const err = (k) => errors[k] && <p className="input-error-msg">{errors[k]}</p>;

  const validate = () => {
    const e = {};
    if (!alreadyRegistered) {
      if (!form.email || !form.email.trim()) e.email = 'Email address is required.';
      if (!form.password || form.password.length < 8) e.password = 'Password must be at least 8 characters.';
      if (!/[A-Z]/.test(form.password || '')) e.password = 'Password needs an uppercase letter.';
      if (!/[0-9]/.test(form.password || '')) e.password = 'Password needs a number.';
      if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match.';
    }
    if (!form.first_name || !form.first_name.trim()) e.first_name = 'First name is required.';
    if (!form.surname || !form.surname.trim()) e.surname = 'Surname is required.';
    if (!form.gender) e.gender = 'Please select gender.';
    if (!form.phone || !form.phone.trim()) e.phone = 'Phone number is required.';
    if (!form.date_of_birth) {
      e.date_of_birth = 'Date of birth is required.';
    } else {
      const birthDate = new Date(form.date_of_birth);
      const minAgeDate = new Date();
      minAgeDate.setFullYear(minAgeDate.getFullYear() - 18);
      if (birthDate > minAgeDate) {
        e.date_of_birth = 'Must be at least 18 years of age.';
      }
    }
    if (!form.marital_status) e.marital_status = 'Please select marital status.';
    if (!form.profile_managed_by) e.profile_managed_by = 'Please select who manages this profile.';
    if (!form.birth_time) e.birth_time = 'Time of birth is required for Kundali generation.';
    if (!form.birth_place || !form.birth_place.trim()) e.birth_place = 'Birth place is required.';
    if (!form.timezone) e.timezone = 'Timezone is required.';

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      toast.error('Please fill all mandatory fields marked with *');
      return;
    }
    setLoading(true);
    try {
      let finalLat = form.latitude ? parseFloat(form.latitude) : null;
      let finalLng = form.longitude ? parseFloat(form.longitude) : null;

      if (form.birth_place?.trim()) {
        const placeCoords = await lookupPlaceCoords(form.birth_place, form.birth_country);
        if (placeCoords) {
          finalLat = placeCoords.latitude;
          finalLng = placeCoords.longitude;
        }
      }

      await onComplete(form); // Register account if not registered
      await profileApi.step1({
        first_name: form.first_name.trim(),
        surname: form.surname.trim(),
        gender: form.gender,
        date_of_birth: form.date_of_birth,
        marital_status: form.marital_status,
        profile_managed_by: form.profile_managed_by,
        phone: form.phone.trim(),
        birth_time: form.birth_time,
        birth_country: form.birth_country,
        timezone: form.timezone,
        birth_place: form.birth_place.trim(),
        latitude: finalLat,
        longitude: finalLng,
      });
      toast.success('Basic & birth information saved!');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const availableTimezones = getTimezonesForCountry(form.birth_country);

  return (
    <div>
      <h2 className="section-title">Step 1 — Basic &amp; Birth Information</h2>
      <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-6)' }}>
        Let's start with your account credentials, personal details, and birth information. All fields marked with <span className="required">*</span> are mandatory.
      </p>

      <form onSubmit={handleSubmit}>
        {!alreadyRegistered && (
          <>
            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--text-lg)', marginBottom: 'var(--space-4)', color: 'var(--color-text-muted)' }}>
              Account Credentials
            </h3>
            <div className="form-grid" style={{ marginBottom: 'var(--space-6)' }}>
              <div className="input-group col-span-2">
                <label className="input-label" htmlFor="email">Email Address <span className="required">*</span></label>
                <input id="email" type="email" className={`input ${errors.email ? 'error' : ''}`}
                  value={form.email} onChange={(e) => set('email', e.target.value)}
                  placeholder="your@email.com" />
                {err('email')}
              </div>
              <div className="input-group">
                <label className="input-label" htmlFor="password">Password <span className="required">*</span></label>
                <div style={{ position: 'relative' }}>
                  <input id="password" type={showPw ? 'text' : 'password'}
                    className={`input ${errors.password ? 'error' : ''}`}
                    value={form.password} onChange={(e) => set('password', e.target.value)}
                    style={{ paddingRight: 'var(--space-10)' }} />
                  <button type="button" onClick={() => setShowPw(!showPw)} style={{
                    position: 'absolute', right: 'var(--space-3)', top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-light)', display: 'flex', padding: 0,
                  }}>
                    {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {err('password')}
                <p className="input-hint">Min 8 chars, 1 uppercase, 1 number</p>
              </div>
              <div className="input-group">
                <label className="input-label" htmlFor="confirmPassword">Confirm Password <span className="required">*</span></label>
                <input id="confirmPassword" type={showPw ? 'text' : 'password'}
                  className={`input ${errors.confirmPassword ? 'error' : ''}`}
                  value={form.confirmPassword} onChange={(e) => set('confirmPassword', e.target.value)} />
                {err('confirmPassword')}
              </div>
            </div>
            <hr className="divider" />
          </>
        )}

        <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--text-lg)', marginBottom: 'var(--space-4)', color: 'var(--color-text-muted)' }}>
          Personal Details
        </h3>
        <div className="form-grid" style={{ marginBottom: 'var(--space-6)' }}>
          <div className="input-group">
            <label className="input-label" htmlFor="first_name">First Name <span className="required">*</span></label>
            <input id="first_name" type="text" className={`input ${errors.first_name ? 'error' : ''}`}
              value={form.first_name} onChange={(e) => set('first_name', e.target.value)} placeholder="e.g. Arjun" />
            {err('first_name')}
          </div>
          <div className="input-group">
            <label className="input-label" htmlFor="surname">Surname <span className="required">*</span></label>
            <input id="surname" type="text" className={`input ${errors.surname ? 'error' : ''}`}
              value={form.surname} onChange={(e) => set('surname', e.target.value)} placeholder="e.g. Sharma" />
            {err('surname')}
          </div>
          <div className="input-group">
            <label className="input-label" htmlFor="gender">Gender <span className="required">*</span></label>
            <select id="gender" className={`select ${errors.gender ? 'error' : ''}`}
              value={form.gender} onChange={(e) => set('gender', e.target.value)}>
              <option value="">Select gender</option>
              <option>Male</option>
              <option>Female</option>
            </select>
            {err('gender')}
          </div>
          <div className="input-group">
            <label className="input-label" htmlFor="phone">
              Phone Number <span className="required">*</span>{' '}
              <Lock size={12} color="var(--color-text-light)" style={{ display: 'inline', verticalAlign: 'middle' }} />
            </label>
            <input id="phone" type="tel" className={`input ${errors.phone ? 'error' : ''}`}
              value={form.phone} onChange={(e) => set('phone', e.target.value)}
              placeholder="e.g. +91 9876543210" />
            {err('phone')}
            <p className="input-hint">Shared only when both bride &amp; groom accept mutual interest</p>
          </div>
          <div className="input-group">
            <label className="input-label" htmlFor="marital_status">Marital Status <span className="required">*</span></label>
            <select id="marital_status" className={`select ${errors.marital_status ? 'error' : ''}`}
              value={form.marital_status} onChange={(e) => set('marital_status', e.target.value)}>
              <option>Never Married</option>
              <option>Divorced</option>
              <option>Widowed</option>
            </select>
            {err('marital_status')}
          </div>
          <div className="input-group">
            <label className="input-label" htmlFor="profile_managed_by">Profile Managed By <span className="required">*</span></label>
            <select id="profile_managed_by" className={`select ${errors.profile_managed_by ? 'error' : ''}`}
              value={form.profile_managed_by} onChange={(e) => set('profile_managed_by', e.target.value)}>
              <option>Self</option>
              <option>Parent</option>
              <option>Sibling</option>
              <option>Joint</option>
              <option>Relative</option>
            </select>
            {err('profile_managed_by')}
          </div>
        </div>

        <hr className="divider" />

        <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--text-lg)', marginBottom: 'var(--space-4)', color: 'var(--color-text-muted)' }}>
          Birth Details (For Kundali &amp; Compatibility)
        </h3>
        <div className="form-grid">
          <div className="input-group">
            <label className="input-label" htmlFor="date_of_birth">Date of Birth <span className="required">*</span></label>
            <input id="date_of_birth" type="date" className={`input ${errors.date_of_birth ? 'error' : ''}`}
              value={form.date_of_birth} onChange={(e) => set('date_of_birth', e.target.value)}
              max={new Date(Date.now() - 18 * 365 * 24 * 3600 * 1000).toISOString().split('T')[0]} />
            {err('date_of_birth')}
          </div>
          <div className="input-group">
            <label className="input-label" htmlFor="birth_time">Time of Birth <span className="required">*</span></label>
            <input id="birth_time" type="time" className={`input ${errors.birth_time ? 'error' : ''}`}
              value={form.birth_time} onChange={(e) => set('birth_time', e.target.value)} />
            {err('birth_time')}
            <p className="input-hint">24-hour format</p>
          </div>
          <div className="input-group">
            <label className="input-label" htmlFor="birth_country">Birth Country <span className="required">*</span></label>
            <select id="birth_country" className="select" value={form.birth_country}
              onChange={(e) => handleCountryChange(e.target.value)}>
              {COUNTRY_GEO_DATA.map((c) => (
                <option key={c.country} value={c.country}>{c.country}</option>
              ))}
            </select>
          </div>
          <div className="input-group">
            <label className="input-label" htmlFor="timezone">Timezone <span className="required">*</span></label>
            <select id="timezone" className={`select ${errors.timezone ? 'error' : ''}`}
              value={form.timezone} onChange={(e) => handleTimezoneChange(e.target.value)}>
              {availableTimezones.map((t) => (
                <option key={t.tz} value={t.tz}>{t.label}</option>
              ))}
            </select>
            {err('timezone')}
          </div>
          <div ref={placeContainerRef} className="input-group col-span-2" style={{ position: 'relative' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <label className="input-label" htmlFor="birth_place">Birth Place (City / Town) <span className="required">*</span></label>
              {detectingPlace && (
                <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-primary)' }}>
                  Prefilling coordinates…
                </span>
              )}
            </div>
            <input id="birth_place" type="text" className={`input ${errors.birth_place ? 'error' : ''}`}
              value={form.birth_place}
              onChange={(e) => handlePlaceInput(e.target.value)}
              onFocus={() => { if (placeSuggestions.length > 0) setShowPlaceDropdown(true); }}
              onBlur={handlePlaceBlur}
              autoComplete="off"
              placeholder="Type and select city/town, e.g. Tirupati, Andhra Pradesh" />
            {showPlaceDropdown && placeSuggestions.length > 0 && (
              <div style={{
                position: 'absolute', top: 'calc(100% + 4px)', left: 0, right: 0,
                background: 'var(--color-surface)', border: '1px solid var(--color-border-strong)',
                borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-lg)',
                zIndex: 50, maxHeight: '200px', overflowY: 'auto',
              }}>
                {placeSuggestions.map((item, idx) => (
                  <div
                    key={idx}
                    onMouseDown={(e) => { e.preventDefault(); handleSelectPlace(item); }}
                    style={{
                      padding: 'var(--space-2) var(--space-4)',
                      cursor: 'pointer', fontSize: 'var(--text-sm)',
                      borderBottom: '1px solid var(--color-border)',
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = 'var(--color-primary-faint)'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                  >
                    <span>{item.label}</span>
                    <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
                      {item.latitude}, {item.longitude}
                    </span>
                  </div>
                ))}
              </div>
            )}
            {err('birth_place')}
          </div>
          <div className="input-group">
            <label className="input-label" htmlFor="latitude">Latitude (Prefilled)</label>
            <input id="latitude" type="text" className="input" value={form.latitude} readOnly
              style={{ background: 'var(--color-surface-2)', color: 'var(--color-text-muted)' }} />
          </div>
          <div className="input-group">
            <label className="input-label" htmlFor="longitude">Longitude (Prefilled)</label>
            <input id="longitude" type="text" className="input" value={form.longitude} readOnly
              style={{ background: 'var(--color-surface-2)', color: 'var(--color-text-muted)' }} />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 'var(--space-8)' }}>
          <button id="step1-next" type="submit" className="btn btn-primary btn-lg" disabled={loading}>
            {loading ? <span className="spinner spinner-sm" style={{ borderTopColor: 'white' }} /> : null}
            {loading ? 'Saving…' : 'Continue to Lineage →'}
          </button>
        </div>
      </form>
    </div>
  );
}
