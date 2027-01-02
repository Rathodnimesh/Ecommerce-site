export function formatINR(amount) {
  const value = Number(amount) || 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: value % 1 === 0 ? 0 : 2,
  }).format(value);
}

export function formatDate(isoString) {
  if (!isoString) return "";
  try {
    let normalized = String(isoString).trim();
    // Ensure naive ISO timestamps from SQLite are interpreted as UTC
    if (
      normalized.includes("T") &&
      !normalized.endsWith("Z") &&
      !/[+-]\d{2}:\d{2}$/.test(normalized)
    ) {
      normalized += "Z";
    }
    return new Date(normalized).toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });
  } catch {
    return isoString;
  }
}

export function getFallbackImage(category = "Product", title = "") {
  const label = `${category}${title ? ` • ${title.slice(0, 18)}` : ""}`
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="450" viewBox="0 0 600 450">
    <rect width="600" height="450" fill="#eef2ff"/>
    <rect x="24" y="24" width="552" height="402" rx="18" fill="#ffffff" stroke="#c7d2fe" stroke-width="2"/>
    <circle cx="300" cy="190" r="48" fill="#e0e7ff"/>
    <path d="M280 190h40M300 170v40" stroke="#4f46e5" stroke-width="6" stroke-linecap="round"/>
    <text x="300" y="282" font-family="system-ui, sans-serif" font-size="22" font-weight="700" fill="#1e293b" text-anchor="middle">${label}</text>
  </svg>`;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export function getIndiaGreeting() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    hour: "numeric",
    hour12: false,
  }).formatToParts(new Date());
  const hourPart = parts.find((p) => p.type === "hour")?.value ?? "12";
  const hour = Number(hourPart) % 24;

  if (hour >= 5 && hour < 12) {
    return {
      text: "Good Morning",
      period: "morning",
      subtitle: "Fresh arrivals and everyday essentials to start your day.",
    };
  }
  if (hour >= 12 && hour < 17) {
    return {
      text: "Good Afternoon",
      period: "afternoon",
      subtitle: "Curated collections selected for your afternoon.",
    };
  }
  if (hour >= 17 && hour < 21) {
    return {
      text: "Good Evening",
      period: "evening",
      subtitle: "Unwind and explore tonight's signature collection.",
    };
  }
  return {
    text: "Good Night",
    period: "night",
    subtitle: "Shop effortlessly at your own pace tonight.",
  };
}

export function getIndiaTimeFormatted() {
  return new Date().toLocaleTimeString("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function getFriendlyDomain(rawUrl) {
  try {
    const u = new URL(rawUrl);
    if (u.hostname.includes("bing.com") && u.searchParams.get("u")) {
      const encoded = u.searchParams.get("u");
      const base64 = encoded.replace(/^a1/, "").replace(/-/g, "+").replace(/_/g, "/");
      const decoded = atob(base64);
      if (decoded.startsWith("http")) {
        return new URL(decoded).hostname.replace(/^www\./, "");
      }
    }
    return u.hostname.replace(/^www\./, "");
  } catch {
    return "product link";
  }
}

export function formatDescriptionSummary(text) {
  const raw = String(text || "").trim();
  if (!raw) return "";
  if (/^https?:\/\/\S+$/i.test(raw)) {
    return `External reference link (${getFriendlyDomain(raw)})`;
  }
  return raw.replace(/https?:\/\/\S+/gi, (url) => `[${getFriendlyDomain(url)}]`);
}

export function parseDescriptionTokens(text) {
  const raw = String(text || "").trim();
  if (!raw) return [];
  const urlRegex = /(https?:\/\/[^\s]+)/gi;
  const parts = [];
  let lastIndex = 0;
  let match;

  while ((match = urlRegex.exec(raw)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ type: "text", value: raw.slice(lastIndex, match.index) });
    }
    const url = match[0];
    parts.push({
      type: "url",
      value: url,
      label: getFriendlyDomain(url),
    });
    lastIndex = urlRegex.lastIndex;
  }

  if (lastIndex < raw.length) {
    parts.push({ type: "text", value: raw.slice(lastIndex) });
  }
  return parts;
}
