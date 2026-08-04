import React, { useEffect, useState } from 'react';
import { Plus, Search, CheckCircle2, Circle, Clock, AlertCircle, Trash2, Edit2, Calendar, User } from 'lucide-react';
import api from '../services/api';
import Modal from '../components/Modal';
import { motion } from 'framer-motion';

const TaskItem = ({ task, onDelete, onEdit }) => {
  const priorityColors = {
    'low': 'text-blue-600 bg-blue-50',
    'medium': 'text-amber-600 bg-amber-50',
    'high': 'text-rose-600 bg-rose-50',
  };

  const statusIcons = {
    'todo': Circle,
    'in-progress': Clock,
    'review': AlertCircle,
    'completed': CheckCircle2,
  };

  const StatusIcon = statusIcons[task.status] || Circle;

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-primary-300 transition-all group"
    >
      <div className="flex items-start gap-4">
        <button className="mt-1 text-slate-300 group-hover:text-primary-500 transition-colors">
          <StatusIcon size={22} />
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1.5">
            <h4 className={`text-sm font-bold truncate ${task.status === 'completed' ? 'text-slate-400 line-through' : 'text-slate-900'}`}>
              {task.title}
            </h4>
            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity ml-2">
              <button onClick={() => onEdit(task)} className="p-1 text-slate-400 hover:text-primary-600">
                <Edit2 size={14} />
              </button>
              <button onClick={() => onDelete(task._id)} className="p-1 text-slate-400 hover:text-rose-600">
                <Trash2 size={14} />
              </button>
            </div>
          </div>
          <p className="text-xs text-slate-500 line-clamp-2 mb-4 leading-relaxed">{task.description}</p>
          <div className="flex items-center justify-between pt-3 border-t border-slate-50">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-primary-100 border-2 border-white flex items-center justify-center text-[10px] font-bold text-primary-700 shadow-sm">
                {task.assignedTo?.name?.charAt(0).toUpperCase() || '?'}
              </div>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${priorityColors[task.priority]}`}>
                {task.priority}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-bold uppercase tracking-tighter">
              <Calendar size={12} />
              {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No date'}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditTask] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    project: '',
    assignedTo: '',
    status: 'todo',
    priority: 'medium',
    dueDate: ''
  });

  const fetchData = async () => {
    try {
      const [tasksRes, projRes] = await Promise.all([
        api.get(`/tasks?search=${searchTerm}`),
        api.get('/projects')
      ]);
      setTasks(tasksRes.data);
      setProjects(projRes.data);
      // In a real app, we'd fetch users from the project's team.
      // For now, let's just use the current user as an option.
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchData();
    }, 300);
    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingTask) {
        await api.put(`/tasks/${editingTask._id}`, formData);
      } else {
        await api.post('/tasks', formData);
      }
      setIsModalOpen(false);
      setEditTask(null);
      setFormData({ title: '', description: '', project: '', assignedTo: '', status: 'todo', priority: 'medium', dueDate: '' });
      fetchData();
    } catch (error) {
      alert(error.response?.data?.message || 'Action failed');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this task?')) {
      try {
        await api.delete(`/tasks/${id}`);
        fetchData();
      } catch (error) {
        alert('Delete failed');
      }
    }
  };

  const handleEdit = (task) => {
    setEditTask(task);
    setFormData({
      title: task.title,
      description: task.description,
      project: task.project?._id || '',
      assignedTo: task.assignedTo?._id || '',
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate ? task.dueDate.split('T')[0] : ''
    });
    setIsModalOpen(true);
  };

  const categories = ['todo', 'in-progress', 'review', 'completed'];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Tasks</h1>
          <p className="text-slate-500 mt-1">Organize and prioritize your work with ease.</p>
        </div>
        <button 
          onClick={() => { setEditTask(null); setIsModalOpen(true); }}
          className="flex items-center justify-center gap-2 bg-primary-600 text-white px-6 py-3 rounded-2xl font-bold hover:bg-primary-700 transition-all shadow-lg shadow-primary-200 active:scale-95"
        >
          <Plus size={20} />
          Add Task
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
        <input 
          type="text"
          placeholder="Search tasks by title..."
          className="w-full pl-12 pr-4 py-3.5 bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all text-slate-900"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1,2,3,4].map(i => <div key={i} className="h-64 bg-slate-100 animate-pulse rounded-2xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-start">
          {categories.map(category => (
            <div key={category} className="bg-slate-100/50 p-4 rounded-3xl space-y-4 min-h-[500px]">
              <div className="flex items-center justify-between px-2">
                <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest">
                  {category.replace('-', ' ')}
                </h3>
                <span className="bg-white text-slate-900 text-[10px] font-bold px-2.5 py-1 rounded-full shadow-sm">
                  {tasks.filter(t => t.status === category).length}
                </span>
              </div>
              <div className="space-y-4">
                {tasks.filter(t => t.status === category).map(task => (
                  <TaskItem key={task._id} task={task} onDelete={handleDelete} onEdit={handleEdit} />
                ))}
                {tasks.filter(t => t.status === category).length === 0 && (
                  <div className="bg-white/50 border-2 border-dashed border-slate-200 rounded-2xl p-8 text-center">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">No tasks</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={editingTask ? 'Edit Task' : 'Add New Task'}
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Task Title</label>
            <input
              required
              type="text"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
              placeholder="e.g. Design Landing Page"
              value={formData.title}
              onChange={e => setFormData({...formData, title: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Description</label>
            <textarea
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all h-24"
              placeholder="What needs to be done?"
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Project</label>
              <select
                required
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
                value={formData.project}
                onChange={e => setFormData({...formData, project: e.target.value})}
              >
                <option value="">Select Project</option>
                {projects.map(p => (
                  <option key={p._id} value={p._id}>{p.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Priority</label>
              <select
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
                value={formData.priority}
                onChange={e => setFormData({...formData, priority: e.target.value})}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Status</label>
              <select
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
                value={formData.status}
                onChange={e => setFormData({...formData, status: e.target.value})}
              >
                <option value="todo">To Do</option>
                <option value="in-progress">In Progress</option>
                <option value="review">Review</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Due Date</label>
              <input
                type="date"
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
                value={formData.dueDate}
                onChange={e => setFormData({...formData, dueDate: e.target.value})}
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full bg-primary-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-primary-700 transition-all shadow-lg shadow-primary-200 mt-4"
          >
            {editingTask ? 'Update Task' : 'Create Task'}
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default Tasks;
