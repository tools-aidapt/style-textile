import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { PageShell } from "./AppShell";

const renderShell = () =>
  render(
    <MemoryRouter>
      <PageShell crumbs={[{ label: "Open roles" }]}>
        <p>Page body</p>
      </PageShell>
    </MemoryRouter>,
  );

describe("PageShell footer", () => {
  it("credits Aidapt with a link that opens aidapt.co safely in a new tab", () => {
    renderShell();
    const link = screen.getByRole("link", { name: /reinvented by aidapt/i });

    expect(link).toHaveAttribute("href", "https://aidapt.co");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", expect.stringContaining("noopener"));
    expect(link).toHaveAttribute("rel", expect.stringContaining("noreferrer"));
    expect(link.querySelector("img")).toHaveAttribute("alt", "Reinvented by Aidapt");
  });

  it("sits in the page footer, after the content", () => {
    renderShell();
    const footer = screen.getByRole("contentinfo");

    expect(footer).toContainElement(screen.getByRole("link", { name: /reinvented by aidapt/i }));
    expect(screen.getByText("Page body").compareDocumentPosition(footer)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });
});
