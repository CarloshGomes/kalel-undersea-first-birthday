import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useId, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  Check,
  Copy,
  Download,
  MailOpen,
  MapPin,
  Sparkles,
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
import sharkImg from "@/assets/illustrations/shark.webp";
import turtleImg from "@/assets/illustrations/turtle.webp";
import whaleImg from "@/assets/illustrations/whale.webp";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Kalel · 1 ano · 21 de janeiro de 2027" },
      {
        name: "description",
        content: "O fundo do mar está em festa! Venha comemorar o 1º ano do Kalel.",
      },
      { property: "og:title", content: "Kalel · 1 ano · 21 de janeiro de 2027" },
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

/* ------------------------------------------------------------------ */
/*  Invitation configuration (published defaults below)               */
/* ------------------------------------------------------------------ */

export interface GiftSuggestion {
  title: string;
  subtitle?: string;
}

export interface InvitationConfig {
  childName: string;
  /** Banner text, e.g. "1 ano" */
  ageLabel: string;
  /** Number used in messages, e.g. 1 */
  ageNumber: number;
  /** ISO date yyyy-mm-dd */
  eventDateISO: string;
  /** 24h time hh:mm */
  eventTime: string;
  venueName: string;
  mapsUrl: string;
  whatsappPhone: string;
  openingScript: string;
  welcomeText: string;
  /** Optional custom background image URL (CDN pointer, never embedded) */
  backgroundImageUrl: string;
  /** Accent colour for buttons/ribbons */
  accentColor: string;
  showShark: boolean;
  gifts: GiftSuggestion[];
}

export const DEFAULT_CONFIG: InvitationConfig = {
  childName: "Kalel",
  ageLabel: "1 ano",
  ageNumber: 1,
  eventDateISO: "2027-01-21",
  eventTime: "19:30",
  venueName: "BUFFET MIMOS TATY PREMIUM",
  mapsUrl: "https://maps.app.goo.gl/KrWgbTQVxtB4qWYq9?g_st=aw",
  whatsappPhone: "5565993380309",
  openingScript: "O fundo do mar está em festa!",
  welcomeText: "O fundo do mar está em festa e você é o nosso convidado especial!",
  backgroundImageUrl: "",
  accentColor: "#7ebbd8",
  showShark: true,
  gifts: [
    { title: "ROUPA TAM: 2 ou 3" },
    { title: "CALÇADO DO Nº 20 AO 23" },
    { title: "BRINQUEDO" },
  ],
};

/** "2027-01-21" -> { day: "21", month: "01", short: "21.01", year: 2027 } */
export function parseEventDate(iso: string): {
  day: string;
  month: string;
  short: string;
  full: string;
  year: number;
} {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m || !m[1] || !m[2] || !m[3])
    return { day: "21", month: "01", short: "21.01", full: "21/01/2027", year: 2027 };
  const [, year, month, day] = m;
  return {
    day,
    month,
    short: `${day}.${month}`,
    full: `${day}/${month}/${year}`,
    year: Number(year),
  };
}

/** Weekday label in pt-BR from the ISO date, e.g. "Quinta-feira" */
export function weekdayLabelFor(iso: string): string {
  const d = parseEventDate(iso);
  const date = new Date(d.year, Number(d.month) - 1, Number(d.day));
  const label = new Intl.DateTimeFormat("pt-BR", { weekday: "long" }).format(date);
  return label.charAt(0).toUpperCase() + label.slice(1);
}

/** "19:30" -> "19h30" */
export function formatTimeLabel(time: string): string {
  const m = /^(\d{1,2}):(\d{2})$/.exec(time);
  if (!m) return time;
  return `${m[1]}h${m[2]}`;
}

/** Period hint for the time of day: manhã / tarde / da noite */
export function periodLabelFor(time: string): string {
  const hour = Number(time.split(":")[0] ?? 19);
  if (hour < 12) return "da manhã";
  if (hour < 18) return "da tarde";
  return "da noite";
}

const STAR_ACCENTS: ReadonlyArray<{ top: string; left?: string; right?: string; color: string }> = [
  { top: "17%", left: "26%", color: "#88c0d9" },
  { top: "19%", right: "23%", color: "#e5b884" },
  { top: "53%", left: "10%", color: "#e5b884" },
  { top: "63%", right: "24%", color: "#e5b884" },
];

export interface RsvpPayload {
  guestName: string;
  attending: boolean;
  siteUrl: string;
  /** Optional override; defaults keep the published Kalel invite unchanged */
  config?: InvitationConfig;
}

export function buildWhatsappRsvpUrl({
  guestName,
  attending,
  siteUrl,
  config = DEFAULT_CONFIG,
}: RsvpPayload): string {
  const trimmedName = guestName.trim();
  const d = parseEventDate(config.eventDateISO);
  const when = `${d.full}, às ${formatTimeLabel(config.eventTime)}`;

  const lines = attending
    ? [`Olá! Quero confirmar minha presença no dia ${when}.`]
    : ["Infelizmente não poderei ir"];

  if (trimmedName) {
    lines.push(`Nome: ${trimmedName}`);
    if (siteUrl) lines.push(`Convite: ${siteUrl}`);
  } else {
    if (siteUrl) lines.push(`Convite: ${siteUrl}`);
    lines.push("Meu nome é: ");
  }

  const phone = config.whatsappPhone.replace(/\D/g, "");
  return `https://wa.me/${phone}?text=${encodeURIComponent(lines.join("\n"))}`;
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

function buildGoogleCalendarUrl(config: InvitationConfig = DEFAULT_CONFIG): string {
  const d = parseEventDate(config.eventDateISO);
  const [hh, mm] = config.eventTime.split(":");
  const startH = String(Number(hh)).padStart(2, "0");
  const start = `${d.year}${d.month}${d.day}T${startH}${mm ?? "00"}00`;
  const endHour = String((Number(hh) + 4) % 24).padStart(2, "0");
  const end = `${d.year}${d.month}${d.day}T${endHour}${mm ?? "00"}00`;
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `Aniversário de ${config.ageNumber} ano${config.ageNumber === 1 ? "" : "s"} do ${config.childName}`,
    dates: `${start}/${end}`,
    ctz: "America/Cuiaba",
    location: config.venueName,
    details: `${config.ageNumber}º ano do ${config.childName} — fundo do mar!\nMapa: ${config.mapsUrl}`,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function downloadCalendarIcs(config: InvitationConfig = DEFAULT_CONFIG) {
  const d = parseEventDate(config.eventDateISO);
  const [hh, mm] = config.eventTime.split(":");
  // America/Cuiaba is UTC-4 year-round (no DST): local 19:30 -> 23:30Z same day
  const startUtcHour = (Number(hh) + 4) % 24;
  const endUtcHour = (Number(hh) + 8) % 24;
  const icsLines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    `PRODID:-//${config.childName} ${config.ageNumber} Ano//Convite Interativo//PT-BR`,
    "BEGIN:VEVENT",
    `UID:${config.childName.toLowerCase()}-${config.ageNumber}-ano-${d.year}${d.month}${d.day}@convite`,
    "DTSTAMP:20261213T000000Z",
    `DTSTART:${d.year}${d.month}${d.day}T${String(startUtcHour).padStart(2, "0")}${mm ?? "00"}00Z`,
    `DTEND:${d.year}${d.month}${d.day}T${String(endUtcHour).padStart(2, "0")}${mm ?? "00"}00Z`,
    `SUMMARY:Aniversário de ${config.ageNumber} ano${config.ageNumber === 1 ? "" : "s"} do ${config.childName}`,
    `LOCATION:${config.venueName}`,
    `DESCRIPTION:${config.ageNumber}º ano do ${config.childName} — fundo do mar! Mapa: ${config.mapsUrl}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  const blob = new Blob([icsLines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `aniversario-${config.childName.toLowerCase()}-${config.ageNumber}-ano.ics`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  // Revoking immediately can cancel the download in some mobile browsers.
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function getCountdownLabel(now: Date, config: InvitationConfig = DEFAULT_CONFIG): string {
  const d = parseEventDate(config.eventDateISO);
  const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const eventUtc = Date.UTC(d.year, Number(d.month) - 1, Number(d.day));
  const diffDays = Math.round((eventUtc - todayUtc) / 86_400_000);
  const timeLabel = formatTimeLabel(config.eventTime);

  if (diffDays > 1) return `Faltam ${diffDays} dias para a festa · ${d.full}`;
  if (diffDays === 1) return `É amanhã! · ${d.full} às ${timeLabel}`;
  if (diffDays === 0) return `É hoje o grande dia! · ${timeLabel}`;
  return `Um dia inesquecível · ${d.full}`;
}

// "Fundo do Mar" — Mundo Bita (local audio file in public/audio).
const FUNDO_DO_MAR_BITA_SRC = "/audio/fundo-do-mar-bita.mp3";

// 44-byte silent WAV (data URI) used once to unlock WebKit audio playback.
const SILENT_WAV_DATA_URI =
  "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhIAQAC6QEAAK8T/9IOAA==";

/**
 * Plays "Fundo do Mar", do Mundo Bita, when sound is on.
 * Browsers block autoplay with sound, so playback starts on the first
 * user gesture (pointer/touch/keydown) or when the guest taps the sound
 * toggle. The envelope overlay is a <button>, so gestures on it (shell
 * included) also reach these window listeners.
 * Returns [isPlaying, toggleSound]: muted starts false, but "playing"
 * only becomes true once playback actually begins.
 */
function useOceanMelody(): {
  isPlaying: boolean;
  toggleSound: () => void;
  unlockAndPlay: () => void;
} {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const unlockedRef = useRef(false);
  const [muted, setMuted] = useState(false);
  const [playing, setPlaying] = useState(false);

  // Keep the latest mute value reachable from the gesture listeners.
  const mutedRef = useRef(muted);
  mutedRef.current = muted;

  useEffect(() => {
    let audio = document.getElementById("ocean-melody-audio") as HTMLAudioElement | null;
    if (!audio) {
      audio = document.createElement("audio");
      audio.id = "ocean-melody-audio";
      audio.src = FUNDO_DO_MAR_BITA_SRC;
      document.body.appendChild(audio);
    }
    audioRef.current = audio;
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = 0.9;
    audio.setAttribute("playsinline", "");

    function handlePlay() {
      setPlaying(true);
    }
    function handlePause() {
      setPlaying(false);
    }
    const audioEl = audio;
    audioEl.addEventListener("play", handlePlay);
    audioEl.addEventListener("pause", handlePause);

    function playReal() {
      if (mutedRef.current) return;
      try {
        const result = audioEl.play() as unknown as Promise<void> | undefined;
        result?.catch(() => {
          // Blocked again (e.g. iOS revoked it): reset unlock so the next
          // genuine tap (touchend/click) can retry the whole sequence.
          unlockedRef.current = false;
        });
      } catch {
        unlockedRef.current = false;
      }
    }

    // ONE-TIME unlock: play a tiny silent WAV inside a genuine user gesture
    // (touchend/click — NOT touchstart/pointerdown, which iOS does not count
    // as activation for audio). WebKit then marks THIS element allowed for
    // the rest of the session, so the real song can play right after.
    function unlockOnce() {
      if (unlockedRef.current || mutedRef.current) return;
      const el = audioRef.current;
      if (!el) return;
      const prevSrc = el.src;
      el.muted = true;
      el.src = SILENT_WAV_DATA_URI;
      let settled = false;
      const finish = (ok: boolean) => {
        if (settled) return;
        settled = true;
        el.removeEventListener("playing", onPlaying);
        el.removeEventListener("error", onError);
        if (ok) {
          unlockedRef.current = true;
          try { el.pause(); } catch { /* noop */ }
          el.currentTime = 0;
        }
        el.muted = false;
        el.src = prevSrc;
        el.load();
        if (!mutedRef.current) playReal();
      };
      function onPlaying() { finish(true); }
      function onError() { finish(false); }
      el.addEventListener("playing", onPlaying);
      el.addEventListener("error", onError);
      try {
        const played = el.play() as unknown as Promise<void> | undefined;
        played?.catch(() => finish(false));
        // Safety net for browsers that resolve play() without firing
        // "playing" promptly.
        window.setTimeout(() => finish(unlockedRef.current), 600);
      } catch {
        finish(false);
      }
    }

    function tryStart() {
      if (mutedRef.current) return;
      if (unlockedRef.current) playReal();
      else unlockOnce();
    }

    // touchend + click are the events that grant user activation on iOS;
    // touchstart/pointerdown do not. Keydown covers desktop keyboards.
    const opts: AddEventListenerOptions = { passive: true };
    window.addEventListener("touchend", tryStart, opts);
    window.addEventListener("click", tryStart);
    window.addEventListener("keydown", tryStart);

    return () => {
      window.removeEventListener("touchend", tryStart);
      window.removeEventListener("click", tryStart);
      window.removeEventListener("keydown", tryStart);
      audio.removeEventListener("play", handlePlay);
      audio.removeEventListener("pause", handlePause);
      try {
        audio.pause();
      } catch {
        /* noop */
      }
      audioRef.current = null;
    };
  }, []);

  function unlockAndPlay() {
    if (mutedRef.current) return;
    const audio = audioRef.current;
    if (!audio) return;
    if (unlockedRef.current) {
      if (audio.paused) {
        try {
          const result = audio.play() as unknown as Promise<void> | undefined;
          result?.catch(() => {
            unlockedRef.current = false;
          });
        } catch {
          unlockedRef.current = false;
        }
      }
      return;
    }
    // Not unlocked yet: run the silent-WAV unlock directly. This call
    // happens synchronously inside the envelope's real click handler (or the
    // sound toggle's), which iOS counts as user activation.
    const el = audio;
    const prevSrc = el.src;
    el.muted = true;
    el.src = SILENT_WAV_DATA_URI;
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      el.removeEventListener("playing", done);
      el.removeEventListener("error", done);
      try { el.pause(); } catch { /* noop */ }
      el.currentTime = 0;
      el.muted = false;
      el.src = prevSrc;
      el.load();
      if (!mutedRef.current) {
        try {
          const result = el.play() as unknown as Promise<void> | undefined;
          result?.catch(() => {
            unlockedRef.current = false;
          });
        } catch {
          unlockedRef.current = false;
        }
      }
    };
    function done() {
      unlockedRef.current = true;
      finish();
    }
    el.addEventListener("playing", done);
    el.addEventListener("error", done);
    try {
      const played = el.play() as unknown as Promise<void> | undefined;
      played?.catch(() => {
        // Unlock failed this tap; a later real tap will retry.
      });
      window.setTimeout(finish, 600);
    } catch {
      finish();
    }
  }

  function toggleSound() {
    const next = !mutedRef.current;
    mutedRef.current = next;
    setMuted(next);
    const audio = audioRef.current;
    if (!audio) return;
    if (next) {
      try {
        audio.pause();
      } catch {
        /* noop */
      }
    } else if (unlockedRef.current) {
      try {
        const result = audio.play() as unknown as Promise<void> | undefined;
        result?.catch(() => {
          mutedRef.current = true;
          setMuted(true);
          unlockedRef.current = false;
        });
      } catch {
        mutedRef.current = true;
        setMuted(true);
        unlockedRef.current = false;
      }
    } else {
      // First manual enable: run the same unlock as a tap on the envelope.
      unlockAndPlay();
    }
  }

  return { isPlaying: playing, toggleSound, unlockAndPlay };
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
          <stop offset="0%" stopColor="#16407c" />
          <stop offset="55%" stopColor="#0a2a5e" />
          <stop offset="100%" stopColor="#061c42" />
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
            floodColor="#061c42"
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

function GiftRibbon({
  title,
  subtitle,
  accentColor = "#7ebbd8",
}: {
  title: string;
  subtitle?: string | undefined;
  accentColor?: string;
}) {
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
            <stop offset="0%" stopColor={accentColor} />
            <stop offset="22%" stopColor="#95cce5" />
            <stop offset="78%" stopColor="#83bfd9" />
            <stop offset="100%" stopColor={accentColor} />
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

function CheckOnlyIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <path
        className="icon-check-pop"
        d="M5 14.5L11 20.5L23 7.5"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function OceanBackdrop() {
  return (
    <span className="ocean-backdrop" aria-hidden="true">
      <div className="ocean-sunray sunray-1" />
      <div className="ocean-sunray sunray-2" />
      <div className="ocean-sunray sunray-3" />
      <div className="ocean-caustic" />
      <svg
        className="ocean-waves"
        viewBox="0 0 860 60"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          className="wave wave-back"
          d="M0 34 Q54 12 108 34 T216 34 T324 34 T432 34 T540 34 T648 34 T756 34 T864 34 L864 60 L0 60 Z"
        />
        <path
          className="wave wave-front"
          d="M0 42 Q54 22 108 42 T216 42 T324 42 T432 42 T540 42 T648 42 T756 42 T864 42 L864 60 L0 60 Z"
        />
      </svg>
      <span className="rising-bubble rb-1" />
      <span className="rising-bubble rb-2" />
      <span className="rising-bubble rb-3" />
      <span className="rising-bubble rb-4" />
      <span className="rising-bubble rb-5" />
      <span className="rising-bubble rb-6" />
    </span>
  );
}

const decorImgProps = { loading: "lazy", decoding: "async" } as const;

function CardDecorations({
  isGiftsView,
  config,
}: {
  isGiftsView: boolean;
  config: InvitationConfig;
}) {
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

      {config.showShark && <img className="char-shark" src={sharkImg} alt="" {...decorImgProps} />}
      <img className="char-jellyfish" src={jellyfishImg} alt="" {...decorImgProps} />
      <img className="char-seahorse" src={seahorseImg} alt="" {...decorImgProps} />
      {!isGiftsView && (
        <img className="char-turtle char-turtle-swim" src={turtleImg} alt="" {...decorImgProps} />
      )}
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

type EnvelopeState = "sealed" | "opening" | "letter-out" | "leaving" | "open";

function EnvelopeOpening({
  state,
  dateLabel,
  onOpen,
}: {
  state: EnvelopeState;
  dateLabel: string;
  onOpen: () => void;
}) {
  // Random sea life on the screen around the envelope — new layout every visit:
  // 20 little fish plus a whale, octopus, shark and turtle.
  const [screenFish] = useState(() => {
    const rand = (min: number, max: number) => Math.round(min + Math.random() * (max - min));
    const sources = [fishYellowImg, fishCoralImg, fishBlueImg];
    const fish = Array.from({ length: 20 }, () => {
      // Keep the centre clear so the envelope and title stay readable.
      const upper = Math.random() > 0.5;
      return {
        top: upper ? `${rand(2, 22)}%` : `${rand(66, 92)}%`,
        left: `${rand(1, 88)}%`,
        src: sources[rand(0, sources.length - 1)] ?? fishYellowImg,
        width: rand(24, 46),
        duration: rand(45, 100) / 10,
        delay: -rand(0, 90) / 10,
        drift: rand(14, 36),
        flipped: Math.random() > 0.5,
      };
    });
    const corners = [
      { top: "6%", left: "4%" },
      { top: "8%", left: "74%" },
      { top: "78%", left: "5%" },
      { top: "80%", left: "72%" },
    ].sort(() => Math.random() - 0.5);
    const specials = [
      { src: whaleImg, width: rand(84, 108) },
      { src: octopusImg, width: rand(64, 84) },
      { src: sharkImg, width: rand(108, 138) },
      { src: turtleImg, width: rand(78, 98) },
    ].map((special, idx) => ({
      ...special,
      top: corners[idx]?.top ?? "8%",
      left: corners[idx]?.left ?? "8%",
      duration: rand(80, 140) / 10,
      delay: -rand(0, 90) / 10,
      drift: rand(12, 26),
      flipped: Math.random() > 0.5,
    }));
    return [...fish, ...specials];
  });
  // Random sea life on the letter — new layout on every visit:
  // 20 little fish plus a whale, octopus, shark and turtle.
  const [letterFish] = useState(() => {
    const rand = (min: number, max: number) => Math.round(min + Math.random() * (max - min));
    const sources = [fishYellowImg, fishCoralImg, fishBlueImg];
    const fish = Array.from({ length: 20 }, () => ({
      top: `${rand(3, 82)}%`,
      left: `${rand(1, 78)}%`,
      src: sources[rand(0, sources.length - 1)] ?? fishYellowImg,
      width: rand(18, 34),
      duration: rand(40, 90) / 10,
      delay: -rand(0, 80) / 10,
      drift: rand(12, 32),
      flipped: Math.random() > 0.5,
    }));
    const corners = [
      { top: "5%", left: "3%" },
      { top: "6%", left: "64%" },
      { top: "62%", left: "4%" },
      { top: "64%", left: "62%" },
    ].sort(() => Math.random() - 0.5);
    const specials = [
      { src: whaleImg, width: rand(58, 76) },
      { src: octopusImg, width: rand(44, 58) },
      { src: sharkImg, width: rand(72, 92) },
      { src: turtleImg, width: rand(52, 68) },
    ].map((special, idx) => ({
      ...special,
      top: corners[idx]?.top ?? "10%",
      left: corners[idx]?.left ?? "10%",
      duration: rand(70, 120) / 10,
      delay: -rand(0, 80) / 10,
      drift: rand(10, 22),
      flipped: Math.random() > 0.5,
    }));
    return [...fish, ...specials];
  });
  return (
    <button
      type="button"
      className={`envelope-overlay is-${state}`}
      onClick={onOpen}
      disabled={state !== "sealed"}
      aria-label="Abrir o convite"
      autoFocus={state === "sealed"}
    >
      <OceanBackdrop />
      {screenFish.map((fish, idx) => (
        <img
          key={idx}
          className="envelope-screen-fish"
          src={fish.src}
          alt=""
          decoding="async"
          style={
            {
              top: fish.top,
              left: fish.left,
              width: `${fish.width}px`,
              "--drift": `${fish.drift}px`,
              animationDuration: `${fish.duration}s`,
              animationDelay: `${fish.delay}s`,
              transform: fish.flipped ? "scaleX(-1)" : undefined,
            } as React.CSSProperties
          }
        />
      ))}
      <span className="envelope-content">
        <span className="envelope-kicker">Você recebeu um convite</span>
        <span className="envelope-stage" aria-hidden="true">
          <span className="envelope-back" />
          <span className="envelope-letter">
            {letterFish.map((fish, idx) => (
              <img
                key={idx}
                className="envelope-letter-fish"
                src={fish.src}
                alt=""
                decoding="async"
                style={
                  {
                    top: fish.top,
                    left: fish.left,
                    width: `${fish.width}px`,
                    "--drift": `${fish.drift}px`,
                    animationDuration: `${fish.duration}s`,
                    animationDelay: `${fish.delay}s`,
                    transform: fish.flipped ? "scaleX(-1)" : undefined,
                  } as React.CSSProperties
                }
              />
            ))}
            <span className="envelope-letter-top">
              <img className="envelope-letter-whale" src={whaleImg} alt="" {...decorImgProps} />
            </span>
            <span className="envelope-letter-script">Kalel faz 1 ano!</span>
            <span className="envelope-letter-date">{dateLabel}</span>
            <span className="envelope-letter-lines" aria-hidden="true">
              <svg viewBox="0 0 120 10" preserveAspectRatio="none">
                <path
                  d="M1 5 Q 10 1, 20 5 T 40 5 T 60 5 T 80 5 T 100 5 T 119 5"
                  fill="none"
                  stroke="rgba(96, 125, 60, 0.45)"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
              <svg viewBox="0 0 84 10" preserveAspectRatio="none">
                <path
                  d="M1 5 Q 10 1, 20 5 T 40 5 T 60 5 T 83 5"
                  fill="none"
                  stroke="rgba(96, 125, 60, 0.38)"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </span>
          <span className="envelope-body">
            <svg
              className="envelope-lines"
              viewBox="0 0 340 227"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path d="M0 227 L170 118 L340 227 Z" fill="rgba(255,255,255,0.15)" />
              <path d="M0 0 L0 227 L170 118 Z" fill="rgba(30,75,110,0.05)" />
              <path d="M340 0 L340 227 L170 118 Z" fill="rgba(30,75,110,0.09)" />
              <path
                d="M2 68 L170 156 L338 68"
                fill="none"
                stroke="rgba(255,255,255,0.75)"
                strokeWidth="2"
              />
              <path
                d="M2 225 L122 142"
                fill="none"
                stroke="rgba(255,255,255,0.5)"
                strokeWidth="2"
              />
              <path
                d="M338 225 L218 142"
                fill="none"
                stroke="rgba(255,255,255,0.5)"
                strokeWidth="2"
              />
            </svg>
          </span>
          <span className="envelope-flap" />
          <span className="envelope-shell-seal">
            <img
              className="envelope-shell-img"
              src={shellImg}
              alt=""
              decoding="async"
            />
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <i key={i} className="seal-particle" style={{ "--i": i } as React.CSSProperties} />
            ))}
          </span>
        </span>
        <span className="envelope-hint">
          <MailOpen size={16} />
          Toque no envelope para abrir
        </span>
      </span>
    </button>
  );
}

export function InvitationPage() {
  const [view, setView] = useState<"invite" | "gifts">("invite");
  const [modal, setModal] = useState<"location" | "rsvp" | null>(null);
  const config = DEFAULT_CONFIG;
  const [guestName, setGuestName] = useState("");
  const [invitedParamName, setInvitedParamName] = useState("");
  const [attending, setAttending] = useState(true);
  const [siteUrl, setSiteUrl] = useState("");
  const [countdown, setCountdown] = useState("");
  const [copiedVenue, setCopiedVenue] = useState(false);
  const copiedTimerRef = useRef<number | null>(null);
  const [envelopeState, setEnvelopeState] = useState<EnvelopeState>("sealed");
  const envelopeTimersRef = useRef<number[]>([]);
  const cardRef = useRef<HTMLElement | null>(null);

  const { isPlaying: soundPlaying, toggleSound, unlockAndPlay } = useOceanMelody();

  useEffect(() => {
    setSiteUrl(window.location.href);
    setCountdown(getCountdownLabel(new Date(), DEFAULT_CONFIG));
    const params = new URLSearchParams(window.location.search);
    const paramName = (params.get("nome") ?? params.get("convidado") ?? "").trim();
    if (paramName) {
      setGuestName(paramName);
      setInvitedParamName(paramName);
    }
  }, []);

  // Lock page scroll while the sealed envelope covers the invitation.
  useEffect(() => {
    if (envelopeState === "open") return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [envelopeState]);

  useEffect(() => {
    return () => {
      envelopeTimersRef.current.forEach((id) => window.clearTimeout(id));
      envelopeTimersRef.current = [];
      if (copiedTimerRef.current !== null) window.clearTimeout(copiedTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (envelopeState !== "open") return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "";
    const focusTimer = window.setTimeout(() => {
      try {
        cardRef.current?.focus({ preventScroll: true });
      } catch {
        /* noop */
      }
    }, 450);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
    };
  }, [envelopeState]);

  function handleOpenEnvelope() {
    if (envelopeState !== "sealed") return;
    unlockAndPlay();
    let reduced = false;
    try {
      reduced =
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch {
      reduced = false;
    }
    const later = (fn: () => void, ms: number) => {
      const id = window.setTimeout(fn, ms);
      envelopeTimersRef.current.push(id);
    };
    setEnvelopeState("opening");
    if (reduced) {
      later(() => setEnvelopeState("letter-out"), 60);
      later(() => setEnvelopeState("leaving"), 120);
      later(() => setEnvelopeState("open"), 180);
    } else {
      later(() => setEnvelopeState("letter-out"), 650);
      later(() => setEnvelopeState("leaving"), 1400);
      later(() => setEnvelopeState("open"), 1850);
    }
  }

  async function copyVenueDetails() {
    try {
      await navigator.clipboard.writeText(`${config.venueName} — ${config.mapsUrl}`);
      setCopiedVenue(true);
      if (copiedTimerRef.current !== null) window.clearTimeout(copiedTimerRef.current);
      copiedTimerRef.current = window.setTimeout(() => setCopiedVenue(false), 2500);
    } catch {
      // Ignore clipboard failures in restricted contexts (e.g. insecure origin).
      try {
        const textarea = document.createElement("textarea");
        textarea.value = `${config.venueName} — ${config.mapsUrl}`;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        const ok = document.execCommand("copy");
        textarea.remove();
        if (ok) {
          setCopiedVenue(true);
          if (copiedTimerRef.current !== null) window.clearTimeout(copiedTimerRef.current);
          copiedTimerRef.current = window.setTimeout(() => setCopiedVenue(false), 2500);
        }
      } catch {
        /* noop */
      }
    }
  }

  const eventDate = parseEventDate(config.eventDateISO);
  const weekdayLabel = weekdayLabelFor(config.eventDateISO);
  const timeLabel = formatTimeLabel(config.eventTime);
  const nameFontSize = config.childName.length > 10 ? 56 : config.childName.length > 6 ? 68 : 80;
  const isGiftsView = view === "gifts";

  return (
    <main
      className="invitation-page"
      style={
        {
          "--invite-accent": config.accentColor,
          ...(config.backgroundImageUrl
            ? { backgroundImage: `url(${config.backgroundImageUrl})` }
            : {}),
        } as React.CSSProperties
      }
    >
      <button
        type="button"
        className={
          "sound-toggle" + (envelopeState !== "open" ? " sound-toggle-above-envelope" : "")
        }
        onClick={toggleSound}
        aria-label={soundPlaying ? "Desligar som do convite" : "Ligar som do convite"}
        aria-pressed={!soundPlaying}
      >
        {soundPlaying ? <Volume2 size={17} /> : <VolumeX size={17} />}
      </button>

      {invitedParamName && (
        <div className="guest-greeting-pill" role="status">
          <Sparkles size={14} />
          <span>Convite especial para {invitedParamName}</span>
        </div>
      )}

      <article
        ref={cardRef}
        tabIndex={-1}
        className={"invitation-card" + (envelopeState === "open" ? " is-revealed" : "")}
        aria-label={
          isGiftsView
            ? `Sugestões de presente para o aniversário de ${config.ageNumber} ano${config.ageNumber === 1 ? "" : "s"} do ${config.childName}`
            : `Convite de aniversário de ${config.ageNumber} ano${config.ageNumber === 1 ? "" : "s"} do ${config.childName}`
        }
      >
        <OceanBackdrop />
        <CardDecorations isGiftsView={isGiftsView} config={config} />

        {!isGiftsView ? (
          <section key="invite" className="card-content">
            <p className="opening-script">{config.openingScript}</p>

            <img
              className="top-whale"
              src={whaleImg}
              alt="Baleia azul sorridente em aquarela"
              fetchPriority="high"
              decoding="async"
            />

            <ScaleDisplayText
              text={config.childName}
              width={260}
              height={88}
              fontSize={nameFontSize}
              className="name-svg"
            />

            <AgeBanner label={config.ageLabel} />

            <p className="invite-subtitle">{config.welcomeText}</p>

            <div
              className="datetime-row"
              role="group"
              aria-label={`Data e horário da festa: ${eventDate.day} de ${eventDate.month}, ${weekdayLabel}, às ${config.eventTime}`}
            >
              <div className="datetime-col">
                <ScaleDisplayText
                  text={eventDate.short}
                  width={132}
                  height={50}
                  fontSize={44}
                  className="datetime-svg"
                />
                <span className="datetime-sub">{weekdayLabel}</span>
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
                  text={config.eventTime}
                  width={132}
                  height={50}
                  fontSize={44}
                  className="datetime-svg"
                />
                <span className="datetime-sub">{periodLabelFor(config.eventTime)}</span>
              </div>
            </div>

            <div className="actions-row">
              <button type="button" className="action-tile" onClick={() => setView("gifts")}>
                <span className="action-circle">
                  <GiftBoxIcon />
                </span>
                <span className="action-label">
                  Sugestões de
                  <br />
                  presente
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
                  <CheckOnlyIcon />
                </span>
                <span className="action-label">
                  Confirmar
                  <br />
                  presença
                </span>
              </button>
            </div>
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
              text={config.childName}
              width={250}
              height={84}
              fontSize={Math.round(nameFontSize * 0.95)}
              className="name-svg"
            />

            <AgeBanner label={config.ageLabel} />

            <h1 className="gifts-heading">Sugestões de Presente</h1>

            <div className="gift-ribbons">
              {config.gifts.map((gift) => (
                <GiftRibbon
                  key={gift.title}
                  title={gift.title}
                  subtitle={gift.subtitle}
                  accentColor={config.accentColor}
                />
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
      </footer>

      {envelopeState !== "open" && (
        <EnvelopeOpening
          state={envelopeState}
          dateLabel={`${eventDate.short} · ${timeLabel}`}
          onOpen={handleOpenEnvelope}
        />
      )}

      <Dialog
        open={modal !== null}
        onOpenChange={(open) => {
          if (!open) setModal(null);
        }}
      >
        <DialogContent className="invitation-dialog">
          <div className="dialog-symbol">
            {modal === "location" ? <MapPin size={26} /> : <Check size={26} strokeWidth={2.75} />}
          </div>
          <DialogTitle className="dialog-heading">
            {modal === "location" ? "Local da festa" : "Confirmar presença"}
          </DialogTitle>
          <DialogDescription className="dialog-description">
            {modal === "location"
              ? "Te esperamos para comemorar com a gente!"
              : "Confirme pelo WhatsApp."}
          </DialogDescription>

          {modal === "location" ? (
            <>
              <div className="info-box">
                <MapPin className="info-box-icon" size={22} strokeWidth={1.6} />
                <p>
                  <strong>{config.venueName}</strong>
                </p>
                <p>
                  {eventDate.day}/{eventDate.month}/{eventDate.year} · {timeLabel}
                </p>
              </div>
              <a
                className="dialog-cta"
                href={config.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Abrir no Google Maps
                <ArrowUpRight size={16} />
              </a>
              <div className="dialog-secondary-actions">
                <a
                  className="dialog-chip-btn"
                  href={buildGoogleCalendarUrl(config)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Calendar size={13} />
                  Google Agenda
                </a>
                <button
                  type="button"
                  className="dialog-chip-btn"
                  onClick={() => downloadCalendarIcs(config)}
                >
                  <Download size={13} />
                  Salvar (.ics)
                </button>
                <button type="button" className="dialog-chip-btn" onClick={copyVenueDetails}>
                  {copiedVenue ? <Check size={13} /> : <Copy size={13} />}
                  {copiedVenue ? "Copiado!" : "Copiar local"}
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="rsvp-toggle-group" role="group" aria-label="Resposta de presença">
                <button
                  type="button"
                  className={`rsvp-toggle-btn ${attending ? "is-active" : ""}`}
                  aria-pressed={attending}
                  onClick={() => setAttending(true)}
                >
                  Vou comparecer
                </button>
                <button
                  type="button"
                  className={`rsvp-toggle-btn ${!attending ? "is-active" : ""}`}
                  aria-pressed={!attending}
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

              <a
                className="dialog-cta"
                href={buildWhatsappRsvpUrl({
                  guestName,
                  attending,
                  siteUrl,
                  config,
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
