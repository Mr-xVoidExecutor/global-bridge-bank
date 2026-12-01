export function SiteFooter() {
  return (
    <footer className="mt-10 py-8 text-sm" style={{ background: "var(--pr2)", color: "#C8DCDD" }}>
      <div className="mx-auto max-w-6xl px-4">
        <p className="font-semibold text-white">Global Bridge International Trust Bank Limited</p>
        <p className="mt-1">This is a fictional demo project, not a licensed bank. Taking or sending real money without a license is illegal.</p>
        <p className="mt-2">&copy; {new Date().getFullYear()} Global Bridge Bank &middot; Helpline 16000 &middot; support@example.com</p>
      </div>
    </footer>
  );
}
