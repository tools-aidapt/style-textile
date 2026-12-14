import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { FileDrop } from "./FileDrop";

const pdf = (name = "cv.pdf") => new File(["%PDF-1.4 ..."], name, { type: "application/pdf" });

/** Resolves on the next tick, so a real microtask-based check has something to await. */
const deferred = <T,>(value: T) => new Promise<T>((resolve) => setTimeout(() => resolve(value), 0));

describe("FileDrop content check", () => {
  it("shows a checking state, then accepts a file the check clears", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    // Held open under our own control — `userEvent.upload` awaits through
    // React's `act`, which would otherwise let a timer-based check resolve
    // before this test ever gets to look at the "checking" state.
    let resolveCheck: (value: string | null) => void = () => undefined;
    const check = new Promise<string | null>((resolve) => {
      resolveCheck = resolve;
    });

    render(
      <FileDrop
        label="Resume"
        hint="PDF, up to 5 MB"
        accept=".pdf"
        acceptedTypes={["application/pdf"]}
        typeError="Please attach a PDF."
        file={null}
        onChange={onChange}
        contentCheck={() => check}
      />,
    );

    await user.upload(screen.getByLabelText(/resume/i), pdf());

    expect(screen.getByText(/checking your file/i)).toBeInTheDocument();
    expect(onChange).not.toHaveBeenCalled();

    resolveCheck(null);
    await waitFor(() => expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ name: "cv.pdf" })));
    expect(screen.queryByText(/checking your file/i)).not.toBeInTheDocument();
  });

  it("rejects a file the check flags, without ever accepting it", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(
      <FileDrop
        label="Resume"
        hint="PDF, up to 5 MB"
        accept=".pdf"
        acceptedTypes={["application/pdf"]}
        typeError="Please attach a PDF."
        file={null}
        onChange={onChange}
        contentCheck={() => deferred("This PDF only has a little text in it — not enough to look like a CV.")}
      />,
    );

    await user.upload(screen.getByLabelText(/resume/i), pdf());

    expect(await screen.findByText(/not enough to look like a cv/i)).toBeInTheDocument();
    expect(onChange).not.toHaveBeenCalled();
  });

  it("lets a second, faster-resolving file win over a stale check from the first", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    let resolveFirst: (value: string | null) => void = () => undefined;
    const firstCheck = new Promise<string | null>((resolve) => {
      resolveFirst = resolve;
    });
    const contentCheck = vi
      .fn()
      .mockImplementationOnce(() => firstCheck)
      .mockImplementationOnce(() => deferred(null));

    render(
      <FileDrop
        label="Resume"
        hint="PDF, up to 5 MB"
        accept=".pdf"
        acceptedTypes={["application/pdf"]}
        typeError="Please attach a PDF."
        file={null}
        onChange={onChange}
        contentCheck={contentCheck}
      />,
    );

    const input = screen.getByLabelText(/resume/i);
    await user.upload(input, pdf("first.pdf"));
    await user.upload(input, pdf("second.pdf"));

    await waitFor(() => expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ name: "second.pdf" })));

    // The first check finally resolves as a rejection — it must not undo the second file's acceptance.
    resolveFirst("This PDF only has a little text in it — not enough to look like a CV.");
    await new Promise((r) => setTimeout(r, 0));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(screen.queryByText(/not enough to look like a cv/i)).not.toBeInTheDocument();
  });
});
