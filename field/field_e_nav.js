// Static review site. All fields stay on the device until the visitor sends the draft.
(() => {
  const email = 'contact@axibo.com';
  const dialogs = {};
  for (const kind of ['reserve', 'contact']) {
    const reserve = kind === 'reserve';
    const dialog = document.createElement('dialog');
    dialog.id = kind;
    dialog.className = 'enquiry';
    dialog.setAttribute('aria-labelledby', kind + '-title');
    dialog.setAttribute('aria-describedby', kind + '-intro');
    dialog.innerHTML = `
      <div class="dialogbar">
        <span class="micro">AXIBO / Waterloo, Canada</span>
        <button type="button" aria-label="Close">×</button>
      </div>
      <h2 id="${kind}-title">${reserve ? 'Reserve Junior' : 'Contact AXIBO'}<span>.</span></h2>
      <p id="${kind}-intro"></p>
      <form>
        ${reserve ? `<div class="request-fields">
          <label>Lab or company<input type="text" name="organization" autocomplete="organization" maxlength="100" placeholder="Optional"></label>
          <label>Robots<input type="number" required name="quantity" min="1" step="1" value="1"></label>
        </div>` : ''}
        <label>${reserve ? 'What do you plan to do with Junior?' : 'Your message'}
          <textarea name="message" rows="3" maxlength="700" placeholder="${reserve ? 'Project, location or timing (optional)' : 'How can we help?'}"></textarea>
        </label>
        <button type="submit" class="write">Open email draft <span aria-hidden="true">↗</span></button>
      </form>
      <div class="email-line">
        <a href="mailto:${email}">${email}</a>
        <button type="button" aria-live="polite">Copy address</button>
      </div>`;
    document.body.append(dialog);
    dialogs[kind] = dialog;
    const form = dialog.querySelector('form');
    const copy = dialog.querySelector('.email-line button');
    dialog.querySelector('.dialogbar button').onclick = () => dialog.close();
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right ||
          event.clientY < r.top || event.clientY > r.bottom) dialog.close();
    });
    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(email);
        copy.textContent = 'Copied';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(dialog.querySelector('.email-line a'));
        const selection = document.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        copy.textContent = 'Address selected';
      }
    };
    dialog.addEventListener('close', () => {copy.textContent = 'Copy address'});
    form.onsubmit = event => {
      event.preventDefault();
      const data = new FormData(form);
      const lines = ['Hello AXIBO,', ''];
      if (reserve) {
        const qty = data.get('quantity');
        lines.push('I’m interested in reserving ' + qty + ' Junior robot' + (qty === '1' ? '.' : 's.'));
        const org = data.get('organization').trim();
        if (org) lines.push('Lab or company: ' + org);
        lines.push('Could you share pricing and availability?', '');
      } else if (dialog.dataset.role) {
        lines.push('I’m interested in future ' + dialog.dataset.role + ' opportunities in Waterloo.', '');
      }
      lines.push(data.get('message').trim());
      const subject = reserve ? 'Junior reservation request' :
        dialog.dataset.role ? 'Careers at AXIBO — ' + dialog.dataset.role : 'AXIBO enquiry';
      location.href = 'mailto:' + email + '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(lines.join('\r\n'));
    };
  }
  for (const button of document.querySelectorAll('[data-enquiry]')) {
    button.addEventListener('click', () => {
      const kind = button.dataset.enquiry;
      const dialog = dialogs[kind];
      const role = button.dataset.role || '';
      if ((dialog.dataset.role || '') !== role) dialog.querySelector('form').reset();
      dialog.dataset.role = role;
      dialog.querySelector('p').textContent = kind === 'reserve'
        ? 'Request pricing and availability by email. We’ll confirm timing before you place an order.'
        : role ? role + ' · Waterloo, Canada. Tell us about your work and what you’d like to build.'
        : 'Write to our team in Waterloo about the robots, research or working with us.';
      document.querySelectorAll('video').forEach(video => video.pause());
      dialog.showModal();
      dialog.scrollTop = 0;
    });
  }
})();
