/* ─────────────────────────────────────────────────────────────
   AURUM ALGORITHMS: the only file you need to edit week to week.
   Prices, the launch offer, live accounts and reviews come from here.
   ───────────────────────────────────────────────────────────── */
window.AURUM = {

  /* Change a price once here and it updates everywhere on the page. */
  prices: { nexus: "$99", ennead: "$99", titan: "$50", shogun: "$50", helix: "$50", rent: "$30" },

  /* When this moment passes, every offer line disappears by itself
     and Nexus X and Ennead switch to the prices in `after`. */
  offer: { ends: "2027-01-05T23:59:00+08:00", after: { nexus: "$125", ennead: "$125" } },

  /* FREE EA FOR REFERRALS. robot: "any" for every EA on sale, or one of "nexus", "ennead", "titan", "shogun". Set on: false to hide the offer. */
  free: { on: true, robot: "any" },

  /* LIVE ACCOUNTS. Copy the figures from MQL5 or Myfxbook and set `checked` to that day.
     type must be "Real" or "Demo". Percentages are plain numbers: 4.2 means 4.2%.
     An account with links: [] shows as "No public account yet". */
  accounts: [
    { robot: "Aurum Shogun Ultra", type: "Real", broker: "Vantage", started: "2026-12-23", checked: "2026-12-25",
      deposit: 200, growth: 0.27, drawdown: 1.05, trades: 7, factor: 1.25,
      links: [["MQL5", "https://www.mql5.com/en/signals/2405432"], ["Myfxbook", "https://www.myfxbook.com/portfolio/aurum-shogun/12381690"]] },
    { robot: "Aurum Nexus X", type: "Demo", broker: "Vantage", started: "", checked: "2026-12-25",
      deposit: 1000, growth: -0.17, drawdown: 0.33, trades: 6, factor: 0.74,
      links: [["Myfxbook", "https://www.myfxbook.com/portfolio/aurum-nexus/12381684"]] },
    { robot: "Aurum Ennead", links: [] },
    { robot: "Aurum Titan Ultra", links: [] }
  ],

  /* REVIEWS. Paste real MQL5 reviews word for word, good and bad. Never write one yourself.
     Copy this line, fill it in, and remove the two slashes:
     // { stars: 5, text: "Their exact words", name: "Their MQL5 name", robot: "Aurum Titan Ultra", date: "2027-01-10", link: "https://www.mql5.com/en/market/product/211904" },
  */
  reviews: [
  ]
};
