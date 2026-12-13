import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { InvitationPage, buildPersonalInviteUrl, buildWhatsappRsvpUrl } from "@/routes/index";

afterEach(() => {
  cleanup();
  window.history.replaceState({}, "", "/");
});

describe("InvitationPage", () => {
  it("renders the main invitation details and switches to gift suggestions", () => {
    render(<InvitationPage />);

    expect(screen.getByRole("img", { name: "Kalel" })).toBeInTheDocument();
    expect(screen.getByText("1 aninho")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "21.01" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "19:30" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Dicas de presentes/i }));

    expect(screen.getByRole("heading", { name: "Sugestões de Presentes" })).toBeInTheDocument();
    expect(screen.getByText("ROUPA TAM: 2")).toBeInTheDocument();
    expect(screen.getByText("CALÇADO Nº 20/21")).toBeInTheDocument();
    expect(screen.getByText("BRINQUEDO EDUCATIVO")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Voltar ao convite/i }));
    expect(screen.getByText("O fundo do mar está em festa!")).toBeInTheDocument();
  });

  it("opens the location dialog with Google Maps and calendar links", () => {
    render(<InvitationPage />);

    fireEvent.click(screen.getByRole("button", { name: /Acessar Localização/i }));

    expect(screen.getByText("BUFFET MIMOS TATY PREMIUM")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Abrir no Google Maps/i })).toHaveAttribute(
      "href",
      "https://maps.app.goo.gl/oQKKrQda1FPAvQBNA",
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
    fireEvent.click(screen.getByRole("button", { name: "Aumentar adultos" }));
    fireEvent.click(screen.getByRole("button", { name: "Aumentar crianças" }));

    const rsvpLink = screen.getByRole("link", { name: /Confirmar pelo WhatsApp/i });
    const href = rsvpLink.getAttribute("href") ?? "";
    const decoded = decodeURIComponent(href);

    expect(href).toContain("https://wa.me/5565993380309?text=");
    expect(decoded).toContain("Vou comparecer (2 adultos e 1 criança)");
    expect(decoded).toContain("Nome: Tia Ana");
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
