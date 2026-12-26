export const metadata = { title: "Tes PAP Gemini" };
export default function Layout({ children }) {
  return (
    <html lang="id">
      <body style={{ fontFamily: "system-ui, sans-serif", maxWidth: 640, margin: "0 auto", padding: 16, colorScheme: "light dark" }}>
        {children}
      </body>
    </html>
  );
}
