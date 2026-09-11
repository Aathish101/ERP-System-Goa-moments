"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Role = {
  name: string;
  description: string;
  route: string;
  number: string;
  icon: React.ReactNode;
};

const roles: Role[] = [
  {
    name: "Administration",
    description: "Human Resources & Administration",
    route: "/login/administration",
    number: "01",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
  {
    name: "Business Operation",
    description: "Tours, Reservations & Operations",
    route: "/login/business-operation",
    number: "02",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06-1.42 1.42-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V20h-2v-.08a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06-1.42-1.42.06-.06A1.65 1.65 0 0 0 9.6 15a1.65 1.65 0 0 0-1.51-1H8v-2h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06 1.42-1.42.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V6h2v.08a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06 1.42 1.42-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21v2h-.08a1.65 1.65 0 0 0-1.52 1.49Z" />
      </svg>
    ),
  },
  {
    name: "Business Development",
    description: "Marketing, Sales & Growth",
    route: "/login/business-development",
    number: "03",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <path d="M3 3v18h18" />
        <path d="m7 16 4-5 3 3 6-8" />
        <path d="M16 6h4v4" />
      </svg>
    ),
  },
  {
    name: "Business Relation",
    description: "Customer & Partner Relations",
    route: "/login/business-relation",
    number: "04",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78Z" />
      </svg>
    ),
  },
  {
    name: "IT",
    description: "Information Technology",
    route: "/login/it",
    number: "05",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <rect x="3" y="4" width="18" height="13" rx="2" />
        <path d="M8 21h8" />
        <path d="M12 17v4" />
      </svg>
    ),
  },
  {
    name: "Finance",
    description: "Accounts & Financial Management",
    route: "/login/finance",
    number: "06",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <path d="M12 2v20" />
        <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7H14.5a3.5 3.5 0 0 1 0 7H7" />
      </svg>
    ),
  },
];

export default function RolesPage() {
  const router = useRouter();
  const [active, setActive] = useState(1);

  const previous = () => {
    setActive((current) => (current - 1 + roles.length) % roles.length);
  };

  const next = () => {
    setActive((current) => (current + 1) % roles.length);
  };

  const getOffset = (index: number) => {
    let offset = index - active;

    if (offset > 3) offset -= roles.length;
    if (offset < -3) offset += roles.length;

    return offset;
  };

  return (
    <main className="premium-roles-page">

      {/* Background atmosphere */}
      <div className="premium-bg-glow premium-glow-one" />
      <div className="premium-bg-glow premium-glow-two" />
      <div className="premium-grid" />

      {/* Top logo */}
      <header className="premium-header">

        <div className="premium-logo">
          <img
            src="/goa-moments-logo.png"
            alt="Goa Moments"
          />

          <div className="premium-logo-text">
            <strong>GOA MOMENTS</strong>
            <span>ENTERPRISE RESOURCE PLANNING</span>
          </div>
        </div>

        <div className="premium-secure">
          <span className="secure-lock">◆</span>
          SECURE ACCESS
        </div>

      </header>

      {/* Main heading */}
      <section className="premium-intro">

        <div className="premium-eyebrow">
          <span />
          GOA MOMENTS ERP
          <span />
        </div>

        <p>
          DEPARTMENT ACCESS PORTAL
        </p>

      </section>

      {/* Carousel */}
      <section className="premium-carousel">

        <div className="carousel-track">

          {roles.map((role, index) => {
            const offset = getOffset(index);

            return (
              <article
                key={role.route}
                className={`premium-card ${
                  offset === 0 ? "active-card" : ""
                } ${
                  Math.abs(offset) > 2 ? "hidden-card" : ""
                }`}
                style={{
                  "--card-offset": offset,
                } as React.CSSProperties}
                onClick={() => {
                  if (offset === 0) {
                    router.push(role.route);
                  } else {
                    setActive(index);
                  }
                }}
              >

                <div className="card-number">
                  {role.number}
                </div>

                <div className="card-icon">
                  {role.icon}
                </div>

                <div className="card-content">

                  <div className="card-brand">
                    GOA MOMENTS
                  </div>

                  <h2>
                    {role.name}
                  </h2>

                  <p>
                    {role.description}
                  </p>

                </div>

                <div className="card-access">
                  <span>ACCESS DEPARTMENT</span>

                  <span className="card-arrow">
                    →
                  </span>
                </div>

              </article>
            );
          })}

        </div>

      </section>

      {/* Carousel controls */}
      <div className="carousel-controls">

        <button
          type="button"
          className="carousel-button"
          onClick={previous}
          aria-label="Previous department"
        >
          ←
        </button>

        <div className="carousel-dots">

          {roles.map((role, index) => (
            <button
              type="button"
              key={role.route}
              className={`carousel-dot ${
                index === active ? "active-dot" : ""
              }`}
              onClick={() => setActive(index)}
              aria-label={`Select ${role.name}`}
            />
          ))}

        </div>

        <button
          type="button"
          className="carousel-button"
          onClick={next}
          aria-label="Next department"
        >
          →
        </button>

      </div>

      {/* Bottom globe */}
      <div className="premium-globe">

        <div className="globe-ring globe-ring-one" />
        <div className="globe-ring globe-ring-two" />

        <div className="globe-lines" />

        <div className="globe-light" />

      </div>

      {/* Footer */}
      <footer className="premium-footer">

        <span>
          ● &nbsp; SECURE ERP ACCESS
        </span>

        <span>
          GOA MOMENTS
        </span>

        <span>
          AUTHORISED PERSONNEL ONLY
        </span>

      </footer>

    </main>
  );
}