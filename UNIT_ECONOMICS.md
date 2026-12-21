# Unit economics

All figures in this file are illustrative planning assumptions, not actual revenue, cost or customer data.

## Product access assumptions

| Assumption                                            | Illustrative value | Status                                                       |
| ----------------------------------------------------- | -----------------: | ------------------------------------------------------------ |
| Monthly customer price                                |              `$29` | `[PLACEHOLDER — SUPPLY PRICING DECISION]`                    |
| Analysis/report operations per paid account per month |               `20` | `[PLACEHOLDER — SUPPLY TARGET]`                              |
| Gemini cost per extraction                            |          `$0.0020` | Illustrative; based on configured rates and 1,024 output cap |
| Resend email cost allocation                          |           `$0.002` | Placeholder third-party assumption                           |
| Supabase allocated monthly cost per account           |            `$0.15` | Placeholder                                                  |
| Hosting allocation per account                        |            `$0.10` | Placeholder                                                  |
| Support and operations allocation                     |            `$1.00` | Placeholder                                                  |

## Revenue formula

```text
Gross profit per account =
  Monthly price
  - variable Gemini cost
  - Resend cost
  - database/storage cost
  - hosting cost
  - support allocation
```

## Illustrative calculation

For 20 analyses and 5 saved-report emails per month:

```text
Revenue                               $29.000
Gemini: 20 × $0.0020                   $0.040
Resend: 5 × $0.002                     $0.010
Supabase allocation                    $0.150
Hosting allocation                     $0.100
Support allocation                     $1.000
--------------------------------------------
Illustrative contribution profit       $27.700
Contribution margin: $27.700 / $29 = 95.52%
```

This margin is not a forecast. Gemini actual usage, Resend volume, Supabase tier, support burden and payment fees are all missing.

## Customer acquisition cost

```text
CAC = Sourced acquisition spend / New paid customers
Payback months = CAC / Monthly contribution profit
```

No acquisition spend or paid-customer conversion has occurred in the repository evidence.

`[PLACEHOLDER — SUPPLY ADVERTISING, OUTBOUND, CONTENT AND EVENT SPEND]`

`[PLACEHOLDER — SUPPLY CUSTOMER CONVERSION AND CAC]`

## LLM API hard-cap economics

The application reserves up to $5 per UTC day for Gemini extraction. If the cap is reached, extraction is rejected but manual entry remains available.

At the $5 daily cap:

- Maximum nominal cap per month (30 days): `$150`
- Maximum nominal cap per year: `$1,825`
- This is a provider spend ceiling, not a profit forecast
- The Supabase ledger is UTC-day based
- Provider-side quotas should be configured as an independent backstop

## Break-even example

Before fixed costs:

```text
If fixed monthly cost = $500
Contribution profit per account = $27.70
Illustrative break-even accounts = 500 / 27.70 = 18.05
```

This implies at least 19 accounts under the simplified assumptions.

`[PLACEHOLDER — SUPPLY ACTUAL FIXED-COST BASIS]`

## Unit metrics to record

- Paid accounts
- Free reports
- Reports per account
- Emails per account
- Average Gemini cost per extraction
- Supabase cost per account
- Resend cost per account
- Gross margin
- Net revenue retention
- Refunds and chargebacks
- CAC by channel
- Payback period
