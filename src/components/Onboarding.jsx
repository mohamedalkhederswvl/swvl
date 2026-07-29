// Auto-generated - Onboarding.jsx

function Onboarding({ onClose }) {
  return (
    <div className="fixed inset-0 z-40 grid place-items-center bg-slate-900/45 p-4">
      <div className="surface-card max-w-xl p-6">
        <h2 className="text-2xl font-black">رحلة بزنس ناو</h2>
        <div className="mt-5 grid gap-3">
          {['فكرة مبتكرة', 'دراسة جدوى', 'محتوى تسويقي', 'استشارة مباشرة'].map((step, i) => (
            <div className="flex items-center gap-3 rounded-lg bg-blue-50 p-3" key={step}><span className="grid h-8 w-8 place-items-center rounded-full bg-slate-900 text-white">{i + 1}</span>{step}</div>
          ))}
        </div>
        <button className="btn-primary mt-6 w-full" onClick={onClose}>ابدأ الآن</button>
      </div>
    </div>
  );
}

export default Onboarding;
