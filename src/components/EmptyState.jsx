import React from 'react';
import { Sparkles } from 'lucide-react';

function EmptyState({ title, body }) {
  return <div className="surface-card p-8 text-center"><Sparkles className="mx-auto text-accent" size={34} /><h3 className="mt-3 text-xl font-black">{title}</h3><p className="mt-2 text-slate-600">{body}</p></div>;
}

export default React.memo(EmptyState);
