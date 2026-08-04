import React, { useEffect, useState } from 'react';
import { Plus, Users, Mail, Shield, UserMinus, Trash2, Edit2, Info } from 'lucide-react';
import api from '../services/api';
import Modal from '../components/Modal';
import { motion } from 'framer-motion';

const TeamCard = ({ team, onDelete, onEdit }) => {
  return (
    <motion.div 
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-md transition-all group"
    >
      <div className="p-8">
        <div className="flex justify-between items-start mb-6">
          <div className="w-14 h-14 bg-primary-100 rounded-2xl flex items-center justify-center text-primary-600 shadow-inner">
            <Users size={28} />
          </div>
          <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button onClick={() => onEdit(team)} className="p-2 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-xl">
              <Edit2 size={18} />
            </button>
            <button onClick={() => onDelete(team._id)} className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl">
              <Trash2 size={18} />
            </button>
          </div>
        </div>
        <h3 className="text-xl font-bold text-slate-900 mb-2">{team.name}</h3>
        <p className="text-slate-500 text-sm line-clamp-2 mb-8 leading-relaxed h-10">{team.description}</p>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Team Members</h4>
            <span className="text-[10px] font-bold text-primary-600 bg-primary-50 px-2 py-0.5 rounded-full">
              {team.members?.length || 0} Total
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {team.members?.slice(0, 5).map((member, i) => (
              <div 
                key={i} 
                className="w-10 h-10 rounded-full bg-slate-100 border-2 border-white flex items-center justify-center text-xs font-bold text-slate-600 ring-1 ring-slate-100 shadow-sm"
                title={member.user?.name}
              >
                {member.user?.name?.charAt(0).toUpperCase()}
              </div>
            ))}
            {team.members?.length > 5 && (
              <div className="w-10 h-10 rounded-full bg-slate-50 border-2 border-white flex items-center justify-center text-xs font-bold text-slate-400 ring-1 ring-slate-100">
                +{team.members.length - 5}
              </div>
            )}
            <button className="w-10 h-10 rounded-full border-2 border-dashed border-slate-200 flex items-center justify-center text-slate-400 hover:text-primary-600 hover:border-primary-300 transition-all">
              <Plus size={18} />
            </button>
          </div>
        </div>
      </div>
      <div className="bg-slate-50/50 px-8 py-4 border-t border-slate-100 flex justify-between items-center">
        <span className="text-[10px] font-bold text-slate-400 uppercase">Created {new Date(team.createdAt).toLocaleDateString()}</span>
        <button className="text-primary-600 text-xs font-bold hover:underline underline-offset-4">Manage Team</button>
      </div>
    </motion.div>
  );
};

const Teams = () => {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTeam, setEditTeam] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: ''
  });

  const fetchTeams = async () => {
    try {
      const res = await api.get('/teams');
      setTeams(res.data);
    } catch (error) {
      console.error('Error fetching teams:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeams();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingTeam) {
        await api.put(`/teams/${editingTeam._id}`, formData);
      } else {
        await api.post('/teams', formData);
      }
      setIsModalOpen(false);
      setEditTeam(null);
      setFormData({ name: '', description: '' });
      fetchTeams();
    } catch (error) {
      alert(error.response?.data?.message || 'Action failed');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this team? All associated data may be affected.')) {
      try {
        await api.delete(`/teams/${id}`);
        fetchTeams();
      } catch (error) {
        alert('Delete failed');
      }
    }
  };

  const handleEdit = (team) => {
    setEditTeam(team);
    setFormData({
      name: team.name,
      description: team.description
    });
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Teams</h1>
          <p className="text-slate-500 mt-1">Collaborate and build great things together.</p>
        </div>
        <button 
          onClick={() => { setEditTeam(null); setIsModalOpen(true); }}
          className="flex items-center justify-center gap-2 bg-primary-600 text-white px-6 py-3 rounded-2xl font-bold hover:bg-primary-700 transition-all shadow-lg shadow-primary-200 active:scale-95"
        >
          <Plus size={20} />
          Create Team
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1,2,3].map(i => <div key={i} className="h-72 bg-slate-100 animate-pulse rounded-3xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {teams.length > 0 ? teams.map(team => (
            <TeamCard key={team._id} team={team} onDelete={handleDelete} onEdit={handleEdit} />
          )) : (
            <div className="col-span-full bg-white border-2 border-dashed border-slate-200 rounded-[2rem] p-20 text-center">
              <div className="w-24 h-24 bg-slate-50 rounded-3xl flex items-center justify-center mx-auto mb-8 text-slate-300">
                <Users size={48} />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-2">No teams yet</h3>
              <p className="text-slate-500 mb-10 max-w-sm mx-auto">Teams are the heartbeat of collaboration. Create your first team to start inviting members.</p>
              <button 
                onClick={() => setIsModalOpen(true)}
                className="bg-primary-600 text-white px-8 py-4 rounded-2xl font-bold hover:bg-primary-700 transition-all shadow-lg shadow-primary-200"
              >
                Create your first team
              </button>
            </div>
          )}
        </div>
      )}

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={editingTeam ? 'Edit Team' : 'Create New Team'}
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Team Name</label>
            <input
              required
              type="text"
              className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all"
              placeholder="e.g. Engineering, Marketing..."
              value={formData.name}
              onChange={e => setFormData({...formData, name: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Description</label>
            <textarea
              className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all h-32"
              placeholder="What is the purpose of this team?"
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
            />
          </div>
          <div className="bg-amber-50 border border-amber-100 p-4 rounded-2xl flex gap-3">
            <Info className="text-amber-600 shrink-0" size={20} />
            <p className="text-xs text-amber-800 leading-relaxed">
              As the creator, you will automatically be assigned as the <strong>Team Admin</strong>. You can add more members after creation.
            </p>
          </div>
          <button
            type="submit"
            className="w-full bg-primary-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-primary-700 transition-all shadow-lg shadow-primary-200 mt-4"
          >
            {editingTeam ? 'Update Team' : 'Create Team'}
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default Teams;
