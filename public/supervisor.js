// Supervisor inbox: answer escalated questions, see danger alerts and visit logs.
(() => {
  const listEl = document.getElementById('list');
  const drafts = {}; // keep typed replies across refreshes

  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const time = iso => new Date(iso).toLocaleString();

  async function load() {
    const [items, visits] = await Promise.all([
      fetch('/api/escalations').then(r => r.json()),
      fetch('/api/visits').then(r => r.json())
    ]);
    const open = items.filter(i => !i.reply).length;
    const danger = items.filter(i => i.type === 'danger').length;
    document.getElementById('counts').textContent = `${open} waiting · ${danger} danger alert${danger === 1 ? '' : 's'} · ${visits.length} visit${visits.length === 1 ? "" : "s"} logged`;

    // Keep focus while the supervisor is typing.
    if (listEl.contains(document.activeElement)) return renderVisits(visits);

    listEl.innerHTML = items.length ? '' : '<p class="muted" style="padding:0 4px">No questions yet. Ask ASHA Saathi something it cannot answer, e.g. "Mera bhatta kab aayega?"</p>';
    items.forEach(i => {
      const div = document.createElement('div');
      div.className = 'sup-item' + (i.type === 'danger' ? ' danger' : '');
      const badge = i.type === 'danger' ? '<span class="badge danger">DANGER SIGN</span>' : i.reply ? '<span class="badge done">Answered</span>' : '<span class="badge">Waiting</span>';
      div.innerHTML = `
        <h3>${esc(i.workerName)} ${badge}</h3>
        <p class="q"><strong>Summary:</strong> ${esc(i.summary)}</p>
        <p class="q muted">She said (${esc(i.lang)}): “${esc(i.question)}” · ${time(i.createdAt)}</p>
        ${i.reply
          ? `<p class="q"><strong>Your reply:</strong> ${esc(i.reply)} ${i.delivered ? '· ✓ heard by worker' : '· sending…'}</p>`
          : `<textarea data-id="${i.id}" placeholder="Type your answer in simple words">${esc(drafts[i.id] || '')}</textarea>
             <button class="chip" data-send="${i.id}">Send voice reply</button>`}
      `;
      listEl.appendChild(div);
    });
    listEl.querySelectorAll('textarea').forEach(t => { t.oninput = () => { drafts[t.dataset.id] = t.value; }; });
    listEl.querySelectorAll('[data-send]').forEach(b => {
      b.onclick = async () => {
        const reply = (drafts[b.dataset.send] || '').trim();
        if (!reply) return;
        await fetch(`/api/escalations/${b.dataset.send}/reply`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ reply })
        });
        delete drafts[b.dataset.send];
        b.blur();
        load();
      };
    });
    renderVisits(visits);
  }

  function renderVisits(visits) {
    document.getElementById('visits').innerHTML = visits.map(v => `
      <tr><td>${esc(v.workerName)}</td><td>${esc(v.name)}</td><td>${esc(v.visitType)}${v.pregnancyMonth ? ' · month ' + esc(v.pregnancyMonth) : ''}</td>
      <td>${esc((v.observations || []).join(', '))}</td><td>${esc((v.medicinesNeeded || []).join(', '))}</td><td>${esc(v.followUpDate)}</td></tr>`).join('')
      || '<tr><td colspan="6" class="muted">No visits yet. On the worker app say "Visit likho".</td></tr>';
  }

  load();
  setInterval(load, 5000);
})();
