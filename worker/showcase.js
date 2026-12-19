const showcaseEscape = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);

const showcaseDesigns = {
  'everyday-store': {
    theme: 'store', service: 'web',
    line: ['পণ্য খুঁজুন, বিস্তারিত দেখুন', 'Find it. See the details.'],
    tiles: [['ক্যাটালগ', 'Catalogue'], ['পণ্যের তথ্য', 'Product details'], ['ইনকোয়ারি', 'Inquiry']]
  },
  'local-services': {
    theme: 'services', service: 'web',
    line: ['দরকারি সার্ভিস এক জায়গায়', 'Find the right service'],
    tiles: [['সার্ভিস', 'Services'], ['কাজের ধাপ', 'Process'], ['যোগাযোগ', 'Contact']]
  },
  'connected-sales': {
    theme: 'workflow', service: 'automation',
    line: ['ইনকোয়ারি থেকে ফলোআপ', 'From inquiry to follow-up'],
    tiles: [['নতুন লিড', 'New inquiry'], ['পর্যালোচনা', 'In review'], ['ফলোআপ', 'Follow-up']]
  }
};

function showcaseValue(work, field, en) {
  return work.data[field + (en ? 'En' : 'Bn')] || work.data[field + 'En'] || '';
}

function showcaseArt(work, en) {
  const design = work.data.isDemo && Object.hasOwn(showcaseDesigns, work.slug) ? showcaseDesigns[work.slug] : null;
  if (work.data.imageUrl) {
    return `<div class="case-art case-art-image"><img src="${showcaseEscape(work.data.imageUrl)}" alt="" loading="lazy" decoding="async"></div>`;
  }
  if (!design) return '';
  const i = en ? 1 : 0;
  return `<div class="case-art case-art-${design.theme}" aria-hidden="true">
    <div class="case-window">
      <div class="case-window-bar"><i></i><i></i><i></i></div>
      <div class="case-window-content">
        <strong>${showcaseEscape(showcaseValue(work, 'title', en))}</strong>
        <p>${showcaseEscape(design.line[i])}</p>
        <div class="case-preview-grid">${design.tiles.map(tile => `<div><span></span><b>${showcaseEscape(tile[i])}</b></div>`).join('')}</div>
      </div>
    </div>
  </div>`;
}

function showcaseLabel(work, en) {
  if (work.data.isDemo) return en ? 'Design concept' : 'ধারণামূলক কাজ';
  return en ? 'Client project' : 'ক্লায়েন্টের কাজ';
}

export function renderShowcase(site, en, home = false) {
  const work = (home ? site.works.slice(0, 3) : site.works);
  if (!work.length) return '';
  const base = en ? '/en' : '/bn';
  return `<section class="section work-showcase" id="selected-work">
    <div class="wrap">
      ${home ? `<div class="work-heading">
        <div><h2>${en ? 'Explore our work' : 'আমাদের কাজ দেখুন'}</h2>
        <p>${en ? 'See how a storefront, a service website and a sales workflow can work.' : 'অনলাইন দোকান, সার্ভিস ওয়েবসাইট ও সেলস ফলোআপের উদাহরণ দেখুন।'}</p></div>
        <a class="text-link" href="${base}/portfolio">${en ? 'View all work' : 'সব কাজ দেখুন'}</a>
      </div>` : ''}
      <div class="work-grid">${work.map(item => `<article class="work-tile">
        <a href="${base}/portfolio/${encodeURIComponent(item.slug)}" class="work-tile-link">
          ${showcaseArt(item, en)}
          <div class="work-tile-copy">
            <p class="work-meta">${showcaseEscape(showcaseLabel(item, en))}${showcaseValue(item, 'category', en) ? ' · ' + showcaseEscape(showcaseValue(item, 'category', en)) : ''}</p>
            <${home ? 'h3' : 'h2'}>${showcaseEscape(showcaseValue(item, 'title', en))}</${home ? 'h3' : 'h2'}>
            <p>${showcaseEscape(showcaseValue(item, 'summary', en))}</p>
            <span class="text-link">${en ? 'View project' : 'প্রজেক্ট দেখুন'}</span>
          </div>
        </a>
      </article>`).join('')}</div>
    </div>
  </section>`;
}

export function renderShowcaseDetail(work, site, en) {
  const base = en ? '/en' : '/bn';
  const design = Object.hasOwn(showcaseDesigns, work.slug) ? showcaseDesigns[work.slug] : null;
  const service = work.data.isDemo && design && site.services.find(item => item.id === design.service);
  const paragraphs = showcaseValue(work, 'body', en).split(/\n\s*\n/).filter(Boolean);
  const scope = work.source === 'starter' ? paragraphs.flatMap(p => p.split(/\r?\n/)).filter(Boolean) : [];
  return `<section class="section work-detail"><div class="wrap">
    ${showcaseArt(work, en)}
    <div class="work-detail-layout">
      <article class="work-scope">
        <p class="work-meta">${showcaseEscape(showcaseLabel(work, en))}</p>
        <h2>${en ? 'Project scope' : 'কাজের পরিধি'}</h2>
        ${scope.length ? `<ul>${scope.map(item => `<li>${showcaseEscape(item)}</li>`).join('')}</ul>` :
          paragraphs.map(p => `<p>${showcaseEscape(p).replace(/\n/g, '<br>')}</p>`).join('')}
        ${work.data.projectUrl ? `<a class="text-link" href="${showcaseEscape(work.data.projectUrl)}" target="_blank" rel="noopener">${en ? 'Visit project website' : 'প্রজেক্টের ওয়েবসাইট দেখুন'}</a>` : ''}
      </article>
      <aside class="quality-aside work-next" aria-labelledby="work-next-title">
        <h2 id="work-next-title">${en ? 'Planning a similar project?' : 'এমন কাজের পরিকল্পনা করছেন?'}</h2>
        ${service ? `<a class="text-link" href="${base}/services/${service.id}">${showcaseEscape(service.name[en ? 1 : 0])}</a>` : ''}
        <a class="btn" href="${base}/contact${service ? '?service=' + service.id : ''}">${en ? 'Discuss your project' : 'কাজ নিয়ে কথা বলুন'}</a>
      </aside>
    </div>
  </div></section>`;
}
