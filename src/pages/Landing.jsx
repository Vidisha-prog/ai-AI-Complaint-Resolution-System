import { Navbar } from '../components/Navbar';
import { Link } from 'react-router-dom';
import { Zap, ShieldCheck, Clock, CheckCircle2, Bot, LayoutDashboard, Send, FileText, BarChart3, Bell, Search } from 'lucide-react';
import { TrackStatus } from '../components/TrackStatus';

export const Landing = () => {
  return (
    <div className="min-h-screen bg-bg">
      <Navbar />
      
      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 text-center max-w-5xl mx-auto">
        <h1 className="text-5xl md:text-7xl font-heading font-extrabold text-white leading-tight mb-8 animate-in fade-in slide-in-from-bottom-[20px] duration-700">
          Smart Complaint <br/>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent to-[#b8b3ff]">Management System</span>
        </h1>
        <p className="text-xl text-muted mb-12 max-w-2xl mx-auto animate-in fade-in duration-1000 delay-150">
          Instantly classify and route grievances using smart categorization. 
          Experience real-time resolution tracking, automated prioritization, and seamless administration.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-in fade-in duration-1000 delay-300">
          <Link to="/register" className="w-full sm:w-auto px-8 py-4 bg-accent hover:bg-accent/90 text-white font-semibold rounded-xl transition-all hover:scale-105 flex items-center justify-center gap-2">
            Submit Complaint <Send size={18} />
          </Link>
          <Link to="/admin/login" className="w-full sm:w-auto px-8 py-4 bg-surface hover:bg-surface2 border border-border text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2 hover:scale-105">
            Admin Portal <LayoutDashboard size={18} />
          </Link>
        </div>
      </section>

      {/* Guest Tracking Section */}
      <section id="track" className="py-20 px-4 bg-surface/30">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-heading font-bold text-white mb-4">Track Your Grievance</h2>
            <p className="text-muted">Already submitted a complaint? Enter your tracking ID below to see live status updates from our departments.</p>
          </div>
          <TrackStatus />
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 bg-surface border-y border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-heading font-bold text-center text-white mb-16">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              { icon: FileText, title: '1. Describe', desc: 'Type your issue in natural language.' },
              { icon: Bot, title: '2. AI Analyze', desc: 'ML auto-detects category & priority.' },
              { icon: Send, title: '3. Route', desc: 'Ticket sent to corresponding dept.' },
              { icon: CheckCircle2, title: '4. Resolve', desc: 'Track updates until case is closed.' },
            ].map((step, i) => (
              <div key={i} className="text-center p-6 bg-bg border border-border rounded-2xl relative hover:border-accent transition-colors">
                <div className="w-16 h-16 bg-accent/10 text-accent rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <step.icon size={32} />
                </div>
                <h3 className="text-xl font-semibold mb-2">{step.title}</h3>
                <p className="text-muted">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-heading font-bold text-center text-white mb-16">Core Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: Zap, title: 'Smart Auto-Routing', desc: 'No manual sorting. Send directly to engineers.' },
              { icon: ShieldCheck, title: 'Role-Based Access', desc: 'Strict data partitioning between admins and users.' },
              { icon: Clock, title: 'Real-Time Updates', desc: 'See your status change via live dashboard.' },
              { icon: BarChart3, title: 'Admin Analytics', desc: "Bird's eye view of infrastructure health." },
              { icon: Bot, title: 'Smart Categorization', desc: 'Predefined rules guarantee fast routing.' },
              { icon: Bell, title: 'Urgency Detection', desc: 'Keyword analysis upgrades critical issues to HIGH.' },
            ].map((f, i) => (
              <div key={i} className="p-8 bg-surface rounded-2xl border border-border hover:border-accent/50 hover:bg-surface2 transition-all cursor-default">
                <f.icon className="text-accent mb-4" size={28} />
                <h3 className="text-xl font-semibold mb-3">{f.title}</h3>
                <p className="text-muted leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
