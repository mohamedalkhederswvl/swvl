import React from 'react';

function SkeletonBlock() {
  return <div className="surface-card animate-pulse p-5"><div className="h-5 w-1/2 rounded bg-slate-200" /><div className="mt-4 h-24 rounded bg-slate-100" /></div>;
}

export default React.memo(SkeletonBlock);
