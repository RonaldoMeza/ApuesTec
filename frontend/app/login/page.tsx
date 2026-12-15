import { AuthScreen } from "@/features/auth/components/AuthScreen";
import { LoginForm } from "@/features/auth/components/LoginForm";

export default function LoginPage() {
  return (
    <AuthScreen title="Iniciar sesión" footer={{ text: "¿No tienes cuenta?", href: "/register", link: "Regístrate" }}>
      <LoginForm />
    </AuthScreen>
  );
}
