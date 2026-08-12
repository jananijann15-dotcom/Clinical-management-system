import React from 'react'

export default function Input({ label, error, required, className = '', id, ...props }) {
  return (
    <label className={`block text-sm ${className}`} htmlFor={id}>
      {label && (
        <span className="mb-1 block text-slate-600 dark:text-slate-300">
          {label}
          {required && <span className="ml-1 text-red-500">*</span>}
        </span>
      )}
      <input
        id={id}
        className={`w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 ${
          error ? 'border-red-400 focus:border-red-500' : ''
        }`}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </label>
  )
}
