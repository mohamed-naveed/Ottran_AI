import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { UserCheck, Plus, Search, Loader2, X, AlertCircle } from 'lucide-react';
import axios from 'axios';

interface MissingPerson {
  id: number;
  name: string;
  age: number | null;
  gender: string | null;
  contact_number: string | null;
  photo_url: string;
  status: string;
  created_at: string;
  has_embedding: boolean;
}

interface MatchResult {
  camera_id: number;
  camera_name: string;
  location: string;
  confidence: number;
  timestamp: string;
}

export default function MissingPersonsPage() {
  const [persons, setPersons] = useState<MissingPerson[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showSearchModal, setShowSearchModal] = useState(false);
  
  // Add Form
  const [addForm, setAddForm] = useState({
    name: '',
    age: '',
    gender: 'Male',
    contact_number: '',
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // Search Form
  const [searchFile, setSearchFile] = useState<File | null>(null);
  const [searching, setSearching] = useState(false);
  const [matchResults, setMatchResults] = useState<MatchResult[] | null>(null);

  const fetchPersons = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/faces/missing-persons');
      setPersons(res.data);
    } catch { /* empty */ }
    setLoading(false);
  };

  useEffect(() => {
    fetchPersons();
  }, []);

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return;

    const formData = new FormData();
    formData.append('name', addForm.name);
    if (addForm.age) formData.append('age', addForm.age);
    if (addForm.gender) formData.append('gender', addForm.gender);
    if (addForm.contact_number) formData.append('contact_number', addForm.contact_number);
    formData.append('file', selectedFile);

    try {
      await axios.post('/api/faces/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setShowAddModal(false);
      setAddForm({ name: '', age: '', gender: 'Male', contact_number: '' });
      setSelectedFile(null);
      fetchPersons();
    } catch {
      alert('Failed to register missing person');
    }
  };

  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchFile) return;

    setSearching(true);
    setMatchResults(null);

    const formData = new FormData();
    formData.append('file', searchFile);

    try {
      const res = await axios.post('/api/faces/search-cameras', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setMatchResults(res.data.matches || []);
    } catch {
      alert('Failed to perform live camera face search');
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Missing Persons Directory</h1>
          <p className="text-[--color-text-muted] text-sm mt-1">
            Maintain missing person gallery & generate InsightFace embeddings for live matching
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => setShowSearchModal(true)} className="btn-secondary">
            <Search className="w-4 h-4" /> Match Face
          </button>
          <button onClick={() => setShowAddModal(true)} className="btn-primary">
            <Plus className="w-4 h-4" /> Add Missing Person
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-[--color-primary]" />
        </div>
      ) : persons.length === 0 ? (
        <div className="glass-card p-16 text-center">
          <UserCheck className="w-12 h-12 text-[--color-text-muted] mx-auto mb-4" />
          <p className="text-[--color-text-muted]">No missing persons registered in the database</p>
          <button onClick={() => setShowAddModal(true)} className="btn-primary mt-4">
            <Plus className="w-4 h-4" /> Add Missing Person
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {persons.map((p) => (
            <div key={p.id} className="glass-card overflow-hidden group">
              <div className="aspect-square bg-black/40 relative overflow-hidden">
                <img
                  src={p.photo_url}
                  alt={p.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-3 right-3">
                  <span className={`badge ${p.status === 'MISSING' ? 'badge-critical' : 'badge-low'}`}>
                    {p.status}
                  </span>
                </div>
              </div>
              <div className="p-4">
                <h3 className="text-base font-semibold text-white truncate">{p.name}</h3>
                <div className="mt-2 space-y-1 text-xs text-[--color-text-muted]">
                  {p.age && <p>Age: <span className="text-white">{p.age}</span></p>}
                  {p.gender && <p>Gender: <span className="text-white">{p.gender}</span></p>}
                  {p.contact_number && <p>Contact: <span className="text-white">{p.contact_number}</span></p>}
                </div>
                <div className="mt-3 pt-3 border-t border-[--color-border] flex items-center justify-between text-xs">
                  <span className="text-[--color-text-muted]">Embedding</span>
                  <span className={p.has_embedding ? "text-[--color-success]" : "text-[--color-warning]"}>
                    {p.has_embedding ? "Generated (512d)" : "Pending"}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Modal */}
      {showAddModal && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto p-4" style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}>
          <div className="glass-card w-full max-w-md p-6 animate-fade-in relative my-auto">
            {/* Close X button */}
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-lg text-[--color-text-muted] hover:text-white hover:bg-[--color-surface-lighter] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center justify-between mb-6 pr-8">
              <h2 className="text-lg font-semibold text-white">Add Missing Person</h2>
            </div>
            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div>
                <label className="block text-sm text-[--color-text-muted] mb-1.5">Full Name</label>
                <input
                  className="input-field"
                  placeholder="e.g. Rahul Sharma"
                  value={addForm.name}
                  onChange={e => setAddForm({...addForm, name: e.target.value})}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm text-[--color-text-muted] mb-1.5">Age</label>
                  <input
                    type="number"
                    className="input-field"
                    placeholder="e.g. 24"
                    value={addForm.age}
                    onChange={e => setAddForm({...addForm, age: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm text-[--color-text-muted] mb-1.5">Gender</label>
                  <select
                    className="input-field"
                    value={addForm.gender}
                    onChange={e => setAddForm({...addForm, gender: e.target.value})}
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm text-[--color-text-muted] mb-1.5">Contact Number</label>
                <input
                  className="input-field"
                  placeholder="e.g. +91 9876543210"
                  value={addForm.contact_number}
                  onChange={e => setAddForm({...addForm, contact_number: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm text-[--color-text-muted] mb-1.5">Photo Image</label>
                <input
                  type="file"
                  accept="image/*"
                  className="input-field py-2"
                  onChange={e => setSelectedFile(e.target.files?.[0] || null)}
                  required
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowAddModal(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
                <button type="submit" className="btn-primary flex-1 justify-center">Register & Extract Face</button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* Match Face Search Modal */}
      {showSearchModal && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto p-4" style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}>
          <div className="glass-card w-full max-w-lg p-6 animate-fade-in relative my-auto">
            {/* Close X button */}
            <button
              onClick={() => { setShowSearchModal(false); setMatchResults(null); }}
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-lg text-[--color-text-muted] hover:text-white hover:bg-[--color-surface-lighter] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center justify-between mb-6 pr-8">
              <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                <Search className="w-5 h-5 text-[--color-accent]" /> Face Recognition Matcher
              </h2>
            </div>
            <form onSubmit={handleSearchSubmit} className="space-y-4">
              <div>
                <label className="block text-sm text-[--color-text-muted] mb-1.5">Upload Target Photo to Match</label>
                <input
                  type="file"
                  accept="image/*"
                  className="input-field py-2"
                  onChange={e => setSearchFile(e.target.files?.[0] || null)}
                  required
                />
              </div>
              <button type="submit" disabled={searching} className="btn-primary w-full justify-center">
                {searching ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Compare Face Embeddings'}
              </button>
            </form>

            {matchResults !== null && (
              <div className="mt-6 pt-4 border-t border-[--color-border]">
                <h3 className="text-sm font-semibold text-white mb-3">Live Feed Matches</h3>
                {matchResults.length === 0 ? (
                  <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    No matching face detected on active live camera streams.
                  </div>
                ) : (
                  <div className="space-y-3 max-h-60 overflow-y-auto">
                    {matchResults.map((m) => (
                      <div key={m.camera_id} className="flex items-center gap-3 p-3 rounded-xl bg-[--color-surface] border border-[--color-border]">
                        <div className="w-10 h-10 rounded-lg bg-[--color-primary]/15 text-[--color-primary] flex items-center justify-center font-bold">
                          CAM
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-semibold text-white">{m.camera_name}</p>
                          <p className="text-xs text-[--color-text-muted]">{m.location} • Spotted: {m.timestamp}</p>
                        </div>
                        <span className="text-xs font-bold text-[--color-success]">
                          {(m.confidence * 100).toFixed(1)}% Match
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
