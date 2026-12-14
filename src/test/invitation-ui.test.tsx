import { cleanup, fireEvent, render, screen, act } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { InvitationPage, buildPersonalInviteUrl, buildWhatsappRsvpUrl } from "@/routes/index";

afterEach(() => {
  cleanup();
  window.history.replaceState({}, "", "/");
});

describe("InvitationPage", () => {
  it("renders the main invitation details and switches to gift suggestions", () => {
    render(<InvitationPage />);

    expect(screen.getByRole("img", { name: "Kalel" })).toBeInTheDocument();
    expect(screen.getByText("1 ano")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "21.01" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "19:30" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Sugestões de presente/i }));

    expect(screen.getByRole("heading", { name: "Sugestões de Presente" })).toBeInTheDocument();
    expect(screen.getByText("ROUPA TAM: 2 ou 3")).toBeInTheDocument();
    expect(screen.getByText("CALÇADO DO Nº 20 AO 23")).toBeInTheDocument();
    expect(screen.getByText("BRINQUEDO")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Voltar ao convite/i }));
    expect(screen.getByText("O fundo do mar está em festa!")).toBeInTheDocument();
  });

  it("shows a sealed envelope first and opens it to reveal the invitation", () => {
    vi.useFakeTimers();
    const mounted = render(<InvitationPage />);

    const envelopeBtn = screen.getByRole("button", { name: "Abrir o convite" });
    expect(envelopeBtn).toBeInTheDocument();
    expect(screen.getByText("Você recebeu um convite")).toBeInTheDocument();
    expect(document.querySelectorAll(".envelope-shell-img").length).toBe(1);
    expect(document.querySelectorAll(".envelope-letter-fish").length).toBe(24);
    expect(document.querySelectorAll(".envelope-screen-fish").length).toBe(24);
    expect(screen.queryByText("K", { exact: true })).not.toBeInTheDocument();
    expect(screen.queryByText("Para você")).not.toBeInTheDocument();
    expect(screen.getByText("Toque no envelope para abrir")).toBeInTheDocument();

    fireEvent.click(envelopeBtn);
    act(() => {
      vi.advanceTimersByTime(2100);
    });

    expect(screen.queryByRole("button", { name: "Abrir o convite" })).not.toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Kalel" })).toBeInTheDocument();

    mounted.unmount();
    vi.useRealTimers();
  });

  it("opens the location dialog with Google Maps and calendar links", () => {
    render(<InvitationPage />);

    fireEvent.click(screen.getByRole("button", { name: /Acessar Localização/i }));

    expect(screen.getByText("BUFFET MIMOS TATY PREMIUM")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Abrir no Google Maps/i })).toHaveAttribute(
      "href",
      "https://maps.app.goo.gl/KrWgbTQVxtB4qWYq9?g_st=aw",
    );
    expect(screen.getByRole("link", { name: /Google Agenda/i })).toHaveAttribute(
      "href",
      expect.stringContaining("calendar.google.com/calendar/render"),
    );
  });

  it("reads ?nome= from URL and builds WhatsApp RSVP link with guests and site URL", () => {
    window.history.replaceState({}, "", "/?nome=Tia%20Ana");
    render(<InvitationPage />);

    expect(screen.getByText("Convite especial para Tia Ana")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Confirmar presença/i }));

    const rsvpLink = screen.getByRole("link", { name: /Confirmar pelo WhatsApp/i });
    const href = rsvpLink.getAttribute("href") ?? "";
    const decoded = decodeURIComponent(href);

    expect(href).toContain("https://wa.me/5565993380309?text=");
    expect(decoded).toContain("Olá! Quero confirmar minha presença no dia 21/01/2027, às 19h30.");
    expect(decoded).toContain("Nome: Tia Ana");
    expect(decoded).toContain("Convite: http://localhost");

    fireEvent.click(screen.getByRole("button", { name: "Não poderei ir" }));
    const declinedDecoded = decodeURIComponent(
      screen.getByRole("link", { name: /Confirmar pelo WhatsApp/i }).getAttribute("href") ?? "",
    );
    expect(declinedDecoded).toContain("Infelizmente não poderei ir");
  });

  it("toggles the ambient sound on and off", () => {
    render(<InvitationPage />);

    // Sound starts muted-icon until a gesture actually plays the audio;
    // jsdom can't play media, so it stays on the "Ligar som" state.
    const toggle = screen.getByRole("button", { name: "Ligar som do convite" });
    expect(toggle.getAttribute("aria-pressed")).toBe("true");

    fireEvent.click(toggle);

    const mutedToggle = screen.getByRole("button", { name: "Ligar som do convite" });
    expect(mutedToggle.getAttribute("aria-pressed")).toBe("true");
  });
});

describe("RSVP and personal invite helpers", () => {
  it("leaves prompt ready for name when guestName is blank", () => {
    const url = buildWhatsappRsvpUrl({
      guestName: "",
      attending: true,

      siteUrl: "https://convite.exemplo.com/",
    });
    const decoded = decodeURIComponent(url);
    expect(decoded).toContain("Convite: https://convite.exemplo.com/");
    expect(decoded.endsWith("Meu nome é: ")).toBe(true);
  });

  it("builds personalized URL with ?nome=", () => {
    expect(
      buildPersonalInviteUrl("https://convite.exemplo.com/?convidado=x", "Família Silva"),
    ).toBe("https://convite.exemplo.com/?nome=Fam%C3%ADlia+Silva");
  });
});
