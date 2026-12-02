import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { ErrorBoundary } from "@/components/error-boundary";
import Dashboard from "@/components/dashboard";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ETH Pulse — Live Ethereum price tracker" },
      { name: "description", content: "Live ETH with time-aware probabilities, fee-adjusted entry EV and hold versus cash-out estimates. Not financial advice." },
      { property: "og:title", content: "ETH Pulse — Live Ethereum price tracker" },
      { property: "og:description", content: "Live ETH with time-aware probabilities, fee-adjusted entry EV and hold versus cash-out estimates. Not financial advice." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

// Dashboard reads saved fields from browser storage on first render, so it renders client-only.
function Index() {
  return (
    <ClientOnly fallback={<div className="min-h-[100dvh]" />}>
      <ErrorBoundary>
        <Dashboard />
      </ErrorBoundary>
    </ClientOnly>
  );
}
