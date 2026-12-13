import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useId, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  Check,
  Copy,
  Download,
  Heart,
  MapPin,
  Share2,
  Sparkles,
  UserPlus,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

import anchorImg from "@/assets/illustrations/anchor.webp";
import bubble1Img from "@/assets/illustrations/bubble-1.webp";
import bubble2Img from "@/assets/illustrations/bubble-2.webp";
import crabChestImg from "@/assets/illustrations/crab-chest.webp";
import fishBlueImg from "@/assets/illustrations/fish-blue.webp";
import fishCoralImg from "@/assets/illustrations/fish-coral.webp";
import fishYellowImg from "@/assets/illustrations/fish-yellow.webp";
import foliageLeftImg from "@/assets/illustrations/foliage-left.webp";
import foliageRightImg from "@/assets/illustrations/foliage-right.webp";
import jellyfishImg from "@/assets/illustrations/jellyfish.webp";
import octopusImg from "@/assets/illustrations/octopus.webp";
import seabedImg from "@/assets/illustrations/seabed.webp";
import seahorseImg from "@/assets/illustrations/seahorse.webp";
import shellImg from "@/assets/illustrations/shell.webp";
import turtleImg from "@/assets/illustrations/turtle.webp";
import whaleImg from "@/assets/illustrations/whale.webp";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Kalel · 1 aninho · 21 de janeiro de 2027" },
      {
        name: "description",
        content: "O fundo do mar está em festa! Venha comemorar o 1º aninho do Kalel.",
      },
      { property: "og:title", content: "Kalel · 1 aninho · 21 de janeiro de 2027" },
      {
        property: "og:description",
        content: "O fundo do mar está em festa! Venha comemorar comigo em 21/01/2027, às 19h30.",
      },
      { property: "og:type", content: "website" },
      { property: "og:image", content: "/og-kalel.jpg" },
      { property: "og:image:type", content: "image/jpeg" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "/og-kalel.jpg" },
    ],
  }),
  component: InvitationPage,
});

const MAPS_URL = "https://maps.app.goo.gl/oQKKrQda1FPAvQBNA";
const VENUE_NAME = "BUFFET MIMOS TATY PREMIUM";

const GIFT_SUGGESTIONS: ReadonlyArray<{ title: string; subtitle?: string }> = [
  { title: "ROUPA TAM: 2" },
  { title: "CALÇADO Nº 20/21" },
  { title: "BRINQUEDO EDUCATIVO" },
];

const STAR_ACCENTS: ReadonlyArray<{ top: string; left?: string; right?: string; color: string }> = [
  { top: "17%", left: "26%", color: "#88c0d9" },
  { top: "19%", right: "23%", color: "#e5b884" },
  { top: "53%", left: "10%", color: "#e5b884" },
  { top: "63%", right: "24%", color: "#e5b884" },
];

export interface RsvpPayload {
  guestName: string;
  attending: boolean;
  adults: number;
  children: number;
  siteUrl: string;
}

export function buildWhatsappRsvpUrl({
  guestName,
  attending,
  adults,
  children,
  siteUrl,
}: RsvpPayload): string {
  const trimmedName = guestName.trim();
  const peopleSummary =
    children > 0
      ? `${adults} ${adults === 1 ? "adulto" : "adultos"} e ${children} ${children === 1 ? "criança" : "crianças"}`
      : `${adults} ${adults === 1 ? "adulto" : "adultos"}`;

  const lines = attending
    ? [
        "Olá! Quero confirmar minha presença no aniversário de 1 ano do Kalel, em 21/01/2027, às 19h30.",
        `Presença: Vou comparecer (${peopleSummary})`,
      ]
    : [
        "Olá! Infelizmente não poderei comparecer ao aniversário de 1 ano do Kalel, em 21/01/2027, às 19h30. Desejo um dia lindo!",
      ];

  if (trimmedName) {
    lines.push(`Nome: ${trimmedName}`);
    if (siteUrl) lines.push(`Convite: ${siteUrl}`);
  } else {
    if (siteUrl) lines.push(`Convite: ${siteUrl}`);
    lines.push("Meu nome é: ");
  }

  return `https://wa.me/5565993380309?text=${encodeURIComponent(lines.join("\n"))}`;
}

export function buildPersonalInviteUrl(baseHref: string, rawName: string): string {
  const cleanName = rawName.trim();
  if (!baseHref) return "";
  try {
    const url = new URL(baseHref);
    url.searchParams.delete("convidado");
    if (cleanName) {
      url.searchParams.set("nome", cleanName);
    } else {
      url.searchParams.delete("nome");
    }
    return url.toString();
  } catch {
    return baseHref;
  }
}

function buildGoogleCalendarUrl(): string {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: "Aniversário de 1 ano do Kalel",
    dates: "20270121T193000/20270121T233000",
    ctz: "America/Cuiaba",
    location: VENUE_NAME,
    details: `1º aninho do Kalel — fundo do mar!\nMapa: ${MAPS_URL}`,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function downloadCalendarIcs() {
  const icsLines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Kalel 1 Aninho//Convite Interativo//PT-BR",
    "BEGIN:VEVENT",
    "UID:kalel-1-aninho-20270121@convite",
    "DTSTAMP:20261213T000000Z",
    "DTSTART:20270121T233000Z",
    "DTEND:20270122T033000Z",
    "SUMMARY:Aniversário de 1 ano do Kalel",
    `LOCATION:${VENUE_NAME}`,
    `DESCRIPTION:1º aninho do Kalel — fundo do mar! Mapa: ${MAPS_URL}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  const blob = new Blob([icsLines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "aniversario-kalel-1-ano.ics";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

function getCountdownLabel(now: Date): string {
  const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const eventUtc = Date.UTC(2027, 0, 21);
  const diffDays = Math.round((eventUtc - todayUtc) / 86_400_000);

  if (diffDays > 1) return `Faltam ${diffDays} dias para a festa · 21/01/2027`;
  if (diffDays === 1) return "É amanhã! · 21/01/2027 às 19h30";
  if (diffDays === 0) return "É hoje o grande dia! · 19h30";
  return "Um dia inesquecível · 21/01/2027";
}

// Gentle Web Audio API celesta/music-box melody for optional ambient ocean sound.
const MELODY_NOTES_HZ = [
  523.25, 659.25, 783.99, 987.77, 880.0, 783.99, 659.25, 587.33, 698.46, 880.0, 783.99, 659.25,
  587.33, 523.25,
];

/**
 * Ambient ocean melody with a mute the guest controls.
 * Returns [isMuted, toggleMuted]. The melody only starts after the first
 * user gesture (browser autoplay policy) and only when sound is on.
 */
function useOceanMelody(): [boolean, () => void] {
  const ctxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<number | null>(null);
  const controlsRef = useRef<{ start: () => void; pause: () => void } | null>(null);
  const [muted, setMuted] = useState(false);

  // Keep the latest mute value reachable from the gesture listeners.
  const mutedRef = useRef(muted);
  mutedRef.current = muted;

  useEffect(() => {
    function schedulePhrase(ctx: AudioContext) {
      const start = ctx.currentTime + 0.05;
      MELODY_NOTES_HZ.forEach((freq, index) => {
        const t = start + index * 0.44;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t);

        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.045, t + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.68);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.7);
      });
    }

    function startLoop(ctx: AudioContext) {
      if (timerRef.current !== null) return;
      schedulePhrase(ctx);
      timerRef.current = window.setInterval(
        () => {
          if (ctxRef.current && ctxRef.current.state === "running") {
            schedulePhrase(ctxRef.current);
          }
        },
        MELODY_NOTES_HZ.length * 440 + 700,
      );
    }

    function stopLoop() {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }

    function tryStart() {
      if (mutedRef.current) return;
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      if (!ctxRef.current) {
        ctxRef.current = new AudioCtx();
      }
      const ctx = ctxRef.current;
      if (ctx.state === "running") {
        startLoop(ctx);
        return;
      }
      void ctx.resume().then(() => {
        if (ctx.state === "running") {
          startLoop(ctx);
        }
      });
    }

    // Expose imperative controls to the toggle handler below.
    controlsRef.current = {
      start: tryStart,
      pause: () => {
        stopLoop();
        void ctxRef.current?.suspend();
      },
    };

    tryStart();

    window.addEventListener("pointerdown", tryStart, { passive: true });
    window.addEventListener("touchstart", tryStart, { passive: true });
    window.addEventListener("keydown", tryStart);

    return () => {
      window.removeEventListener("pointerdown", tryStart);
      window.removeEventListener("touchstart", tryStart);
      window.removeEventListener("keydown", tryStart);
      stopLoop();
      if (ctxRef.current) {
        void ctxRef.current.close();
        ctxRef.current = null;
      }
      controlsRef.current = null;
    };
  }, []);

  function toggleMuted() {
    const next = !mutedRef.current;
    mutedRef.current = next;
    setMuted(next);
    if (next) {
      controlsRef.current?.pause();
    } else {
      controlsRef.current?.start();
    }
  }

  return [muted, toggleMuted];
}

function ScaleDisplayText({
  text,
  width,
  height,
  fontSize,
  className,
}: {
  text: string;
  width: number;
  height: number;
  fontSize: number;
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const gradId = `sea-grad-${uid}`;
  const patId = `sea-scale-${uid}`;
  const shadowId = `sea-shadow-${uid}`;

  return (
    <svg className={className} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={text}>
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#93cee8" />
          <stop offset="55%" stopColor="#7bbcd9" />
          <stop offset="100%" stopColor="#69accb" />
        </linearGradient>
        <pattern id={patId} width="14" height="12" patternUnits="userSpaceOnUse">
          <path
            d="M 0 0 A 7 6 0 0 0 14 0"
            fill="none"
            stroke="rgba(255,255,255,0.68)"
            strokeWidth="1.35"
          />
          <path
            d="M -7 6 A 7 6 0 0 0 7 6 M 7 6 A 7 6 0 0 0 21 6"
            fill="none"
            stroke="rgba(255,255,255,0.68)"
            strokeWidth="1.35"
          />
          <path
            d="M 0 12 A 7 6 0 0 0 14 12"
            fill="none"
            stroke="rgba(255,255,255,0.68)"
            strokeWidth="1.35"
          />
        </pattern>
        <filter id={shadowId} x="-10%" y="-10%" width="120%" height="130%">
          <feDropShadow
            dx="0"
            dy="2.2"
            stdDeviation="1.6"
            floodColor="#558ea8"
            floodOpacity="0.32"
          />
        </filter>
      </defs>
      <g filter={`url(#${shadowId})`}>
        <text
          x={width / 2}
          y={height * 0.78}
          textAnchor="middle"
          fontFamily="Fredoka, sans-serif"
          fontWeight="700"
          fontSize={fontSize}
          fill={`url(#${gradId})`}
          stroke="#ffffff"
          strokeWidth="3.5"
          strokeLinejoin="round"
          paintOrder="stroke"
        >
          {text}
        </text>
        <text
          x={width / 2}
          y={height * 0.78}
          textAnchor="middle"
          fontFamily="Fredoka, sans-serif"
          fontWeight="700"
          fontSize={fontSize}
          fill={`url(#${patId})`}
        >
          {text}
        </text>
      </g>
    </svg>
  );
}

function AgeBanner({ label }: { label: string }) {
  return (
    <div className="age-banner-wrap">
      <svg className="age-banner-svg" viewBox="0 0 180 38" aria-hidden="true">
        <path
          d="M 4 4 L 176 4 L 166 19 L 176 34 L 4 34 L 14 19 Z"
          fill="#f6efe6"
          stroke="#e5d9c9"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="M 18 8 L 162 8 M 18 30 L 162 30"
          stroke="#ebdFD0"
          strokeWidth="0.9"
          strokeDasharray="2 3"
        />
      </svg>
      <span className="age-banner-text">{label}</span>
    </div>
  );
}

function GiftRibbon({ title, subtitle }: { title: string; subtitle?: string | undefined }) {
  const gradId = `ribbon-blue-${useId().replace(/:/g, "")}`;
  return (
    <div className="gift-ribbon-item">
      <svg
        className="gift-ribbon-bg"
        viewBox="0 0 290 48"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#7ebbd8" />
            <stop offset="22%" stopColor="#95cce5" />
            <stop offset="78%" stopColor="#83bfd9" />
            <stop offset="100%" stopColor="#72b0cd" />
          </linearGradient>
        </defs>
        <path d="M 2 3 L 288 3 L 274 24 L 288 45 L 2 45 L 16 24 Z" fill={`url(#${gradId})`} />
        <line x1="22" y1="8" x2="268" y2="8" stroke="rgba(255,255,255,0.38)" strokeWidth="1" />
        <line x1="22" y1="40" x2="268" y2="40" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
      </svg>
      <span className="gift-ribbon-title">{title}</span>
      {subtitle && <span className="gift-ribbon-sub">{subtitle}</span>}
    </div>
  );
}

function GiftBoxIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <g className="icon-gift-lid">
        <path
          d="M14 9C12.2 9 9.2 7.7 9.2 5.9C9.2 4.6 10.4 3.9 11.6 4.3C13 4.7 13.8 7 14 9Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M14 9C15.8 9 18.8 7.7 18.8 5.9C18.8 4.6 17.6 3.9 16.4 4.3C15 4.7 14.2 7 14 9Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <rect x="4" y="9.5" width="20" height="4.5" rx="1.4" fill="currentColor" />
      </g>
      <path
        className="icon-gift-sparkle"
        d="M6.2 4.5L6.8 6L8.3 6.5L6.8 7L6.2 8.5L5.7 7L4.2 6.5L5.7 6Z"
        fill="currentColor"
      />
      <path
        className="icon-gift-sparkle icon-gift-sparkle-2"
        d="M21.8 3.5L22.3 4.8L23.6 5.2L22.3 5.7L21.8 7L21.3 5.7L20 5.2L21.3 4.8Z"
        fill="currentColor"
      />
      <path
        d="M5.5 15.5H12.7V24.2H6.8C6.1 24.2 5.5 23.6 5.5 22.9V15.5ZM15.3 15.5H22.5V22.9C22.5 23.6 21.9 24.2 21.2 24.2H15.3V15.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

function LocationPinIcon() {
  return (
    <svg width="27" height="27" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <ellipse
        className="icon-pin-ripple"
        cx="14"
        cy="24.2"
        rx="6"
        ry="1.8"
        stroke="currentColor"
        strokeWidth="1.6"
        fill="none"
      />
      <g className="icon-pin-body">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M14 3.2C9.5 3.2 5.8 6.8 5.8 11.4C5.8 17.1 12.6 23.1 13.3 23.7C13.7 24.1 14.3 24.1 14.7 23.7C15.4 23.1 22.2 17.1 22.2 11.4C22.2 6.8 18.5 3.2 14 3.2ZM14 14.5C12.2 14.5 10.7 13 10.7 11.2C10.7 9.4 12.2 7.9 14 7.9C15.8 7.9 17.3 9.4 17.3 11.2C17.3 13 15.8 14.5 14 14.5Z"
          fill="currentColor"
        />
      </g>
    </svg>
  );
}

function HeartCheckIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <path
        className="icon-heart-pulse"
        d="M14 23.4C13.6 23.4 13.2 23.2 12.8 22.9C8.2 19.2 4.3 15.5 4.3 10.8C4.3 7.5 6.9 5 10.1 5C11.9 5 13.3 5.8 14 7C14.7 5.8 16.1 5 17.9 5C21.1 5 23.7 7.5 23.7 10.8C23.7 12.4 23.2 13.9 22.4 15.3"
        fill="currentColor"
      />
      <g className="icon-check-pop">
        <circle cx="19.5" cy="19.5" r="4.8" fill="#ffffff" />
        <path
          d="M17.3 19.6L18.9 21.1L21.9 18"
          stroke="#7ebbd8"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}

function OceanBackdrop() {
  return (
    <div className="ocean-backdrop" aria-hidden="true">
      <div className="ocean-sunray sunray-1" />
      <div className="ocean-sunray sunray-2" />
      <div className="ocean-sunray sunray-3" />
      <div className="ocean-caustic" />
      <span className="rising-bubble rb-1" />
      <span className="rising-bubble rb-2" />
      <span className="rising-bubble rb-3" />
      <span className="rising-bubble rb-4" />
      <span className="rising-bubble rb-5" />
      <span className="rising-bubble rb-6" />
    </div>
  );
}

const decorImgProps = { loading: "lazy", decoding: "async" } as const;

function CardDecorations({ isGiftsView }: { isGiftsView: boolean }) {
  return (
    <div className="decor-layer" aria-hidden="true">
      <img className="foliage-left" src={foliageLeftImg} alt="" {...decorImgProps} />
      <img className="foliage-right" src={foliageRightImg} alt="" {...decorImgProps} />

      <img className="swim-fish swim-lane-top-ltr" src={fishCoralImg} alt="" {...decorImgProps} />
      <img className="swim-fish swim-lane-top-rtl" src={fishBlueImg} alt="" {...decorImgProps} />
      <img className="swim-fish swim-lane-low-ltr" src={fishYellowImg} alt="" {...decorImgProps} />
      <img className="swim-fish swim-lane-low-rtl" src={fishBlueImg} alt="" {...decorImgProps} />

      <img className="floating-fish fish-top-left-1" src={fishCoralImg} alt="" {...decorImgProps} />
      <img
        className="floating-fish fish-top-left-2"
        src={fishYellowImg}
        alt=""
        {...decorImgProps}
      />
      <img className="floating-fish fish-top-right-1" src={fishBlueImg} alt="" {...decorImgProps} />
      <img
        className="floating-fish fish-top-right-2"
        src={fishYellowImg}
        alt=""
        {...decorImgProps}
      />

      <img className="floating-fish fish-mid-left-1" src={fishCoralImg} alt="" {...decorImgProps} />
      <img className="floating-fish fish-mid-left-2" src={fishCoralImg} alt="" {...decorImgProps} />
      <img className="floating-fish fish-low-right-1" src={fishBlueImg} alt="" {...decorImgProps} />
      <img
        className="floating-fish fish-low-right-2"
        src={fishYellowImg}
        alt=""
        {...decorImgProps}
      />

      <img className="bubble-decor bubble-tl-lg" src={bubble1Img} alt="" {...decorImgProps} />
      <img className="bubble-decor bubble-tl-sm" src={bubble2Img} alt="" {...decorImgProps} />
      <img className="bubble-decor bubble-tr-lg" src={bubble1Img} alt="" {...decorImgProps} />
      <img className="bubble-decor bubble-tr-sm" src={bubble2Img} alt="" {...decorImgProps} />
      <img className="bubble-decor bubble-mid-l" src={bubble1Img} alt="" {...decorImgProps} />
      <img className="bubble-decor bubble-mid-r" src={bubble2Img} alt="" {...decorImgProps} />
      <img className="bubble-decor bubble-low-l" src={bubble2Img} alt="" {...decorImgProps} />

      {STAR_ACCENTS.map((star, idx) => (
        <svg
          key={idx}
          className="star-dot"
          style={{ top: star.top, left: star.left, right: star.right }}
          viewBox="0 0 16 16"
        >
          <path
            d="M8 1L9.9 5.6L14.8 6L11 9.3L12.2 14.2L8 11.6L3.8 14.2L5 9.3L1.2 6L6.1 5.6Z"
            fill={star.color}
          />
        </svg>
      ))}

      <img className="char-jellyfish" src={jellyfishImg} alt="" {...decorImgProps} />
      <img className="char-seahorse" src={seahorseImg} alt="" {...decorImgProps} />
      {!isGiftsView && <img className="char-turtle" src={turtleImg} alt="" {...decorImgProps} />}
    </div>
  );
}

function SeabedScene({ isGiftsView }: { isGiftsView: boolean }) {
  return (
    <div className="seabed-scene" aria-hidden="true">
      <img className="seabed-floor" src={seabedImg} alt="" {...decorImgProps} />
      {isGiftsView ? (
        <img className="floor-whale" src={whaleImg} alt="" {...decorImgProps} />
      ) : (
        <img className="floor-octopus" src={octopusImg} alt="" {...decorImgProps} />
      )}
      <img className="floor-anchor" src={anchorImg} alt="" {...decorImgProps} />
      <img className="floor-crab-chest" src={crabChestImg} alt="" {...decorImgProps} />
    </div>
  );
}

export function InvitationPage() {
  const [view, setView] = useState<"invite" | "gifts">("invite");
  const [modal, setModal] = useState<"location" | "rsvp" | "invite-guest" | null>(null);
  const [guestName, setGuestName] = useState("");
  const [invitedParamName, setInvitedParamName] = useState("");
  const [attending, setAttending] = useState(true);
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [customInviteName, setCustomInviteName] = useState("");
  const [siteUrl, setSiteUrl] = useState("");
  const [countdown, setCountdown] = useState("");
  const [ready, setReady] = useState(false);
  const [shared, setShared] = useState(false);
  const [copiedVenue, setCopiedVenue] = useState(false);
  const [copiedCustom, setCopiedCustom] = useState(false);
  const [shareError, setShareError] = useState(false);

  const [soundMuted, toggleSound] = useOceanMelody();

  useEffect(() => {
    setReady(true);
    setSiteUrl(window.location.href);
    setCountdown(getCountdownLabel(new Date()));
    const params = new URLSearchParams(window.location.search);
    const paramName = (params.get("nome") ?? params.get("convidado") ?? "").trim();
    if (paramName) {
      setGuestName(paramName);
      setInvitedParamName(paramName);
    }
  }, []);

  async function shareInvitation() {
    setShareError(false);
    try {
      if (navigator.share) {
        await navigator.share({
          title: "Kalel faz 1 aninho!",
          text: "O fundo do mar está em festa! Venha comemorar comigo em 21/01/2027, às 19h30.",
          url: window.location.href,
        });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        setShared(true);
      }
    } catch (error) {
      if (!(error instanceof Error && error.name === "AbortError")) setShareError(true);
    }
  }

  async function copyVenueDetails() {
    try {
      await navigator.clipboard.writeText(`${VENUE_NAME} — ${MAPS_URL}`);
      setCopiedVenue(true);
      window.setTimeout(() => setCopiedVenue(false), 2500);
    } catch {
      // Ignore clipboard failures in restricted contexts
    }
  }

  const personalUrl = buildPersonalInviteUrl(siteUrl, customInviteName);
  const personalInviteText = customInviteName.trim()
    ? `Olá, ${customInviteName.trim()}! O fundo do mar está em festa! Venha comemorar o 1º aninho do Kalel em 21/01/2027, às 19h30.\nConvite: ${personalUrl}`
    : `O fundo do mar está em festa! Venha comemorar o 1º aninho do Kalel em 21/01/2027, às 19h30.\nConvite: ${personalUrl}`;

  async function copyCustomInvite() {
    try {
      await navigator.clipboard.writeText(personalInviteText);
      setCopiedCustom(true);
      window.setTimeout(() => setCopiedCustom(false), 2500);
    } catch {
      // Ignore clipboard failures in restricted contexts
    }
  }

  const isGiftsView = view === "gifts";

  return (
    <main className="invitation-page">
      <button
        type="button"
        className="sound-toggle"
        onClick={toggleSound}
        aria-label={soundMuted ? "Ligar som do convite" : "Desligar som do convite"}
        aria-pressed={soundMuted}
      >
        {soundMuted ? <VolumeX size={17} /> : <Volume2 size={17} />}
      </button>

      {invitedParamName && (
        <div className="guest-greeting-pill" role="status">
          <Sparkles size={14} />
          <span>Convite especial para {invitedParamName}</span>
        </div>
      )}

      <article
        className="invitation-card"
        aria-label={
          isGiftsView
            ? "Sugestões de presentes para o aniversário de 1 ano do Kalel"
            : "Convite de aniversário de 1 ano do Kalel"
        }
      >
        <OceanBackdrop />
        <CardDecorations isGiftsView={isGiftsView} />

        {!isGiftsView ? (
          <section key="invite" className="card-content">
            <p className="opening-script">O fundo do mar está em festa!</p>

            <img
              className="top-whale"
              src={whaleImg}
              alt="Baleia azul sorridente em aquarela"
              fetchPriority="high"
              decoding="async"
            />

            <ScaleDisplayText
              text="Kalel"
              width={260}
              height={88}
              fontSize={80}
              className="name-svg"
            />

            <AgeBanner label="1 aninho" />

            <p className="invite-subtitle">
              Você está convidado para
              <br />
              comemorar o meu 1º aninho.
            </p>

            <div
              className="datetime-row"
              aria-label="Data e horário da festa: 21 de janeiro, quinta-feira, às 19 horas e 30 minutos"
            >
              <div className="datetime-col">
                <ScaleDisplayText
                  text="21.01"
                  width={132}
                  height={50}
                  fontSize={44}
                  className="datetime-svg"
                />
                <span className="datetime-sub">Quinta-feira</span>
              </div>

              <div className="datetime-center">
                <span className="datetime-as">às</span>
                <img
                  className="center-shell"
                  src={shellImg}
                  alt=""
                  loading="lazy"
                  decoding="async"
                />
              </div>

              <div className="datetime-col">
                <ScaleDisplayText
                  text="19:30"
                  width={132}
                  height={50}
                  fontSize={44}
                  className="datetime-svg"
                />
                <span className="datetime-sub">da noite</span>
              </div>
            </div>

            <div className="actions-row">
              <button type="button" className="action-tile" onClick={() => setView("gifts")}>
                <span className="action-circle">
                  <GiftBoxIcon />
                </span>
                <span className="action-label">
                  Dicas de
                  <br />
                  presentes
                </span>
              </button>

              <button type="button" className="action-tile" onClick={() => setModal("location")}>
                <span className="action-circle">
                  <LocationPinIcon />
                </span>
                <span className="action-label">
                  Acessar
                  <br />
                  Localização
                </span>
              </button>

              <button type="button" className="action-tile" onClick={() => setModal("rsvp")}>
                <span className="action-circle">
                  <HeartCheckIcon />
                </span>
                <span className="action-label">
                  Confirmar
                  <br />
                  presença
                </span>
              </button>
            </div>

            <p className="tap-hint">Toque para abrir</p>
          </section>
        ) : (
          <section key="gifts" className="card-content">
            <img
              className="top-octopus"
              src={octopusImg}
              alt="Polvo em aquarela usando fones de ouvido"
              fetchPriority="high"
              decoding="async"
            />

            <ScaleDisplayText
              text="Kalel"
              width={250}
              height={84}
              fontSize={76}
              className="name-svg"
            />

            <AgeBanner label="1 aninho" />

            <h1 className="gifts-heading">Sugestões de Presentes</h1>

            <div className="gift-ribbons">
              {GIFT_SUGGESTIONS.map((gift) => (
                <GiftRibbon key={gift.title} title={gift.title} subtitle={gift.subtitle} />
              ))}
            </div>

            <button type="button" className="back-to-invite-btn" onClick={() => setView("invite")}>
              <ArrowLeft size={14} />
              Voltar ao convite
            </button>
          </section>
        )}

        <SeabedScene isGiftsView={isGiftsView} />
      </article>

      <footer className="page-footer">
        {countdown && (
          <div className="countdown-pill">
            <Calendar size={13} />
            <span>{countdown}</span>
          </div>
        )}

        {ready && (
          <div className="footer-actions">
            <button type="button" className="share-button" onClick={shareInvitation}>
              {shared ? <Check size={15} /> : <Share2 size={15} />}
              {shared ? "Link copiado!" : "Compartilhar"}
              <ArrowUpRight size={14} />
            </button>

            <button type="button" className="share-button" onClick={() => setModal("invite-guest")}>
              <UserPlus size={15} />
              Enviar para convidado
            </button>
          </div>
        )}

        {shareError && (
          <p className="share-error" role="status">
            Não foi possível compartilhar. Copie o endereço desta página.
          </p>
        )}
      </footer>

      <Dialog
        open={modal !== null}
        onOpenChange={(open) => {
          if (!open) setModal(null);
        }}
      >
        <DialogContent className="invitation-dialog">
          <div className="dialog-symbol">
            {modal === "location" ? (
              <MapPin size={26} />
            ) : modal === "invite-guest" ? (
              <UserPlus size={26} />
            ) : (
              <Heart size={26} />
            )}
          </div>
          <DialogTitle className="dialog-heading">
            {modal === "location"
              ? "Local da festa"
              : modal === "invite-guest"
                ? "Enviar convite"
                : "Confirmar presença"}
          </DialogTitle>
          <DialogDescription className="dialog-description">
            {modal === "location"
              ? "Te esperamos para comemorar com a gente!"
              : modal === "invite-guest"
                ? "Crie o link com o nome do convidado para enviar pelo WhatsApp."
                : "Confirme pelo WhatsApp. Informe quem vai com você."}
          </DialogDescription>

          {modal === "location" ? (
            <>
              <div className="info-box">
                <MapPin className="info-box-icon" size={22} strokeWidth={1.6} />
                <p>
                  <strong>{VENUE_NAME}</strong>
                </p>
                <p>21 de janeiro de 2027 · 19h30</p>
              </div>
              <a className="dialog-cta" href={MAPS_URL} target="_blank" rel="noopener noreferrer">
                Abrir no Google Maps
                <ArrowUpRight size={16} />
              </a>
              <div className="dialog-secondary-actions">
                <a
                  className="dialog-chip-btn"
                  href={buildGoogleCalendarUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Calendar size={13} />
                  Google Agenda
                </a>
                <button type="button" className="dialog-chip-btn" onClick={downloadCalendarIcs}>
                  <Download size={13} />
                  Salvar (.ics)
                </button>
                <button type="button" className="dialog-chip-btn" onClick={copyVenueDetails}>
                  {copiedVenue ? <Check size={13} /> : <Copy size={13} />}
                  {copiedVenue ? "Copiado!" : "Copiar local"}
                </button>
              </div>
            </>
          ) : modal === "invite-guest" ? (
            <>
              <div className="rsvp-field">
                <label className="rsvp-label" htmlFor="custom-guest-name">
                  Nome do convidado ou família
                </label>
                <input
                  id="custom-guest-name"
                  className="rsvp-input"
                  type="text"
                  placeholder="Ex.: Tia Ana ou Família Silva"
                  value={customInviteName}
                  onChange={(e) => setCustomInviteName(e.target.value)}
                />
              </div>
              {personalUrl && <div className="personal-link-preview">{personalUrl}</div>}
              <a
                className="dialog-cta"
                href={`https://wa.me/?text=${encodeURIComponent(personalInviteText)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Enviar pelo WhatsApp
                <ArrowUpRight size={16} />
              </a>
              <button type="button" className="dialog-chip-btn" onClick={copyCustomInvite}>
                {copiedCustom ? <Check size={13} /> : <Copy size={13} />}
                {copiedCustom ? "Convite copiado!" : "Copiar mensagem + link"}
              </button>
            </>
          ) : (
            <>
              <div className="rsvp-toggle-group" role="group" aria-label="Resposta de presença">
                <button
                  type="button"
                  className={`rsvp-toggle-btn ${attending ? "is-active" : ""}`}
                  onClick={() => setAttending(true)}
                >
                  Vou comparecer
                </button>
                <button
                  type="button"
                  className={`rsvp-toggle-btn ${!attending ? "is-active" : ""}`}
                  onClick={() => setAttending(false)}
                >
                  Não poderei ir
                </button>
              </div>

              <div className="rsvp-field">
                <label className="rsvp-label" htmlFor="rsvp-guest-name">
                  Seu nome
                </label>
                <input
                  id="rsvp-guest-name"
                  className="rsvp-input"
                  type="text"
                  placeholder="Digite seu nome (opcional)"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                />
              </div>

              {attending && (
                <div className="rsvp-counters">
                  <div className="rsvp-counter-box">
                    <span className="rsvp-counter-label">Adultos</span>
                    <div className="rsvp-counter-controls">
                      <button
                        type="button"
                        className="rsvp-step-btn"
                        aria-label="Diminuir adultos"
                        disabled={adults <= 1}
                        onClick={() => setAdults((n) => Math.max(1, n - 1))}
                      >
                        -
                      </button>
                      <span className="rsvp-counter-value">{adults}</span>
                      <button
                        type="button"
                        className="rsvp-step-btn"
                        aria-label="Aumentar adultos"
                        disabled={adults >= 10}
                        onClick={() => setAdults((n) => Math.min(10, n + 1))}
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="rsvp-counter-box">
                    <span className="rsvp-counter-label">Crianças</span>
                    <div className="rsvp-counter-controls">
                      <button
                        type="button"
                        className="rsvp-step-btn"
                        aria-label="Diminuir crianças"
                        disabled={children <= 0}
                        onClick={() => setChildren((n) => Math.max(0, n - 1))}
                      >
                        -
                      </button>
                      <span className="rsvp-counter-value">{children}</span>
                      <button
                        type="button"
                        className="rsvp-step-btn"
                        aria-label="Aumentar crianças"
                        disabled={children >= 10}
                        onClick={() => setChildren((n) => Math.min(10, n + 1))}
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <a
                className="dialog-cta"
                href={buildWhatsappRsvpUrl({
                  guestName,
                  attending,
                  adults,
                  children,
                  siteUrl,
                })}
                target="_blank"
                rel="noopener noreferrer"
              >
                Confirmar pelo WhatsApp
                <ArrowUpRight size={16} />
              </a>
              <p className="pending-note">
                Ao confirmar, o WhatsApp abre com a mensagem pronta para enviar.
              </p>
            </>
          )}

          <button type="button" className="dialog-back" onClick={() => setModal(null)}>
            Voltar ao convite
          </button>
        </DialogContent>
      </Dialog>
    </main>
  );
}
