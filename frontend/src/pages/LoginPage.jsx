import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import Alert from "../components/Alert";
import Button from "../components/Button";
import FormField from "../components/FormField";
import { useAuth } from "../hooks/useAuth";
import { getErrorMessage, getValidationErrors } from "../api/errors";
import { validateEmail, validateForm, validatePassword } from "../utils/validators";

const rules = {
  email: validateEmail,
  password: (value) => validatePassword(value, { min: 1 }),
};

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname ?? "/";

  const [values, setValues] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((v) => ({ ...v, [name]: value }));
    if (touched[name]) {
      setErrors((e) => ({ ...e, [name]: rules[name](value) }));
    }
  };

  const handleBlur = (event) => {
    const { name, value } = event.target;
    setTouched((t) => ({ ...t, [name]: true }));
    setErrors((e) => ({ ...e, [name]: rules[name](value) }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError("");

    const validation = validateForm(values, rules);
    setErrors(validation);
    setTouched({ email: true, password: true });
    if (Object.keys(validation).length > 0) return;

    setSubmitting(true);
    try {
      await login({ email: values.email.trim(), password: values.password });
      navigate(from, { replace: true });
    } catch (err) {
      const serverErrors = getValidationErrors(err);
      if (Object.keys(serverErrors).length) setErrors((e) => ({ ...e, ...serverErrors }));
      setSubmitError(getErrorMessage(err, "Connexion impossible. Veuillez réessayer."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Connexion"
      subtitle="Accédez à vos résumés et continuez à gagner du temps."
      footer={
        <>
          Pas encore de compte ?{" "}
          <Link to="/register" className="font-medium text-accent hover:text-accent-hover hover:underline">
            Créer un compte
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {submitError && <Alert type="error">{submitError}</Alert>}

        <FormField
          label="Adresse e-mail"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="vous@exemple.fr"
          value={values.email}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.email}
          disabled={submitting}
        />

        <FormField
          label="Mot de passe"
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
          value={values.password}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.password}
          disabled={submitting}
        />

        <Button type="submit" size="lg" fullWidth loading={submitting} loadingLabel="Connexion en cours…">
          Se connecter
        </Button>
      </form>
    </AuthLayout>
  );
}
