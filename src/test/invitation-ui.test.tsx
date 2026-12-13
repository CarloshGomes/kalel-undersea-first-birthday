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
    expect(screen.getByText("ROUPAS TAM: 2 ou 3")).toBeInTheDocument();
    expect(screen.getByText("CALÇADOS DO Nº 20 AO 23")).toBeInTheDocument();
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
    expect(screen.getByText("Para você")).toBeInTheDocument();
    expect(screen.getByText("Toque no envelope para abrir")).toBeInTheDocument();

    fireEvent.click(envelopeBtn);
    act(() => { vi.advanceTimersByTime(2100); });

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
    
    // starts at zero: no companion/child name fields yet
    expect(screen.queryByLabelText(/Nome do acompanhante/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/Nome da criança/i)).not.toBeInTheDocument();
    expect(decodeURIComponent(screen.getByRole("link", { name: /Confirmar pelo WhatsApp/i }).getAttribute("href") ?? "")).toContain("(somente eu)");

    fireEvent.click(screen.getByRole("button", { name: "Aumentar acompanhantes" }));
    fireEvent.click(screen.getByRole("button", { name: "Aumentar acompanhantes" }));
    fireEvent.click(screen.getByRole("button", { name: "Aumentar crianças" }));
    fireEvent.change(screen.getByLabelText(/Nome do acompanhante 1/i), { target: { value: "Tio Carlos" } });
    fireEvent.change(screen.getByLabelText(/Nome do acompanhante 2/i), { target: { value: "Tia Paula" } });
    fireEvent.change(screen.getByLabelText(/Nome da criança/i), { target: { value: "Miguel" } });

    const rsvpLink = screen.getByRole("link", { name: /Confirmar pelo WhatsApp/i });
    const href = rsvpLink.getAttribute("href") ?? "";
    const decoded = decodeURIComponent(href);

    expect(href).toContain("https://wa.me/5565993380309?text=");
    expect(decoded).toContain("Vou comparecer (2 acompanhantes e 1 criança)");
    expect(decoded).toContain("Nome: Tia Ana");
    expect(decoded).toContain("Acompanhantes:");
    expect(decoded).toContain("- Tio Carlos");
    expect(decoded).toContain("- Tia Paula");
    expect(decoded).toContain("Criança: Miguel");
    expect(decoded).toContain("Convite: http://localhost");

    fireEvent.click(screen.getByRole("button", { name: "Não poderei ir" }));
    const declinedDecoded = decodeURIComponent(
      screen.getByRole("link", { name: /Confirmar pelo WhatsApp/i }).getAttribute("href") ?? "",
    );
    expect(declinedDecoded).toContain("Infelizmente não poderei comparecer");
  });

  it("toggles the ambient sound on and off", () => {
    render(<InvitationPage />);

    const toggle = screen.getByRole("button", { name: "Desligar som do convite" });
    expect(toggle.getAttribute("aria-pressed")).toBe("false");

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
      adults: 1,
      children: 0,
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
