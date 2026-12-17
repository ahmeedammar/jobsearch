export default function DashboardLoading() {
  return (
    <div className="space-y-6">
      <div className="skeleton h-10 w-64" />
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-32" />)}</div>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="skeleton h-80 lg:col-span-2" /><div className="skeleton h-80" />
      </div>
    </div>
  );
}
