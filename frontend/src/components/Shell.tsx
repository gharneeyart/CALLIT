import { useState, type ReactNode } from "react";
import { useWallet } from "../hooks/useWallet";
import { isContractConfigured, HASHKEY_TESTNET } from "../lib/constants";
import { appKit } from "../lib/wallet";

export type ShellPage = "feed" | "leaderboard" | "my-stakes";

const PAGES: { id: ShellPage; label: string }[] = [
  { id: "feed", label: "Markets" },
  { id: "leaderboard", label: "Leaderboard" },
  { id: "my-stakes", label: "Portfolio" },
];

interface ShellProps {
  children: ReactNode;
  activePage: ShellPage;
  onPageChange: (page: ShellPage) => void;
  onCreateClick: () => void;
}

export function Shell({
  children,
  activePage,
  onPageChange,
  onCreateClick,
}: ShellProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { shortAddress, isConnected, chainId } = useWallet();
  const wrongNetwork = isConnected && chainId !== HASHKEY_TESTNET.id;

  const go = (p: ShellPage) => {
    onPageChange(p);
    setMenuOpen(false);
  };

  const openAccount = async () => {
    try {
      await appKit.ready();
      await appKit.open({ view: "Account" });
    } catch {
      /* ignore */
    }
  };

  const disconnect = async () => {
    try {
      await appKit.ready();
      await appKit.disconnect("eip155");
    } catch {
      /* ignore */
    }
  };

  const NavLinks = ({ mobile = false }: { mobile?: boolean }) => (
    <nav
      className={mobile ? "flex flex-col gap-1 p-4" : "mt-8 flex flex-col gap-1"}
      aria-label="Main"
    >
      {PAGES.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          data-active={activePage === id ? "true" : "false"}
          className="ui-nav-link"
          onClick={() => go(id)}
        >
          {label}
        </button>
      ))}
    </nav>
  );

  return (
    <div className="ui-shell">
      {/* Desktop sidebar */}
      <aside className="ui-sidebar hidden lg:flex">
        <div>
          <div className="ui-sidebar-brand">CallIt</div>
          <p className="ui-sidebar-tagline">On-chain markets · HashKey testnet</p>
        </div>
        <NavLinks />
        <div className="mt-auto pt-8 space-y-3">
          <button
            type="button"
            className="ui-btn-primary w-full"
            disabled={!isContractConfigured()}
            onClick={() => onCreateClick()}
          >
            New market
          </button>
        </div>
      </aside>

      {/* Mobile drawer */}
      {menuOpen && (
        <button
          type="button"
          className="fixed inset-0 z-[80] bg-black/70 lg:hidden"
          aria-label="Close menu"
          onClick={() => setMenuOpen(false)}
        />
      )}
      <div
        className={`fixed inset-y-0 left-0 z-[90] w-[min(280px,88vw)] flex flex-col bg-[#18181b] border-r border-[color:var(--color-ui-border)] transition-transform duration-200 lg:hidden ${
          menuOpen ? "translate-x-0" : "-translate-x-full pointer-events-none"
        }`}
        aria-hidden={!menuOpen}
      >
        <div className="p-5 border-b border-[color:var(--color-ui-border)]">
          <div className="ui-sidebar-brand">CallIt</div>
        </div>
        <NavLinks mobile />
        <div className="mt-auto p-4 border-t border-[color:var(--color-ui-border)]">
          <button
            type="button"
            className="ui-btn-primary w-full"
            disabled={!isContractConfigured()}
            onClick={() => {
              onCreateClick();
              setMenuOpen(false);
            }}
          >
            New market
          </button>
        </div>
      </div>

      <div className="ui-main">
        <header className="ui-topbar justify-between">
          <div className="flex items-center gap-3 lg:hidden">
            <button
              type="button"
              className="p-2 -ml-2 rounded-lg text-[color:var(--color-ui-muted)] hover:bg-white/5"
              aria-label="Menu"
              onClick={() => setMenuOpen(true)}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </button>
            <span className="font-serif-display text-lg font-semibold text-[color:var(--color-ui-primary)]">
              CallIt
            </span>
          </div>

          <div className="hidden lg:flex flex-1" />

          <div className="flex items-center gap-2">
            {wrongNetwork && (
              <span className="text-[10px] font-medium text-red-300 px-2 py-1 rounded-md bg-red-950/50 border border-red-900/40 hidden sm:inline">
                Wrong network
              </span>
            )}
            {isConnected ? (
              <div className="flex rounded-lg border border-[color:var(--color-ui-border)] overflow-hidden bg-[color:var(--color-ui-surface)]">
                <button
                  type="button"
                  onClick={openAccount}
                  className="font-data px-3 py-2 text-[color:var(--color-ui-text)] hover:bg-white/5 max-w-[140px] truncate"
                >
                  {shortAddress}
                </button>
                <button
                  type="button"
                  onClick={disconnect}
                  className="px-2.5 py-2 text-[10px] font-semibold uppercase tracking-[0.08em] text-[color:var(--color-ui-faint)] hover:text-[color:var(--color-ui-text)] border-l border-[color:var(--color-ui-border)]"
                >
                  Exit
                </button>
              </div>
            ) : (
              <appkit-button size="sm" />
            )}
          </div>
        </header>

        <div className="ui-content">{children}</div>
      </div>
    </div>
  );
}
