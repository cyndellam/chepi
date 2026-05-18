"use client";
import { useState, useMemo, useCallback, useEffect } from "react";

// ════════════════════════════════════════════════════════
//  API CLIENT — connects to FastAPI backend
// ════════════════════════════════════════════════════════

const BASE =
  (typeof process !== "undefined" && process.env?.NEXT_PUBLIC_API_URL) ||
  "http://localhost:8000/api/v1";

async function req(method, path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.detail || `Error ${res.status}`);
  return data;
}

const API = {
  projects: {
    getAll: () => req("GET", "/projects/"),
    create: (d) => req("POST", "/projects/", d),
    update: (id, d) => req("PATCH", `/projects/${id}`, d),
    delete: (id) => req("DELETE", `/projects/${id}`),
  },
  folders: {
    getAll: (pid) =>
      req("GET", pid ? `/folders/?project_id=${pid}` : "/folders/"),
    create: (d) => req("POST", "/folders/", d),
    update: (id, d) => req("PATCH", `/folders/${id}`, d),
    delete: (id) => req("DELETE", `/folders/${id}`),
  },
  submodules: {
    getAll: () => req("GET", "/submodules/"),
    create: (d) => req("POST", "/submodules/", d),
    update: (id, d) => req("PATCH", `/submodules/${id}`, d),
    delete: (id) => req("DELETE", `/submodules/${id}`),
  },
  links: {
    getAll: () => req("GET", "/links/"),
    search: (filters) => req("POST", "/search/links", filters),
    create: (d) => req("POST", "/links/", d),
    update: (id, d) => req("PATCH", `/links/${id}`, d),
    delete: (id) => req("DELETE", `/links/${id}`),
  },
};

// ════════════════════════════════════════════════════════
//  ATOMIC COMPONENTS — Chepi palette:
//  primary  → blue-600
//  vivid    → cyan-500
//  accent   → fuchsia-500
//  neutral  → slate-*
// ════════════════════════════════════════════════════════

/** Toast — floating error notification */
function Toast({ message, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 5000);
    return () => clearTimeout(t);
  }, [onClose]);
  return (
    <div className="fixed bottom-5 right-5 z-[100] flex items-start gap-3 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-2xl max-w-sm animate-in">
      <svg className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
      <p className="text-xs leading-relaxed flex-1">{message}</p>
      <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors"><svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg></button>
    </div>
  );
}

/** CustomInput */
function CustomInput({ label, value, onChange, placeholder, type = "text", error, required, disabled, className = "", multiline = false }) {
  const base = `w-full px-3 py-2 text-sm rounded-lg border transition-all outline-none
    ${error ? "border-rose-400 bg-rose-50 focus:border-rose-500 focus:ring-2 focus:ring-rose-100" : "border-slate-200 bg-white focus:border-blue-400 focus:ring-2 focus:ring-blue-100"}
    ${disabled ? "opacity-50 cursor-not-allowed bg-slate-50" : "hover:border-slate-300"}`;
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
          {label}{required && <span className="text-rose-400 ml-1">*</span>}
        </label>
      )}
      {multiline
        ? <textarea value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} disabled={disabled} rows={3} className={`${base} resize-none`} />
        : <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} disabled={disabled} className={base} />
      }
      {error && <p className="text-xs text-rose-500 flex items-center gap-1"><span>⚠</span>{error}</p>}
    </div>
  );
}

/** CustomSelect */
function CustomSelect({ label, value, onChange, options, placeholder = "Seleccionar...", error, required, disabled, className = "", clearable = false }) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
          {label}{required && <span className="text-rose-400 ml-1">*</span>}
        </label>
      )}
      <div className="relative">
        <select
          value={value ?? ""}
          onChange={e => { const v = e.target.value; onChange(v === "" ? undefined : isNaN(+v) ? v : +v); }}
          disabled={disabled}
          className={`w-full px-3 py-2 text-sm rounded-lg border transition-all outline-none appearance-none cursor-pointer pr-8
            ${error ? "border-rose-400 bg-rose-50" : "border-slate-200 bg-white focus:border-blue-400 focus:ring-2 focus:ring-blue-100"}
            ${disabled ? "opacity-50 cursor-not-allowed bg-slate-50" : "hover:border-slate-300"}`}
        >
          <option value="">{clearable ? `— ${placeholder}` : placeholder}</option>
          {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <svg className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
      </div>
      {error && <p className="text-xs text-rose-500">{error}</p>}
    </div>
  );
}

/** Tooltip */
function Tooltip({ content, children, position = "top" }) {
  const [show, setShow] = useState(false);
  if (!content) return <>{children}</>;
  const pos = { top: "bottom-full left-1/2 -translate-x-1/2 mb-1.5", bottom: "top-full left-1/2 -translate-x-1/2 mt-1.5", right: "left-full top-1/2 -translate-y-1/2 ml-1.5" };
  return (
    <span className="relative inline-flex items-center" onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)}>
      {children}
      {show && (
        <span className={`absolute z-50 px-3 py-2 text-xs text-white bg-slate-800 rounded-lg shadow-xl max-w-xs pointer-events-none whitespace-pre-wrap leading-relaxed ${pos[position] ?? pos.top}`}>
          {content}
          <span className={`absolute w-2 h-2 bg-slate-800 rotate-45 ${position === "bottom" ? "-top-1 left-1/2 -translate-x-1/2" : "bottom-[-4px] left-1/2 -translate-x-1/2"}`} />
        </span>
      )}
    </span>
  );
}

/** Modal */
function Modal({ open, title, onClose, children, size = "md", footer }) {
  useEffect(() => {
    if (!open) return;
    const h = e => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, onClose]);
  if (!open) return null;
  const sizes = { sm: "max-w-sm", md: "max-w-lg", lg: "max-w-2xl" };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={onClose} />
      <div className={`relative bg-white rounded-2xl shadow-2xl w-full ${sizes[size]} flex flex-col max-h-[90vh]`} style={{ animation: "fadeSlideIn 0.18s ease-out" }}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 className="text-base font-bold text-slate-900 tracking-tight">{title}</h2>
          <button onClick={onClose} className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-slate-100 transition-colors text-slate-400 hover:text-slate-600">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        <div className="px-6 py-5 overflow-y-auto">{children}</div>
        {footer && <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 rounded-b-2xl flex justify-end gap-2">{footer}</div>}
      </div>
    </div>
  );
}

/** CustomTable */
function CustomTable({ columns, data, loading, emptyMessage = "Sin resultados", pageSize = 8, actions }) {
  const [sortKey, setSortKey] = useState(null);
  const [sortDir, setSortDir] = useState(null);
  const [page, setPage] = useState(1);

  useEffect(() => setPage(1), [data]);

  const sorted = useMemo(() => {
    if (!sortKey || !sortDir) return data;
    return [...data].sort((a, b) => {
      const av = a[sortKey] ?? ""; const bv = b[sortKey] ?? "";
      const c = String(av).localeCompare(String(bv), undefined, { numeric: true });
      return sortDir === "asc" ? c : -c;
    });
  }, [data, sortKey, sortDir]);

  const total = Math.ceil(sorted.length / pageSize);
  const paged = sorted.slice((page - 1) * pageSize, page * pageSize);

  const toggleSort = col => {
    if (!col.sortable) return;
    if (sortKey === col.key) {
      setSortDir(d => d === "asc" ? "desc" : null);
      if (sortDir === "desc") setSortKey(null);
    } else { setSortKey(col.key); setSortDir("asc"); }
  };

  if (loading) return (
    <div className="flex items-center justify-center py-24">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
        <span className="text-xs text-slate-400">Cargando...</span>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col gap-3">
      <div className="overflow-x-auto rounded-xl border border-slate-100 shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/80">
              {columns.map(col => (
                <th key={String(col.key)} onClick={() => toggleSort(col)}
                  className={`px-4 py-3 text-left text-[10px] font-bold text-slate-500 uppercase tracking-widest select-none whitespace-nowrap
                    ${col.sortable ? "cursor-pointer hover:bg-slate-100 hover:text-blue-700 transition-colors" : ""}`}>
                  <span className="flex items-center gap-1">
                    {col.header}
                    {col.sortable && (
                      <span className="text-slate-300">
                        {sortKey === col.key ? (sortDir === "asc" ? "↑" : sortDir === "desc" ? "↓" : "↕") : "↕"}
                      </span>
                    )}
                  </span>
                </th>
              ))}
              {actions && <th className="px-4 py-3 text-right text-[10px] font-bold text-slate-500 uppercase tracking-widest">Acciones</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {paged.length === 0 ? (
              <tr><td colSpan={columns.length + (actions ? 1 : 0)} className="py-16 text-center">
                <div className="flex flex-col items-center gap-3 text-slate-400">
                  <svg className="w-12 h-12 opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" /></svg>
                  <span className="text-sm">{emptyMessage}</span>
                </div>
              </td></tr>
            ) : paged.map(row => (
              <tr key={row.id} className="hover:bg-cyan-50/20 transition-colors group">
                {columns.map(col => (
                  <td key={String(col.key)} className="px-4 py-3 text-slate-700">
                    {col.render ? col.render(row[col.key], row) : String(row[col.key] ?? "—")}
                  </td>
                ))}
                {actions && <td className="px-4 py-3 text-right">{actions(row)}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {total > 1 && (
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>{(page - 1) * pageSize + 1}–{Math.min(page * pageSize, sorted.length)} de {sorted.length} registros</span>
          <div className="flex gap-1">
            {["‹", ...Array.from({ length: total }, (_, i) => i + 1), "›"].map((p, i) => {
              const isNum = typeof p === "number";
              const onClick = isNum ? () => setPage(p) : (p === "‹" ? () => setPage(v => Math.max(1, v - 1)) : () => setPage(v => Math.min(total, v + 1)));
              const isActive = p === page;
              const isDisabled = (p === "‹" && page === 1) || (p === "›" && page === total);
              return (
                <button key={i} onClick={onClick} disabled={isDisabled}
                  className={`w-7 h-7 flex items-center justify-center rounded-lg text-xs font-medium transition-all border
                    ${isActive ? "bg-blue-600 text-white border-blue-600 shadow-sm" : "border-slate-200 hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed"}`}>
                  {p}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function Btn({ children, onClick, variant = "primary", size = "md", loading: load, disabled, className = "" }) {
  const v = {
    primary: "bg-blue-600 hover:bg-blue-700 text-white shadow-sm shadow-blue-200 focus:ring-blue-400",
    secondary: "bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 focus:ring-slate-300",
    danger: "bg-rose-600 hover:bg-rose-700 text-white shadow-sm focus:ring-rose-400",
    ghost: "text-slate-500 hover:bg-slate-100 hover:text-slate-800 focus:ring-slate-300",
  };
  const s = { sm: "px-3 py-1.5 text-xs", md: "px-4 py-2 text-sm" };
  return (
    <button onClick={onClick} disabled={disabled || load}
      className={`inline-flex items-center gap-1.5 font-medium rounded-lg transition-all focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:opacity-40 disabled:cursor-not-allowed ${v[variant]} ${s[size]} ${className}`}>
      {load && <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />}
      {children}
    </button>
  );
}

function Badge({ children, color = "slate" }) {
  const c = {
    slate:   "bg-slate-100 text-slate-600",
    blue:    "bg-blue-50 text-blue-700 border border-blue-100",
    cyan:    "bg-cyan-50 text-cyan-700 border border-cyan-100",
    fuchsia: "bg-fuchsia-50 text-fuchsia-700 border border-fuchsia-100",
    green:   "bg-emerald-50 text-emerald-700 border border-emerald-100",
    purple:  "bg-purple-50 text-purple-700 border border-purple-100",
    amber:   "bg-amber-50 text-amber-700 border border-amber-100",
    rose:    "bg-rose-50 text-rose-600 border border-rose-100",
  };
  return <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold ${c[color] ?? c.slate}`}>{children}</span>;
}

function RowActions({ onEdit, onDelete }) {
  return (
    <div className="flex gap-1 justify-end opacity-0 group-hover:opacity-100 transition-opacity">
      <Btn variant="ghost" size="sm" onClick={onEdit}>
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
        Editar
      </Btn>
      <Btn variant="ghost" size="sm" onClick={onDelete} className="text-rose-500 hover:bg-rose-50 hover:text-rose-700">
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
        Eliminar
      </Btn>
    </div>
  );
}

function ConfirmDelete({ open, name, onConfirm, onCancel, loading: load }) {
  return (
    <Modal open={open} title="Confirmar eliminación" onClose={onCancel} size="sm"
      footer={<><Btn variant="secondary" onClick={onCancel}>Cancelar</Btn><Btn variant="danger" onClick={onConfirm} loading={load}>Sí, eliminar</Btn></>}>
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-full bg-rose-100 flex items-center justify-center shrink-0">
          <svg className="w-5 h-5 text-rose-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-800 mb-1">¿Eliminar "{name}"?</p>
          <p className="text-sm text-slate-500">Esta acción es irreversible y eliminará todos los registros relacionados.</p>
        </div>
      </div>
    </Modal>
  );
}

function PageHeader({ title, subtitle, icon, action }) {
  return (
    <div className="flex items-start justify-between mb-6">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-sm shadow-blue-200">{icon}</div>
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">{title}</h1>
          {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}

// ════════════════════════════════════════════════════════
//  ABM PAGES
// ════════════════════════════════════════════════════════

function useError() {
  const [error, setError] = useState(null);
  const clear = useCallback(() => setError(null), []);
  const handle = useCallback((err) => setError(err?.message || "Error inesperado del servidor"), []);
  return { error, setError: handle, clear };
}

/** ProjectsPage */
function ProjectsPage() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: "", description: "" });
  const [errors, setErrors] = useState({});
  const { error, setError, clear } = useError();

  const load = useCallback(async () => {
    setLoading(true);
    try { setData(await API.projects.getAll()); }
    catch (e) { setError(e); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const openNew = () => { setEditing(null); setForm({ name: "", description: "" }); setErrors({}); setModal(true); };
  const openEdit = p => { setEditing(p); setForm({ name: p.name, description: p.description ?? "" }); setErrors({}); setModal(true); };
  const validate = () => { const e = {}; if (!form.name.trim()) e.name = "El nombre es requerido"; setErrors(e); return !Object.keys(e).length; };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      editing ? await API.projects.update(editing.id, form) : await API.projects.create(form);
      await load(); setModal(false);
    } catch (e) { setError(e); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setSaving(true);
    try { await API.projects.delete(deleting.id); await load(); setDeleting(null); }
    catch (e) { setError(e); }
    finally { setSaving(false); }
  };

  const cols = [
    { key: "id", header: "ID", sortable: true, render: v => <span className="font-mono text-xs text-slate-400">#{v}</span> },
    { key: "name", header: "Proyecto", sortable: true, render: v => <span className="font-semibold text-slate-800">{v}</span> },
    { key: "description", header: "Descripción", render: v => <span className="text-slate-500 text-xs">{v || "—"}</span> },
    { key: "folder_count", header: "Carpetas", sortable: true, render: v => <Badge color="blue">{v ?? 0} carpetas</Badge> },
    { key: "link_count", header: "Links", sortable: true, render: v => <Badge color="cyan">{v ?? 0} links</Badge> },
  ];

  return (
    <div>
      {error && <Toast message={error} onClose={clear} />}
      <PageHeader
        title="Proyectos"
        subtitle="Al crear un proyecto se inicializan 5 carpetas por defecto automáticamente"
        icon={<svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>}
        action={<Btn onClick={openNew}><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>Nuevo Proyecto</Btn>}
      />
      <div className="mb-5 p-4 bg-blue-50 border border-blue-100 rounded-xl flex gap-3 items-start">
        <svg className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
        <p className="text-xs text-blue-700"><strong>Regla de negocio:</strong> Cada proyecto nuevo genera automáticamente las carpetas: <em>Documentación recibida · Documento funcional · Desarrollo · Matrices e imágenes · Documentación descartada</em>.</p>
      </div>
      <CustomTable
        columns={cols} data={data} loading={loading}
        emptyMessage="No hay proyectos. Crea el primero."
        actions={row => <RowActions onEdit={() => openEdit(row)} onDelete={() => setDeleting(row)} />}
      />
      <Modal open={modal} title={editing ? "Editar Proyecto" : "Nuevo Proyecto"} onClose={() => setModal(false)}
        footer={<><Btn variant="secondary" onClick={() => setModal(false)}>Cancelar</Btn><Btn onClick={handleSave} loading={saving}>{editing ? "Guardar" : "Crear proyecto"}</Btn></>}>
        <div className="flex flex-col gap-4">
          <CustomInput label="Nombre del proyecto" value={form.name} onChange={v => setForm(f => ({ ...f, name: v }))} required error={errors.name} placeholder="Ej: Portal de Clientes v3" />
          <CustomInput label="Descripción" value={form.description} onChange={v => setForm(f => ({ ...f, description: v }))} placeholder="Descripción breve..." multiline />
        </div>
      </Modal>
      <ConfirmDelete open={!!deleting} name={deleting?.name} onConfirm={handleDelete} onCancel={() => setDeleting(null)} loading={saving} />
    </div>
  );
}

/** FoldersPage */
function FoldersPage() {
  const [data, setData] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterPid, setFilterPid] = useState(undefined);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ project_id: undefined, name: "" });
  const [errors, setErrors] = useState({});
  const { error, setError, clear } = useError();

  const load = useCallback(async () => {
    setLoading(true);
    try { const [f, p] = await Promise.all([API.folders.getAll(), API.projects.getAll()]); setData(f); setProjects(p); }
    catch (e) { setError(e); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const filtered = filterPid ? data.filter(f => f.project_id === filterPid) : data;
  const openNew = () => { setEditing(null); setForm({ project_id: undefined, name: "" }); setErrors({}); setModal(true); };
  const openEdit = f => { setEditing(f); setForm({ project_id: f.project_id, name: f.name }); setErrors({}); setModal(true); };
  const validate = () => { const e = {}; if (!form.project_id) e.project_id = "Selecciona un proyecto"; if (!form.name.trim()) e.name = "Requerido"; setErrors(e); return !Object.keys(e).length; };

  const handleSave = async () => {
    if (!validate()) return; setSaving(true);
    try {
      editing ? await API.folders.update(editing.id, { name: form.name }) : await API.folders.create(form);
      await load(); setModal(false);
    } catch (e) { setError(e); }
    finally { setSaving(false); }
  };
  const handleDelete = async () => {
    setSaving(true);
    try { await API.folders.delete(deleting.id); await load(); setDeleting(null); }
    catch (e) { setError(e); }
    finally { setSaving(false); }
  };

  const cols = [
    { key: "id", header: "ID", sortable: true, render: v => <span className="font-mono text-xs text-slate-400">#{v}</span> },
    { key: "project_name", header: "Proyecto", sortable: true, render: v => <Badge color="blue">{v}</Badge> },
    { key: "name", header: "Carpeta", sortable: true, render: v => <span className="font-semibold text-slate-800">{v}</span> },
    { key: "is_default", header: "Tipo", render: v => v ? <Badge color="amber">⚡ Default</Badge> : <Badge color="slate">Custom</Badge> },
  ];

  return (
    <div>
      {error && <Toast message={error} onClose={clear} />}
      <PageHeader title="Carpetas" subtitle="Organización de documentos por proyecto"
        icon={<svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg>}
        action={<Btn onClick={openNew}><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>Nueva Carpeta</Btn>}
      />
      <div className="mb-4 max-w-xs">
        <CustomSelect value={filterPid} onChange={v => setFilterPid(v)} options={projects.map(p => ({ value: p.id, label: p.name }))} placeholder="Todos los proyectos" clearable />
      </div>
      <CustomTable columns={cols} data={filtered} loading={loading} emptyMessage="No hay carpetas para este filtro."
        actions={row => <RowActions onEdit={() => openEdit(row)} onDelete={() => setDeleting(row)} />}
      />
      <Modal open={modal} title={editing ? "Editar Carpeta" : "Nueva Carpeta"} onClose={() => setModal(false)}
        footer={<><Btn variant="secondary" onClick={() => setModal(false)}>Cancelar</Btn><Btn onClick={handleSave} loading={saving}>{editing ? "Guardar" : "Crear"}</Btn></>}>
        <div className="flex flex-col gap-4">
          <CustomSelect label="Proyecto" value={form.project_id} onChange={v => setForm(f => ({ ...f, project_id: v }))} options={projects.map(p => ({ value: p.id, label: p.name }))} required error={errors.project_id} disabled={!!editing} />
          <CustomInput label="Nombre de la carpeta" value={form.name} onChange={v => setForm(f => ({ ...f, name: v }))} required error={errors.name} placeholder="Ej: Especificaciones técnicas" />
        </div>
      </Modal>
      <ConfirmDelete open={!!deleting} name={deleting?.name} onConfirm={handleDelete} onCancel={() => setDeleting(null)} loading={saving} />
    </div>
  );
}

/** SubmodulesPage */
function SubmodulesPage() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: "" });
  const [errors, setErrors] = useState({});
  const { error, setError, clear } = useError();

  const load = useCallback(async () => {
    setLoading(true);
    try { setData(await API.submodules.getAll()); }
    catch (e) { setError(e); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const openNew = () => { setEditing(null); setForm({ name: "" }); setErrors({}); setModal(true); };
  const openEdit = s => { setEditing(s); setForm({ name: s.name }); setErrors({}); setModal(true); };
  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "El código es requerido";
    else if (!/^[A-Z0-9]+$/i.test(form.name.trim())) e.name = "Solo letras y números, sin espacios";
    setErrors(e); return !Object.keys(e).length;
  };

  const handleSave = async () => {
    if (!validate()) return; setSaving(true);
    try {
      editing ? await API.submodules.update(editing.id, form) : await API.submodules.create(form);
      await load(); setModal(false);
    } catch (e) { setError(e); }
    finally { setSaving(false); }
  };
  const handleDelete = async () => {
    setSaving(true);
    try { await API.submodules.delete(deleting.id); await load(); setDeleting(null); }
    catch (e) { setError(e); }
    finally { setSaving(false); }
  };

  const cols = [
    { key: "id", header: "ID", sortable: true, render: v => <span className="font-mono text-xs text-slate-400">#{v}</span> },
    { key: "name", header: "Código", sortable: true, render: v => <span className="font-mono font-bold text-fuchsia-700 bg-fuchsia-50 border border-fuchsia-100 px-2.5 py-1 rounded-lg text-xs">{v}</span> },
    { key: "link_count", header: "Links asociados", sortable: true, render: v => <Badge color="cyan">{v ?? 0} links</Badge> },
  ];

  return (
    <div>
      {error && <Toast message={error} onClose={clear} />}
      <PageHeader title="Submódulos" subtitle="Códigos alfanuméricos para clasificar links (ej: AUTH001, DASH002)"
        icon={<svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" /></svg>}
        action={<Btn onClick={openNew}><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>Nuevo Submódulo</Btn>}
      />
      <CustomTable columns={cols} data={data} loading={loading} emptyMessage="No hay submódulos registrados."
        actions={row => <RowActions onEdit={() => openEdit(row)} onDelete={() => setDeleting(row)} />}
      />
      <Modal open={modal} title={editing ? "Editar Submódulo" : "Nuevo Submódulo"} onClose={() => setModal(false)}
        footer={<><Btn variant="secondary" onClick={() => setModal(false)}>Cancelar</Btn><Btn onClick={handleSave} loading={saving}>{editing ? "Guardar" : "Crear"}</Btn></>}>
        <div className="flex flex-col gap-3">
          <CustomInput label="Código alfanumérico" value={form.name} onChange={v => setForm({ name: v.toUpperCase() })} required error={errors.name} placeholder="Ej: AUTH001" />
          <p className="text-xs text-slate-400 bg-slate-50 rounded-lg px-3 py-2">Solo letras mayúsculas y números. Sin espacios. Se convierte automáticamente a mayúsculas.</p>
        </div>
      </Modal>
      <ConfirmDelete open={!!deleting} name={deleting?.name} onConfirm={handleDelete} onCancel={() => setDeleting(null)} loading={saving} />
    </div>
  );
}

/** LinksPage */
function LinksPage() {
  const [data, setData] = useState([]);
  const [projects, setProjects] = useState([]);
  const [folders, setFolders] = useState([]);
  const [submodules, setSubmodules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ project_id: undefined, folder_id: undefined, submodule_id: undefined, name: "", url: "", description: "" });
  const [errors, setErrors] = useState({});
  const { error, setError, clear } = useError();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [l, p, f, s] = await Promise.all([API.links.getAll(), API.projects.getAll(), API.folders.getAll(), API.submodules.getAll()]);
      setData(l); setProjects(p); setFolders(f); setSubmodules(s);
    } catch (e) { setError(e); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const availFolders = form.project_id ? folders.filter(f => f.project_id === form.project_id) : [];
  const openNew = () => { setEditing(null); setForm({ project_id: undefined, folder_id: undefined, submodule_id: undefined, name: "", url: "", description: "" }); setErrors({}); setModal(true); };
  const openEdit = l => { setEditing(l); setForm({ project_id: l.project_id, folder_id: l.folder_id, submodule_id: l.submodule_id ?? undefined, name: l.name, url: l.url, description: l.description ?? "" }); setErrors({}); setModal(true); };
  const validate = () => {
    const e = {};
    if (!form.project_id) e.project_id = "Requerido";
    if (!form.folder_id) e.folder_id = "Requerido";
    if (!form.name.trim()) e.name = "Requerido";
    if (!form.url.trim()) e.url = "Requerido";
    else if (!/^https?:\/\//.test(form.url)) e.url = "Debe comenzar con http:// o https://";
    setErrors(e); return !Object.keys(e).length;
  };

  const handleSave = async () => {
    if (!validate()) return; setSaving(true);
    try {
      const payload = { ...form, submodule_id: form.submodule_id ?? null, description: form.description || null };
      editing ? await API.links.update(editing.id, payload) : await API.links.create(payload);
      await load(); setModal(false);
    } catch (e) { setError(e); }
    finally { setSaving(false); }
  };
  const handleDelete = async () => {
    setSaving(true);
    try { await API.links.delete(deleting.id); await load(); setDeleting(null); }
    catch (e) { setError(e); }
    finally { setSaving(false); }
  };

  const cols = [
    { key: "name", header: "Link", sortable: true, render: (v, row) => (
      <div className="flex flex-col gap-0.5">
        <Tooltip content={row.description} position="right">
          <a href={row.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-blue-700 hover:text-blue-900 hover:underline flex items-center gap-1.5 group/link">
            {v}
            <svg className="w-3 h-3 opacity-0 group-hover/link:opacity-50 transition-opacity" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
          </a>
        </Tooltip>
        {row.description && <span className="text-[11px] text-slate-400 max-w-xs truncate">{row.description}</span>}
      </div>
    )},
    { key: "project_name", header: "Proyecto", sortable: true, render: v => <Badge color="blue">{v}</Badge> },
    { key: "folder_name", header: "Carpeta", sortable: true, render: v => <Badge color="slate">{v}</Badge> },
    { key: "submodule_name", header: "Submódulo", sortable: true, render: v => v ? <Badge color="fuchsia">{v}</Badge> : <span className="text-slate-300 text-xs">—</span> },
  ];

  return (
    <div>
      {error && <Toast message={error} onClose={clear} />}
      <PageHeader title="Links" subtitle="Hover sobre el nombre para ver la descripción · Click para abrir"
        icon={<svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg>}
        action={<Btn onClick={openNew}><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>Nuevo Link</Btn>}
      />
      <CustomTable columns={cols} data={data} loading={loading} emptyMessage="No hay links registrados."
        actions={row => <RowActions onEdit={() => openEdit(row)} onDelete={() => setDeleting(row)} />}
      />
      <Modal open={modal} title={editing ? "Editar Link" : "Nuevo Link"} onClose={() => setModal(false)} size="lg"
        footer={<><Btn variant="secondary" onClick={() => setModal(false)}>Cancelar</Btn><Btn onClick={handleSave} loading={saving}>{editing ? "Guardar" : "Crear link"}</Btn></>}>
        <div className="grid grid-cols-2 gap-4">
          <CustomSelect label="Proyecto" value={form.project_id} onChange={v => setForm(f => ({ ...f, project_id: v, folder_id: undefined }))} options={projects.map(p => ({ value: p.id, label: p.name }))} required error={errors.project_id} />
          <CustomSelect label="Carpeta" value={form.folder_id} onChange={v => setForm(f => ({ ...f, folder_id: v }))} options={availFolders.map(f => ({ value: f.id, label: f.name }))} required error={errors.folder_id} disabled={!form.project_id} placeholder={form.project_id ? "Seleccionar..." : "↑ Elige proyecto primero"} />
          <CustomInput label="Nombre del link" value={form.name} onChange={v => setForm(f => ({ ...f, name: v }))} required error={errors.name} placeholder="Ej: Repositorio Frontend" className="col-span-2" />
          <CustomInput label="URL" value={form.url} onChange={v => setForm(f => ({ ...f, url: v }))} required error={errors.url} placeholder="https://..." type="url" className="col-span-2" />
          <CustomSelect label="Submódulo (opcional)" value={form.submodule_id} onChange={v => setForm(f => ({ ...f, submodule_id: v }))} options={submodules.map(s => ({ value: s.id, label: s.name }))} clearable placeholder="Sin submódulo" />
          <CustomInput label="Descripción (opcional)" value={form.description} onChange={v => setForm(f => ({ ...f, description: v }))} placeholder="Descripción breve del recurso..." multiline />
        </div>
      </Modal>
      <ConfirmDelete open={!!deleting} name={deleting?.name} onConfirm={handleDelete} onCancel={() => setDeleting(null)} loading={saving} />
    </div>
  );
}

/** SearchPage */
function SearchPage() {
  const [projects, setProjects] = useState([]);
  const [folders, setFolders] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [filters, setFilters] = useState({ project_id: undefined, folder_id: undefined, has_submodule: null, submodule_text: "", link_text: "" });
  const { error, setError, clear } = useError();

  const runSearch = useCallback(async (f) => {
    setLoading(true); setSearched(true);
    try {
      const body = {};
      if (f.project_id) body.project_id = f.project_id;
      if (f.folder_id) body.folder_id = f.folder_id;
      if (f.has_submodule !== null && f.has_submodule !== undefined) body.has_submodule = f.has_submodule;
      if (f.submodule_text?.trim()) body.submodule_text = f.submodule_text.trim();
      if (f.link_text?.trim()) body.link_text = f.link_text.trim();
      setResults(await API.links.search(body));
    } catch (e) { setError(e); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    Promise.all([API.projects.getAll(), API.folders.getAll()])
      .then(([p, f]) => { setProjects(p); setFolders(f); })
      .catch(setError);
    runSearch({});
  }, []);

  const availFolders = filters.project_id ? folders.filter(f => f.project_id === filters.project_id) : [];
  const setFilter = (key, value) => setFilters(prev => ({ ...prev, [key]: value, ...(key === "project_id" ? { folder_id: undefined } : {}) }));
  const clearAll = () => { const e = { project_id: undefined, folder_id: undefined, has_submodule: null, submodule_text: "", link_text: "" }; setFilters(e); runSearch(e); };
  const activeCount = [filters.project_id, filters.folder_id, filters.has_submodule !== null ? true : null, filters.submodule_text, filters.link_text].filter(Boolean).length;

  const SubToggle = ({ value, onChange }) => (
    <div className="flex rounded-lg border border-slate-200 overflow-hidden h-[38px] w-full">
      {[{ label: "Todos", val: null }, { label: "Con", val: true }, { label: "Sin", val: false }].map(({ label, val }) => (
        <button key={label} onClick={() => onChange(val)}
          className={`flex-1 text-xs font-semibold transition-colors border-r last:border-r-0 border-slate-200 ${value === val ? "bg-blue-600 text-white border-blue-600" : "bg-white text-slate-500 hover:bg-slate-50"}`}>
          {label}
        </button>
      ))}
    </div>
  );

  const cols = [
    { key: "name", header: "Link", sortable: true, render: (v, row) => (
      <div className="flex flex-col gap-0.5">
        <Tooltip content={row.description} position="right">
          <a href={row.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-blue-700 hover:underline flex items-center gap-1">
            {v} <svg className="w-3 h-3 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
          </a>
        </Tooltip>
        {row.description && <span className="text-[11px] text-slate-400 max-w-sm truncate">{row.description}</span>}
      </div>
    )},
    { key: "project_name", header: "Proyecto", sortable: true, render: v => <Badge color="blue">{v}</Badge> },
    { key: "folder_name", header: "Carpeta", sortable: true, render: v => <Badge color="slate">{v}</Badge> },
    { key: "submodule_name", header: "Submódulo", sortable: true, render: v => v ? <Badge color="fuchsia">{v}</Badge> : <span className="text-slate-300 text-xs">—</span> },
  ];

  return (
    <div>
      {error && <Toast message={error} onClose={clear} />}
      <PageHeader title="Buscador"
        subtitle="Filtros acumulativos — todos activos operan con lógica AND sobre la base de datos"
        icon={<svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>}
      />
      <div className="bg-white border border-slate-100 rounded-2xl p-5 mb-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" /></svg>
            <span className="text-sm font-bold text-slate-700">Filtros de búsqueda</span>
            {activeCount > 0 && <Badge color="cyan">{activeCount} activo{activeCount > 1 ? "s" : ""}</Badge>}
          </div>
          {activeCount > 0 && (
            <button onClick={clearAll} className="text-xs text-slate-400 hover:text-slate-600 transition-colors flex items-center gap-1">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              Limpiar
            </button>
          )}
        </div>
        <div className="grid grid-cols-2 gap-3 mb-3">
          <CustomSelect label="Proyecto" value={filters.project_id} onChange={v => setFilter("project_id", v)} options={projects.map(p => ({ value: p.id, label: p.name }))} clearable placeholder="Todos los proyectos" />
          <CustomSelect label="Carpeta" value={filters.folder_id} onChange={v => setFilter("folder_id", v)} options={availFolders.map(f => ({ value: f.id, label: f.name }))} clearable placeholder={filters.project_id ? "Todas las carpetas" : "Elige proyecto primero"} disabled={!filters.project_id} />
        </div>
        <div className="grid grid-cols-3 gap-3 mb-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Submódulo</label>
            <SubToggle value={filters.has_submodule} onChange={v => setFilter("has_submodule", v)} />
          </div>
          <CustomInput label="Texto de submódulo" value={filters.submodule_text} onChange={v => setFilter("submodule_text", v)} placeholder="Ej: AUTH, DASH..." />
          <CustomInput label="Nombre o descripción" value={filters.link_text} onChange={v => setFilter("link_text", v)} placeholder="Buscar en links..." />
        </div>
        <Btn onClick={() => runSearch(filters)} loading={loading} className="w-full justify-center">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          Buscar links
        </Btn>
      </div>
      {searched && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <span className="text-xs font-semibold text-slate-500">
              {results.length} resultado{results.length !== 1 ? "s" : ""} encontrado{results.length !== 1 ? "s" : ""}
            </span>
            {activeCount > 0 && <span className="text-xs text-slate-400">con {activeCount} filtro{activeCount > 1 ? "s" : ""} aplicado{activeCount > 1 ? "s" : ""}</span>}
          </div>
          <CustomTable columns={cols} data={results} loading={loading} emptyMessage="Ningún link coincide con los filtros aplicados." />
        </div>
      )}
    </div>
  );
}

// ════════════════════════════════════════════════════════
//  LAYOUT & NAVIGATION
// ════════════════════════════════════════════════════════

const NAV = [
  { id: "search", label: "Buscador", icon: <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg> },
  { id: "projects", label: "Proyectos", icon: <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg> },
  { id: "folders", label: "Carpetas", icon: <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg> },
  { id: "submodules", label: "Submódulos", icon: <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" /></svg> },
  { id: "links", label: "Links", icon: <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg> },
];

export default function App() {
  const [page, setPage] = useState("search");
  const Page = { search: SearchPage, projects: ProjectsPage, folders: FoldersPage, submodules: SubmodulesPage, links: LinksPage }[page] ?? SearchPage;

  return (
    <div className="flex h-screen bg-slate-50 font-sans overflow-hidden">
      <style>{`
        @keyframes fadeSlideIn { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: translateY(0); } }
        .animate-in { animation: fadeSlideIn 0.18s ease-out; }
      `}</style>

      {/* Sidebar */}
      <aside className="w-56 bg-white border-r border-slate-100 flex flex-col shrink-0 shadow-sm">
        {/* Logo */}
        <div className="px-5 py-5 border-b border-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-gradient-to-br from-cyan-400 to-blue-600 rounded-xl flex items-center justify-center shadow-md shadow-blue-200">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg>
            </div>
            <div>
              <p className="text-sm font-black text-slate-900 tracking-tight">chepi</p>
              <p className="text-[10px] text-cyan-500 font-semibold uppercase tracking-widest">link hub</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-3 flex flex-col gap-0.5 overflow-y-auto">
          {NAV.map(item => (
            <button key={item.id} onClick={() => setPage(item.id)}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all text-left
                ${page === item.id
                  ? "bg-blue-600 text-white shadow-sm shadow-blue-200"
                  : "text-slate-600 hover:bg-cyan-50 hover:text-blue-800"}`}>
              <span className={page === item.id ? "text-white" : "text-slate-400"}>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        {/* Footer */}
        <div className="px-3 py-3 border-t border-slate-50">
          <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-slate-50">
            <div className="w-6 h-6 bg-gradient-to-br from-fuchsia-400 to-blue-500 rounded-lg flex items-center justify-center">
              <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-700">Admin</p>
              <p className="text-[10px] text-slate-400">Administrador</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        <div className="max-w-5xl mx-auto px-8 py-8"><Page /></div>
      </main>
    </div>
  );
}
