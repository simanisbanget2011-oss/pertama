import "./globals.css";
export const metadata = { title: "Deployer", description: "Deploy ke Vercel dengan mudah" };
export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>
        <div className="blob b1" /><div className="blob b2" /><div className="blob b3" />
        {children}
      </body>
    </html>
  );
}
