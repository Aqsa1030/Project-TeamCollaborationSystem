import React, { useState, useEffect } from 'react';
import { File, Upload, Trash2, Download, Search, HardDrive, FileText, FileImage, FileCode } from 'lucide-react';
import api from '../services/api';
import Modal from '../components/Modal';
import { motion } from 'framer-motion';

const FileItem = ({ file, onDelete, onDownload }) => {
  const getIcon = (type) => {
    if (type?.includes('image')) return FileImage;
    if (type?.includes('pdf') || type?.includes('doc')) return FileText;
    if (type?.includes('code') || type?.includes('json')) return FileCode;
    return File;
  };

  const Icon = getIcon(file.fileType);

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-all group"
    >
      <div className="flex items-center gap-4">
        <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 group-hover:text-primary-600 group-hover:bg-primary-50 transition-all">
          <Icon size={28} />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-bold text-slate-900 truncate">{file.name}</h4>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase">{(file.size / 1024).toFixed(1)} KB</span>
            <span className="w-1 h-1 bg-slate-200 rounded-full" />
            <span className="text-[10px] font-bold text-slate-400 uppercase">{new Date(file.createdAt).toLocaleDateString()}</span>
          </div>
        </div>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={() => onDownload(file)} className="p-2 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-xl">
            <Download size={18} />
          </button>
          <button onClick={() => onDelete(file._id)} className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl">
            <Trash2 size={18} />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

const Files = () => {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [projects, setProjects] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const fileInputRef = React.useRef(null);
  const [formData, setFormData] = useState({
    name: '',
    url: 'https://example.com/mock-file', // Mock URL
    fileType: '',
    size: 0,
    project: ''
  });

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setSelectedFile(file);
    setFormData({
      ...formData,
      name: file.name,
      fileType: file.type || 'application/octet-stream',
      size: file.size,
    });
  };

  const fetchData = async () => {
    try {
      const [filesRes, projRes] = await Promise.all([
        api.get('/files/project/all'), // In a real app, this would be filtered or paginated
        api.get('/projects')
      ]);
      setFiles(filesRes.data || []);
      setProjects(projRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (!selectedFile) {
        alert('Please select a file first');
        return;
      }
      const data = new FormData();
      data.append('file', selectedFile);
      data.append('name', formData.name);
      data.append('project', formData.project);

      await api.post('/files', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setIsModalOpen(false);
      setSelectedFile(null);
      setFormData({ name: '', url: 'https://example.com/mock-file', fileType: '', size: 0, project: '' });
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Upload failed');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this file?')) {
      try {
        await api.delete(`/files/${id}`);
        fetchData();
      } catch (err) {
        alert('Delete failed');
      }
    }
  };

  const handleDownload = (file) => {
    // Backend serves uploads statically at the API's origin (without the /api suffix)
    const backendOrigin = api.defaults.baseURL.replace(/\/api\/?$/, '');
    const fullUrl = file.url?.startsWith('http') ? file.url : `${backendOrigin}${file.url}`;
    window.open(fullUrl, '_blank');
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">File Sharing</h1>
          <p className="text-slate-500 mt-1">Centralized document management for your projects.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-lg active:scale-95"
        >
          <Upload size={20} />
          Upload File
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Storage Stats */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-primary-600 p-8 rounded-[2.5rem] text-white shadow-xl shadow-primary-200">
            <HardDrive size={32} className="mb-6 opacity-80" />
            <h3 className="text-lg font-bold mb-1">Storage Usage</h3>
            <p className="text-primary-100 text-xs font-bold uppercase tracking-widest mb-6">45.2 MB of 500 MB</p>
            <div className="w-full h-2 bg-primary-700/50 rounded-full overflow-hidden mb-2">
              <div className="w-[10%] h-full bg-white rounded-full shadow-[0_0_10px_rgba(255,255,255,0.5)]" />
            </div>
            <p className="text-[10px] font-bold text-primary-200 text-right">9% Used</p>
          </div>

          <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm">
            <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6">Quick Filters</h4>
            <div className="space-y-2">
              {['All Files', 'Images', 'Documents', 'Source Code'].map(f => (
                <button key={f} className={`w-full text-left px-4 py-3 rounded-xl text-sm font-bold transition-all ${f === 'All Files' ? 'bg-slate-50 text-primary-600' : 'text-slate-500 hover:bg-slate-50'}`}>
                  {f}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* File List */}
        <div className="lg:col-span-3">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1,2,3,4].map(i => <div key={i} className="h-24 bg-slate-100 animate-pulse rounded-3xl" />)}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {files.length > 0 ? files.map(file => (
                <FileItem key={file._id} file={file} onDelete={handleDelete} onDownload={handleDownload} />
              )) : (
                <div className="col-span-full bg-white border-2 border-dashed border-slate-200 rounded-[2.5rem] p-20 text-center">
                  <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center mx-auto mb-6 text-slate-300">
                    <File size={40} />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">No files uploaded</h3>
                  <p className="text-slate-500 mb-8 max-w-xs mx-auto">Upload documents, images, or assets to share them with your team.</p>
                  <button 
                    onClick={() => setIsModalOpen(true)}
                    className="text-primary-600 font-bold hover:underline underline-offset-4"
                  >
                    Upload your first file
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Upload New File">
        <form onSubmit={handleSubmit} className="space-y-6">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
          />
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-200 rounded-[2rem] p-10 text-center hover:border-primary-400 transition-all cursor-pointer bg-slate-50/50"
          >
            <Upload size={32} className="mx-auto mb-4 text-slate-400" />
            {selectedFile ? (
              <>
                <p className="text-sm font-bold text-primary-600">{selectedFile.name}</p>
                <p className="text-xs text-slate-400 mt-1">{(selectedFile.size / 1024).toFixed(1)} KB — click to change</p>
              </>
            ) : (
              <>
                <p className="text-sm font-bold text-slate-600">Click to select or drag and drop</p>
                <p className="text-xs text-slate-400 mt-1">PDF, PNG, JPG, DOC up to 10MB</p>
              </>
            )}
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">File Name</label>
            <input
              required
              type="text"
              className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all"
              placeholder="e.g. Project Specs.pdf"
              value={formData.name}
              onChange={e => setFormData({...formData, name: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Assign to Project</label>
            <select
              className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all"
              value={formData.project}
              onChange={e => setFormData({...formData, project: e.target.value})}
            >
              <option value="">No Project (General)</option>
              {projects.map(p => (
                <option key={p._id} value={p._id}>{p.name}</option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            className="w-full bg-primary-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-primary-700 transition-all shadow-lg shadow-primary-200 mt-4"
          >
            Upload File
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default Files;