import type { ReactNode } from 'react';

/** Centered card layout shared by the login and register pages. */
export default function AuthCard(props: { title: string; subtitle: string; children: ReactNode; footer: ReactNode }) {
  return (
    <div className="flex min-h-[80vh] items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl ring-1 ring-slate-200">
        <h1 className="text-2xl font-bold text-slate-900">{props.title}</h1>
        <p className="mt-1 mb-6 text-slate-500">{props.subtitle}</p>
        {props.children}
        <p className="mt-6 text-center text-sm text-slate-500">{props.footer}</p>
      </div>
    </div>
  );
}