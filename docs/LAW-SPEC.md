# LAW-SPEC: Vietnam Real Estate Transfer PIT (2%) & Registration Fee (0.5%, Cap 500M) (`vn-property-fee`)

## 1. Metadata & Effective Window
- **App Slug**: `vn-property-fee`
- **Jurisdiction**: Vietnam (VN — General Department of Taxation & Ministry of Finance)
- **Statute / Scheme**: Law on PIT (2% Transfer PIT on Gross Price, Sole-Home Exemption) & Decree 10/2022/ND-CP (0.5% Registration Fee / Lệ phí trước bạ Capped at 500,000,000 VND)
- **Active Law Window**: `2022-03-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: VND (₫); rounded to nearest integer VND (`round0`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | General Department of Taxation Vietnam (Tổng cục Thuế) | Personal Income Tax on Real Estate Transfers (2% of Gross Transfer Price & Sole Residence Exemption) | https://www.gdt.gov.vn/ |
| S2 | Government Portal of Vietnam | Decree No. 10/2022/ND-CP — 0.5% Real Estate Registration Fee (Lệ phí trước bạ) Capped at 500M VND | https://chinhphu.vn/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `contractPriceVnd` | number | `> 0` | `5000000000` | Notarized contract sale price in VND. |
| `officialTablePriceVnd` | number | `>= 0` | `4000000000` | Provincial People's Committee official land/house price table value (`taxBase = max(contractPriceVnd, officialTablePriceVnd)`). |
| `isSoleResidenceExempt` | boolean | `true` \| `false` | `false` | Seller is exempt from 2% PIT if transferring their sole residential house & land plot in Vietnam. |

### 3.2 Core Statutory Constants (2026, S1, S2)
1. **Tax Base**: `taxBase = max(contractPriceVnd, officialTablePriceVnd)`.
2. **Seller Transfer PIT (S1)**: **`2%`** (`0.02`) of `taxBase` (`0` if sole residential property exemption applies).
3. **Buyer Registration Fee (S2)**: **`0.5%`** (`0.005`) of `taxBase`, strictly capped at **`500,000,000` VND** per asset/transaction (`min(500000000, taxBase * 0.005)`).

### 3.3 Exact Calculation Algorithm
```text
taxBase = max(contractPriceVnd, officialTablePriceVnd)
sellerPitVnd = isSoleResidenceExempt ? 0 : round0(taxBase * 0.02)
buyerRegFeeVnd = round0(min(500000000, taxBase * 0.005))
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (5B VND standard -> Seller 2% PIT = 100M, Buyer 0.5% reg fee = 25M)**: `contractPriceVnd=5000000000, officialTablePriceVnd=4000000000, isSoleResidenceExempt=false, sellerPitVnd=100000000, buyerRegFeeVnd=25000000` (S1, S2).
2. **Case 2 (Sole residence exempt, 5B VND -> Seller PIT = 0, Buyer reg fee = 25M)**: `contractPriceVnd=5000000000, officialTablePriceVnd=4000000000, isSoleResidenceExempt=true, sellerPitVnd=0, buyerRegFeeVnd=25000000` (S1).
3. **Case 3 (10B VND -> Seller PIT = 200M, Buyer reg fee = 50M)**: `contractPriceVnd=10000000000, officialTablePriceVnd=8000000000, isSoleResidenceExempt=false, sellerPitVnd=200000000, buyerRegFeeVnd=50000000` (S1, S2).
4. **Case 4 (Luxury 150B VND -> Buyer 0.5% = 750M capped at 500M VND; Seller PIT = 3B)**: `contractPriceVnd=150000000000, officialTablePriceVnd=100000000000, isSoleResidenceExempt=false, sellerPitVnd=3000000000, buyerRegFeeVnd=500000000` (S2).
5. **Case 5 (Official table 4B > Contract 3B -> base 4B -> Seller PIT = 80M, Buyer reg fee = 20M)**: `contractPriceVnd=3000000000, officialTablePriceVnd=4000000000, isSoleResidenceExempt=false, sellerPitVnd=80000000, buyerRegFeeVnd=20000000` (S1, S2).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Vietnam real estate transfer 2% seller PIT (with sole-home exemption) and 0.5% buyer registration fee (capped at 500M VND) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T1-B16 | `verified-enacted-in-force` | Blind runtime audit of `calc.js` matched max(contract,stateFloor) base, 2% PIT with sole-home exemption, 0.5% reg fee capped at 500M VND, and all 5 spot checks; upgraded to R0-VERIFIED. | S1, S2 |
