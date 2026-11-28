import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Waitlist from "./Waitlist";

const fetchMock = vi.fn();
vi.stubGlobal("fetch", fetchMock);

const renderWaitlist = () =>
  render(
    <MemoryRouter initialEntries={["/waitlist"]}>
      <Waitlist />
    </MemoryRouter>,
  );

const fillEmail = (value = "ada@example.com") => {
  fireEvent.change(screen.getByLabelText(/email address/i), { target: { value } });
};

describe("Waitlist page", () => {
  beforeEach(() => {
    fetchMock.mockReset();
  });

  it("renders an email-only signup form", () => {
    renderWaitlist();
    expect(screen.getByRole("heading", { name: /join the swiftsend waitlist/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/email address/i)).toBeInTheDocument();
    // Only email is requested — no name/phone/message fields.
    expect(screen.queryByLabelText(/full name/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/phone/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/most interested/i)).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /join the waitlist/i })).toBeInTheDocument();
  });

  it("posts email-only signup to /api/waitlist/ and shows success", async () => {
    fetchMock.mockResolvedValue({ ok: true, json: async () => ({ already_registered: false }) });
    renderWaitlist();

    fillEmail("Ada@Example.com");
    fireEvent.click(screen.getByRole("button", { name: /join the waitlist/i }));

    await waitFor(() => expect(screen.getByText(/you're on the list!/i)).toBeInTheDocument());

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("/api/waitlist/"),
      expect.objectContaining({ method: "POST" }),
    );
    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(body).toEqual({
      email: "ada@example.com", // trimmed + lowercased
      source: "waitlist-page",
      website: "", // honeypot left empty
    });
  });

  it("shows a friendly message when already on the list", async () => {
    fetchMock.mockResolvedValue({ ok: true, json: async () => ({ already_registered: true }) });
    renderWaitlist();

    fillEmail();
    fireEvent.click(screen.getByRole("button", { name: /join the waitlist/i }));

    await waitFor(() => expect(screen.getByText(/you're already on the list!/i)).toBeInTheDocument());
  });

  it("blocks invalid email client-side", async () => {
    renderWaitlist();
    fillEmail("nope");
    fireEvent.submit(screen.getByRole("button", { name: /join the waitlist/i }).closest("form"));

    await waitFor(() => expect(screen.getByText(/valid email address/i)).toBeInTheDocument());
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("surfaces server errors", async () => {
    fetchMock.mockResolvedValue({ ok: false, json: async () => ({ email: ["Enter a valid email address."] }) });
    renderWaitlist();

    fillEmail();
    fireEvent.click(screen.getByRole("button", { name: /join the waitlist/i }));

    await waitFor(() => expect(screen.getByText(/enter a valid email address/i)).toBeInTheDocument());
  });
});
