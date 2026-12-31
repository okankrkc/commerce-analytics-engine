# Commerce Analytics Engine

The calculation modules behind a commerce dashboard: customers, profit, prices, stock and demand.

**Okan Karakoç** · [LinkedIn](https://www.linkedin.com/in/okankarakoc/) · [All projects](https://github.com/okankrkc/commerce-toolkit)

**[Open the live demo](https://okankrkc.github.io/commerce-analytics-engine/demo/)**

![Demo report with segments, profit, trends and category plan](screenshots/report.png)

## Why it exists

Website sales, marketplace orders and traffic data lived on separate screens. Simple questions took a long time: Which orders lost money after commission and shipping? Which customers are about to leave? What will run out first? Ready-made tools answered some of these, but not with our cost data.

## What I built

- Customer segments, expected next purchase and second-order suggestions
- Profit and break-even price for each marketplace order, with the reason for a loss
- Discount compliance, trend radar, category forecast and product feed checks

## What changed along the way

The most important rule came from a mistake to avoid: an order with no product cost must not look profitable. Such orders are listed separately and never enter the total. Shipping also moved from an average to the real invoice, because an average hides loss-making orders.

## Limits and next steps

- **Not the full dashboard.** This repository has the calculations. The spreadsheet reader, platform connections and original screens are not included.
- **Forecasts are simple.** They use last year's sales and recent growth. They do not know about campaigns or price changes.
- **Compact code.** The original modules are dense and use Turkish names. Splitting them into smaller files is the next step.

## Türkçe hikâye

Site satışı, pazaryeri siparişleri ve trafik ayrı ekranlardaydı. "Hangi sipariş zarar ettirdi, hangi müşteri gidiyor, hangi ürün bitecek?" gibi sorular uzun sürüyordu. En önemli kural şu oldu: maliyeti bilinmeyen sipariş kârlı görünmesin.

## Technical notes

`Modules.gs` is the original module code for Google Apps Script. `adapter.gs` and the sample data were written for this repository.

```bash
node run-demo.js
node --test
```

Built in December 2026.

## About this repository

- Brand names, credentials and business data have been removed. Products, prices and people are fictional, and product photos are replaced with drawings.
- Interface text and code comments are in Turkish, as in the original.
- I defined the need, the rules and the priorities, reviewed each version and made the decisions. Code and visuals were developed with Claude (AI).
- No license is granted yet. Please contact me before reusing the code.
