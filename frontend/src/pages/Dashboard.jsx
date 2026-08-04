import React, { useEffect, useState } from 'react';
import { 
  Briefcase, 
  CheckSquare, 
  Users, 
  TrendingUp, 
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  Calendar,
  Zap
} from 'lucide-react';
import api from '../services/api';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom'; // ✅ Added import

const StatCard = ({ title, value, icon: Icon, trend, trendValue, color, delay }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className="bg-white p-8 rounded-[2.5rem] border border-slate-200/60 shadow-sm hover:shadow-xl hover:shadow-slate-200/50 transition-all group"
  >
    <div className="flex items-center justify-between mb-6">
      <div className={`w-14 h-14 rounded-2xl ${color} flex items-center justify-center text-white shadow-lg transition-transform group-hover:scale-110`}>
        <Icon size={28} />
      </div>
      {trend && (
        <div className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-black ${trend === 'up' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
          {trend === 'up' ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
          {trendValue}%
        </div>
      )}
    </div>
    <h3 className="text-slate-400 text-xs font-black uppercase tracking-widest">{title}</h3>
    <p className="text-4xl font-black text-slate-900 mt-2 tracking-tight">{value}</p>
  </motion.div>
);

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate(); // ✅ Added navigate hook

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [statsRes, activitiesRes] = await Promise.all([
          api.get('/dashboard/stats'),
          api.get('/dashboard/activities')
        ]);
        setStats(statsRes.data);
        setActivities(activitiesRes.data);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) return (
    <div className="space-y-8">
      <div className="h-10 w-48 bg-slate-100 animate-pulse rounded-xl" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {[1,2,3].map(i => <div key={i} className="h-48 bg-slate-100 animate-pulse rounded-[2.5rem]" />)}
      </div>
      <div className="h-[400px] bg-slate-100 animate-pulse rounded-[2.5rem]" />
    </div>
  );

  return (
    <div className="space-y-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">Project Hub</h1>
          <p className="text-slate-500 mt-2 font-medium">Welcome back! Here's your workspace overview for today.</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => navigate('/calendar')} // ✅ Added onClick handler for Schedule
            className="flex items-center gap-2 px-6 py-3 bg-white border border-slate-200 rounded-2xl font-bold text-slate-600 hover:bg-slate-50 transition-all shadow-sm active:scale-95"
          >
            <Calendar size={18} />
            Schedule
          </button>
          <button 
            onClick={() => navigate('/projects/new')} // ✅ Added onClick handler for Quick Action
            className="flex items-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-2xl font-bold hover:bg-primary-700 transition-all shadow-lg shadow-primary-200 active:scale-95"
          >
            <Plus size={18} />
            Quick Action
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        <StatCard 
          title="Total Projects" 
          value={stats?.totalProjects || 0} 
          icon={Briefcase} 
          trend="up" 
          trendValue="12"
          color="bg-blue-600"
          delay={0.1}
        />
        <StatCard 
          title="Active Tasks" 
          value={stats?.totalTasks || 0} 
          icon={CheckSquare} 
          trend="up" 
          trendValue="8"
          color="bg-emerald-500"
          delay={0.2}
        />
        <StatCard 
          title="Collaborators" 
          value={stats?.totalTeams || 0} 
          icon={Users} 
          color="bg-indigo-600"
          delay={0.3}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Task Performance Chart */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
          className="lg:col-span-2 bg-white p-10 rounded-[3rem] border border-slate-200/60 shadow-sm"
        >
          <div className="flex items-center justify-between mb-10">
            <div>
              <h3 className="text-xl font-bold text-slate-900">Task Performance</h3>
              <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">Status distribution across projects</p>
            </div>
            <div className="p-3 bg-slate-50 rounded-2xl text-slate-400">
              <TrendingUp size={20} />
            </div>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats?.taskStatusStats || []}>
                <defs>
                  <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3b82f6" stopOpacity={1}/>
                    <stop offset="100%" stopColor="#2563eb" stopOpacity={0.8}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="_id" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 700 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 700 }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '20px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }}
                  cursor={{ fill: '#f8fafc' }}
                />
                <Bar dataKey="count" fill="url(#barGradient)" radius={[10, 10, 0, 0]} barSize={50} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Activity Timeline */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 }}
          className="bg-white p-10 rounded-[3rem] border border-slate-200/60 shadow-sm flex flex-col"
        >
          <div className="flex items-center justify-between mb-10">
            <h3 className="text-xl font-bold text-slate-900">Live Feed</h3>
            <Zap size={20} className="text-amber-500 fill-amber-500" />
          </div>
          <div className="space-y-8 flex-1 overflow-y-auto pr-2 custom-scrollbar">
            {activities.length > 0 ? activities.map((activity, index) => (
              <div key={activity._id} className="flex gap-5 relative">
                <div className="relative z-10">
                  <div className="w-10 h-10 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400 border border-slate-100 shadow-sm group-hover:bg-primary-50 transition-colors">
                    <Clock size={18} />
                  </div>
                  {index !== activities.length - 1 && (
                    <div className="absolute top-12 left-1/2 -translate-x-1/2 w-0.5 h-12 bg-slate-100" />
                  )}
                </div>
                <div className="pt-1">
                  <p className="text-sm text-slate-900 font-bold leading-tight">
                    <span className="text-primary-600">{activity.user?.name}</span> {activity.action}
                  </p>
                  <p className="text-xs text-slate-400 mt-1 font-medium">{activity.details}</p>
                  <p className="text-[10px] text-slate-300 mt-2 font-black uppercase tracking-widest">
                    {new Date(activity.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            )) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center">
                <div className="w-16 h-16 bg-slate-50 rounded-3xl flex items-center justify-center text-slate-200 mb-4">
                  <Zap size={32} />
                </div>
                <p className="text-slate-400 text-sm font-bold">No activity yet</p>
              </div>
            )}
          </div>
          <button className="w-full mt-10 py-4 bg-slate-50 rounded-2xl text-slate-500 text-xs font-black uppercase tracking-widest hover:bg-slate-100 transition-colors">
            View History
          </button>
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;