import { useState } from "react";
import { Toaster } from "react-hot-toast";
import { Shell } from "./components/Shell";
import { FeedPage } from "./pages/FeedPage";
import { LeaderboardPage } from "./pages/LeaderboardPage";
import { MyStakesPage } from "./pages/MyStakesPage";
import { CreateModal } from "./components/CreateModal";
import { usePredictions } from "./hooks/usePredictions";

type Page = "feed" | "leaderboard" | "my-stakes";

export default function App() {
  const [page, setPage] = useState<Page>("feed");
  const [showCreate, setShowCreate] = useState(false);
  usePredictions(0);

  return (
    <>
      <Shell
        activePage={page}
        onPageChange={setPage}
        onCreateClick={() => setShowCreate(true)}
      >
        {page === "feed" && (
          <FeedPage onOpenCreate={() => setShowCreate(true)} />
        )}
        {page === "leaderboard" && <LeaderboardPage />}
        {page === "my-stakes" && <MyStakesPage />}
      </Shell>

      {showCreate && (
        <CreateModal
          onClose={() => setShowCreate(false)}
          onSuccess={() => {
            setShowCreate(false);
            setPage("feed");
          }}
        />
      )}

      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: "#1e2127",
            color: "#f4f4f5",
            border: "1px solid rgba(255,255,255,0.08)",
            fontFamily: '"Inter", sans-serif',
            fontSize: "13px",
            borderRadius: "10px",
            boxShadow: "0 24px 48px rgba(0,0,0,0.4)",
          },
          success: { iconTheme: { primary: "#5af0b3", secondary: "#1e2127" } },
          error: { iconTheme: { primary: "#f87171", secondary: "#1e2127" } },
        }}
      />
    </>
  );
}
