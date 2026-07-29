// Field.jsx — حقل إدخال موحد
function Field({ label, value, onChange, textarea, placeholder }) {
  const baseClasses = 'w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition-all placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20';
  const textareaClasses = `${baseClasses} min-h-[100px] resize-y`;

  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm font-bold text-slate-600">{label}</span>
      {textarea ? (
        <textarea
          className={textareaClasses}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={4}
        />
      ) : (
        <input
          className={baseClasses}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
        />
      )}
    </label>
  );
}

export default Field;
