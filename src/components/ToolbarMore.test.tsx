// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import ToolbarMore from "./ToolbarMore";

afterEach(cleanup);

function setup() {
  render(
    <div>
      <ToolbarMore>
        <button type="button">Skriv ut</button>
      </ToolbarMore>
      <p>Utenfor</p>
    </div>,
  );
  const summary = screen.getByText("Mer");
  const details = summary.closest("details")!;
  return { summary, details };
}

describe("ToolbarMore (Story 7.4)", () => {
  // Enter og mellomrom på <summary> håndteres av nettleseren (ikke jsdom); e2e dekker det.
  it("åpnes og lukkes med «Mer»", async () => {
    const user = userEvent.setup();
    const { summary, details } = setup();
    expect(details.open).toBe(false);
    await user.click(summary);
    expect(details.open).toBe(true);
    expect(screen.getByRole("button", { name: "Skriv ut" })).toBeVisible();
    await user.click(summary);
    expect(details.open).toBe(false);
  });

  it("lukkes ved klikk utenfor og med Esc, og fokus går tilbake til «Mer»", async () => {
    const user = userEvent.setup();
    const { summary, details } = setup();
    await user.click(summary);
    fireEvent.pointerDown(screen.getByText("Utenfor"));
    expect(details.open).toBe(false);

    await user.click(summary);
    screen.getByRole("button", { name: "Skriv ut" }).focus();
    await user.keyboard("{Escape}");
    expect(details.open).toBe(false);
    expect(summary).toHaveFocus();
  });
});
