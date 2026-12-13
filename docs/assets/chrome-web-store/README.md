# Chrome Web Store images

Prepared assets for the Fast Actions listing. Download the original PNG files for upload through the Chrome Web Store Developer Dashboard. Every file is below 1,000,000 bytes. These files live under `docs/` and are excluded from the extension ZIP.

| Asset | Dimensions | Size in bytes |
| --- | --- | ---: |
| [Existing store icon](../../../icons/icon-128.png) | 128 by 128 | 1,642 |
| [Small promotional tile](small-promo.png) | 440 by 280 | 77,334 |
| [Marquee promotional tile](marquee.png) | 1400 by 560 | 629,672 |
| [Actions, light theme](screenshot-01-actions.png) | 1280 by 800 | 281,660 |
| [Viewport result, dark theme](screenshot-02-viewport.png) | 1280 by 800 | 315,762 |
| [SEO Checker, dark theme](screenshot-03-seo.png) | 1280 by 800 | 325,019 |

The store icon and at least one screenshot are required; the two promotional tiles are optional. Upload the three screenshots in the order shown above. Requirements are documented in the [official listing guide](https://developer.chrome.com/docs/webstore/cws-dashboard-listing#graphic-assets) and [image specifications](https://developer.chrome.com/docs/webstore/images).

## Screenshots

Captured on December 13, 2026, from the actual unpacked Fast Actions **1.0.0** extension loaded from this checkout, using **Chrome 158.0.8127.108 on Windows**. The checkout was at `ffeede0db6196a8f1e52c27b6253b2e84292b579`; that revision only adds repository artwork and documentation to the `v1.0.0` application code.

The underlying page was a local HTML design playground at `http://127.0.0.1:43861/`, containing synthetic colors, typography and metadata. The captures are direct 1280 by 800 pixel crops of the browser window, without rescaling, added padding or changes to the extension UI or results. Browser tabs, the address bar and account controls are outside the crop.

- **Actions:** the real light-theme popup, including seven visible actions and the translator setting.
- **Viewport:** the actual `1920 × 945 | DPR 1` result from the controlled page, displayed in the dark-theme popup footer. This describes the browser viewport before the screenshot crop.
- **SEO Checker:** the real output for the sample page's title, description and social metadata. Its `100/100` value is the extension's internal heuristic for that example, not a search engine ranking. The scrollable result view is shown as rendered.

The original light theme was restored after capture. These observations establish the displayed states; they do not complete the broader [manual acceptance checklist](../../testing.md), translation checks or external-service testing.

## Promotional artwork

The small tile and marquee were generated with the built-in image generator to match the approved repository banner's dark and gold identity, then exported at their required dimensions. They are branding artwork; the screenshots above were captured from Chrome rather than generated. The existing store icon remains the project's original PNG.

Adding these assets to Git does not upload them to the store or publish the extension. Chrome Web Store ownership, listing submission and publication remain separate maintainer decisions.
