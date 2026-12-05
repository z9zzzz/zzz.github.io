/*
 * Editable site settings.
 * Wallet balances and USD values are fetched live on each page load; no balance snapshot is stored here.
 */
window.PAY_CONFIG = {
  walletConnect: {
    manifestUrl: "https://zzz.is-a.dev/pay/tonconnect-manifest.json"
  },

  wallet: {
    username: "@yyeeye",
    address: "UQAeulQYSG_O35HOMKhZ1BZkKifwgwo1OptTcIW8NkE3O7r4",
    displayAsset: "GRAM",
    transferUri: "ton://transfer/UQAeulQYSG_O35HOMKhZ1BZkKifwgwo1OptTcIW8NkE3O7r4"
  },

  // One symbol is selected on each page load and repeated inside the card's SVG pattern.
  cardSymbols: [
    "../Symbol/baphomet.png",
    "../Symbol/Moon-Eagle.png",
    "../Symbol/Pegasus.png",
    "../Symbol/Sharp-Sword.png",
    "../Symbol/Bug.png",
    "../Symbol/The-Eye.png",
    "../Symbol/Money-Bag.png",
    "../Symbol/Spooky-Cat.png",
    "../Symbol/Voodoo-Doll.png",
    "../Symbol/Musical-Note.png",
    "../Symbol/Ring.png",
    "../Symbol/Paper-Crane.png",
    "../Symbol/Doberman.png",
    "../Symbol/Diamond.png",
    "../Symbol/MapleLeaf.png",
    "../Symbol/War.png",
    "../Symbol/TrinityKnot.png"
  ],

  api: {
    accountsEndpoint: "https://tonapi.io/v2/accounts/",
    ratesEndpoint: "https://tonapi.io/v2/rates?tokens=ton&currencies=usd",
    timeoutMs: 12000
  },

  topography: {
    sourceUrl: "https://reactbits.dev/c/backgrounds/topography",

    // ReactBits Topography demo defaults; edit any value here when desired.
    color: "#4f7cff",
    lineCount: 22,
    lineWidth: 1.2,
    majorLines: true,
    elevation: 1,
    foreground: 0.2,
    scale: 1,
    detail: 0.35,
    tilt: 32,
    speed: 0.25,
    direction: "forward",
    morph: 0.2,
    glow: 0.6,
    depthOfField: 0.4,
    fog: 0.35,
    brightness: 1,
    opacity: 1,
    mouseInteraction: true,
    hoverEffect: "lift",
    mouseRadius: 1,
    mouseStrength: 0.6,
    trail: 0.3,
    parallax: 0.5,
    clickEffect: "pulse",
    markers: "none",
    glitch: 0,
    intro: true,
    lightMode: false,
    dpr: undefined,
    className: "wallet-topography",
    style: {}
  }
};
