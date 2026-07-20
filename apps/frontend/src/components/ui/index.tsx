'use client';

import React, { useState } from 'react';

// 1. BUTTON COMPONENT
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}
export function Button({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  className = '',
  disabled,
  ...props
}: ButtonProps) {
  const baseStyle =
    'inline-flex items-center justify-center font-semibold rounded-xl active:scale-[0.97] transition-premium duration-200 focus:outline-none disabled:opacity-50 disabled:pointer-events-none hover:-translate-y-[1px]';
  const variants = {
    primary:
      'bg-slate-950 hover:bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100',
    secondary:
      'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800',
    danger: 'bg-red-600 hover:bg-red-500 text-white shadow-sm',
    ghost:
      'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/55 dark:hover:text-slate-100',
  };
  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  };

  return (
    <button
      disabled={disabled || isLoading}
      className={`${baseStyle} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {isLoading && (
        <svg
          className="animate-spin -ml-1 mr-2 h-4 w-4 text-current"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
          />
        </svg>
      )}
      {children}
    </button>
  );
}

// 2. CARD COMPONENT
export function Card({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`bg-white border border-slate-200/80 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.02)] p-6 transition-premium duration-300 hover:shadow-lg hover:shadow-slate-200/40 hover:-translate-y-[1px] dark:bg-slate-950 dark:border-slate-800 dark:hover:shadow-none ${className}`}
    >
      {children}
    </div>
  );
}

// 3. TABLE COMPONENT
export function Table({ headers, rows }: { headers: string[]; rows: React.ReactNode[][] }) {
  return (
    <div className="overflow-x-auto w-full border border-slate-200 rounded-2xl bg-white dark:border-slate-800 dark:bg-slate-950">
      <table className="w-full text-xs text-left">
        <thead>
          <tr className="border-b border-slate-100 bg-slate-50/50 text-slate-400 font-semibold uppercase tracking-wider text-[10px] dark:bg-slate-900/50 dark:border-slate-800">
            {headers.map((h, i) => (
              <th key={i} className="px-4 py-3">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {rows.map((row, ri) => (
            <tr
              key={ri}
              className="hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors"
            >
              {row.map((cell, ci) => (
                <td key={ci} className="px-4 py-3 text-slate-700 dark:text-slate-300">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// 4. BADGE COMPONENT
export function Badge({
  children,
  variant = 'neutral',
}: {
  children: React.ReactNode;
  variant?: 'neutral' | 'success' | 'warning' | 'error';
}) {
  const styles = {
    neutral: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    success: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400',
    warning: 'bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400',
    error: 'bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-400',
  };
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${styles[variant]}`}
    >
      {children}
    </span>
  );
}

// 5. INPUT COMPONENT
export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}
export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className = '', ...props }, ref) => {
    return (
      <div className="w-full text-left">
        {label && (
          <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2 dark:text-slate-400">
            {label}
          </label>
        )}
        <input
          ref={ref}
          className={`w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-400 focus:bg-white transition-colors dark:bg-slate-900 dark:border-slate-800 dark:text-white dark:focus:border-slate-700 ${className}`}
          {...props}
        />
        {error && (
          <span className="text-[10px] text-red-600 font-semibold mt-1 block">{error}</span>
        )}
      </div>
    );
  },
);
Input.displayName = 'Input';

// 6. SELECT COMPONENT
export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: { label: string; value: string }[];
}
export function Select({ label, options, className = '', ...props }: SelectProps) {
  return (
    <div className="w-full text-left">
      {label && (
        <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2 dark:text-slate-400">
          {label}
        </label>
      )}
      <select
        className={`w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-slate-400 focus:bg-white transition-colors dark:bg-slate-900 dark:border-slate-800 dark:text-white ${className}`}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

// 7. MODAL COMPONENT
export function Modal({
  isOpen,
  onClose,
  title,
  children,
}: {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div onClick={onClose} className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm" />
      <div className="bg-white border border-slate-200 rounded-2xl shadow-2xl p-6 w-full max-w-md relative z-10 animate-in fade-in zoom-in-95 duration-200 dark:bg-slate-950 dark:border-slate-800">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">{title}</h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 text-xs font-bold"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

// 8. DRAWER COMPONENT
export function Drawer({
  isOpen,
  onClose,
  title,
  children,
}: {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`fixed inset-0 z-50 transition-opacity ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
    >
      <div onClick={onClose} className="absolute inset-0 bg-slate-900/20 backdrop-blur-sm" />
      <div
        className={`absolute top-0 bottom-0 right-0 w-80 bg-white border-l border-slate-200 p-6 shadow-2xl transition-transform duration-300 dark:bg-slate-950 dark:border-slate-800 ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">{title}</h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 text-xs font-bold"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

// 9. TABS COMPONENT
export function Tabs({
  tabs,
  activeTab,
  onChange,
}: {
  tabs: { id: string; label: string }[];
  activeTab: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/50 w-fit dark:bg-slate-900 dark:border-slate-800">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
            activeTab === tab.id
              ? 'bg-white text-slate-800 shadow-sm dark:bg-slate-850 dark:text-white'
              : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300'
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

// 10. ALERT COMPONENT
export function Alert({
  variant = 'warning',
  children,
}: {
  variant?: 'success' | 'warning' | 'error';
  children: React.ReactNode;
}) {
  const styles = {
    success:
      'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/10 dark:border-emerald-900/50 dark:text-emerald-400',
    warning:
      'bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-950/10 dark:border-amber-900/50 dark:text-amber-400',
    error:
      'bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-950/10 dark:border-rose-900/50 dark:text-rose-400',
  };
  return (
    <div className={`p-4 border rounded-xl text-xs text-left ${styles[variant]}`}>{children}</div>
  );
}

// 11. TOAST COMPONENT
export function Toast({
  message,
  visible,
  onClose,
}: {
  message: string;
  visible: boolean;
  onClose: () => void;
}) {
  if (!visible) return null;
  return (
    <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-2xl text-xs flex items-center gap-3 animate-in fade-in slide-in-from-bottom-2 duration-300 dark:bg-white dark:text-slate-900">
      <span>{message}</span>
      <button
        onClick={onClose}
        className="text-slate-400 hover:text-white font-bold dark:text-slate-500 dark:hover:text-slate-800"
      >
        ✕
      </button>
    </div>
  );
}

// 12. DATE PICKER
export function DatePicker({
  label,
  value,
  onChange,
}: {
  label?: string;
  value: string;
  onChange: (val: string) => void;
}) {
  return (
    <div className="text-left w-full">
      {label && (
        <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2 dark:text-slate-400">
          {label}
        </label>
      )}
      <input
        type="date"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-slate-55 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-slate-400 focus:bg-white transition-colors dark:bg-slate-900 dark:border-slate-800 dark:text-white"
      />
    </div>
  );
}

// 13. TOOLTIP COMPONENT
export function Tooltip({ content, children }: { content: string; children: React.ReactNode }) {
  const [visible, setVisible] = useState(false);
  return (
    <div
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      className="relative inline-block"
    >
      {children}
      {visible && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2.5 py-1.5 bg-slate-900 text-white text-[10px] font-bold rounded-lg shadow-lg whitespace-nowrap z-50 animate-in fade-in zoom-in-95 duration-150 dark:bg-white dark:text-slate-900">
          {content}
        </div>
      )}
    </div>
  );
}

// 14. ACCORDION COMPONENT
export function Accordion({ title, children }: { title: string; children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="border border-slate-200 rounded-xl overflow-hidden bg-white dark:border-slate-800 dark:bg-slate-950">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-5 py-4 flex items-center justify-between text-xs font-bold text-slate-800 bg-white hover:bg-slate-50/50 transition-colors text-left dark:text-white dark:bg-slate-950 dark:hover:bg-slate-900/30"
      >
        <span>{title}</span>
        <span>{isOpen ? '▲' : '▼'}</span>
      </button>
      <div
        className={`transition-all overflow-hidden ${isOpen ? 'max-h-60 p-5 border-t border-slate-100 dark:border-slate-800' : 'max-h-0'}`}
      >
        <div className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed text-left">
          {children}
        </div>
      </div>
    </div>
  );
}

// 15. EMPTY STATE COMPONENT
export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-6 bg-white border border-slate-200/85 rounded-2xl text-center dark:bg-slate-950 dark:border-slate-800">
      <div className="w-16 h-16 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 text-2xl mb-4 select-none dark:bg-slate-900 dark:border-slate-800 animate-float">
        📂
      </div>
      <h3 className="text-sm font-bold text-slate-900 dark:text-white">{title}</h3>
      <p className="text-xs text-slate-500 max-w-xs mt-1 leading-relaxed dark:text-slate-400">
        {description}
      </p>
    </div>
  );
}

// 16. SKELETON LOADER
export function SkeletonLoader() {
  return (
    <div className="bg-white border border-slate-200/80 p-6 rounded-2xl shadow-sm space-y-4 dark:bg-slate-950 dark:border-slate-800">
      <div className="flex justify-between items-center">
        <div className="h-4 w-28 rounded-md animate-shimmer" />
        <div className="h-6 w-12 bg-slate-100 rounded-full dark:bg-slate-900" />
      </div>
      <div className="h-8 w-20 rounded-md animate-shimmer" />
      <div className="h-3 w-full rounded-md animate-shimmer" />
      <div className="h-3 w-2/3 rounded-md animate-shimmer" />
    </div>
  );
}

// 17. FILE UPLOAD COMPONENT
export function FileUpload({ onFileSelect }: { onFileSelect: (file: File) => void }) {
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
  };
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onFileSelect(e.dataTransfer.files[0]);
    }
  };
  return (
    <div
      onDragOver={handleDrag}
      onDrop={handleDrop}
      className="border-2 border-dashed border-slate-200 rounded-2xl p-8 text-center bg-slate-50/50 hover:bg-slate-50 hover:border-slate-300 transition-all cursor-pointer dark:bg-slate-900/10 dark:border-slate-800 dark:hover:border-slate-700"
    >
      <span className="text-2xl block mb-2">📤</span>
      <span className="text-xs font-semibold text-slate-800 block dark:text-white">
        Drag & drop files here
      </span>
      <span className="text-[10px] text-slate-400 font-medium block mt-1">
        Supports PDF, XLSX, and CSV logs up to 10MB
      </span>
    </div>
  );
}
