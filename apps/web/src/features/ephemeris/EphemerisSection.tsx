import { useId, type ReactNode } from 'react';

type Props = { title: string; children: ReactNode };

export function EphemerisSection({ title, children }: Props) {
  const id = useId();
  return (
    <section className="ephemeris-block" aria-labelledby={id}>
      <h3 id={id}>{title}</h3>
      {children}
    </section>
  );
}

export function EphemerisFacts({ children }: { children: ReactNode }) {
  return <dl className="ephemeris-facts">{children}</dl>;
}

export function EphemerisFact({ label, value }: { label: string; value: string }) {
  return (
    <div className="ephemeris-fact">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
