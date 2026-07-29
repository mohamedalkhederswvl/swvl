import React from 'react';

function InfoLine({ label, value }) {
  return <div className="mt-3"><div className="text-xs font-bold text-slate-500">{label}</div><div className="mt-1 text-sm leading-7 text-slate-700">{value}</div></div>;
}

export default React.memo(InfoLine);
