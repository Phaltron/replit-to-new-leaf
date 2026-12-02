// Semantic color/font tokens live in styles/theme.css; motion in styles/motion.css.
export const theme = {
  glow: 'radial-gradient(60% 100% at 20% 0%, hsl(38 96% 58% / 0.10), transparent 70%), radial-gradient(50% 80% at 90% 0%, hsl(172 62% 48% / 0.08), transparent 70%)',
  status: {
    live: { text: 'text-accent' },
    connecting: { text: 'text-primary' },
    error: { text: 'text-destructive' },
  },
  graph: { live: 'hsl(var(--primary))', stale: 'hsl(var(--muted-foreground))' },
  fontsUrl: 'https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;700&display=swap',
};
