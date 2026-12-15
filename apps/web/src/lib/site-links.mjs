import { URL } from 'node:url';

const site = new URL('https://designsystem.colorado.gov/');

/** @param {string} href */
export function siteLinkAttributes(href) {
  const url = new URL(href, site);
  if (!['https:', 'http:'].includes(url.protocol) || url.origin === site.origin)
    return {};
  return {
    target: '_blank',
    rel: 'noopener noreferrer',
    'aria-describedby': 'cods-new-tab',
  };
}
