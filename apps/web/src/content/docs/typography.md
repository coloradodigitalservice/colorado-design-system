---
title: Typography
description: Use the bundled fonts and optionally supply your own licensed Museo Slab webfont.
navLabel: Typography
section: foundation
order: 2
---

CoDS bundles Open Sans (body text and h2–h6) and Source Code Pro (code), together with their SIL Open Font License 1.1 notices. Keep the `fonts/` directory beside the compiled stylesheet when serving the static release.

## Optional Museo Slab headings

Museo Slab 500 is the brand font for h1. This documentation site loads its own hosted Museo Slab fonts by [exljbris](https://www.exljbris.com/). **The CoDS package does not include or download Museo Slab.** Without a consumer-supplied font, headings use the bundled Roboto Slab Medium (500). If it can't render a character or load, the browser uses the remaining fallback fonts. Heading family tokens retain the brand font name; they do not load a font file.

### Obtain your own webfont

1. Start at the [foundry's Museo Slab page](https://www.exljbris.com/museoslab.html) and follow its authorized reseller links. The foundry lists Fontspring as its preferred reseller and a webfont provider. Choose **Museo Slab 500, normal/roman**, not Museo or Museo Sans.
2. Obtain a license that permits `@font-face` web embedding on your site's domains and download the webfont kit from that provider. A free desktop download does not by itself establish web-use rights; price, availability, formats, attribution, and permitted use depend on the license supplied with your download. Retain the license and acquisition record.
3. Use the provider's webfont files and CSS instructions. Prefer a supplied WOFF2 file; do not convert a desktop font unless your license expressly permits it. Host the file in your consuming site's own asset directory, outside the CoDS package. Do not copy it into this repository, npm packages, or shared release archives.
4. Declare the family as `Museo Slab`, with normal style and weight `500`, so CoDS's existing h1 stack picks it up. Adjust the example URL to the file you actually obtained:

```css
/* A font by Jos Buivenga (exljbris) -> www.exljbris.com */
@font-face {
  font-family: 'Museo Slab';
  src: url('/fonts/museo-slab-500.woff2') format('woff2');
  font-style: normal;
  font-weight: 500;
  font-display: swap;
}
```

Keep any attribution required by your actual license. The [foundry EULA](https://www.exljbris.com/eula.html) requires a foundry link and/or the comment shown above for its qualifying free-font `@font-face` use. That agreement is source-specific, and the attribution does **not** grant package redistribution rights or replace your provider's license.

### Verify the integration

Use an h1 inside `.usa-prose`, the selector carrying CoDS's heading treatment. Confirm in browser developer tools that your site's font request succeeds and its rendered font is Museo Slab at weight 500. Block that request and confirm the fallback remains readable. Check long headings at narrow widths and 400% zoom: the fallback's metrics differ from Museo Slab. No heading-selector override or CoDS rebuild is needed.

If you cannot obtain suitable web-use rights, leave Museo Slab unconfigured and use the existing fallback. CoDS's MIT license does not license Museo Slab, other third-party fonts, or State trademarks.

## Top tips

- Write in plain language and aim for a sixth-grade reading level. Choose familiar words and explain terms readers need to know.
- Put the most important information first. Use headings, lists, and tables to make information easy to scan. Use emphasis sparingly.
- Put answers where readers expect to find them. Treat repeated questions as a sign that information may be missing or hard to find.
- Maintain one authoritative source. Link directly to the relevant page or section so readers can find the answer and updates stay in one place.

## Writing for headings

- Make headings specific and put important words first. Name the topic directly so readers can tell what the section covers.
- Use sentence case and parallel wording for headings at the same level. Keep headings short and avoid unnecessary punctuation or underlining.
- Use one unique H1 for the page title. Nest section headings in order with H2, H3, and deeper levels as needed. Use heading markup so readers can navigate by heading with assistive technology.

## Writing for accessibility

- Use plain language and organize content with meaningful headings. Apply the same guidance to downloadable documents.
- Write useful alternative text for informative images, check contrast, and add captions to videos. Publish important text as text so people can resize and translate it.
- Test forms with a keyboard. Use tools such as axe DevTools or the Siteimprove Accessibility Checker to catch common issues.
- For readers who use English as an additional language, write in active voice and the present tense where practical. Address the reader directly, keep words that clarify relationships, and repeat terms when that makes the meaning clearer.
- Define needed abbreviations and use full words when possible. Avoid slang, idioms, clichés, and double negatives.

## Type specimens

These labeled specimens apply the generated mobile and desktop type tokens. They illustrate token values, not additional document headings. The page switches specimens at 64em as an example; check the actual styles and breakpoints in your consuming site. This site loads Museo Slab for the H1 specimen; consuming sites need to supply their own licensed font.

For readable line lengths, try maximum paragraph widths of 570px for standard body, 785px for large body, and 500px for small body. Adjust to the content and available space. The paragraph specimens below demonstrate these suggested limits.
