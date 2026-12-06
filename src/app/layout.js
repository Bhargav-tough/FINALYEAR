import "./globals.css";
import { AuthProvider } from "../context/AuthContext";

export const metadata = {
  title: "BankGuard – Fraud Detection",
  description: "AI-powered real-time banking fraud detection simulator",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
