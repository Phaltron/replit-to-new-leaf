import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { ErrorBoundary } from "@/components/error-boundary";
import Dashboard from "@/components/dashboard";

export const Route = createFileRoute("/btc")({
  head: () => ({
    meta: [
      { title: "BTC — Live Bitcoin up/down tracker" },
      { name: "description", content: "Live BTC with time-aware probabilities, fee-adjusted entry EV and hold versus cash-out estimates. Not financial advice." },
      { property: "og:title", content: "BTC — Live Bitcoin up/down tracker" },
      { property: "og:description", content: "Live BTC with time-aware probabilities, fee-adjusted entry EV and hold versus cash-out estimates. Not financial advice." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Btc,
});

// Reads saved fields from browser storage on first render, so it renders client-only.
function Btc() {
  return (
    <ClientOnly fallback={<div className="min-h-[100dvh]" />}>
      <ErrorBoundary>
        <Dashboard assetKey="BTC" />
      </ErrorBoundary>
    </ClientOnly>
  );
}
