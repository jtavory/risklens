import "./globals.css";
export const metadata = {
  title: "RiskLens | Enterprise risk workspace",
  description: "Enterprise risk assessment and portfolio analytics",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
