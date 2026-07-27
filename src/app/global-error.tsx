"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "system-ui, sans-serif",
          background: "#faf9f7",
          color: "#3d3429",
          padding: "2rem",
          textAlign: "center",
        }}
      >
        <p style={{ fontSize: "0.75rem", letterSpacing: "0.2em", opacity: 0.6 }}>
          CASSIA FURNISHERS
        </p>
        <h1 style={{ fontSize: "2rem", fontWeight: 300, marginTop: "1rem" }}>
          Something went wrong
        </h1>
        <p style={{ marginTop: "1rem", opacity: 0.7, maxWidth: 400 }}>
          An unexpected error occurred. Please try again.
        </p>
        <button
          type="button"
          onClick={reset}
          style={{
            marginTop: "2rem",
            padding: "0.75rem 1.5rem",
            background: "#3d3429",
            color: "#fff",
            border: "none",
            borderRadius: "0.5rem",
            cursor: "pointer",
            fontSize: "0.875rem",
          }}
        >
          Try again
        </button>
        {process.env.NODE_ENV === "development" && (
          <pre
            style={{
              marginTop: "2rem",
              fontSize: "0.75rem",
              opacity: 0.5,
              maxWidth: 600,
              overflow: "auto",
            }}
          >
            {error.message}
          </pre>
        )}
      </body>
    </html>
  );
}
