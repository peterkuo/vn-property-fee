# VN Property Transfer Fees (`vn-property-fee`)

**Live App**: https://peterkuo.github.io/vn-property-fee/ · **Public Directory**: https://peterkuo.github.io/webApps/

A 100% client-side, offline-capable closing cost calculator for real estate transfers in **Vietnam (`VN` region only)**. Computes statutory **Registration Fee** (*Lệ phí trước bạ* 0.5%, capped at 500M VND), **Seller Personal Income Tax** (*Thuế TNCN* 2% gross, with sole-home/family exemption option), and **Circular 257/2016/TT-BTC Statutory Notary Fee Tiers** (progressive 8-bracket schedule capped at 70M VND).

> **Disclaimer**: For local estimation reference only — not official legal, tax, or financial advice. Based on Vietnam 2025–2026 statutory rules: Decree 10/2022/NĐ-CP, Circular 111/2013/TT-BTC, and Circular 257/2016/TT-BTC. Excludes provincial cadastral dossier appraisal fees (*phí thẩm định hồ sơ*) and optional notary drafting remuneration.

## Features

- **Instant Statutory Closing Cost Breakdown**: Enter property / contract value in Billion VND (*Tỷ đồng*) via quick presets (`1.5B / 3B / 5B / 10B / 20B / 100B`), stepper (`±0.5B`), or slider to view itemized Registration Fee, Seller PIT, and Notary Fee.
- **Buyer vs. Seller Allocation Modes**: Switch between **Standard split (50/50 Notary)**, **Buyer pays all (*Bao sang tên*)**, and **Buyer: Reg + Notary · Seller: PIT**, plus **Seller 2% PIT Exemption** (sole residential home owned ≥183 days or direct family transfer).
- **State Land Price Floor (*Bảng giá đất*)**: Optional valuation floor in **?** (*Help & Fee Rules*) automatically applies `max(contractPrice, stateFloor)` in line with 2024 Land Law / Decree 10/2022 enforcement.
- **Effective Cost Rate Curve**: Pure SVG log-scale curve (`0.1B – 350B VND`) highlighting the `500M VND` registration cap inflection at `100B VND`.
- **100% Local & Offline**: All inputs stay in browser `localStorage` on your device. Zero tracking of inputs, zero runtime CDN dependencies.
- **Languages**: Supports Vietnamese (`vi`) and English (`en`) UI per `(A)`-class region-specific rules (`VN`).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/vn-property-fee/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy (`offline.html`) that works offline without a server.

For iPhone and iPad, use Safari's Share menu and **Add to Home Screen**. For Android phones and tablets, open Chrome's menu and choose **Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
