export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}): JSX.Element {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <nav className="w-64 border-r border-gray-200 bg-white p-4">
        <div className="mb-6 text-lg font-bold text-gray-900">
          Rights<span className="text-green-600">Kit</span>
        </div>
        <ul className="space-y-1 text-sm">
          {['Requests', 'Settings', 'API Keys', 'Billing'].map((item) => (
            <li key={item}>
              <a
                href="#"
                className="block rounded-md px-3 py-2 text-gray-700 hover:bg-gray-100 hover:text-gray-900"
              >
                {item}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <main className="flex-1">{children}</main>
    </div>
  );
}
