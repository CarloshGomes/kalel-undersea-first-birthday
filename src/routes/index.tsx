import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowUpRight, Check, Gift, Heart, MapPin, Share2, Shell, Sparkles, Waves } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import ocean from "@/assets/ocean-friends.png.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Kalel Henrique faz 1 aninho · 21 de janeiro de 2027" },
    { name: "description", content: "Um convite especial para mergulhar em uma festa cheia de amor. Veja os detalhes, os presentes e a confirmação de presença." },
    { property: "og:title", content: "Kalel Henrique faz 1 aninho · 21 de janeiro de 2027" },
    { property: "og:description", content: "O fundo do mar está em festa e você é nosso convidado especial!" },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Index,
});

function Index() {
  const [active, setActive] = useState<"gifts" | "location" | "rsvp" | null>(null);
  const [ready, setReady] = useState(false);
  const [shared, setShared] = useState(false);
  const [shareError, setShareError] = useState(false);
  useEffect(() => { setReady(true); }, []);

  async function shareInvitation() {
    setShareError(false);
    try {
      if (navigator.share) {
        await navigator.share({ title: "Kalel Henrique faz 1 aninho!", text: "O fundo do mar está em festa! Venha comemorar comigo em 21/01/2027, às 19h30.", url: window.location.href });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        setShared(true);
      }
    } catch (error) {
      if (!(error instanceof Error && error.name === "AbortError")) setShareError(true);
    }
  }

  return (
    <main className="invitation-page">
      <div className="ambient ambient-left" aria-hidden="true" />
      <div className="ambient ambient-right" aria-hidden="true" />
      <header className="page-intro">
        <span className="intro-symbol"><Shell size={24} strokeWidth={1.3} /></span>
        <p>UM PEQUENO MERGULHO, UMA GRANDE CELEBRAÇÃO</p>
      </header>

      <article className="invitation-card" aria-label="Convite de aniversário de Kalel Henrique">
        <div className="card-frame" aria-hidden="true" />
        <div className="card-top">
          <div className="ocean-label"><span /><Waves size={19} strokeWidth={1.3} /><span /></div>
          <p className="opening-line">O fundo do mar está em festa!</p>
          <p className="little-intro">E o motivo é muito especial...</p>
          <h1>Kalel <span className="second-name">Henrique</span></h1>
          <div className="age-ribbon"><Sparkles size={13} /><span>1 aninho</span><Sparkles size={13} /></div>
          <p className="invite-copy">Um ano de descobertas, sorrisos e muito amor.<br />Venha mergulhar nessa alegria comigo!</p>

          <div className="event-details">
            <div><span className="detail-eyebrow">JANEIRO · 2027</span><strong>21</strong><span className="detail-caption">Quinta-feira</span></div>
            <Shell className="date-shell" size={30} strokeWidth={1.1} aria-hidden="true" />
            <div><span className="detail-eyebrow">A PARTIR DAS</span><strong>19<span className="time-colon">:</span>30</strong><span className="detail-caption">horas</span></div>
          </div>
        </div>

        <div className="illustration-wrap">
          <img src={ocean.url} alt="Baleia, polvo, cavalinho-marinho e caranguejo em uma delicada aquarela do fundo do mar" fetchPriority="high" width="1536" height="1024" />
        </div>

        <div className="card-bottom">
          <p className="interaction-hint">Um toque e todos os detalhes da nossa festa <span>↓</span></p>
          <div className="invitation-actions">
            <button className="invitation-action gift-action" onClick={() => setActive("gifts")}><span className="action-icon"><Gift size={25} strokeWidth={1.5} /></span><span>Dicas de<br />presentes</span></button>
            <button className="invitation-action location-action" onClick={() => setActive("location")}><span className="action-icon"><MapPin size={25} strokeWidth={1.5} /></span><span>Local da<br />festa</span></button>
            <button className="invitation-action heart-action" onClick={() => setActive("rsvp")}><span className="action-icon"><Heart size={25} strokeWidth={1.5} /></span><span>Confirmar<br />presença</span></button>
          </div>
          <div className="closing-line"><span /><p>Sua presença é o nosso melhor presente.</p><span /></div>
          <p className="signature">Com carinho, a família do Kalel Henrique <Heart size={11} /></p>
        </div>
      </article>

      <footer className="page-footer">
        {ready && <button className="share-button" onClick={shareInvitation}>{shared ? <Check size={15} /> : <Share2 size={15} />} {shared ? "Link copiado!" : "Compartilhar convite"}<ArrowUpRight size={14} /></button>}
        {shareError && <p role="status">Não foi possível compartilhar. Copie o endereço desta página.</p>}
        <p>Feito de amor e um pouquinho de magia do mar.</p>
      </footer>

      <Dialog open={active !== null} onOpenChange={(open) => { if (!open) setActive(null); }}>
        <DialogContent className="invitation-dialog">
          <div className={`dialog-symbol ${active === "rsvp" ? "dialog-heart" : ""}`}>{active === "gifts" ? <Gift size={28} /> : active === "location" ? <MapPin size={28} /> : <Heart size={28} />}</div>
          <DialogTitle className="dialog-heading">{active === "gifts" ? "Um presente cheio de carinho" : active === "location" ? "Onde vamos comemorar?" : "Vamos celebrar juntos?"}</DialogTitle>
          <DialogDescription className="dialog-description">{active === "gifts" ? "Sua presença é o que mais importa! Mas, se quiser trazer um mimo, aqui vão algumas ideias." : active === "location" ? "Estamos preparando um cantinho especial para a nossa festa no fundo do mar." : "Vai ser ainda mais especial com você pertinho. A confirmação será feita pelo WhatsApp da família."}</DialogDescription>
          {active === "gifts" ? <><div className="gift-list"><div><span>01</span><div><strong>Roupinhas</strong><p>Confortáveis para novas descobertas</p></div><Gift size={20} /></div><div><span>02</span><div><strong>Calçados</strong><p>Para acompanhar os primeiros passinhos</p></div><Heart size={20} /></div></div><p className="pending-note">Sugestões provisórias. Os tamanhos serão informados pela família.</p></> : active === "location" ? <><div className="pending-box"><MapPin size={23} strokeWidth={1.4} /><p><strong>BUFFET MIMOS TATY PREMIUM</strong></p><p>21 de janeiro de 2027 · 19h30</p></div><a className="dialog-done dialog-link" href="https://maps.app.goo.gl/oQKKrQda1FPAvQBNA" target="_blank" rel="noopener noreferrer">Abrir no Google Maps <ArrowUpRight size={16} /></a></> : <><div className="pending-box"><Heart size={23} strokeWidth={1.4} /><p>Envie uma mensagem para a família confirmando sua presença.</p></div><a className="dialog-done dialog-link" href={`https://wa.me/5565993380309?text=${encodeURIComponent("Olá! Quero confirmar minha presença no aniversário de 1 ano do Kalel Henrique, em 21/01/2027, às 19h30. Meu nome é: ")}`} target="_blank" rel="noopener noreferrer">Confirmar pelo WhatsApp <ArrowUpRight size={16} /></a><p className="pending-note">A confirmação acontece quando você envia a mensagem no WhatsApp.</p></>}
          <button className="dialog-done" onClick={() => setActive(null)}>Voltar ao convite</button>
        </DialogContent>
      </Dialog>
    </main>
  );
}
