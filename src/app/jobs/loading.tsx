export default function JobsLoading() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="skeleton h-10 w-64" />
      <div className="skeleton h-40 w-full" />
      <div className="space-y-3">{Array.from({ length: 8 }).map((_, i) => <div key={i} className="skeleton h-24 w-full" />)}</div>
    </div>
  );
}
