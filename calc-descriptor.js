'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "vn-property-fee",
  "revision": "2026.1",
  "mode": "production",
  "templates": [
    "A",
    "C"
  ],
  "LAW_META": {
    "region": "VN",
    "taxYear": 2026,
    "effectiveFrom": "2022-03-01",
    "reviewDue": "2026-12-31",
    "timeZone": "Asia/Ho_Chi_Minh",
    "authority": "Chính phủ · 10/2022/NĐ-CP",
    "officialUrl": "https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/8/33-vbhn-btc.pdf",
    "sources": [
      {
        "id": "S1",
        "authority": "General Department of Taxation Vietnam (Tổng cục Thuế)",
        "document": "Circular 111/2013/TT-BTC — 2% Real Estate Transfer PIT & Sole Residence Exemption",
        "url": "https://www.gdt.gov.vn/"
      },
      {
        "id": "S2",
        "authority": "Government Portal of Vietnam",
        "document": "Decree No. 10/2022/NĐ-CP — 0.5% Registration Fee (Lệ phí trước bạ), Cap 500M VND",
        "url": "https://chinhphu.vn/"
      },
      {
        "id": "S3",
        "authority": "Ministry of Finance Vietnam (Bộ Tài chính)",
        "document": "Circular 257/2016/TT-BTC Art. 4.2.a — 8-Tier Notary Fee Schedule, Cap 70M VND",
        "url": "https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/8/33-vbhn-btc.pdf"
      }
    ]
  },
  "ruleSets": [
    {
      "id": "vn-2022-2026",
      "from": "2022-03-01",
      "paramsRef": "vn2026"
    }
  ],
  "format": {
    "currency": "VND",
    "moneyDigits": 0,
    "decimal": ".",
    "group": ",",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "contractPriceVnd",
      "type": "money",
      "min": "1",
      "max": "500000000000",
      "default": "3500000000",
      "slider": true,
      "privacy": "private"
    },
    {
      "id": "officialTablePriceVnd",
      "type": "money",
      "min": "0",
      "max": "500000000000",
      "default": "0",
      "privacy": "private"
    },
    {
      "id": "isSoleResidenceExempt",
      "type": "boolean",
      "default": false,
      "privacy": "private"
    },
    {
      "id": "splitMode",
      "type": "enum",
      "options": [
        "standard",
        "buyerAll",
        "buyerRegNotary"
      ],
      "default": "standard",
      "privacy": "private"
    }
  ],
  "presets": [
    {
      "id": "p1.5b",
      "label": "1.5B",
      "values": {
        "contractPriceVnd": "1500000000"
      }
    },
    {
      "id": "p3b",
      "label": "3B",
      "values": {
        "contractPriceVnd": "3000000000"
      }
    },
    {
      "id": "p5b",
      "label": "5B",
      "values": {
        "contractPriceVnd": "5000000000"
      }
    },
    {
      "id": "p10b",
      "label": "10B",
      "values": {
        "contractPriceVnd": "10000000000"
      }
    },
    {
      "id": "p20b",
      "label": "20B",
      "values": {
        "contractPriceVnd": "20000000000"
      }
    },
    {
      "id": "p100b",
      "label": "100B",
      "values": {
        "contractPriceVnd": "100000000000"
      }
    }
  ],
  "params": {
    "vn2026": {
      "regFeeRateNum": "5",
      "regFeeRateDen": "1000",
      "regFeeCapVnd": "500000000",
      "pitRateNum": "2",
      "pitRateDen": "100",
      "notaryCapVnd": "70000000",
      "notaryTiers": [
        {
          "upTo": "50000000",
          "upperInclusive": false,
          "rateNum": "0",
          "fixedMinor": "50000"
        },
        {
          "upTo": "100000000",
          "upperInclusive": true,
          "rateNum": "0",
          "fixedMinor": "100000"
        },
        {
          "upTo": "1000000000",
          "upperInclusive": true,
          "rateNum": "10",
          "fixedMinor": "0"
        },
        {
          "upTo": "3000000000",
          "upperInclusive": true,
          "rateNum": "6",
          "fixedMinor": "400000"
        },
        {
          "upTo": "5000000000",
          "upperInclusive": true,
          "rateNum": "5",
          "fixedMinor": "700000"
        },
        {
          "upTo": "10000000000",
          "upperInclusive": true,
          "rateNum": "4",
          "fixedMinor": "1200000"
        },
        {
          "upTo": "100000000000",
          "upperInclusive": true,
          "rateNum": "3",
          "fixedMinor": "2200000"
        },
        {
          "upTo": null,
          "upperInclusive": true,
          "rateNum": "2",
          "fixedMinor": "12200000"
        }
      ],
      "notaryTierRanges": [
        {
          "min": "0",
          "max": "50000000",
          "minInclusive": true,
          "maxInclusive": false,
          "tierIndex": "1"
        },
        {
          "min": "50000000",
          "max": "100000000",
          "minInclusive": true,
          "maxInclusive": true,
          "tierIndex": "2"
        },
        {
          "min": "100000000",
          "max": "1000000000",
          "minInclusive": false,
          "maxInclusive": true,
          "tierIndex": "3"
        },
        {
          "min": "1000000000",
          "max": "3000000000",
          "minInclusive": false,
          "maxInclusive": true,
          "tierIndex": "4"
        },
        {
          "min": "3000000000",
          "max": "5000000000",
          "minInclusive": false,
          "maxInclusive": true,
          "tierIndex": "5"
        },
        {
          "min": "5000000000",
          "max": "10000000000",
          "minInclusive": false,
          "maxInclusive": true,
          "tierIndex": "6"
        },
        {
          "min": "10000000000",
          "max": "100000000000",
          "minInclusive": false,
          "maxInclusive": true,
          "tierIndex": "7"
        },
        {
          "min": "100000000000",
          "max": null,
          "minInclusive": false,
          "tierIndex": "8"
        }
      ]
    }
  },
  "nodes": [
    {
      "id": "taxBaseVnd",
      "op": "math.max",
      "args": [
        "$in.contractPriceVnd",
        "$in.officialTablePriceVnd"
      ]
    },
    {
      "id": "usedStateFloor",
      "op": "logic.gt",
      "args": [
        "$in.officialTablePriceVnd",
        "$in.contractPriceVnd"
      ]
    },
    {
      "id": "regFeeRawVnd",
      "op": "math.mulDivRound",
      "args": [
        "$n.taxBaseVnd",
        "$p.regFeeRateNum",
        "$p.regFeeRateDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "buyerRegFeeVnd",
      "op": "round.clamp",
      "args": [
        "$n.regFeeRawVnd"
      ],
      "clampMin": {
        "minor": "0"
      },
      "clampMax": "$p.regFeeCapVnd"
    },
    {
      "id": "regFeeCapped",
      "op": "logic.gte",
      "args": [
        "$n.regFeeRawVnd",
        "$p.regFeeCapVnd"
      ]
    },
    {
      "id": "pitStandardVnd",
      "op": "math.mulDivRound",
      "args": [
        "$n.taxBaseVnd",
        "$p.pitRateNum",
        "$p.pitRateDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "sellerPitVnd",
      "op": "logic.if",
      "args": [
        "$in.isSoleResidenceExempt",
        {
          "minor": "0"
        },
        "$n.pitStandardVnd"
      ]
    },
    {
      "id": "notaryFeeRawVnd",
      "op": "tier.whole",
      "args": [
        "$n.taxBaseVnd",
        "$p.notaryTiers"
      ],
      "rateDenominator": "10000",
      "rounding": "HALF_UP"
    },
    {
      "id": "notaryFeeVnd",
      "op": "round.clamp",
      "args": [
        "$n.notaryFeeRawVnd"
      ],
      "clampMin": {
        "minor": "0"
      },
      "clampMax": "$p.notaryCapVnd"
    },
    {
      "id": "notaryFeeCapped",
      "op": "logic.gte",
      "args": [
        "$n.notaryFeeRawVnd",
        "$p.notaryCapVnd"
      ]
    },
    {
      "id": "notaryTierIndex",
      "op": "lookup.range",
      "args": [
        "$p.notaryTierRanges",
        "$n.taxBaseVnd"
      ],
      "field": "tierIndex"
    },
    {
      "id": "regPlusPitVnd",
      "op": "math.add",
      "args": [
        "$n.buyerRegFeeVnd",
        "$n.sellerPitVnd"
      ]
    },
    {
      "id": "totalFeeVnd",
      "op": "math.add",
      "args": [
        "$n.regPlusPitVnd",
        "$n.notaryFeeVnd"
      ]
    },
    {
      "id": "buyerNotaryHalfVnd",
      "op": "math.divRound",
      "args": [
        "$n.notaryFeeVnd",
        {
          "int": "2"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "buyerStandardVnd",
      "op": "math.add",
      "args": [
        "$n.buyerRegFeeVnd",
        "$n.buyerNotaryHalfVnd"
      ]
    },
    {
      "id": "buyerRegNotaryVnd",
      "op": "math.add",
      "args": [
        "$n.buyerRegFeeVnd",
        "$n.notaryFeeVnd"
      ]
    },
    {
      "id": "isBuyerAll",
      "op": "logic.eq",
      "args": [
        "$in.splitMode",
        "buyerAll"
      ]
    },
    {
      "id": "isBuyerRegNotary",
      "op": "logic.eq",
      "args": [
        "$in.splitMode",
        "buyerRegNotary"
      ]
    },
    {
      "id": "buyerNonAllVnd",
      "op": "logic.if",
      "args": [
        "$n.isBuyerRegNotary",
        "$n.buyerRegNotaryVnd",
        "$n.buyerStandardVnd"
      ]
    },
    {
      "id": "buyerTotalVnd",
      "op": "logic.if",
      "args": [
        "$n.isBuyerAll",
        "$n.totalFeeVnd",
        "$n.buyerNonAllVnd"
      ]
    },
    {
      "id": "sellerTotalVnd",
      "op": "math.sub",
      "args": [
        "$n.totalFeeVnd",
        "$n.buyerTotalVnd"
      ]
    },
    {
      "id": "effectiveRateBps",
      "op": "math.mulDivRound",
      "args": [
        "$n.totalFeeVnd",
        {
          "int": "10000"
        },
        "$n.taxBaseVnd"
      ],
      "rounding": "HALF_UP"
    }
  ],
  "outputs": [
    {
      "id": "taxBaseVnd",
      "ref": "$n.taxBaseVnd",
      "type": "money"
    },
    {
      "id": "usedStateFloor",
      "ref": "$n.usedStateFloor",
      "type": "boolean"
    },
    {
      "id": "buyerRegFeeVnd",
      "ref": "$n.buyerRegFeeVnd",
      "type": "money"
    },
    {
      "id": "regFeeCapped",
      "ref": "$n.regFeeCapped",
      "type": "boolean"
    },
    {
      "id": "sellerPitVnd",
      "ref": "$n.sellerPitVnd",
      "type": "money"
    },
    {
      "id": "notaryFeeVnd",
      "ref": "$n.notaryFeeVnd",
      "type": "money"
    },
    {
      "id": "notaryFeeCapped",
      "ref": "$n.notaryFeeCapped",
      "type": "boolean"
    },
    {
      "id": "notaryTierIndex",
      "ref": "$n.notaryTierIndex",
      "type": "text"
    },
    {
      "id": "totalFeeVnd",
      "ref": "$n.totalFeeVnd",
      "type": "money"
    },
    {
      "id": "buyerTotalVnd",
      "ref": "$n.buyerTotalVnd",
      "type": "money"
    },
    {
      "id": "sellerTotalVnd",
      "ref": "$n.sellerTotalVnd",
      "type": "money"
    },
    {
      "id": "effectiveRateBps",
      "ref": "$n.effectiveRateBps",
      "type": "integer",
      "unit": "bps"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "kpi"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "advanced"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "chart"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ]
  },
  "privacy": {
    "storage": "local",
    "share": "none",
    "shareFields": []
  },
  "oracles": {
    "required": [
      "law-spec-1",
      "law-spec-2",
      "law-spec-3",
      "law-spec-4",
      "law-spec-5",
      "default-3.5b",
      "notary-cap-289b",
      "bao-sang-ten-exempt",
      "floor-override-reg-notary",
      "odd-notary-split-conservation"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field",
      "slider"
    ],
    "deferredUiCapabilities": {
      "slider": "Verified by tools/regression.test.mjs (sliderBounds anchor & 0.1B reversible step grid at 30, 50, 100, 100.001) and Playwright desktop/mobile E2E checks."
    }
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
