import { garmentQuantity, wardrobe } from './wardrobe';
import { collectionTypes, garmentCollectionType } from './collection-filters';
import { editorialAsset } from './editorial-assets';
import { garmentImageName, garmentPhotoDescription } from './garment-art';
import { formatInr, spendingSummary, type Spending } from './spending';
import './spending.css';

const escape = (value: string): string => value.replace(/[&<>"']/g,
  character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]!);

export function spendingView(spending: Spending, selected: string, category: string, filter: string,
  photoFor: (id: string) => string | undefined, readable: boolean, warning: string): string {
  const summary = spendingSummary(spending);
  const garment = wardrobe.find(item => item.id === selected) ?? wardrobe[0];
  const entry = spending[garment.id] ?? {};
  const multiple = garmentQuantity(garment.id) > 1;
  const garments = wardrobe.filter(item => (!category || garmentCollectionType(item) === category)
    && (filter === 'all' || (filter === 'unknown' ? spending[item.id]?.amountInr === undefined
      : spending[item.id]?.amountInr !== undefined)));
  return `<section class="spending-workspace" aria-labelledby="spending-title">
    <header class="spending-heading">
      <div class="tool-intro"><p class="eyebrow">YOUR WARDROBE / A LITTLE CLARITY</p><h3 id="spending-title">Good pieces.<br><em>A clearer picture.</em></h3>
        <p>What you own, what you remember paying. Add a detail when you have it. Leave the rest for another day.</p></div>
      <section class="spending-summary" aria-label="Spending overview">
        <div class="spending-metrics">
          <button id="spending-owned" class="spending-metric" type="button" data-spending-overview aria-haspopup="dialog" aria-controls="spending-dialog"><span class="spending-metric-label">Owned pieces</span><strong class="spending-metric-value">${summary.owned}</strong><span class="spending-metric-note">Already in your collection</span><span class="spending-metric-link">View by subcategory &rarr;</span></button>
          <button id="spending-overview" class="spending-metric" type="button" data-spending-overview aria-haspopup="dialog" aria-controls="spending-dialog"><span class="spending-metric-label">Recorded INR</span><strong class="spending-metric-value">${readable ? formatInr(summary.totalPaise) : 'Unavailable'}</strong><span class="spending-metric-note">${readable ? `${summary.recorded} costs recorded · ${summary.unknown} unknown` : 'Private spending could not be read'}</span><span class="spending-metric-link">Explore the breakdown &rarr;</span></button>
        </div>
        <p class="spending-progress" role="status">${readable ? `${summary.recorded} of ${summary.owned} costs recorded · ${summary.unknown} unknown. One piece at a time is plenty.` : 'Saved spending is unavailable. Existing records were not replaced; reload or restore a private backup.'}</p>
        ${readable ? `<progress class="spending-coverage" max="${summary.owned}" value="${summary.recorded}" aria-label="Recorded costs: ${summary.recorded} of ${summary.owned} owned pieces">${summary.recorded} of ${summary.owned}</progress>` : ''}
        <p class="spending-overview-state"${warning ? ' role="status"' : ''}>${warning ? escape(warning) : 'Published prices and product links are available by default. Your edits stay in this browser.'}</p>
      </section>
    </header>
    <p class="spending-lede">Tag an owned piece with what you paid in INR, a shopping link, or both. No scraping, price lookup, account or automatic shopping requests.</p>
    <p>Blank cost means unknown, not free. Enter 0 only for a known zero cost. Totals are recorded amounts, not your complete historical spending or current wardrobe value. Links open only when you choose them.</p>
    <div class="tool-actions">
      <button id="spending-export" type="button" class="secondary-button" data-action="export-spending" aria-describedby="spending-export-note"${readable ? '' : ' disabled'}>Export prices and links</button>
      <button type="button" class="secondary-button" data-open-backup="spending">Import from a Valet export</button>
    </div>
    <p id="spending-export-note">Downloads only your locally recorded prices and links for owned items. Published defaults and other private data are not included.</p>
    <form id="spending-form" class="spending-editor" aria-label="Tag garment spending">
      <h4>Tag ${escape(garment.name)}</h4><input type="hidden" name="garment" value="${escape(garment.id)}">
      <label>${garment.category === 'footwear' ? 'Amount per pair' : multiple ? 'Amount per item' : 'Amount paid'} (INR, optional)<input id="spending-amount" name="amount" type="text" inputmode="decimal" autocomplete="off" placeholder="Unknown — leave blank" value="${entry.amountInr ?? ''}" ${readable ? '' : 'disabled'}></label>
      <label>Shopping URL (optional)<input id="spending-url" name="url" type="url" maxlength="8192" placeholder="https://any-shop.example/item" value="${escape(entry.shoppingUrl ?? '')}" ${readable ? '' : 'disabled'}></label>
      <button id="spending-save" class="primary-button" ${readable ? '' : 'disabled'}>Keep garment tag</button>
      <p>Clear either field and save to remove your local override. An available published value will show again. Your edits are private to this browser.</p>
    </form>
    <div class="spending-filters"><label>Garment subcategory<select id="spending-category"><option value="">All owned pieces</option>${collectionTypes.filter(type => summary.groups.some(group => group.id === type.id)).map(type => `<option value="${type.id}"${category === type.id ? ' selected' : ''}>${escape(type.label)}</option>`).join('')}</select></label>
      <label>Costs<select id="spending-filter">${[['all', 'All pieces'], ['unknown', 'Unknown costs'], ['recorded', 'Recorded costs']].map(([id, label]) => `<option value="${id}"${filter === id ? ' selected' : ''}>${label}</option>`).join('')}</select></label></div>
    <p>${garments.length} garment records in this view. Totals include each owned copy.</p>
    <div class="spending-pieces">${garments.map(item => {
      const tag = spending[item.id], local = photoFor(item.id);
      return `<article class="spending-piece" data-spending-piece="${item.id}">
        <button type="button" data-action="tag-spending" data-id="${item.id}" aria-pressed="${item.id === garment.id}">
          <span class="spending-photo image-frame"><img src="${escape(local ?? editorialAsset(garmentImageName(item.id)))}" alt="${local ? 'Your local garment photograph' : garmentPhotoDescription(item.id)}: ${escape(item.name)}" loading="lazy" decoding="async" width="600" height="800"><span class="image-failure" hidden>Image unavailable: ${escape(item.name)}. No substitute used.</span></span>
          <strong>${escape(item.name)}</strong><span>${!readable ? 'Cost unavailable' : tag?.amountInr === undefined ? 'Cost unknown' : `${formatInr(Math.round(tag.amountInr * 100))}${garmentQuantity(item.id) > 1 ? ' each' : ''}`}</span><span>${item.id === garment.id ? 'Selected · edit above' : 'Tag this piece'}</span>
        </button>${readable && tag?.shoppingUrl ? `<a href="${escape(tag.shoppingUrl)}" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">Shopping link for ${escape(item.name)} (new tab)</a>` : ''}
      </article>`;
    }).join('') || '<p>No pieces match. Try another cost filter or subcategory.</p>'}</div>
    <dialog id="spending-dialog" class="spending-dialog" aria-labelledby="spending-overview-title">
      <button id="spending-close" type="button" class="secondary-button" autofocus>Close spending overview</button>
      <h2 id="spending-overview-title">Your wardrobe, in numbers.</h2>
      <div id="spending-breakdown" role="region" aria-label="Spending by garment subcategory" tabindex="0">
        ${warning ? `<p role="status">${escape(warning)}</p>` : ''}
        ${readable ? `<p>${summary.recorded} costs recorded · ${summary.unknown} unknown. A known zero counts as recorded. Only currently owned pieces enter these totals.</p>
          <p>Recorded amounts, not a valuation or a complete spending history. Optional shopping links are never fetched automatically.</p>
          <ul class="spending-breakdown-list">${summary.groups.map(group => `<li data-spending-category="${group.id}"><strong>${escape(group.label)}</strong><span>${group.owned} owned · ${formatInr(group.totalPaise)} recorded</span><small>${group.recorded} costs recorded · ${group.unknown} unknown</small></li>`).join('')}</ul>`
          : '<p>Private spending has not been read safely. Reload or restore a private backup; no zero spending total is assumed.</p>'}
      </div>
      <button id="spending-open-tags" type="button" class="primary-button">Tag garment spending</button>
    </dialog>
  </section>`;
}
