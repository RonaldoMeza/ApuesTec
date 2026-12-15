import { AuthScreen } from "@/features/auth/components/AuthScreen";
import { RegisterForm } from "@/features/auth/components/RegisterForm";

export default function RegisterPage() {
  return (
    <AuthScreen title="Crear cuenta" footer={{ text: "¿Ya tienes cuenta?", href: "/login", link: "Inicia sesión" }}>
      <RegisterForm />
    </AuthScreen>
  );
}
