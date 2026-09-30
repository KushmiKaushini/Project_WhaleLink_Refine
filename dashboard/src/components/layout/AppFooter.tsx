export default function AppFooter() {
  return (
    <footer className="h-11 flex-shrink-0 border-t border-ocean-600 bg-ocean-900 px-6 flex items-center justify-between text-xs text-slate-400">
      <div>
        <span>Horizon Campus, Faculty of Information Technology</span>
        <span className="mx-2 text-ocean-500">|</span>
        <span className="text-slate-300">BSc (Hons.) in IT · Module IT41028</span>
      </div>
      <div className="flex items-center gap-4">
        <span>Researchers: H M C M Bandara &amp; K K K Ekanayake</span>
        <span className="text-ocean-500">|</span>
        <span className="text-cyan-400">Supervisor: Shirmila Siriweera</span>
      </div>
    </footer>
  )
}
