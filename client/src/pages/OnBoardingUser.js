"use client";

import { useState } from "react";
import axios from "../components/axios";
import { useNavigate } from "react-router-dom";
import CableNetLoader from "../components/Loader";

const API = "/api/onboarding";

const initialFormState = {
  email: "",
  operatingCompanyName: "",
  mongoConnectionUrl: "",
  dbUsername: "",
  dbPassword: "",
  olaMapServiceApi: "",
  cloudinaryCloudName: "",
  cloudinaryUploadPreset: "",
};

const initialVerified = { db: false, ola: false, image: false };
const initialVerifying = { db: false, ola: false, image: false };

// Section without verification
const accountSection = {
  title: "Account Details",
  subtitle: "Who this operating company will be run by",
  fields: [
    { name: "email", label: "Email", type: "email", placeholder: "user@company.com" },
    {
      name: "operatingCompanyName",
      label: "Company Name",
      type: "text",
      placeholder: "Silver Star Networks Pvt. Ltd.",
    },
  ],
};

// Verifiable modules
const modules = [
  {
    key: "db",
    title: "Database Credentials",
    subtitle: "Verify the tenant database connection",
    verifyLabel: "DB Verify",
    endpoint: `${API}/verify/db`,
    fields: [
      {
        name: "mongoConnectionUrl",
        label: "MongoDB Connection URL",
        type: "text",
        placeholder: "mongodb+srv://cluster0.xxxxx.mongodb.net",
      },
      {
        name: "dbUsername",
        label: "DB Username",
        type: "text",
        placeholder: "db_admin_user",
      },
      {
        name: "dbPassword",
        label: "DB Password",
        type: "password",
        placeholder: "Enter database password",
      },
    ],
  },
  {
    key: "ola",
    title: "Ola Maps",
    subtitle: "Verify the Ola Maps API key",
    verifyLabel: "Ola Maps Verify",
    endpoint: `${API}/verify/ola`,
    fields: [
      {
        name: "olaMapServiceApi",
        label: "Ola Map API",
        type: "text",
        placeholder: "Enter Ola Maps API Key",
      },
    ],
  },
  {
    key: "image",
    title: "Image Storage (Cloudinary)",
    subtitle: "Verify the Cloudinary cloud and upload preset",
    verifyLabel: "Image Service Verify",
    endpoint: `${API}/verify/image`,
    fields: [
      {
        name: "cloudinaryCloudName",
        label: "Cloud Name",
        type: "text",
        placeholder: "e.g. dgixdcqvh",
      },
      {
        name: "cloudinaryUploadPreset",
        label: "Upload Preset (unsigned)",
        type: "text",
        placeholder: "Enter unsigned upload preset",
      },
    ],
  },
];

const allSections = [accountSection, ...modules];

// Field-level validation rules (return an error string or undefined)
const rules = {
  email: (v) => {
    if (!v.trim()) return "Email is required";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))
      return "Enter a valid email address";
  },
  operatingCompanyName: (v) =>
    !v.trim() ? "Company name is required" : undefined,
  mongoConnectionUrl: (v) =>
    !v.trim() ? "MongoDB Connection URL is required" : undefined,
  dbUsername: (v) => (!v.trim() ? "DB Username is required" : undefined),
  dbPassword: (v) => {
    if (!v.trim()) return "DB Password is required";
    if (v.length < 6) return "Password must be at least 6 characters";
  },
  olaMapServiceApi: (v) => (!v.trim() ? "Ola Map API is required" : undefined),
  cloudinaryCloudName: (v) => {
    if (!v.trim()) return "Cloud name is required";
    if (!/^[a-zA-Z0-9_-]+$/.test(v.trim()))
      return "Only letters, numbers, - and _";
  },
  cloudinaryUploadPreset: (v) =>
    !v.trim() ? "Upload preset is required" : undefined,
};

const getApiError = (error, fallback) => {
  const data = error?.response?.data;
  if (data?.detail) return `${data.message || fallback}: ${data.detail}`;
  return data?.message || fallback;
};

const OnBoardingUser = () => {
  const [formData, setFormData] = useState(initialFormState);
  const [verified, setVerified] = useState(initialVerified);
  const [verifying, setVerifying] = useState(initialVerifying);
  const [moduleErrors, setModuleErrors] = useState({}); // per-module API / submit errors
  const [errors, setErrors] = useState({}); // per-field errors
  const [statusMessage, setStatusMessage] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();

  const anyVerifying = Object.values(verifying).some(Boolean);

  // ---------- helpers ----------
  const validateFields = (names) => {
    const result = {};
    names.forEach((name) => {
      result[name] = rules[name]?.(formData[name] ?? "");
    });
    return result; // contains undefined for valid ones, so merging also clears old errors
  };

  const hasErrors = (errs) => Object.values(errs).some(Boolean);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  // ---------- per-module verify ----------
  const handleVerify = async (mod) => {
    setStatusMessage(null);

    const fieldNames = mod.fields.map((f) => f.name);
    const fieldErrors = validateFields(fieldNames);
    setErrors((prev) => ({ ...prev, ...fieldErrors }));
    if (hasErrors(fieldErrors)) return;

    setModuleErrors((prev) => ({ ...prev, [mod.key]: undefined }));
    setVerifying((prev) => ({ ...prev, [mod.key]: true }));

    try {
      const payload = Object.fromEntries(
        fieldNames.map((name) => [name, formData[name].trim()]),
      );
      await axios.post(mod.endpoint, payload);
      setVerified((prev) => ({ ...prev, [mod.key]: true }));
    } catch (error) {
      setModuleErrors((prev) => ({
        ...prev,
        [mod.key]: getApiError(error, `${mod.verifyLabel} failed`),
      }));
    } finally {
      setVerifying((prev) => ({ ...prev, [mod.key]: false }));
    }
  };

  // Unlock a verified module (needs re-verification)
  const handleEdit = (key) => {
    setVerified((prev) => ({ ...prev, [key]: false }));
    setModuleErrors((prev) => ({ ...prev, [key]: undefined }));
    setStatusMessage(null);
  };

  // ---------- final submit ----------
  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusMessage(null);

    // 1. validate every field
    const fieldErrors = validateFields(Object.keys(initialFormState));
    setErrors(fieldErrors);

    // 2. make sure every module is verified
    const unverified = modules.filter((m) => !verified[m.key]);
    if (unverified.length > 0) {
      setModuleErrors((prev) => {
        const next = { ...prev };
        unverified.forEach((m) => {
          next[m.key] = "Please verify this section before submitting";
        });
        return next;
      });
    }

    if (hasErrors(fieldErrors) || unverified.length > 0) {
      setStatusMessage({
        type: "error",
        text:
          unverified.length > 0
            ? `Please verify: ${unverified.map((m) => m.title).join(", ")}`
            : "Please fix the highlighted fields",
      });
      return;
    }

    setSubmitting(true);
    try {
      const payload = Object.fromEntries(
        Object.entries(formData).map(([k, v]) => [k, v.trim()]),
      );

      await axios.post(API, payload);

      setStatusMessage({ type: "success", text: "User onboarded successfully!" });
      setFormData(initialFormState);
      setVerified(initialVerified);
      setModuleErrors({});
      setErrors({});
      setShowPassword(false);
    } catch (error) {
      setStatusMessage({
        type: "error",
        text: getApiError(error, "Something went wrong. Please try again."),
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setFormData(initialFormState);
    setVerified(initialVerified);
    setVerifying(initialVerifying);
    setModuleErrors({});
    setErrors({});
    setStatusMessage(null);
    setShowPassword(false);
  };

  if (submitting) return <CableNetLoader />;

  // Progress: 2 account fields filled + 3 modules verified
  const accountFilled = accountSection.fields.filter((f) => formData[f.name]?.trim()).length;
  const verifiedCount = Object.values(verified).filter(Boolean).length;
  const totalSteps = accountSection.fields.length + modules.length;
  const doneSteps = accountFilled + verifiedCount;
  const progressPct = Math.round((doneSteps / totalSteps) * 100);

  // ---------- field renderer ----------
  const renderField = (field, locked) => {
    const isPassword = field.type === "password";
    const inputType = isPassword && showPassword ? "text" : field.type;
    const hasError = Boolean(errors[field.name]);

    return (
      <div key={field.name} className="min-w-0">
        <label htmlFor={field.name} className="app-label">
          {field.label}
        </label>

        <div className="relative">
          <input
            id={field.name}
            name={field.name}
            type={inputType}
            value={formData[field.name]}
            onChange={handleChange}
            placeholder={field.placeholder}
            autoComplete={isPassword ? "new-password" : "off"}
            disabled={locked}
            aria-invalid={hasError}
            aria-describedby={hasError ? `${field.name}-error` : undefined}
            className={`app-input ${isPassword ? "pr-12" : ""} ${
              hasError ? "app-input-error" : ""
            } ${locked ? "cursor-not-allowed opacity-70" : ""}`}
          />

          {isPassword && !locked && (
            <button
              type="button"
              className="app-password-toggle absolute inset-y-0 right-0 flex items-center px-3 text-lg transition-colors"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? "🙈" : "👁️"}
            </button>
          )}
        </div>

        {hasError && (
          <p
            id={`${field.name}-error`}
            className="mt-2 flex items-center gap-1.5 text-xs font-medium text-app-danger"
          >
            <span aria-hidden="true">⚠</span>
            {errors[field.name]}
          </p>
        )}
      </div>
    );
  };

  return (
    <div className="app-page min-h-dvh w-full overflow-x-hidden px-3 py-5 font-sans sm:px-5 sm:py-7">
      <div className="app-onboarding-card mx-auto flex w-full max-w-7xl flex-col">
        {/* Header */}
        <header className="app-onboarding-header relative isolate shrink-0 overflow-hidden">
          <div
            className="app-onboarding-bg absolute inset-0 -z-20 scale-105 bg-cover bg-center"
            style={{ backgroundImage: "url('/cable-logo.png')" }}
          />
          <div className="app-onboarding-overlay absolute inset-0 -z-10" />

          <div className="relative z-10 flex flex-col gap-5 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7 lg:px-8">
            <div className="flex items-center gap-4">
              <div className="app-onboarding-icon">🚀</div>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-app-primary sm:text-2xl">
                  Onboard New User
                </h1>
                <p className="mt-1 text-sm text-app-secondary">
                  Provision a new operating company in minutes
                </p>
              </div>
            </div>

            <div className="w-full sm:max-w-56 lg:max-w-64">
              <div className="mb-2 flex items-center justify-between text-xs font-semibold text-app-secondary">
                <span>Setup Progress</span>
                <span className="font-bold text-app-accent">{progressPct}%</span>
              </div>
              <div className="app-progress-track">
                <div className="app-progress-fill" style={{ width: `${progressPct}%` }} />
              </div>
              <p className="mt-2 text-xs text-app-muted">
                {doneSteps} of {totalSteps} steps completed
              </p>
            </div>
          </div>
        </header>

        {/* Form */}
        <main className="px-4 py-6 sm:px-6 lg:px-8">
          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            {statusMessage && (
              <div
                role="status"
                className={`rounded-lg px-4 py-3 text-sm font-medium ${
                  statusMessage.type === "success" ? "app-alert-success" : "app-alert-error"
                }`}
              >
                {statusMessage.text}
              </div>
            )}

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {/* ---------- Account section (no verification) ---------- */}
              <section className="app-onboarding-section">
                <div className="app-onboarding-section-header">
                  <div className="app-section-number">01</div>
                  <div className="min-w-0">
                    <h3 className="text-base font-bold tracking-tight text-app-primary">
                      {accountSection.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-app-secondary">
                      {accountSection.subtitle}
                    </p>
                  </div>
                </div>
                <div className="app-onboarding-section-body">
                  {accountSection.fields.map((f) => renderField(f, false))}
                </div>
              </section>

              {/* ---------- Verifiable modules ---------- */}
              {modules.map((mod, index) => {
                const isVerified = verified[mod.key];
                const isVerifying = verifying[mod.key];
                const moduleError = moduleErrors[mod.key];

                return (
                  <section
                    key={mod.key}
                    className={`app-onboarding-section ${
                      isVerified ? "ring-2 ring-green-500/60" : ""
                    }`}
                  >
                    <div className="app-onboarding-section-header">
                      <div className="app-section-number">
                        {String(index + 2).padStart(2, "0")}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-base font-bold tracking-tight text-app-primary">
                            {mod.title}
                          </h3>
                          {isVerified && (
                            <span className="rounded-full bg-green-500/15 px-2 py-0.5 text-xs font-semibold text-green-600">
                              ✓ Verified
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-app-secondary">
                          {mod.subtitle}
                        </p>
                      </div>
                    </div>

                    <div className="app-onboarding-section-body">
                      {mod.fields.map((f) => renderField(f, isVerified || isVerifying))}

                      {moduleError && (
                        <p
                          role="alert"
                          className="flex items-start gap-1.5 text-xs font-medium text-app-danger"
                        >
                          <span aria-hidden="true">⚠</span>
                          {moduleError}
                        </p>
                      )}

                      {isVerified ? (
                        <button
                          type="button"
                          onClick={() => handleEdit(mod.key)}
                          disabled={submitting}
                          className="app-button-secondary w-full"
                        >
                          ✏️ Edit
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleVerify(mod)}
                          disabled={isVerifying}
                          className="app-button-primary w-full"
                        >
                          {isVerifying ? `${mod.verifyLabel}...` : mod.verifyLabel}
                        </button>
                      )}
                    </div>
                  </section>
                );
              })}
            </div>

            {/* Footer */}
            <footer className="app-onboarding-footer -mx-4 -mb-6 mt-1 sm:-mx-6 lg:-mx-8">
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={anyVerifying}
                  className="app-button-secondary"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/dashboard")}
                  className="app-button-secondary"
                >
                  ← Back to Dashboard
                </button>
              </div>

              <button
                type="submit"
                disabled={submitting || anyVerifying}
                className="app-button-primary app-onboarding-submit"
              >
                🚀 Onboard User
              </button>
            </footer>
          </form>
        </main>
      </div>
    </div>
  );
};

export default OnBoardingUser;