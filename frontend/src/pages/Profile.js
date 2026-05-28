import React, { useContext, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Camera, Mail, Save, ShieldCheck, User } from 'lucide-react';

const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://localhost:5000';

function Profile() {
  const { user, setUser } = useContext(AuthContext);
  const [profile, setProfile] = useState(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axios.get(`${backendUrl}/api/auth/me`, {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        setProfile(res.data);
        setName(res.data.name || '');
        setEmail(res.data.email || '');
        setAvatarPreview(res.data.avatar || '');
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load profile');
      } finally {
        setLoading(false);
      }
    };

    if (user?.token) {
      fetchProfile();
    }
  }, [user]);

  useEffect(() => {
    if (!avatarFile) return undefined;

    const previewUrl = URL.createObjectURL(avatarFile);
    setAvatarPreview(previewUrl);

    return () => URL.revokeObjectURL(previewUrl);
  }, [avatarFile]);

  const initials = useMemo(() => {
    const source = name || email || 'User';
    return source
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map(part => part[0])
      .join('')
      .toUpperCase();
  }, [name, email]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');

    const formData = new FormData();
    formData.append('name', name);
    formData.append('email', email);
    if (avatarFile) {
      formData.append('avatar', avatarFile);
    }

    try {
      const res = await axios.patch(`${backendUrl}/api/auth/me`, formData, {
        headers: {
          Authorization: `Bearer ${user.token}`
        }
      });

      setProfile(res.data);
      setAvatarPreview(res.data.avatar || '');
      setAvatarFile(null);
      setUser(prev => ({
        ...prev,
        name: res.data.name,
        email: res.data.email,
        avatar: res.data.avatar
      }));
      setMessage('Profile updated successfully');
    } catch (err) {
      setError(err.response?.data?.message || 'Profile update failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <p className="text-sm font-semibold text-blue-600 dark:text-blue-300">Account</p>
        <h2 className="mt-1 text-3xl font-bold text-slate-950 dark:text-white">Profile</h2>
        <p className="mt-2 max-w-2xl text-sm text-slate-500 dark:text-slate-400">
          Update your photo, display name, and email address for your SnapVault workspace.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="surface p-6">
          <div className="flex flex-col items-center text-center">
            <div className="relative">
              {avatarPreview ? (
                <img
                  src={avatarPreview}
                  alt={name || 'Profile'}
                  className="h-36 w-36 rounded-full border-4 border-white object-cover shadow-lg dark:border-slate-800"
                />
              ) : (
                <div className="flex h-36 w-36 items-center justify-center rounded-full bg-blue-600 text-4xl font-bold text-white shadow-lg">
                  {initials}
                </div>
              )}
              <label className="absolute bottom-2 right-2 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-slate-950 text-white shadow-lg transition hover:bg-blue-600">
                <Camera className="h-5 w-5" />
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="sr-only"
                  onChange={(e) => setAvatarFile(e.target.files?.[0] || null)}
                />
              </label>
            </div>

            <h3 className="mt-5 text-xl font-bold text-slate-950 dark:text-white">{name || 'Your name'}</h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{email || 'Add your email'}</p>

            <div className="mt-6 w-full rounded-lg bg-slate-50 p-4 text-left dark:bg-slate-950">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
                  <ShieldCheck className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-slate-950 dark:text-white">Secure profile</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Your account is protected by login tokens.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="surface p-6">
          <div className="space-y-5">
            <label className="block space-y-2">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Name</span>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="app-input pl-10"
                  placeholder="Your name"
                />
              </div>
            </label>

            <label className="block space-y-2">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Email</span>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="app-input pl-10"
                  placeholder="you@example.com"
                />
              </div>
            </label>

            <div className="block space-y-2">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Profile photo</span>
              <label className="flex cursor-pointer items-center justify-between rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-4 transition hover:border-blue-400 hover:bg-blue-50/50 dark:border-slate-700 dark:bg-slate-950">
                <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                  {avatarFile ? avatarFile.name : 'Choose JPG, PNG, or WebP'}
                </span>
                <span className="app-button-secondary py-2">
                  Browse
                </span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="sr-only"
                  onChange={(e) => setAvatarFile(e.target.files?.[0] || null)}
                />
              </label>
            </div>

            {message && (
              <p className="rounded-lg bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
                {message}
              </p>
            )}
            {error && (
              <p className="rounded-lg bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
                {error}
              </p>
            )}

            <div className="flex justify-end">
              <button type="submit" disabled={saving} className="app-button-primary">
                <Save className="h-4 w-4" />
                {saving ? 'Saving...' : 'Save profile'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Profile;
