import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ErrorBoundary } from "./ErrorBoundary";

function Bomb({ shouldThrow }: { shouldThrow: boolean }): JSX.Element {
  if (shouldThrow) throw new Error("boom");
  return <div>safe</div>;
}

describe("ErrorBoundary", () => {
  // Suppress noisy React logs for thrown errors.
  const originalError = console.error;
  beforeEach(() => {
    console.error = vi.fn();
  });
  afterEach(() => {
    console.error = originalError;
  });

  it("renders children when no error", () => {
    render(
      <ErrorBoundary>
        <Bomb shouldThrow={false} />
      </ErrorBoundary>,
    );
    expect(screen.getByText("safe")).toBeInTheDocument();
  });

  it("renders default fallback with the error message", () => {
    render(
      <ErrorBoundary>
        <Bomb shouldThrow={true} />
      </ErrorBoundary>,
    );
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByText(/boom/)).toBeInTheDocument();
  });

  it("accepts a custom fallback that receives the error and reset", async () => {
    const user = userEvent.setup();
    const fallback = vi.fn((err: Error, reset: () => void) => (
      <div>
        <span>custom {err.message}</span>
        <button onClick={reset}>retry</button>
      </div>
    ));
    render(
      <ErrorBoundary fallback={fallback}>
        <Bomb shouldThrow={true} />
      </ErrorBoundary>,
    );
    expect(screen.getByText("custom boom")).toBeInTheDocument();
    expect(fallback).toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: /retry/i }));
    // After reset, the boundary attempts to render children again.
    // Bomb still throws, so the fallback renders again.
    expect(screen.getByText("custom boom")).toBeInTheDocument();
  });
});
