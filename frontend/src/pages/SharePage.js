import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { AlertTriangle, Download, FileArchive, FileImage, FileText, LockKeyhole, ShieldCheck } from 'lucide-react';

function SharePage() {
  const { token } = useParams();
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [password, setPassword] = useState('');
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState('');

  const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://localhost:5000';

  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        const res = await axios.get(`${backendUrl}/api/files/share/${token}`);
        setFile(res.data);
      } catch (err) {
        console.error(err);
        setError(err.response?.data?.message || 'Failed to load shared file metadata. The link may be invalid or expired.');
      } finally {
        setLoading(false);
      }
    };
    fetchMetadata();
  }, [token, backendUrl]);

  const handleDownload = async (e) => {
    e.preventDefault();
    setDownloading(true);
    setDownloadError('');

    try {
      const res = await axios.post(
        `${backendUrl}/api/files/share/${token}/download`,
        { password },
        { responseType: 'blob' }
      );
      const fileName = file.originalFileName || file.fileName || 'download';
      const blob = new Blob([res.data], { type: file.fileType || res.headers['content-type'] || 'application/octet-stream' });
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(downloadUrl);

      setFile(prev => ({
        ...prev,
        downloadCount: (prev.downloadCount || 0) + 1
      }));
    } catch (err) {
      console.error(err);
      if (err.response?.data instanceof Blob) {
        const errorText = await err.response.data.text();
        try {
          setDownloadError(JSON.parse(errorText).message || 'Download failed. Please check the password.');
        } catch {
          setDownloadError(errorText || 'Download failed. Please check the password.');
        }
      } else {
        setDownloadError(err.response?.data?.message || 'Download failed. Please check the password.');
      }
    } finally {
      setDownloading(false);
    }
  };

  const getFileIcon = (mimeType) => {
    if (!mimeType) return FileText;
    if (mimeType.startsWith('image/')) return FileImage;
    if (mimeType.includes('zip') || mimeType.includes('archive')) return FileArchive;
    return FileText;
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
        <div className="surface w-full max-w-md p-6 text-center sm:p-8">
          <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
            <AlertTriangle className="h-7 w-7" />
          </span>
          <h2 className="text-2xl font-bold text-slate-950">Unable to access file</h2>
          <p className="mt-3 text-sm leading-6 text-slate-500">{error}</p>
          <a href="/" className="app-button-primary mt-6">
            Go to SnapVault home
          </a>
        </div>
      </div>
    );
  }

  const { fileName, fileSize, fileType, isPasswordProtected, expiresAt, downloadCount, maxDownloads } = file;
  const FileIcon = getFileIcon(fileType);

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-lg">
        <div className="mb-8 flex items-center justify-center gap-3 text-slate-950">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600 text-white">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <span className="text-base font-bold">SnapVault</span>
        </div>

        <div className="surface overflow-hidden">
          <div className="bg-slate-950 px-6 py-6 text-white sm:px-8">
            <div className="flex items-start gap-4">
              <span className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-lg bg-white/10 text-blue-200">
                <FileIcon className="h-7 w-7" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-200">Shared file</p>
                <h2 className="mt-2 truncate text-2xl font-bold" title={fileName}>
                  {fileName}
                </h2>
                <p className="mt-2 text-sm text-slate-300">
                  {Math.round(fileSize / 1024)} KB / {fileType || 'Unknown type'}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-6 p-6 sm:p-8">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg bg-slate-50 p-4">
                <p className="text-xs font-semibold text-slate-500">Downloads</p>
                <p className="mt-1 text-lg font-bold text-slate-950">
                  {downloadCount || 0}{maxDownloads ? ` / ${maxDownloads}` : ''}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 p-4">
                <p className="text-xs font-semibold text-slate-500">Expires</p>
                <p className="mt-1 text-sm font-bold text-slate-950">
                  {expiresAt ? new Date(expiresAt).toLocaleString() : 'No expiration'}
                </p>
              </div>
            </div>

            <form onSubmit={handleDownload} className="space-y-4">
              {isPasswordProtected && (
                <label className="block space-y-2">
                  <span className="text-xs font-semibold text-slate-600">Password required</span>
                  <div className="relative">
                    <LockKeyhole className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
                    <input
                      type="password"
                      placeholder="Enter file password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="app-input pl-10"
                    />
                  </div>
                </label>
              )}

              {downloadError && (
                <p className="rounded-lg bg-rose-50 px-4 py-3 text-center text-sm font-medium text-rose-700">
                  {downloadError}
                </p>
              )}

              <button type="submit" disabled={downloading} className="app-button-primary w-full py-3">
                {downloading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    Downloading...
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4" />
                    Download file
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SharePage;
