# Commerce Analytics Engine

**Okan Karakoç** · [LinkedIn](https://www.linkedin.com/in/okankarakoc/) · [All projects](https://github.com/okankrkc/commerce-toolkit)

Calculation modules from a Google Sheets and Apps Script commerce dashboard.

> 🇹🇷 Site, pazaryeri ve Google Analytics verisini birlikte yorumlayan panelin analiz modülleri.

| Module | Output |
|---|---|
| `rfm`, `musteri` | Customer segments and customer list |
| `zaman` | Expected next purchase date, overdue customers |
| `ikinci` | What customers buy second, with a suggestion that is in stock in their size |
| `trendyol`, `trendyolsiparis`, `trendyolurun` | Marketplace revenue, profit per order, break-even price, channel comparison |
| `yonetmelik` | Checks the list price against the lowest price in the 10 days before a discount |
| `radar` | Product name patterns that are selling faster than usual |
| `katplan`, `ozelgun`, `katopt` | Category forecast, seasonal demand start, category sorting score |
| `urunanaliz`, `feed`, `dun` | Views versus sales, product feed issues, yesterday's summary |

`Modules.gs` is the original module code. `adapter.gs` is a small data layer written for this repository, so the calculations run on sample data. The Google Sheets reader, the platform integrations and the dashboard screens are not included, so functions that read live data (`DASH_EK`, `dashGenel`) need your own data layer.

```bash
node run-demo.js
node --test
```

## Notes

- Company names, credentials and business data have been removed. All sample data is fictional.
- Code comments, identifiers and interface text are in Turkish, as in the original project.
- Requirements, business rules and testing by Okan Karakoç. Code developed with Claude (AI).
- No license is granted yet. Please contact me before reusing the code.
