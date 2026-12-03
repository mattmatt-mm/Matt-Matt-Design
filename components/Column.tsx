/** The shared centered column, with at least 24px side gutters. */
export function Column({ children }: { children: React.ReactNode }) {
  return (
    <div className="site-column pt-15 pb-32">
      {children}
    </div>
  );
}
