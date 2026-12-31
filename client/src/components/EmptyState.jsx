import { Sparkles } from 'lucide-react';

export default function EmptyState({ icon: Icon = Sparkles, title, subtitle, action }) {
  return (
    <div className="glass rounded-3xl p-12 text-center flex flex-col items-center justify-center">
      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet/20 to-coral/20 border border-white/10 flex items-center justify-center mb-5 float-slow">
        <Icon className="w-7 h-7 text-violet" />
      </div>
      <h3 className="font-serif text-3xl text-white mb-2">{title}</h3>
      <p className="text-sm text-zinc-400 max-w-md leading-relaxed">{subtitle}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
