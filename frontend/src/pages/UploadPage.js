import React, { useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Clock3, Download, FileUp, LockKeyhole, UploadCloud } from 'lucide-react';

function UploadPage() {
  const { user } = useContext(AuthContext);
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState('');
  const [passwordRequired, setPasswordRequired] = useState(false);
  const [password, setPassword] = useState('');
  const [expiresEnabled, setExpiresEnabled] = useState(true);
  const [expiresInHours, setExpiresInHours] = useState(48);
  const [maxDownloadsEnabled, setMaxDownloadsEnabled] = useState(false);
  const [maxDownloads, setMaxDownloads] = useState(5);
  const navigate = useNavigate();

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setMessage('Select a file first');
      return;
    }
    const formData = new FormData();
    formData.append('file', file);
    formData.append('passwordRequired', passwordRequired);
    formData.append('password', password);
    formData.append('expiresEnabled', expiresEnabled);
    formData.append('expiresInHours', expiresInHours);
    formData.append('maxDownloadsEnabled', maxDownloadsEnabled);
    formData.append('maxDownloads', maxDownloads);
    try {
      await axios.post(
        `${process.env.REACT_APP_BACKEND_URL || 'http://localhost:5000'}/api/files/upload`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${user.token}`,
            'Content-Type': 'multipart/form-data'
          }
        }
      );
      setMessage('Upload successful');
      navigate('/dashboard');
    } catch (err) {
      console.error('Upload error', err);
      setMessage(err.response?.data?.message || 'Upload failed');
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <button
        type="button"
        onClick={() => navigate('/dashboard')}
        className="app-button-secondary"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to files
      </button>

      <div>
        <p className="text-sm font-semibold text-blue-600 dark:text-blue-300">Upload</p>
        <h2 className="mt-1 text-3xl font-bold text-slate-950 dark:text-white">Add a secure file</h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Choose a file and SnapVault will add it to your private library.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="surface p-6 sm:p-8">
        <label className="flex min-h-64 cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center transition hover:border-blue-400 hover:bg-blue-50/50 dark:border-slate-700 dark:bg-slate-950 dark:hover:border-blue-500 dark:hover:bg-blue-500/5">
          <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-lg bg-white text-blue-600 shadow-sm dark:bg-slate-900 dark:text-blue-300">
            <UploadCloud className="h-7 w-7" />
          </span>
          <span className="text-base font-semibold text-slate-950 dark:text-white">
            {file ? file.name : 'Drop in a file or browse'}
          </span>
          <span className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            {file ? `${Math.round(file.size / 1024)} KB selected` : 'Select one file to upload securely.'}
          </span>
          <input type="file" onChange={handleFileChange} required className="sr-only" />
        </label>

        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
            <label className="flex items-start justify-between gap-4">
              <span className="flex items-start gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-blue-600 shadow-sm dark:bg-slate-900">
                  <LockKeyhole className="h-5 w-5" />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-slate-950 dark:text-white">Password required</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">{passwordRequired ? 'Enabled' : 'Disabled'}</span>
                </span>
              </span>
              <input
                type="checkbox"
                checked={passwordRequired}
                onChange={(e) => setPasswordRequired(e.target.checked)}
                className="mt-1 h-5 w-5 rounded border-slate-300 text-blue-600"
              />
            </label>
            {passwordRequired && (
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={4}
                required
                placeholder="Share password"
                className="app-input mt-4"
              />
            )}
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
            <label className="flex items-start justify-between gap-4">
              <span className="flex items-start gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-blue-600 shadow-sm dark:bg-slate-900">
                  <Clock3 className="h-5 w-5" />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-slate-950 dark:text-white">Expires after</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {expiresEnabled ? `${expiresInHours} hours` : 'No expiration'}
                  </span>
                </span>
              </span>
              <input
                type="checkbox"
                checked={expiresEnabled}
                onChange={(e) => setExpiresEnabled(e.target.checked)}
                className="mt-1 h-5 w-5 rounded border-slate-300 text-blue-600"
              />
            </label>
            {expiresEnabled && (
              <input
                type="number"
                min="1"
                value={expiresInHours}
                onChange={(e) => setExpiresInHours(e.target.value)}
                required
                className="app-input mt-4"
              />
            )}
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
            <label className="flex items-start justify-between gap-4">
              <span className="flex items-start gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-blue-600 shadow-sm dark:bg-slate-900">
                  <Download className="h-5 w-5" />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-slate-950 dark:text-white">Max downloads</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {maxDownloadsEnabled ? maxDownloads : 'Unlimited'}
                  </span>
                </span>
              </span>
              <input
                type="checkbox"
                checked={maxDownloadsEnabled}
                onChange={(e) => setMaxDownloadsEnabled(e.target.checked)}
                className="mt-1 h-5 w-5 rounded border-slate-300 text-blue-600"
              />
            </label>
            {maxDownloadsEnabled && (
              <input
                type="number"
                min="1"
                value={maxDownloads}
                onChange={(e) => setMaxDownloads(e.target.value)}
                required
                className="app-input mt-4"
              />
            )}
          </div>
        </div>

        {message && (
          <p className="mt-4 rounded-lg bg-slate-100 px-4 py-3 text-sm font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200">
            {message}
          </p>
        )}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="app-button-secondary"
          >
            Cancel
          </button>
          <button type="submit" className="app-button-primary">
            <FileUp className="h-4 w-4" />
            Upload file
          </button>
        </div>
      </form>
    </div>
  );
}

export default UploadPage;
