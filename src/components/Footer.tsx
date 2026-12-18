export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 text-sm text-ink/70 md:grid-cols-4">
        <div>
          <p className="font-display text-lg font-semibold text-primary">GharSewa</p>
          <p className="mt-2">Room finder for the Kathmandu Valley.</p>
        </div>
        <div>
          <p className="mb-2 font-medium text-ink">Company</p>
          <ul className="space-y-1">
            <li>About</li>
            <li>Contact</li>
            <li>FAQ</li>
          </ul>
        </div>
        <div>
          <p className="mb-2 font-medium text-ink">Legal</p>
          <ul className="space-y-1">
            <li>Privacy Policy</li>
            <li>Terms of Service</li>
          </ul>
        </div>
        <div>
          <p className="mb-2 font-medium text-ink">Areas covered</p>
          <p>Kathmandu · Lalitpur · Bhaktapur · Kirtipur · and more</p>
        </div>
      </div>
      <p className="border-t border-slate-100 py-4 text-center text-xs text-ink/50">
        © {new Date().getFullYear()} GharSewa. All rights reserved.
      </p>
    </footer>
  );
}
