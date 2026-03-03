export default function DashboardPage(): JSX.Element {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
      <p className="mt-2 text-gray-600">Manage your DSAR requests here.</p>
      <div className="mt-6 grid grid-cols-3 gap-4">
        {(['Access Requests', 'Export Requests', 'Delete Requests'] as const).map((label) => (
          <div key={label} className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
            <div className="text-sm font-medium text-gray-500">{label}</div>
            <div className="mt-1 text-3xl font-bold text-gray-900">0</div>
          </div>
        ))}
      </div>
    </div>
  );
}
