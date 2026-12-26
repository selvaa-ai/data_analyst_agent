import { useRef, useState } from "react";
import { UploadCloud } from "lucide-react";

export default function FileUpload({ onFile, disabled }) {
  const inputRef = useRef(null);
  const [drag, setDrag] = useState(false);
  const pick = (f) => f && !disabled && onFile(f);

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDrag(true);
      }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDrag(false);
        pick(e.dataTransfer.files[0]);
      }}
      className={`rounded-3xl border-2 border-dashed p-8 text-center transition sm:p-14 ${
        drag ? "border-brand-500 bg-lavender-100" : "border-indigo-200 bg-white"
      }`}
    >
      <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-lavender-100 text-brand-600">
        <UploadCloud size={32} />
      </div>
      <h2 className="text-xl font-semibold">Drag and drop your file here</h2>
      <p className="mt-1 text-sm text-slate-500">CSV, XLSX, XLS or JSON</p>
      <button
        type="button"
        disabled={disabled}
        onClick={() => inputRef.current.click()}
        className="mt-6 rounded-xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-50"
      >
        Browse files
      </button>
      <input
        ref={inputRef}
        type="file"
        accept=".csv,.xlsx,.xls,.json"
        hidden
        onChange={(e) => {
          pick(e.target.files[0]);
          e.target.value = "";
        }}
      />
    </div>
  );
}