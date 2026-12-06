export default function Loading({ message = "Loading…", fullscreen = false }) {
    return (
      <div className={`loading${fullscreen ? " full" : ""}`} role="status" aria-live="polite">
        <span className="spinner" aria-hidden="true" />
        <span>{message}</span>
      </div>
    );
  }