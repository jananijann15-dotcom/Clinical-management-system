import React from 'react'

export default function Card({ children, className = '', as: Component = 'div', ...props }) {
  return (
    <Component
      className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 ${className}`}
      {...props}
    >
      {children}
    </Component>
  )
}

export function CardHeader({ children, className = '', as: Component = 'div', ...props }) {
  return (
    <Component className={`flex items-center justify-between ${className}`} {...props}>
      {children}
    </Component>
  )
}

export function CardTitle({ children, className = '' }) {
  return <h3 className={`text-lg font-semibold text-slate-900 dark:text-slate-100 ${className}`}>{children}</h3>
}

export function CardDescription({ children, className = '' }) {
  return <p className={`text-sm text-slate-500 dark:text-slate-400 ${className}`}>{children}</p>
}

export function CardContent({ children, className = '' }) {
  return <div className={`mt-4 ${className}`}>{children}</div>
}
