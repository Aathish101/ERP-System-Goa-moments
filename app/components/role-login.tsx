"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

type RoleLoginProps = {
  department: string;
  description: string;
};

export default function RoleLogin({
  department,
  description,
}: RoleLoginProps) {
  const router = useRouter();

  const [form, setForm] = useState({
    username: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth", {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const body = await response.json();

      if (!response.ok) {
        throw new Error(
          body.error || "Unable to sign in"
        );
      }

      router.push("/dashboard");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to sign in"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="role-login-page">

      <div className="role-login-glow" />

      <header className="role-login-header">

        <button
          type="button"
          className="role-login-back"
          onClick={() => router.push("/")}
        >
          ← Back
        </button>

        <div className="role-login-brand">
          <img
            src="/goa-moments-logo.png"
            alt="Goa Moments"
          />

          <div>
            <strong>GOA MOMENTS</strong>
            <span>ENTERPRISE RESOURCE PLANNING</span>
          </div>
        </div>

        <div className="role-login-secure">
          SECURE ACCESS
        </div>

      </header>

      <section className="role-login-center">

        <div className="role-login-card">

          <div className="role-login-icon">
            <span>◆</span>
          </div>

          <div className="role-login-kicker">
            GOA MOMENTS ERP
          </div>

          <h1>{department}</h1>

          <p className="role-login-description">
            {description}
          </p>

          <div className="role-login-divider" />

          <div className="role-login-heading">
            <span>AUTHORISED LOGIN</span>
            <small>SECURE GATEWAY</small>
          </div>

          {error && (
            <div className="role-login-error">
              {error}
            </div>
          )}

          <form onSubmit={submit}>

            <label>
              <span>USERNAME</span>

              <input
                type="text"
                autoComplete="username"
                value={form.username}
                onChange={(event) =>
                  setForm({
                    ...form,
                    username: event.target.value,
                  })
                }
                placeholder="Enter your username"
                required
              />
            </label>

            <label>
              <span>PASSWORD</span>

              <input
                type="password"
                autoComplete="current-password"
                value={form.password}
                onChange={(event) =>
                  setForm({
                    ...form,
                    password: event.target.value,
                  })
                }
                placeholder="Enter your password"
                required
              />
            </label>

            <button
              type="submit"
              className="role-login-button"
              disabled={loading}
            >
              {loading
                ? "AUTHENTICATING..."
                : "ACCESS ERP SYSTEM"}

              <span>→</span>
            </button>

          </form>

          <div className="role-login-security">
            <span>●</span>

            <div>
              <strong>Protected ERP gateway</strong>

              <small>
                Your credentials are verified through
                the Goa Moments authentication system.
              </small>
            </div>
          </div>

        </div>

      </section>

      <footer className="role-login-footer">

        <span>GOA MOMENTS ERP</span>

        <span>AUTHORISED PERSONNEL ONLY</span>

        <span>SECURE NODE · IST</span>

      </footer>

    </main>
  );
}