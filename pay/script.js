import React, { createElement } from "react";
import { createRoot } from "react-dom/client";
import Topography from "./vendor/Topography.jsx";
import { TonConnectUI, THEME, toUserFriendlyAddress } from "@tonconnect/ui";

const CONFIG = window.PAY_CONFIG;
if (!CONFIG) throw new Error("PAY_CONFIG is missing. Check that config.js loads before assets/app.js.");

const WALLET = CONFIG.wallet;
const TOPOGRAPHY_SETTINGS = CONFIG.topography;
const $ = (selector) => document.querySelector(selector);
const CARD_SYMBOLS = Array.isArray(CONFIG.cardSymbols)
  ? CONFIG.cardSymbols.filter((path) => typeof path === "string" && path.length > 0)
  : [];
const cardSymbolImage = $("#cardRandomSymbol");
const cardScene = $("#cardScene");
const walletFront = $("#walletFront");
const walletAddressLabel = $("#walletAddressLabel");
const cardFlip = $("#cardFlip");
const qrChip = $("#qrChip");
const walletBack = $("#walletBack");
const qrCopyButton = $("#qrCopyButton");
const walletConnectButton = $("#walletConnectButton");
const walletConnectLabel = $("#walletConnectLabel");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const CARD_STAR_POSITIONS = [
  [23.5459, 21.3636], [84.4865, 70.9091], [8.03243, 10], [67.3135, 88.6364],
  [32.9649, 28.1818], [61.4946, 62.7273], [67.0351, 74.5455], [18.8351, 9.09091],
  [34.3486, 16.3636], [15.2351, 30.4545], [47.8378, 10.9091], [59.1892, 24.0909],
  [76.7568, 12.7273], [91.3514, 21.8182], [89.1892, 50.9091], [78.9189, 60],
  [48.9189, 68.6364], [38.3784, 78.1818], [12.7027, 65.9091], [25.6757, 50.9091]
];
const ADDRESS_SCRAMBLE_CHARACTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
const ADDRESS_SCRAMBLE_DURATION_MS = 800;
const ADDRESS_SCRAMBLE_TICK_MS = 42;
let walletAddressAnimationFrame = 0;
let walletAddressAnimationToken = 0;

function setRandomCardSymbol() {
  if (!cardSymbolImage || CARD_SYMBOLS.length === 0) return;

  const symbolPath = CARD_SYMBOLS[Math.floor(Math.random() * CARD_SYMBOLS.length)];
  cardSymbolImage.setAttribute("href", symbolPath);
  cardSymbolImage.setAttributeNS("http://www.w3.org/1999/xlink", "xlink:href", symbolPath);
}

function mountCardStars() {
  if (!walletFront || walletFront.querySelector(".card-stars")) return;

  const shine = walletFront.querySelector(".card-shine");
  if (!shine) return;

  const stars = document.createElement("div");
  stars.className = "card-stars";
  stars.setAttribute("aria-hidden", "true");

  CARD_STAR_POSITIONS.forEach(([left, top], index) => {
    const star = document.createElement("i");
    const duration = 2.1 + ((index * 0.533) % 1.3);
    const delay = -((index * 0.73) % 2.1);
    star.style.left = `${left}%`;
    star.style.top = `${top}%`;
    star.style.animationDuration = `${duration.toFixed(3)}s`;
    star.style.animationDelay = `${delay.toFixed(2)}s`;
    stars.append(star);
  });

  shine.after(stars);
}

function cancelWalletAddressAnimation() {
  walletAddressAnimationToken += 1;
  if (!walletAddressAnimationFrame) return;
  window.cancelAnimationFrame(walletAddressAnimationFrame);
  walletAddressAnimationFrame = 0;
}

function animateWalletAddress(characters) {
  if (reducedMotion || characters.length === 0) return;

  const token = walletAddressAnimationToken;
  const startedAt = performance.now();
  const update = (timestamp) => {
    if (token !== walletAddressAnimationToken) return;

    const elapsed = timestamp - startedAt;
    const step = Math.floor(elapsed / ADDRESS_SCRAMBLE_TICK_MS);
    characters.forEach((character) => {
      if (elapsed >= character.settleAt) {
        character.element.textContent = character.target;
        character.element.classList.remove("is-scrambling");
      } else if (step !== character.lastStep) {
        character.lastStep = step;
        character.element.textContent = ADDRESS_SCRAMBLE_CHARACTERS[
          Math.floor(Math.random() * ADDRESS_SCRAMBLE_CHARACTERS.length)
        ];
      }
    });

    if (elapsed < ADDRESS_SCRAMBLE_DURATION_MS) {
      walletAddressAnimationFrame = window.requestAnimationFrame(update);
      return;
    }

    characters.forEach(({ element, target }) => {
      element.textContent = target;
      element.classList.remove("is-scrambling");
    });
    walletAddressAnimationFrame = 0;
  };

  walletAddressAnimationFrame = window.requestAnimationFrame(update);
}

function setWalletAddressLabel({ animate = false } = {}) {
  if (!walletAddressLabel) return;

  cancelWalletAddressAnimation();
  const shouldAnimate = animate && !reducedMotion;
  const characters = [];
  const groups = WALLET.address.match(/.{1,4}/g) ?? [];
  const columns = [groups.slice(0, 6).join(" "), groups.slice(6).join(" ")];
  walletAddressLabel.replaceChildren(...columns.filter(Boolean).map((text) => {
    const column = document.createElement("span");
    for (const target of text) {
      const character = document.createElement("span");
      character.className = "wallet-address-character";
      character.textContent = shouldAnimate && target !== " "
        ? ADDRESS_SCRAMBLE_CHARACTERS[Math.floor(Math.random() * ADDRESS_SCRAMBLE_CHARACTERS.length)]
        : target;

      if (shouldAnimate && target !== " ") {
        character.classList.add("is-scrambling");
        characters.push({
          element: character,
          target,
          settleAt: 300 + Math.random() * 480,
          lastStep: 0
        });
      }
      column.append(character);
    }
    return column;
  }));

  if (shouldAnimate) animateWalletAddress(characters);
}

function mountTopography() {
  const mountPoint = $("#aeroRoot");
  const { sourceUrl: _sourceUrl, ...settings } = TOPOGRAPHY_SETTINGS;
  if (typeof window.WebGL2RenderingContext === "undefined") document.body.classList.add("topography-fallback");
  createRoot(mountPoint).render(createElement(Topography, settings));
}

function setFlipped(flipped) {
  const wasFlipped = cardFlip.classList.contains("is-flipped");
  cardFlip.classList.toggle("is-flipped", flipped);
  qrChip.setAttribute("aria-pressed", String(flipped));
  qrChip.setAttribute("aria-label", flipped ? "Return to wallet card front" : "Show wallet QR code");
  if (wasFlipped && !flipped) setWalletAddressLabel({ animate: true });
}

qrChip.addEventListener("click", (event) => {
  event.stopPropagation();
  setFlipped(!cardFlip.classList.contains("is-flipped"));
});

function copyWithLegacyClipboard(value) {
  const field = document.createElement("textarea");
  field.value = value;
  field.setAttribute("readonly", "");
  field.style.position = "fixed";
  field.style.top = "-1000px";
  field.style.opacity = "0";
  document.body.append(field);
  field.select();
  field.setSelectionRange(0, field.value.length);
  const copied = document.execCommand("copy");
  field.remove();
  if (!copied) throw new Error("Clipboard copy was rejected.");
}

async function copyWalletAddress() {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(WALLET.address);
      return;
    } catch {
      // Fall back for browsers that expose the API but deny clipboard permission.
    }
  }
  copyWithLegacyClipboard(WALLET.address);
}

qrCopyButton.addEventListener("click", async (event) => {
  event.stopPropagation();
  try {
    await copyWalletAddress();
    setLiveStatus("Wallet address copied to clipboard.");
  } catch (error) {
    console.warn("Could not copy the wallet address:", error);
    setLiveStatus("Could not copy the wallet address.", "error");
  }
});

walletBack.addEventListener("click", (event) => {
  if (event.target instanceof Element && event.target.closest("#qrCopyButton")) return;
  setFlipped(false);
});

function setupCardTilt() {
  if (!cardScene || !walletFront || reducedMotion) return;

  let currentX = 0;
  let currentY = 0;
  let targetX = 0;
  let targetY = 0;
  let animationFrame = 0;

  const writeValues = () => {
    animationFrame = 0;
    currentX += (targetX - currentX) * 0.2;
    currentY += (targetY - currentY) * 0.2;

    if (Math.abs(targetX - currentX) < 0.002 && Math.abs(targetY - currentY) < 0.002) {
      currentX = targetX;
      currentY = targetY;
    } else {
      animationFrame = window.requestAnimationFrame(writeValues);
    }

    walletFront.style.setProperty("--tx", currentX.toFixed(4));
    walletFront.style.setProperty("--ty", currentY.toFixed(4));
  };

  const aim = (x, y) => {
    targetX = Math.max(-1, Math.min(1, x));
    targetY = Math.max(-1, Math.min(1, y));
    if (!animationFrame) animationFrame = window.requestAnimationFrame(writeValues);
  };

  let activePointerId = null;
  const updateFromPointer = (event) => {
    const bounds = cardScene.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;

    aim(
      ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
      ((event.clientY - bounds.top) / bounds.height) * 2 - 1
    );
  };

  cardScene.addEventListener("pointermove", (event) => {
    if (event.pointerType === "mouse") {
      updateFromPointer(event);
      return;
    }
    if (activePointerId !== event.pointerId) return;
    updateFromPointer(event);
  }, { passive: true });

  cardScene.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" || activePointerId !== null) return;
    activePointerId = event.pointerId;
    updateFromPointer(event);
  }, { passive: true });

  cardScene.addEventListener("pointerleave", (event) => {
    if (event.pointerType === "mouse") aim(0, 0);
  }, { passive: true });

  const resetTilt = (event) => {
    if (event.pointerType === "mouse" || activePointerId !== event.pointerId) return;
    activePointerId = null;
    aim(0, 0);
  };
  cardScene.addEventListener("pointerup", resetTilt, { passive: true });
  cardScene.addEventListener("pointercancel", resetTilt, { passive: true });
}

function setLiveStatus(message, state = "ready") {
  const status = $("#walletLiveStatus");
  status.textContent = message;
  status.dataset.state = state;
}

function nanogramsToGrams(rawBalance) {
  if (typeof rawBalance !== "string" && typeof rawBalance !== "number") {
    throw new TypeError("The live balance has an unexpected format.");
  }

  const raw = String(rawBalance);
  if (!/^-?\d+$/.test(raw)) throw new TypeError("The live balance is not an integer nanogram value.");

  const nanograms = BigInt(raw);
  const negative = nanograms < 0n;
  const absolute = negative ? -nanograms : nanograms;
  const whole = absolute / 1_000_000_000n;
  const fraction = String(absolute % 1_000_000_000n).padStart(9, "0");
  const value = Number(`${negative ? "-" : ""}${whole}.${fraction}`);
  if (!Number.isFinite(value)) throw new RangeError("The live balance is outside the supported range.");
  return value;
}

async function fetchJson(url) {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), CONFIG.api.timeoutMs);
  try {
    const response = await fetch(url, {
      cache: "no-store",
      headers: { Accept: "application/json" },
      signal: controller.signal
    });
    if (!response.ok) throw new Error(`Live data request failed (${response.status}).`);
    return await response.json();
  } finally {
    window.clearTimeout(timer);
  }
}

function formatNumber(value, maximumFractionDigits) {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits
  }).format(value);
}

async function loadLiveWalletData() {
  setLiveStatus("Fetching live TON data…", "loading");
  const accountUrl = `${CONFIG.api.accountsEndpoint}${encodeURIComponent(WALLET.address)}`;
  const [accountResult, rateResult] = await Promise.allSettled([
    fetchJson(accountUrl),
    fetchJson(CONFIG.api.ratesEndpoint)
  ]);

  let balance = null;
  let priceUsd = null;

  if (accountResult.status === "fulfilled") {
    try {
      balance = nanogramsToGrams(accountResult.value.balance);
      $("#balanceAmount").textContent = formatNumber(balance, 2);
      $("#balanceAmount").title = `${formatNumber(balance, 9)} GRAM`;
    } catch (error) {
      console.warn("Could not read the live TON balance:", error);
    }
  } else {
    console.warn("Could not fetch the live TON balance:", accountResult.reason);
  }

  if (rateResult.status === "fulfilled") {
    const candidate = Number(rateResult.value?.rates?.TON?.prices?.USD);
    if (Number.isFinite(candidate) && candidate > 0) priceUsd = candidate;
  } else {
    console.warn("Could not fetch the live TON/USD rate:", rateResult.reason);
  }

  if (balance !== null && priceUsd !== null) {
    $("#fiatAmount").textContent = `$${formatNumber(balance * priceUsd, 2)}`;
    setLiveStatus("Live balance and USD value updated.");
    return;
  }

  $("#fiatAmount").textContent = "$—";
  if (balance !== null) {
    setLiveStatus("Live balance loaded; USD price is unavailable.", "partial");
  } else {
    $("#balanceAmount").textContent = "—";
    setLiveStatus("Live balance is unavailable. Please check your connection.", "error");
  }
}

function setupWalletConnection() {
  if (!walletConnectButton || !walletConnectLabel) return;

  const tonConnectUI = new TonConnectUI({
    manifestUrl: CONFIG.walletConnect?.manifestUrl || new URL("tonconnect-manifest.json", document.baseURI).toString(),
    language: "en",
    analytics: { mode: "off" },
    uiPreferences: {
      theme: THEME.DARK,
      borderRadius: "m",
      colorsSet: {
        [THEME.DARK]: {
          connectButton: { background: "#15201b", foreground: "#edf5ef" },
          accent: "#9ce1bf",
          background: {
            primary: "#0b100e",
            secondary: "#131916",
            segment: "#1a211e",
            tint: "#222a27",
            qr: "#ffffff"
          },
          text: { primary: "#f0f3ef", secondary: "#a2aaa5" }
        }
      }
    }
  });
  tonConnectUI.setConnectionNetwork("-239");

  const renderWalletState = (wallet) => {
    const rawAddress = wallet?.account?.address;
    const connected = typeof rawAddress === "string" && rawAddress.length > 0;
    if (!connected) {
      walletConnectButton.classList.remove("is-connected");
      walletConnectLabel.textContent = "Connect Wallet";
      walletConnectButton.setAttribute("aria-label", "Connect TON wallet");
      walletConnectButton.title = "Connect a TON wallet";
      return;
    }

    let address = rawAddress;
    try {
      address = toUserFriendlyAddress(rawAddress);
    } catch (error) {
      console.warn("Could not format the connected wallet address:", error);
    }
    const shortAddress = address.length > 12
      ? `${address.slice(0, 5)}…${address.slice(-4)}`
      : address;

    walletConnectButton.classList.add("is-connected");
    walletConnectLabel.textContent = shortAddress;
    walletConnectButton.setAttribute("aria-label", `Connected wallet ${shortAddress}. Open wallet options.`);
    walletConnectButton.title = "Wallet connected. Open wallet options or disconnect.";
  };

  tonConnectUI.onStatusChange(renderWalletState, (error) => {
    console.warn("TON Connect reported a wallet connection error:", error);
    walletConnectButton.dataset.connectionError = "true";
    walletConnectButton.title = "Wallet connection failed. Click to try again.";
  });
  tonConnectUI.connectionRestored
    .then(() => renderWalletState(tonConnectUI.wallet))
    .catch((error) => console.warn("Could not restore the TON wallet connection:", error));

  walletConnectButton.addEventListener("click", async () => {
    walletConnectButton.dataset.connectionError = "false";
    try {
      await tonConnectUI.openModal();
    } catch (error) {
      console.warn("Could not open the TON wallet picker:", error);
      walletConnectButton.dataset.connectionError = "true";
      walletConnectButton.title = "Could not open wallet options. Please try again.";
    }
  });

  walletConnectButton.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return;
    const bounds = walletConnectButton.getBoundingClientRect();
    walletConnectButton.style.setProperty("--glow-x", `${event.clientX - bounds.left}px`);
    walletConnectButton.style.setProperty("--glow-y", `${event.clientY - bounds.top}px`);
  }, { passive: true });

  walletConnectButton.addEventListener("pointerleave", () => {
    walletConnectButton.style.setProperty("--glow-x", "50%");
    walletConnectButton.style.setProperty("--glow-y", "50%");
  }, { passive: true });
}

function setupPointerFallback() {
  let frame = 0;
  let pointerX = 0;
  let pointerY = 0;
  window.addEventListener("pointermove", (event) => {
    pointerX = event.clientX;
    pointerY = event.clientY;
    if (frame) return;
    frame = window.requestAnimationFrame(() => {
      frame = 0;
      document.documentElement.style.setProperty("--pointer-x", `${pointerX}px`);
      document.documentElement.style.setProperty("--pointer-y", `${pointerY}px`);
    });
  }, { passive: true });
}

setRandomCardSymbol();
setWalletAddressLabel({ animate: true });
mountCardStars();
setupCardTilt();
setupPointerFallback();
setupWalletConnection();
mountTopography();
loadLiveWalletData();
