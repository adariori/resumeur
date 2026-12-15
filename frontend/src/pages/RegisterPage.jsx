import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import Alert from "../components/Alert";
import Button from "../components/Button";
import FormField from "../components/FormField";
import { useAuth } from "../hooks/useAuth";
import { getErrorMessage, getValidationErrors } from "../api/errors";
import { validateEmail, validateForm, validatePassword, validateRequired } from "../utils/validators";

const rules = {
  name: (value) => validateRequired(value, "Le nom"),
  email: validateEmail,
  password: (value) => validatePassword(value, { min: 8 }),
  password_confirmation: (value) => (value ? "" : "Veuillez confirmer le mot de passe."),
};

const EMPTY = { name: "", email: "", password: "", password_confirmation: "" };

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Règles dépendantes des autres champs (confirmation)
  const validateField = (name, nextValues) => {
    if (name === "password_confirmation") {
      if (!nextValues.password_confirmation) return "Veuillez confirmer le mot de passe.";
      if (nextValues.password_confirmation !== nextValues.password) return "Les mots de passe ne correspondent pas.";
      return "";
    }
    return rules[name](nextValues[name]);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    const next = { ...values, [name]: value };
    setValues(next);
    if (touched[name]) setErrors((e) => ({ ...e, [name]: validateField(name, next) }));
    if (name === "password" && touched.password_confirmation) {
      setErrors((e) => ({ ...e, password_confirmation: validateField("password_confirmation", next) }));
    }
  };

  const handleBlur = (event) => {
    const { name } = event.target;
    setTouched((t) => ({ ...t, [name]: true }));
    setErrors((e) => ({ ...e, [name]: validateField(name, values) }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError("");

    const validation = Object.fromEntries(
      Object.keys(rules).map((name) => [name, validateField(name, values)]).filter(([, msg]) => msg)
    );
    setErrors(validation);
    setTouched(Object.fromEntries(Object.keys(rules).map((k) => [k, true])));
    if (Object.keys(validation).length > 0) return;

    setSubmitting(true);
    try {
      await register({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
        password_confirmation: values.password_confirmation,
      });
      navigate("/", { replace: true });
    } catch (err) {
      const serverErrors = getValidationErrors(err);
      if (Object.keys(serverErrors).length) setErrors((e) => ({ ...e, ...serverErrors }));
      setSubmitError(getErrorMessage(err, "Inscription impossible. Veuillez réessayer."));
    } finally {
      setSubmitting(false);
    }
  };

  const common = { onChange: handleChange, onBlur: handleBlur, disabled: submitting };

  return (
    <AuthLayout
      title="Créer un compte"
      subtitle="Quelques secondes suffisent pour commencer à résumer."
      footer={
        <>
          Déjà inscrit ?{" "}
          <Link to="/login" className="font-medium text-accent hover:text-accent-hover hover:underline">
            Se connecter
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {submitError && <Alert type="error">{submitError}</Alert>}

        <FormField
          label="Nom"
          name="name"
          autoComplete="name"
          placeholder="Marie Dupont"
          value={values.name}
          error={errors.name}
          {...common}
        />

        <FormField
          label="Adresse e-mail"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="vous@exemple.fr"
          value={values.email}
          error={errors.email}
          {...common}
        />

        <FormField
          label="Mot de passe"
          name="password"
          type="password"
          autoComplete="new-password"
          placeholder="8 caractères minimum"
          value={values.password}
          error={errors.password}
          {...common}
        />

        <FormField
          label="Confirmer le mot de passe"
          name="password_confirmation"
          type="password"
          autoComplete="new-password"
          placeholder="••••••••"
          value={values.password_confirmation}
          error={errors.password_confirmation}
          {...common}
        />

        <Button type="submit" size="lg" fullWidth loading={submitting} loadingLabel="Création du compte…">
          Créer mon compte
        </Button>
      </form>
    </AuthLayout>
  );
}
