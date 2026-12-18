export default function DashboardFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-ink/50 sm:flex-row">
        <p>© {new Date().getFullYear()} GharSewa</p>
        <div className="flex gap-4">
          <a href="/" className="hover:text-ink">Back to site</a>
          <a href="/search" className="hover:text-ink">Browse rooms</a>
        </div>
      </div>
    </footer>
  );
}
