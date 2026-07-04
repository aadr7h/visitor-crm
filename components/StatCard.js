export default function StatCard({ label, value, accent = "brand" }) {
  const accentMap = {
    brand: "text-brand-600 dark:text-brand-500 bg-brand-50 dark:bg-brand-500/10",
    green: "text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-500/10",
    amber: "text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10",
    purple: "text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-500/10",
  };

  return (
    <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 shadow-sm">
      <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{label}</p>
      <div className="mt-2 flex items-center justify-between">
        <span className="text-3xl font-bold text-gray-900 dark:text-white">{value}</span>
        <span className={`h-10 w-10 rounded-full flex items-center justify-center ${accentMap[accent]}`}>
          ●
        </span>
      </div>
    </div>
  );
}
