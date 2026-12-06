import "./globals.css";
export const metadata = { title: "Deployer", description: "Deploy ke Vercel dengan mudah" };
export const viewport = { themeColor: "#000000" };
export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Instrument+Sans:wght@400;500;600&display=swap" rel="stylesheet" />
      </head>
      <body>
        <div className="bg" /><div className="scrim" />
        {children}
      </body>
    </html>
  );
}
