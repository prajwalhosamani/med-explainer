import "./globals.css";

export const metadata = {
  title: "Medical Document Explainer",
  description: "Understand your health documents in plain English",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}