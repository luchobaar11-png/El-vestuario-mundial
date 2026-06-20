import type { Metadata, Viewport } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "El Vestuario Mundial | Prode Mundial 2026",
  description: "El prode oficial de la Segunda Fecha de la Fase de Grupos del Mundial 2026. Pronosticá resultados, elegí tu Partido Doble y competí en el ranking.",
  keywords: ["prode", "mundial 2026", "pronósticos", "fútbol", "ranking"],
  authors: [{ name: "El Vestuario" }],
  openGraph: {
    title: "El Vestuario Mundial 2026",
    description: "Pronosticá los resultados de la Segunda Fecha del Mundial 2026",
    type: "website",
    locale: "es_AR",
    siteName: "El Vestuario Mundial",
  },
  twitter: {
    card: "summary",
    title: "El Vestuario Mundial 2026",
    description: "El prode oficial del Mundial 2026",
  },
  icons: {
    icon: "/logo.jpg",
    apple: "/logo.jpg",
  },
  manifest: undefined,
}

export const viewport: Viewport = {
  themeColor: "#E8470A",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="min-h-screen bg-vm-black text-vm-white antialiased">
        {children}
      </body>
    </html>
  )
}
