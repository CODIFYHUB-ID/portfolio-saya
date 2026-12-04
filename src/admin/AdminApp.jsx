import { useCallback, useEffect, useState } from "react";
import { getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";
import { ExternalLink, FolderKanban, LayoutDashboard, LogOut, Sparkles, X } from "lucide-react";
import app, { adminFirebaseConfigured } from "./firebaseAdminApp";
import DashboardPage from "./DashboardPage";
import ProjectsPage from "./ProjectsPage";
import { btn, btnGhost, btnPrimary } from "./ui";

const auth = getAuth(app);
const DEV = import.meta.env.DEV;

const PAGES = {
  dashboard: { label: "Dashboard", icon: LayoutDashboard, Component: DashboardPage },
  projects: { label: "Project", icon: FolderKanban, Component: ProjectsPage },
};

const pageFromHash = () => (location.hash.replace("#/", "") in PAGES ? location.hash.replace("#/", "") : "dashboard");

export default function AdminApp() {
  const [user, setUser] = useState(undefined); // undefined = checking, null = signed out
  // In `npm run dev`, ?devlogin skips the login screen (handy for screenshots). Never in production builds.
  const [devMode, setDevMode] = useState(() => DEV && new URLSearchParams(location.search).has("devlogin"));
  const [denied, setDenied] = useState("");

  useEffect(() => onAuthStateChanged(auth, setUser), []);

  // Builds the auth header for API calls: Firebase ID token, or the local dev shortcut.
  const authHeaders = useCallback(async () => {
    if (devMode) return { "x-dev-admin": "1" };
    const token = await auth.currentUser?.getIdToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  }, [devMode]);

  const api = useCallback(
    async (path, opts = {}) => {
      const res = await fetch(`/api${path}`, {
        cache: "no-store", // the public list is CDN-cached; the admin always needs fresh data
        ...opts,
        headers: { "Content-Type": "application/json", ...(await authHeaders()), ...opts.headers },
      });
      if (res.status === 204) return null;
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw Object.assign(new Error(body.error || `Error ${res.status}`), { status: res.status });
      return body;
    },
    [authHeaders]
  );

  // Confirm the account really is an admin before showing the dashboard.
  // verifiedKey remembers which session passed the check, so switching accounts re-checks.
  const sessionKey = devMode ? "dev" : user?.uid || null;
  const [verifiedKey, setVerifiedKey] = useState(null);
  const verified = sessionKey !== null && verifiedKey === sessionKey;
  useEffect(() => {
    if (!sessionKey) return;
    let cancelled = false;
    api("/admin/me")
      .then(() => !cancelled && (setVerifiedKey(sessionKey), setDenied("")))
      .catch((e) => !cancelled && setDenied(e.message));
    return () => {
      cancelled = true;
    };
  }, [sessionKey, api]);

  if (user === undefined && !devMode) return <Screen><p className="text-zinc-500 p-10">Memuat…</p></Screen>;

  if (!verified) {
    return (
      <Screen>
        <div className="max-w-sm mx-auto mt-28 bg-[#18181b] border border-[#26262b] rounded-2xl p-8 text-center space-y-4">
          <Logo />
          <p className="text-zinc-400 text-sm">Masuk dengan akun Google yang terdaftar sebagai admin.</p>
          {!adminFirebaseConfigured && (
            <p className="text-amber-300 text-xs">VITE_FIREBASE_API_KEY / VITE_FIREBASE_APP_ID belum diisi, login Google belum bisa dipakai.</p>
          )}
          {denied && <p className="text-red-400 text-sm">{denied}</p>}
          {user ? (
            <button className={`${btnGhost} w-full`} onClick={() => signOut(auth)}>
              <LogOut size={16} /> Ganti akun ({user.email})
            </button>
          ) : (
            <button
              className={`${btnPrimary} w-full`}
              onClick={() => signInWithPopup(auth, new GoogleAuthProvider()).catch((e) => setDenied(e.message))}
            >
              Login dengan Google
            </button>
          )}
          {DEV && !devMode && (
            <button className={`${btn} w-full border border-dashed border-zinc-700 text-zinc-400`} onClick={() => setDevMode(true)}>
              Login dev (lokal saja)
            </button>
          )}
        </div>
      </Screen>
    );
  }

  return (
    <Shell
      api={api}
      authHeaders={authHeaders}
      account={devMode ? { email: "dev@localhost" } : { email: user.email, photo: user.photoURL }}
      onLogout={() => (devMode ? setDevMode(false) : signOut(auth))}
    />
  );
}

function Screen({ children }) {
  return <div className="min-h-screen bg-[#0e0e10] text-white font-sans">{children}</div>;
}

function Logo() {
  return (
    <p className="flex items-center justify-center gap-2 text-xl font-semibold text-white">
      <Sparkles size={20} className="text-[#338ced]" /> Rendy Admin
    </p>
  );
}

function Shell({ api, authHeaders, account, onLogout }) {
  const [page, setPage] = useState(pageFromHash);
  const [navOpen, setNavOpen] = useState(false);
  const [tipOpen, setTipOpen] = useState(true);

  useEffect(() => {
    const onHash = () => setPage(pageFromHash());
    window.addEventListener("hashchange", onHash);
    window.addEventListener("popstate", onHash);
    return () => {
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("popstate", onHash);
    };
  }, []);

  const go = (key) => {
    window.history.pushState(null, "", `#/${key}`);
    setPage(key);
    setNavOpen(false);
  };
  const { Component } = PAGES[page];

  const navItem = (active) =>
    `w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-[15px] transition-colors border ${
      active ? "bg-[#232327] border-[#34343a] text-white shadow-sm" : "border-transparent text-zinc-400 hover:text-white hover:bg-[#1c1c20]"
    }`;

  return (
    <Screen>
      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside
          className={`fixed lg:sticky top-0 z-40 h-screen w-72 shrink-0 bg-[#141416] border-r border-[#232327] flex flex-col p-5 transition-transform lg:translate-x-0 ${
            navOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between pb-5 border-b border-[#232327]">
            <Logo />
            {account.photo ? (
              <img src={account.photo} alt="" className="w-9 h-9 rounded-full border border-[#34343a]" referrerPolicy="no-referrer" />
            ) : (
              <span className="grid place-items-center w-9 h-9 rounded-full bg-[#26262b] text-sm">R</span>
            )}
          </div>

          <nav className="py-5 space-y-1 border-b border-[#232327]">
            {Object.entries(PAGES).map(([key, item]) => (
              <button key={key} className={navItem(page === key)} onClick={() => go(key)} aria-current={page === key ? "page" : undefined}>
                <item.icon size={19} /> {item.label}
              </button>
            ))}
          </nav>

          <nav className="py-5 space-y-1">
            <a href="/" target="_blank" rel="noreferrer" className={navItem(false)}>
              <ExternalLink size={19} /> Lihat situs
            </a>
            <button className={navItem(false)} onClick={onLogout}>
              <LogOut size={19} /> Keluar
            </button>
          </nav>

          {tipOpen && (
            <div className="mt-auto relative bg-[#1c1c20] border border-[#2c2c31] rounded-2xl p-5 space-y-3">
              <button className="absolute top-3 right-3 text-zinc-500 hover:text-white" onClick={() => setTipOpen(false)} aria-label="Tutup">
                <X size={16} />
              </button>
              <p className="font-semibold text-white">Portfolio kamu live</p>
              <p className="text-sm text-zinc-400 leading-relaxed">Perubahan project tampil di situs dalam ±1 menit setelah disimpan.</p>
              <a href="/" target="_blank" rel="noreferrer" className={`${btnGhost} w-full`}>
                Buka situs
              </a>
            </div>
          )}
          <p className="pt-4 text-xs text-zinc-600 truncate">{account.email}</p>
        </aside>

        {navOpen && <div className="fixed inset-0 z-30 bg-black/60 lg:hidden" onClick={() => setNavOpen(false)} />}

        {/* Content */}
        <main className="flex-1 min-w-0 p-5 md:p-10">
          <button className={`${btnGhost} lg:hidden mb-6`} onClick={() => setNavOpen(true)}>
            Menu
          </button>
          <Component api={api} authHeaders={authHeaders} />
        </main>
      </div>
    </Screen>
  );
}
