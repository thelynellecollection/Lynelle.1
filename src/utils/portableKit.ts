function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function downloadFlashDriveKit(options: {
  brandName: string;
  liveAppUrl: string;
  storeEmail: string;
  shippingPolicySummary: string;
  returnsPolicySummary: string;
}): void {
  const safeBrand = escapeHtml(options.brandName || 'The Lynelle Collection');
  const cleanUrl = options.liveAppUrl.startsWith('http')
    ? options.liveAppUrl.replace(/\/+$/, '')
    : 'https://ais-pre-ax3jh5kfmrbmnbqesyyklb-969499265563.us-east1.run.app';
  const safeUrl = escapeHtml(cleanUrl);
  const safeEmail = escapeHtml(options.storeEmail || 'concierge@sswhitmins.com');
  const safeShipping = escapeHtml(options.shippingPolicySummary);
  const safeReturns = escapeHtml(options.returnsPolicySummary);

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeBrand} · Portable USB & Operations Hand-Off Kit</title>
  <style>
    :root {
      --navy: #080E17;
      --navy-mid: #10233F;
      --gold: #C9A96E;
      --gold-light: #DFC28B;
      --ink: #0D1829;
      --muted: #4A576B;
      --bg: #F7F7F9;
      --border: #D4D8E2;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: var(--bg);
      color: var(--ink);
      line-height: 1.55;
    }
    .wrap { max-width: 1020px; margin: 0 auto; padding: 32px 20px 64px; }
    .hero {
      background: var(--navy);
      color: #F7F2E7;
      border: 1px solid rgba(201, 169, 110, 0.45);
      border-radius: 4px;
      padding: 28px;
      margin-bottom: 24px;
    }
    .eyebrow {
      font-size: 11px;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--gold-light);
      margin: 0 0 8px;
      font-weight: 600;
    }
    h1 {
      font-family: Georgia, "Times New Roman", serif;
      font-size: 30px;
      font-weight: 500;
      margin: 0 0 8px;
    }
    .sub { color: #CBD3DF; font-size: 14px; margin: 0 0 20px; max-width: 720px; }
    .btn-row { display: flex; flex-wrap: wrap; gap: 10px; }
    .btn {
      display: inline-block;
      padding: 11px 18px;
      font-size: 13px;
      font-weight: 600;
      border-radius: 3px;
      text-decoration: none;
      cursor: pointer;
    }
    .btn-gold { background: var(--gold); color: var(--navy); }
    .btn-outline { border: 1px solid var(--gold); color: var(--gold-light); background: transparent; }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 16px;
      margin-bottom: 24px;
    }
    .card {
      background: #FFFFFF;
      border: 1px solid var(--border);
      border-radius: 4px;
      padding: 20px;
    }
    .card h2, .card h3 {
      font-family: Georgia, "Times New Roman", serif;
      font-weight: 500;
      margin: 0 0 10px;
      color: var(--navy);
    }
    .card h2 { font-size: 20px; }
    .card h3 { font-size: 17px; }
    .muted { color: var(--muted); font-size: 13px; }
    ol, ul { padding-left: 18px; margin: 8px 0 0; font-size: 13px; color: #2D3B4F; }
    li { margin-bottom: 6px; }
    code {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      background: #ECEEF2;
      padding: 2px 6px;
      border-radius: 3px;
      font-size: 12px;
    }
    .foot {
      border-top: 1px solid var(--border);
      padding-top: 16px;
      font-size: 12px;
      color: var(--muted);
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: 12px;
    }
  </style>
</head>
<body>
  <div class="wrap">
    <header class="hero">
      <p class="eyebrow">S.S. Whitmins Company · Plug-In Flash-Drive & Browser Launcher</p>
      <h1>${safeBrand} — Portable Storefront Kit</h1>
      <p class="sub">
        Save this file onto any USB flash drive, desktop, or tablet. Plug it into any computer or open the storefront link on a phone browser to run daily sales, fulfill customer orders, scout new products with AI, and replenish wholesale stock.
      </p>
      <div class="btn-row">
        <a class="btn btn-gold" href="${safeUrl}" target="_blank" rel="noopener noreferrer">Open Live Storefront</a>
        <a class="btn btn-outline" href="${safeUrl}?view=careers" target="_blank" rel="noopener noreferrer">Careers &amp; AI Interview</a>
        <a class="btn btn-outline" href="${safeUrl}?view=phone" target="_blank" rel="noopener noreferrer">Store Phone &amp; Voicemail</a>
        <a class="btn btn-outline" href="${safeUrl}?view=policies" target="_blank" rel="noopener noreferrer">Safety &amp; Employee Rules</a>
        <a class="btn btn-outline" href="${safeUrl}?view=employee-auth" target="_blank" rel="noopener noreferrer">Employee Portal</a>
        <a class="btn btn-outline" href="${safeUrl}?view=owner-auth" target="_blank" rel="noopener noreferrer">Owner Studio</a>
      </div>
    </header>

    <section class="grid">
      <article class="card">
        <h2>1. New Store Manager Startup Box Quickstart</h2>
        <ol>
          <li><strong>Plug In &amp; Open:</strong> Insert your USB Startup Drive into any Windows or Mac computer, double-click <code>SS-Whitmins-Flash-Drive-Launcher.html</code>, and click <em>Open Live Storefront</em>.</li>
          <li><strong>Manager Access:</strong> Click <em>Employee Portal</em> above and sign in with your approved work Google email to unlock shifts, fulfillment, restock POs, safety manuals, and Store Files.</li>
          <li><strong>iPhone / Android Install:</strong> Visit <code>${safeUrl}</code> on mobile Chrome or Safari and tap <strong>Install App</strong> / <strong>Add to Home Screen</strong>.</li>
        </ol>
      </article>

      <article class="card">
        <h2>2. Employee Daily Runbook</h2>
        <ol>
          <li>Open <strong>Employee Portal</strong> and verify your schedule, unread Owner alerts, and daily safety checklist.</li>
          <li><strong>Fulfillment Queue:</strong> Move new orders from <code>confirmed</code> &rarr; <code>preparing</code> &rarr; <code>shipped</code> &rarr; <code>completed</code> after checking all 4 Packing Checklist steps.</li>
          <li><strong>Stock Check:</strong> Open the <strong>Wholesale &amp; Restock</strong> tab. Any item below 5 units displays a quick <code>+10 Restock</code> and <code>Order PO</code> option.</li>
          <li><strong>Store Phone &amp; Voicemail:</strong> Answer incoming inquiries or review voicemail callbacks directly inside the Phone System tab.</li>
        </ol>
      </article>

      <article class="card">
        <h2>3. Step-by-Step Wholesale Ordering</h2>
        <ol>
          <li>In Employee Portal or Owner Studio, open <strong>Wholesale Sourcing / Replenish</strong>.</li>
          <li>Use the <strong>AI Wholesale Scout</strong> to discover high-margin new candles, linens, tableware, apparel, or gift suites—or browse the 5 vetted suppliers.</li>
          <li><strong>Healthy Retail Rule:</strong> Set your store retail price to <strong>2.5x – 3.0x wholesale cost</strong> (e.g., $26 wholesale &rarr; $68–$78 retail for a 62%+ margin).</li>
          <li>Respect supplier Minimum Order Quantities (MOQ) and bundle items to hit free freight tiers ($400+ with Atelier Verve).</li>
          <li>Click <strong>Order Wholesale PO</strong>. When the shipment arrives, inspect units and mark the PO <strong>Received</strong> to add stock automatically.</li>
        </ol>
      </article>

      <article class="card">
        <h2>4. Store Standards &amp; Client Policies</h2>
        <ul>
          <li><strong>Concierge Email:</strong> <code>${safeEmail}</code></li>
          <li><strong>Shipping Promise:</strong> ${safeShipping}</li>
          <li><strong>Returns &amp; Exchanges:</strong> ${safeReturns}</li>
          <li><strong>Role Privacy:</strong> Employees handle fulfillment, stock replenishment, wholesale POs, and care SOPs; Owner taxes, Missouri legal filings, banking ledger, and subscriber billing stay Owner-only.</li>
        </ul>
      </article>
    </section>

    <footer class="foot">
      <span>Live URL: <code>${safeUrl}</code></span>
      <span>Dedicated to Sherese Lynelle Sarrafian · S.S. Whitmins Company</span>
    </footer>
  </div>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = 'SS-Whitmins-Flash-Drive-Launcher.html';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
}

export interface PrintableCouponItem {
  id: string;
  code: string;
  headline: string;
  discountBadge: string;
  details: string;
  expiresLabel: string;
}

export function downloadCouponBookHtml(options: {
  brandName: string;
  bookletTitle: string;
  bookletSubtitle: string;
  storePhone: string;
  storeEmail: string;
  liveAppUrl: string;
  coupons: PrintableCouponItem[];
}): void {
  const safeBrand = escapeHtml(options.brandName || 'The Lynelle Collection');
  const safeTitle = escapeHtml(options.bookletTitle || 'Official Family & VIP Mailed Coupon Book');
  const safeSubtitle = escapeHtml(options.bookletSubtitle);
  const safePhone = escapeHtml(options.storePhone || '(816) 555-0190');
  const safeEmail = escapeHtml(options.storeEmail || 'godsgreatness2021@gmail.com');
  const cleanUrl = options.liveAppUrl.startsWith('http')
    ? options.liveAppUrl.replace(/\/+$/, '')
    : 'https://ais-pre-ax3jh5kfmrbmnbqesyyklb-969499265563.us-east1.run.app';
  const safeUrl = escapeHtml(cleanUrl);

  const cardsHtml = options.coupons
    .map(
      (c, i) => `
      <div class="coupon">
        <div class="coupon-top">
          <span class="serial">NO. ${String(i + 1).padStart(3, '0')} · CLIP &amp; REDEEM</span>
          <span class="badge">${escapeHtml(c.discountBadge)}</span>
        </div>
        <h3>${escapeHtml(c.headline)}</h3>
        <p class="desc">${escapeHtml(c.details)}</p>
        <div class="coupon-foot">
          <div>
            <span class="code-label">PROMO CODE:</span>
            <code class="code">${escapeHtml(c.code)}</code>
          </div>
          <span class="exp">EXPIRES: ${escapeHtml(c.expiresLabel)}</span>
        </div>
        <p class="redeem">Redeem at ${safeUrl} or call Extension 3 (${safePhone})</p>
      </div>`
    )
    .join('\n');

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${safeBrand} · Old-School Mailed Coupon Book</title>
  <style>
    @page { margin: 0.45in; }
    * { box-sizing: border-box; }
    body {
      font-family: Georgia, "Times New Roman", serif;
      background: #FAF6EE;
      color: #0D1829;
      margin: 0;
      padding: 24px;
    }
    .sheet { max-width: 960px; margin: 0 auto; }
    .cover {
      background: #080E17;
      color: #F7F2E7;
      border: 3px double #C9A96E;
      padding: 24px 28px;
      text-align: center;
      margin-bottom: 24px;
    }
    .cover .eyebrow {
      font-family: sans-serif;
      font-size: 11px;
      letter-spacing: 0.2em;
      text-transform: uppercase;
      color: #DFC28B;
      margin: 0 0 8px;
    }
    .cover h1 { margin: 0 0 8px; font-size: 30px; font-weight: 500; }
    .cover p { margin: 0; font-size: 14px; color: #DCE3EE; }
    .actions {
      text-align: center;
      margin-bottom: 20px;
      font-family: sans-serif;
    }
    .print-btn {
      background: #10233F;
      color: #fff;
      border: none;
      padding: 10px 22px;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 18px;
    }
    .coupon {
      background: #FFFDF8;
      border: 2.5px dashed #846427;
      padding: 18px;
      position: relative;
      page-break-inside: avoid;
    }
    .coupon-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      margin-bottom: 10px;
      font-family: sans-serif;
    }
    .serial { font-size: 10px; letter-spacing: 0.14em; color: #4A576B; font-weight: 700; }
    .badge {
      background: #080E17;
      color: #DFC28B;
      font-size: 11px;
      font-weight: 700;
      padding: 4px 9px;
      letter-spacing: 0.06em;
    }
    .coupon h3 { margin: 0 0 6px; font-size: 20px; color: #080E17; }
    .desc { margin: 0 0 14px; font-size: 13px; color: #334155; font-family: sans-serif; }
    .coupon-foot {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-top: 1px dotted #C9A96E;
      padding-top: 10px;
      font-family: sans-serif;
      font-size: 11px;
    }
    .code-label { font-weight: 700; color: #846427; }
    .code {
      font-family: monospace;
      font-size: 14px;
      font-weight: 700;
      background: #F3EAD8;
      padding: 2px 7px;
      border: 1px solid #C9A96E;
    }
    .exp { color: #4A576B; font-weight: 600; }
    .redeem {
      margin: 8px 0 0;
      font-family: sans-serif;
      font-size: 10px;
      color: #4A576B;
    }
    @media print {
      .actions { display: none; }
      body { background: #fff; padding: 0; }
    }
    @media (max-width: 680px) {
      .grid { grid-template-columns: 1fr; }
    }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="actions">
      <button class="print-btn" onclick="window.print()">Print / Save PDF Coupon Booklet</button>
    </div>
    <header class="cover">
      <p class="eyebrow">S.S. Whitmins Company · Mailer Edition</p>
      <h1>${safeBrand} — ${safeTitle}</h1>
      <p>${safeSubtitle}</p>
      <p style="margin-top:8px;font-size:12px;color:#DFC28B;">Phone: ${safePhone} · Email: ${safeEmail} · Online: ${safeUrl}</p>
    </header>
    <section class="grid">
      ${cardsHtml}
    </section>
  </div>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = 'Lynelle-Old-School-Mailed-Coupon-Book.html';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
}
