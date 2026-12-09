// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import PhotoControls from "./PhotoControls";

afterEach(cleanup);

function file(name: string, type: string, size = 10) {
  const blob = new File([new Uint8Array(size)], name, { type });
  return blob;
}

describe("PhotoControls (Story 7.5)", () => {
  it("laster opp valgt bilde med en gang og sier fra når det er lagt til", async () => {
    const onUpload = vi.fn().mockResolvedValue({ ok: true });
    render(<PhotoControls hasPhoto={false} onUpload={onUpload} onRemove={vi.fn()} />);
    const input = screen.getByLabelText("Legg til bilde");
    expect(input).toHaveAttribute("accept", "image/jpeg,image/png,image/webp");
    await userEvent.upload(input, file("kake.jpg", "image/jpeg"));
    expect(onUpload).toHaveBeenCalledTimes(1);
    const sent = onUpload.mock.calls[0][0] as FormData;
    expect((sent.get("photo") as File).name).toBe("kake.jpg");
    expect(await screen.findByText("Bildet er lagt til.")).toBeInTheDocument();
  });

  it("stopper for store filer og feil type før opplasting", async () => {
    const onUpload = vi.fn();
    render(<PhotoControls hasPhoto={false} onUpload={onUpload} onRemove={vi.fn()} />);
    const input = screen.getByLabelText("Legg til bilde");
    await userEvent.upload(input, file("stor.jpg", "image/jpeg", 10 * 1024 * 1024 + 1));
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Bildet er for stort. Velg et bilde under 10 MB.",
    );
    await userEvent.upload(input, file("tegning.gif", "image/gif"), { applyAccept: false });
    expect(screen.getByRole("alert")).toHaveTextContent("Bildet må være JPG, PNG eller WebP.");
    expect(onUpload).not.toHaveBeenCalled();
  });

  it("viser meldingen fra serveren ved feil", async () => {
    const onUpload = vi.fn().mockResolvedValue({
      ok: false,
      message: "Vi klarte ikke å lese bildet. Prøv et annet bilde.",
    });
    render(<PhotoControls hasPhoto={false} onUpload={onUpload} onRemove={vi.fn()} />);
    await userEvent.upload(screen.getByLabelText("Legg til bilde"), file("x.png", "image/png"));
    expect(await screen.findByRole("alert")).toHaveTextContent("Vi klarte ikke å lese bildet.");
  });

  it("med bilde: «Bytt bilde» og «Fjern bilde», som kaller onRemove", async () => {
    const onRemove = vi.fn().mockResolvedValue({ ok: true });
    render(<PhotoControls hasPhoto onUpload={vi.fn()} onRemove={onRemove} />);
    expect(screen.getByLabelText("Bytt bilde")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Fjern bilde" }));
    expect(onRemove).toHaveBeenCalledTimes(1);
    expect(await screen.findByText("Bildet er fjernet.")).toBeInTheDocument();
  });
});
