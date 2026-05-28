import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Clock3, Download, FileText, LockKeyhole, Plus, Share2, Trash2 } from 'lucide-react';

function Dashboard() {
  const { user, logout } = useContext(AuthContext);
  const [files, setFiles] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) return;
    const fetchFiles = async () => {
      try {
        const res = await axios.get(`${process.env.REACT_APP_BACKEND_URL || 'http://localhost:5000'}/api/files`, {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        setFiles(res.data);
      } catch (err) {
        console.error('Error fetching files', err);
        if (err.response && err.response.status === 401) {
          logout();
          navigate('/login');
        }
      }
    };
    fetchFiles();
  }, [user, logout, navigate]);

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${process.env.REACT_APP_BACKEND_URL || 'http://localhost:5000'}/api/files/${id}`, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setFiles(files.filter(f => f._id !== id));
    } catch (err) {
      console.error('Delete failed', err);
    }
  };

  const handleShare = async (id) => {
    try {
      const res = await axios.post(
        `${process.env.REACT_APP_BACKEND_URL || 'http://localhost:5000'}/api/files/${id}/share`,
        {},
        { headers: { Authorization: `Bearer ${user.token}` } }
      );
      alert(`Share link: ${res.data.shareUrl}`);
    } catch (err) {
      console.error('Share failed', err);
    }
  };

  const handleDownload = async (file) => {
    try {
      const response = await axios.get(
        `${process.env.REACT_APP_BACKEND_URL || 'http://localhost:5000'}/api/files/${file._id}/download`,
        {
          responseType: 'blob',
          headers: { Authorization: `Bearer ${user.token}` }
        }
      );
      const fileName = file.originalFileName || file.fileName || 'download';
      const blob = new Blob([response.data], {
        type: file.fileType || response.headers['content-type'] || 'application/octet-stream'
      });
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(downloadUrl);
    } catch (err) {
      console.error('Download failed', err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold text-blue-600 dark:text-blue-300">File library</p>
          <h2 className="mt-1 text-3xl font-bold text-slate-950 dark:text-white">Your files</h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-500 dark:text-slate-400">
            Manage downloads, create secure share links, and remove files you no longer need.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/upload')}
          className="app-button-primary"
        >
          <Plus className="h-4 w-4" />
          Upload file
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="surface p-4">
          <p className="text-sm text-slate-500 dark:text-slate-400">Stored files</p>
          <p className="mt-2 text-2xl font-bold text-slate-950 dark:text-white">{files.length}</p>
        </div>
        <div className="surface p-4">
          <p className="text-sm text-slate-500 dark:text-slate-400">Total size</p>
          <p className="mt-2 text-2xl font-bold text-slate-950 dark:text-white">
            {Math.round(files.reduce((sum, file) => sum + (file.fileSize || 0), 0) / 1024)} KB
          </p>
        </div>
        <div className="surface p-4">
          <p className="text-sm text-slate-500 dark:text-slate-400">Ready to share</p>
          <p className="mt-2 text-2xl font-bold text-slate-950 dark:text-white">{files.length}</p>
        </div>
      </div>

      <div className="surface min-h-[320px] p-4 sm:p-6">
        {files.length === 0 ? (
          <div className="flex min-h-[280px] flex-col items-center justify-center text-center">
            <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-lg bg-slate-100 text-slate-400 dark:bg-slate-800">
              <FileText className="h-7 w-7" />
            </span>
            <p className="text-lg font-semibold text-slate-900 dark:text-white">No files uploaded yet</p>
            <p className="mt-2 max-w-sm text-sm text-slate-500 dark:text-slate-400">
              Upload your first file to create a secure temporary share link.
            </p>
            <button
              type="button"
              onClick={() => navigate('/upload')}
              className="app-button-primary mt-5"
            >
              <Plus className="h-4 w-4" />
              Upload file
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {files.map((file) => (
              <div key={file._id} className="flex min-h-56 flex-col justify-between rounded-lg border border-slate-200 bg-slate-50 p-4 transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-950/5 dark:border-slate-800 dark:bg-slate-950 dark:hover:border-blue-900">
                <div>
                  <div className="mb-4 flex items-start gap-3">
                    <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-lg bg-white text-blue-600 shadow-sm dark:bg-slate-900 dark:text-blue-300">
                      <FileText className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-950 dark:text-white" title={file.fileName}>
                        {file.fileName}
                      </p>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {Math.round(file.fileSize / 1024)} KB
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <span className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold ${
                      file.isPasswordProtected ? 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300' : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                    }`}>
                      <LockKeyhole className="h-3.5 w-3.5" />
                      {file.isPasswordProtected ? 'Password' : 'No password'}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                      <Clock3 className="h-3.5 w-3.5" />
                      {file.expiresAt ? new Date(file.expiresAt).toLocaleDateString() : 'No expiry'}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                      <Download className="h-3.5 w-3.5" />
                      {file.maxDownloads ? `${file.downloadCount || 0}/${file.maxDownloads}` : 'Unlimited'}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => handleDownload(file)}
                    className="app-button bg-emerald-50 px-2 py-2 text-xs text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-300"
                    title="Download File"
                  >
                    <Download className="h-4 w-4" />
                    Download
                  </button>
                  <button
                    type="button"
                    onClick={() => handleShare(file._id)}
                    className="app-button bg-blue-50 px-2 py-2 text-xs text-blue-700 hover:bg-blue-100 dark:bg-blue-500/10 dark:text-blue-300"
                    title="Share File"
                  >
                    <Share2 className="h-4 w-4" />
                    Share
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(file._id)}
                    className="app-button bg-rose-50 px-2 py-2 text-xs text-rose-700 hover:bg-rose-100 dark:bg-rose-500/10 dark:text-rose-300"
                    title="Delete File"
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
