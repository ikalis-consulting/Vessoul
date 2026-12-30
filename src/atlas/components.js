/* Reusable, server-safe HTML components for the atlas. Every value that came from a person is escaped by the caller or here. */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');

export const LIVE_ICON = { yes: '✓', but: '!', no: '×' };

/** A decision, with its place, participation and one clear way in. */
export function decisionCard({ className = '', place = '', title = '', question = '', meta = '', status = '', body = '', action = '', value = '', actionLabel = 'Open' }) {
  return `<article class="decision-card ${esc(className)}"><div class="dchead"><div>${place ? `<p class="dcp">${esc(place)}</p>` : ''}<h3>${esc(title || question)}</h3>${title && title !== question ? `<p class="dcq">${esc(question)}</p>` : ''}</div>${meta ? `<span class="dcm">${esc(meta)}</span>` : ''}</div>${status ? `<p class="dcs">${esc(status)}</p>` : ''}${body ? `<div class="dcb">${body}</div>` : ''}${action ? `<button class="b" data-a="${esc(action)}" data-v="${esc(value)}">${esc(actionLabel)}</button>` : ''}</article>`;
}

/** A small piece of analysis. It never presents a group order as acceptance. */
export function insightCard({ title, body, className = '' }) {
  return `<section class="insight-card ${esc(className)}"><h3>${esc(title)}</h3>${body}</section>`;
}

/** A person and what they said. Names and roles are supplied only where the reader may see them. */
export function participantIndicator({ name, role = '', detail = '', quote = '', status = '', actions = '' }) {
  return `<div class="per participant"><div class="participant-copy"><strong><span class="participant-mark" aria-hidden="true"></span>${esc(name)}</strong>${role ? `<span class="participant-role">, ${esc(role)}</span>` : ''}${detail ? `<p>${esc(detail)}</p>` : ''}${quote ? `<p class="quote">“${esc(quote)}”</p>` : ''}${status ? `<p class="participant-status">${esc(status)}</p>` : ''}</div>${actions}</div>`;
}

/** The keyboard- and touch-friendly alternative to dragging a ranking. */
export function rankingControls(items) {
  if (!items.length) return '';
  const n = items.length;
  return `<div class="myord" role="group" aria-labelledby="myordh"><h3 id="myordh">Your order</h3><ol>${items.map((item, i) => {
    const label = esc(item.label);
    return `<li><b aria-hidden="true">${i + 1}</b><span>${label}</span><span class="mv"><button class="b" data-a="mvup" data-v="${esc(item.id)}" aria-label="Move ${label} up, from place ${i + 1} of ${n}" ${i ? '' : 'disabled'}>↑</button><button class="b" data-a="mvdn" data-v="${esc(item.id)}" aria-label="Move ${label} down, from place ${i + 1} of ${n}" ${i < n - 1 ? '' : 'disabled'}>↓</button></span></li>`;
  }).join('')}</ol><p class="soft" style="font-size:15px;margin-top:8px">Tap a card to add or remove it. Use the arrows to change the order.</p></div>`;
}

/** Where the group is in the five-step flow. This is orientation, never pressure to finish. */
export function progressIndicator(steps, current) {
  const at = Math.max(0, Math.min(steps.length - 1, current));
  return `<ol class="journey" aria-label="Decision progress">${steps.map((step, i) => `<li${i === at ? ' aria-current="step"' : ''}${i < at ? ' class="done"' : ''}><span class="jnum" aria-hidden="true">${i < at ? '✓' : i + 1}</span><span>${esc(step)}</span></li>`).join('')}</ol>`;
}

/** Sources stay visible by default, and the reader can collapse them. */
export function evidenceDrawer({ title, facts }) {
  if (!facts.length) return '';
  return `<details class="evidence" open><summary>${esc(title)}</summary><ul class="facts">${facts.map((fact) => `<li><strong>${esc(fact.figure)}</strong> ${esc(fact.text)} <span class="fsrc">${fact.sources.map((source) => `<a href="${esc(source.url)}">${esc(source.label)}</a>`).join(', ')}</span></li>`).join('')}</ul></details>`;
}

/** Explicit Live-With answers only. Words and icons carry the meaning; color only repeats it. */
export function acceptanceIndicator(c) {
  const total = Number(c.total) || 0;
  const rows = [
    ['yes', 'yes', c.yes || 0],
    ['but', 'yes, with a concern', c.but || 0],
    ['no', 'no', c.no || 0],
    ['unanswered', 'not answered', c.unanswered || 0],
  ];
  return `<div class="acceptance"><p><span class="tally">${(c.yes || 0) + (c.but || 0)} of ${total}</span> said they can live with it${c.but ? `, ${c.but} of them with a concern` : ''}.</p><ul class="lsum acceptance-list" aria-label="Live-With answers">${rows.map(([kind, label, count]) => `<li class="a-${kind}"><span class="aicon" aria-hidden="true">${kind === 'unanswered' ? '–' : LIVE_ICON[kind]}</span><span><b>${count}</b> ${label}</span><span class="ameter" aria-hidden="true"><i style="width:${total ? Math.round((count / total) * 100) : 0}%"></i></span></li>`).join('')}</ul></div>`;
}

/** The same group-order chart everywhere. Lower average place is better; ties stay visible. */
export function groupOrderChart(items, name, optionCount, className = '') {
  const count = Math.max(2, optionCount);
  return `<ol class="bars group-chart${className ? ` ${esc(className)}` : ''}" aria-label="Group order. Lower average place is better.">${items.map((item) => {
    const average = Number(item.avg) || 0;
    const width = Math.max(3, ((count - average) / (count - 1)) * 100);
    return `<li><b>${esc(item.place)}</b><div class="t"><span>${esc(name(item.id))}</span><span>average place ${average.toFixed(1)}</span></div><span class="bartrack" aria-hidden="true"><i style="width:${width}%"></i></span></li>`;
  }).join('')}</ol>`;
}

export function emptyState({ title, body, action = '', value = '', actionLabel = '' }) {
  return `<div class="empty-state"><h2>${esc(title)}</h2><p>${esc(body)}</p>${action ? `<button class="b p" data-a="${esc(action)}" data-v="${esc(value)}">${esc(actionLabel)}</button>` : ''}</div>`;
}

export function loadingState(message) {
  return `<div class="loading-state" role="status"><div class="skeleton" aria-hidden="true"><i></i><i></i><i></i></div><p>${esc(message)}</p></div>`;
}
