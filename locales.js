'use strict';

// (A)-class Vietnam-specific app: UI supports native Vietnamese (vi) + English (en) only.
// Unsupported primary browser languages fall back to English per webapp-kit/languages.md.
const messages = {
  "en": {
    "name": "English",
    "appTitle": "VN Property Transfer Fees",
    "regionBadge": "VN Only",
    "language": "Language",
    "auto": "Automatic",
    "help": "Help & Fee Rules",
    "close": "Close",
    "heroLabel": "Estimated statutory closing costs",
    "pillStandard": "Statutory split",
    "pillBuyerAll": "Buyer pays all (Bao sang tên)",
    "pillBuyerRegNotary": "Buyer: Reg + Notary · Seller: PIT",
    "pillExempt": "PIT Exempt",
    "effectiveRate": "{pct}% of valuation",
    "valuationBaseLabel": "Taxable valuation",
    "valuationStateTag": "State price floor applied",
    "buyerLabel": "Buyer pays",
    "sellerLabel": "Seller pays",
    "priceLabel": "Property / contract price (Billion VND)",
    "priceEquiv": "= {vnd} VND",
    "splitLabel": "Cost allocation agreement",
    "splitStandard": "Standard split (50/50 Notary)",
    "splitBuyerAll": "Buyer pays all (Bao sang tên)",
    "splitBuyerRegNotary": "Buyer: Reg + Notary · Seller: PIT",
    "pitModeLabel": "Seller 2% PIT status",
    "pitStandard": "Standard 2% PIT",
    "pitExempt": "Sole house / Family exempt (0%)",
    "breakdownTitle": "Statutory Breakdown",
    "regFeeTitle": "Registration Fee (Lệ phí trước bạ)",
    "regFeeRule": "0.5% · Cap 500M VND (≥100B)",
    "pitFeeTitle": "Personal Income Tax (Thuế TNCN)",
    "pitFeeRuleStd": "2.0% of valuation (Circular 111/2013)",
    "pitFeeRuleExempt": "0% — Sole home (≥183d) or direct family",
    "notaryFeeTitle": "Statutory Notary Fee (Phí công chứng)",
    "notaryTierTag": "Tier {t}: {rule}",
    "capReached": "Capped",
    "chartTitle": "Effective Total Cost Rate (0.1B – 350B VND)",
    "chartLegendRate": "Total %",
    "chartLegendCap": "500M Reg. Cap (100B)",
    "shareBtn": "Share / Copy breakdown",
    "resetBtn": "Reset",
    "shareCopied": "Breakdown copied to clipboard.",
    "shareFailed": "Unable to share or copy. Please select from screen.",
    "resetDone": "Inputs reset to defaults.",
    "undo": "Undo",
    "disclaimerShort": "Local estimate only (Vietnam 2025–2026 statutory rules: Decree 10/2022/NĐ-CP, Circular 111/2013/TT-BTC, Circular 257/2016/TT-BTC). Excludes minor provincial dossier fees or extra notary drafting charges. Not legal or tax advice.",
    "stateFloorHeading": "State Land Price List Floor (Bảng giá đất)",
    "stateFloorLabel": "Official state price floor (Billion VND, 0 = match contract)",
    "stateFloorNote": "Under the 2024 Land Law & Decree 10/2022, if the declared contract price is lower than the provincial Land Price List, taxes and fees use the higher state valuation.",
    "tiersHeading": "Circular 257/2016/TT-BTC Notary Fee Tiers",
    "tiersNote": "Progressive statutory scale for transfer contracts (capped at 70M VND per case at ≥289B VND). Excludes optional drafting/copying remuneration.",
    "regionHeading": "Applicable Region & Disclaimer",
    "regionNotice": "Built strictly for Vietnam real estate transfers (VN). Rates follow Decree 10/2022/NĐ-CP (0.5% registration fee, 500M VND cap), Circular 111/2013/TT-BTC (2% PIT, 2025–2026 active gross rule), and Circular 257/2016/TT-BTC (notary fee tiers). Local dossier appraisal fees (phí thẩm định hồ sơ) vary by province and are excluded. For reference only — verify exact assessments with your tax office and notary.",
    "pastTitle": "Version history",
    "pastCurrent": "Current version",
    "pastHint": "Open a fixed version in a new tab with separate settings, or download its HTML file. Your current app stays unchanged.",
    "openPast": "Open",
    "savePast": "Download",
    "pastAll": "Show all versions",
    "pastLoading": "Loading…",
    "pastEmpty": "No earlier versions available.",
    "pastUnavailable": "Connect to the internet and reopen version history to retry.",
    "installApple": "In Safari, tap Share → Add to Home Screen → Add.",
    "installAndroid": "In Chrome, open the ⋮ menu and choose Install or Add to Home screen. Follow the prompts.",
    "download": "Download offline HTML",
    "browserUpdates": "Your browser checks for updates when you open this page.",
    "updates": "To update this installed app, select “Check for updates and install”. The new version takes effect next time you open it.",
    "downloadHelp": "Save the current version as an offline HTML file. This does not update the installed app. Download again for a newer version.",
    "fixedVersion": "The HTML file never updates itself, even online. Download it again for a newer version.",
    "author": "TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.",
    "feedback": "Report issue / suggestion / wish",
    "moreApps": "More apps by TaiOne ↗",
    "moreAppsAria": "More apps by TaiOne (opens in a new tab)",
    "checkUpdate": "Check for updates and install",
    "checking": "Checking…",
    "latest": "Already up to date.",
    "updated": "Update saved. It will apply next time you open the app.",
    "updateFailed": "Update failed. Try again when online.",
    "summaryTitle": "VN Property Transfer Fees",
    "summaryTemplate": "VN Property Transfer Fees ({mode})\nValuation: {price} ({vnd} VND)\nTotal statutory fees: {total} VND ({pct}%)\n• Reg. fee (0.5%): {reg} VND\n• Seller PIT: {pit} VND\n• Notary fee (Tier {tier}): {notary} VND\nBuyer: {buyer} VND · Seller: {seller} VND",
    "shareApp": "Share this app",
    "shareAppCopied": "App link copied to clipboard.",
    "shareAppFailed": "Unable to copy link. Please copy from the address bar."
  },
  "vi": {
    "name": "Tiếng Việt",
    "appTitle": "Thuế phí sang tên nhà đất",
    "regionBadge": "Chỉ dùng tại VN",
    "language": "Ngôn ngữ",
    "auto": "Tự động",
    "help": "Hướng dẫn & Biểu phí",
    "close": "Đóng",
    "heroLabel": "Tổng thuế phí sang tên theo luật định",
    "pillStandard": "Chia theo luật định",
    "pillBuyerAll": "Bên mua bao sang tên",
    "pillBuyerRegNotary": "Mua: Trước bạ + Công chứng · Bán: TNCN",
    "pillExempt": "Miễn thuế TNCN",
    "effectiveRate": "{pct}% giá trị tính phí",
    "valuationBaseLabel": "Giá tính thuế phí",
    "valuationStateTag": "Áp dụng Bảng giá đất Nhà nước",
    "buyerLabel": "Bên mua trả",
    "sellerLabel": "Bên bán trả",
    "priceLabel": "Giá chuyển nhượng hợp đồng (Tỷ đồng)",
    "priceEquiv": "= {vnd} đồng",
    "splitLabel": "Thỏa thuận bên chịu thuế phí",
    "splitStandard": "Theo luật (Công chứng chia 50/50)",
    "splitBuyerAll": "Bên mua chịu toàn bộ (Bao sang tên)",
    "splitBuyerRegNotary": "Mua: Trước bạ + Công chứng · Bán: TNCN",
    "pitModeLabel": "Thuế TNCN 2% của bên bán",
    "pitStandard": "Thuế chuẩn 2%",
    "pitExempt": "Nhà duy nhất / Người thân (0%)",
    "breakdownTitle": "Chi tiết từng khoản theo quy định",
    "regFeeTitle": "Lệ phí trước bạ",
    "regFeeRule": "0,5% · Trần tối đa 500 triệu (từ 100 tỷ)",
    "pitFeeTitle": "Thuế thu nhập cá nhân (TNCN)",
    "pitFeeRuleStd": "2,0% giá chuyển nhượng (TT 111/2013)",
    "pitFeeRuleExempt": "0% — Nhà ở duy nhất (≥183 ngày) / ruột thịt",
    "notaryFeeTitle": "Phí công chứng hợp đồng",
    "notaryTierTag": "Bậc {t}: {rule}",
    "capReached": "Chạm trần",
    "chartTitle": "Tỷ lệ tổng phí hiệu dụng (0,1 – 350 Tỷ VND)",
    "chartLegendRate": "Tổng %",
    "chartLegendCap": "Trần trước bạ 500tr (100 tỷ)",
    "shareBtn": "Chia sẻ / Sao chép bảng tính",
    "resetBtn": "Đặt lại",
    "shareCopied": "Đã sao chép bảng tính.",
    "shareFailed": "Không thể chia sẻ hoặc sao chép. Vui lòng chọn trực tiếp trên màn hình.",
    "resetDone": "Đã đặt lại giá trị mặc định.",
    "undo": "Hoàn tác",
    "disclaimerShort": "Chỉ dùng tham khảo trên thiết bị (quy định VN 2025–2026: NĐ 10/2022/NĐ-CP, TT 111/2013/TT-BTC, TT 257/2016/TT-BTC). Chưa gồm phí thẩm định hồ sơ cấp tỉnh và thù lao soạn thảo riêng. Không phải tư vấn pháp lý hay thuế.",
    "stateFloorHeading": "Giá theo Bảng giá đất Nhà nước",
    "stateFloorLabel": "Giá tối thiểu theo Bảng giá đất (Tỷ đồng, 0 = theo giá HĐ)",
    "stateFloorNote": "Theo Luật Đất đai 2024 và NĐ 10/2022, nếu giá ghi trên hợp đồng thấp hơn Bảng giá đất cấp tỉnh, cơ quan thuế sẽ áp dụng mức giá Nhà nước cao hơn.",
    "tiersHeading": "Biểu phí công chứng Thông tư 257/2016/TT-BTC",
    "tiersNote": "Biểu lũy tiến từng phần áp dụng cho hợp đồng chuyển nhượng (trần 70 triệu/trường hợp từ 289 tỷ). Chưa bao gồm thù lao soạn thảo, in ấn thỏa thuận.",
    "regionHeading": "Phạm vi áp dụng & Miễn trừ trách nhiệm",
    "regionNotice": "Thiết kế riêng cho giao dịch chuyển nhượng bất động sản tại Việt Nam (VN). Áp dụng NĐ 10/2022/NĐ-CP (lệ phí trước bạ 0,5%, trần 500 triệu), TT 111/2013/TT-BTC (thuế TNCN 2% doanh thu chuyển nhượng giai đoạn 2025–2026) và TT 257/2016/TT-BTC (biểu phí công chứng). Phí thẩm định hồ sơ và lệ phí cấp sổ hồng tùy thuộc quy định từng tỉnh/thành nên chưa tính vào tổng. Chỉ mang tính ước tính — vui lòng đối chiếu với Chi cục Thuế và Văn phòng công chứng.",
    "pastTitle": "Lịch sử phiên bản",
    "pastCurrent": "Phiên bản hiện tại",
    "pastHint": "Mở phiên bản cố định trong thẻ mới với cài đặt riêng hoặc tải tệp HTML. Phiên bản hiện tại không thay đổi.",
    "openPast": "Mở",
    "savePast": "Tải xuống",
    "pastAll": "Hiện tất cả phiên bản",
    "pastLoading": "Đang tải…",
    "pastEmpty": "Chưa có phiên bản cũ.",
    "pastUnavailable": "Kiểm tra kết nối rồi mở lại lịch sử phiên bản.",
    "installApple": "Trong Safari, chạm Chia sẻ → Thêm vào MH chính → Thêm.",
    "installAndroid": "Trong Chrome, mở trình đơn ⋮, chọn Cài đặt hoặc Thêm vào màn hình chính rồi làm theo hướng dẫn.",
    "download": "Tải tệp HTML dùng ngoại tuyến",
    "browserUpdates": "Trình duyệt kiểm tra cập nhật mỗi khi mở.",
    "updates": "Để cập nhật ứng dụng đã cài, chọn “Kiểm tra và cài đặt bản cập nhật”. Phiên bản mới có hiệu lực vào lần mở tiếp theo.",
    "downloadHelp": "Lưu phiên bản hiện tại dưới dạng HTML ngoại tuyến. Việc tải xuống không cập nhật ứng dụng đã cài. Hãy tải lại tệp sau khi cập nhật.",
    "fixedVersion": "Tệp HTML không tự cập nhật ngay cả khi có mạng. Hãy tải lại để dùng phiên bản mới hơn.",
    "author": "TaiOne nghe gần giống Taiwan, tên tiếng Anh của Đài Loan. Nếu bạn thích những công cụ nhỏ này, hy vọng bạn cũng sẽ yêu Đài Loan thêm một chút.",
    "feedback": "Báo lỗi / góp ý / đề xuất ứng dụng",
    "moreApps": "Ứng dụng khác của TaiOne ↗",
    "moreAppsAria": "Ứng dụng khác của TaiOne (mở trong thẻ mới)",
    "checkUpdate": "Kiểm tra và cài đặt bản cập nhật",
    "checking": "Đang kiểm tra…",
    "latest": "Bạn đang dùng phiên bản mới nhất.",
    "updated": "Bản cập nhật sẽ có hiệu lực khi mở ứng dụng lần tới.",
    "updateFailed": "Không thể cập nhật. Hãy kiểm tra kết nối và thử lại.",
    "summaryTitle": "Thuế phí sang tên nhà đất (VN)",
    "summaryTemplate": "Thuế phí sang tên nhà đất ({mode})\nGiá tính phí: {price} ({vnd} VND)\nTổng thuế phí: {total} VND ({pct}%)\n• Trước bạ (0,5%): {reg} VND\n• Thuế TNCN: {pit} VND\n• Công chứng (Bậc {tier}): {notary} VND\nBên mua: {buyer} VND · Bên bán: {seller} VND",
    "shareApp": "Chia sẻ ứng dụng này",
    "shareAppCopied": "Đã sao chép liên kết ứng dụng.",
    "shareAppFailed": "Không thể sao chép liên kết. Vui lòng sao chép từ thanh địa chỉ."
  }
};

function matchLanguage(tag) {
  if (!tag) return;
  const [base] = String(tag).toLowerCase().replaceAll('_', '-').split('-');
  if (Object.hasOwn(messages, base)) return base;
}

function detectLanguage(preferences, language) {
  const primary = preferences?.[0] || language;
  return matchLanguage(primary) || 'en';
}


/* taione-share-result-i18n */
;(function(){
  var _sr = {"en":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"zh-TW":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-HK":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-CN":{"shareResult":"分享结果","shareCopied":"已复制试算结果与链接"},"ja":{"shareResult":"結果を共有","shareCopied":"試算結果とリンクをコピーしました"},"ko":{"shareResult":"결과 공유","shareCopied":"계산 결과와 링크를 복사했습니다"},"de":{"shareResult":"Ergebnis teilen","shareCopied":"Ergebnis & Link kopiert"},"fr":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"es":{"shareResult":"Compartir resultado","shareCopied":"Resultado y enlace copiados"},"pt":{"shareResult":"Compartilhar resultado","shareCopied":"Resultado e link copiados"},"it":{"shareResult":"Condividi risultato","shareCopied":"Risultato e link copiati"},"nl":{"shareResult":"Resultaat delen","shareCopied":"Resultaat en link gekopieerd"},"sv":{"shareResult":"Dela resultat","shareCopied":"Resultat och länk kopierade"},"da":{"shareResult":"Del resultat","shareCopied":"Resultat og link kopieret"},"nb":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"no":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"pl":{"shareResult":"Udostępnij wynik","shareCopied":"Skopiowano wynik i link"},"ar":{"shareResult":"مشاركة النتيجة","shareCopied":"تم نسخ النتيجة والرابط"},"hi":{"shareResult":"परिणाम साझा करें","shareCopied":"परिणाम और लिंक कॉपी किए गए"},"id":{"shareResult":"Bagikan Hasil","shareCopied":"Hasil & tautan disalin"},"ms":{"shareResult":"Kongsi Hasil","shareCopied":"Hasil & pautan disalin"},"th":{"shareResult":"แชร์ผลลัพธ์","shareCopied":"คัดลอกผลลัพธ์และลิงก์แล้ว"},"vi":{"shareResult":"Chia sẻ kết quả","shareCopied":"Đã sao chép kết quả và liên kết"},"fil":{"shareResult":"Ibahagi ang Resulta","shareCopied":"Nakopya ang resulta at link"},"ru":{"shareResult":"Поделиться","shareCopied":"Результат и ссылка скопированы"},"tr":{"shareResult":"Sonucu Paylaş","shareCopied":"Sonuç ve bağlantı kopyalandı"},"bn":{"shareResult":"ফলাফল শেয়ার করুন","shareCopied":"ফলাফল ও লিঙ্ক কপি হয়েছে"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _t = _sr[_k] || _sr[_k.split('-')[0]] || _sr.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.shareResult) _add.shareResult = _t.shareResult;
      if (!_o.shareCopied) _add.shareCopied = _t.shareCopied;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();
if (typeof module !== 'undefined') module.exports = { messages, matchLanguage, detectLanguage };
