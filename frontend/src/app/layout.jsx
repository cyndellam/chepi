import "./globals.css";

export const metadata = {
  title: "chepi — link hub",
  description: "Organizador personal de links, proyectos y submódulos",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
