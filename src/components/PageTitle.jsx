import React from 'react';

function PageTitle({ icon: Icon, title, body }) {
  return <div><div className="flex items-center gap-2"><Icon className="text-accent" /><h1 className="text-3xl font-black">{title}</h1></div><p className="mt-2 max-w-3xl leading-8 text-slate-600">{body}</p></div>;
}

export default React.memo(PageTitle);
