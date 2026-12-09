// The admin's subscriptions page: the settings, the price table for the region, and what each account's streaming
// subscriptions would have cost. Everything from the server (names from Seerr included) is put in as text, never as
// HTML.

var subs = null;
// Whether the price table has been changed since it was shown: only then is it saved
var subs_edited = false;

function loadAdminPage() {
    var setup = document.getElementById('setup');
    setup.innerHTML = '';

    var back = subs_el('div', 'form-group newline');
    var button = subs_el('button', 'form-control btn');
    button.onclick = AdminPageRedirect;
    button.appendChild(subs_el('p2', '', 'Return'));
    back.appendChild(button);
    setup.appendChild(back);

    setup.appendChild(subs_el('h3', '', 'Subscriptions'));
    var status = subs_el('p', '', 'Working out the figures...');
    status.id = 'subs_status';
    setup.appendChild(status);

    var report = subs_el('div', 'form-group newline visits subs');
    report.id = 'subs_report';
    setup.appendChild(report);

    subs_call('get/subscriptions', null);
}

function subs_call(path, body) {
    var xhttp = new XMLHttpRequest();
    xhttp.onreadystatechange = function() {
        if (this.readyState != 4) return;
        var result;
        try {
            result = JSON.parse(this.responseText);
        } catch (error) {
            subs_status('Failed to read the reply.', true);
            return;
        }
        if (result.error) {
            subs_status(typeof result.error === 'string' ? result.error : 'That failed.', true);
            return;
        }
        subs = result.data;
        subs_status(body ? 'Saved.' : '', false);
        show_subs();
    };
    xhttp.open('post', api_url + path);
    xhttp.setRequestHeader('Authorization', get_cookie('wrapperr-admin'));
    xhttp.setRequestHeader('Content-Type', 'application/json');
    xhttp.send(body ? JSON.stringify(body) : '{}');
}

function subs_el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
}

function subs_status(message, failed) {
    var status = document.getElementById('subs_status');
    status.textContent = message;
    status.style.display = message ? '' : 'none';
    status.style.color = failed ? 'var(--red)' : '';
}

function subs_money(x) {
    return (subs.table.currency || '') + Number(x).toLocaleString('en-AU', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function subs_services(services) {
    return services.map(function(s) { return s.name + ' ' + s.months; }).join(', ');
}

function show_subs() {
    var box = document.getElementById('subs_report');
    box.innerHTML = '';
    subs_edited = false;
    box.oninput = function(event) {
        if (event.target.id !== 'subs_enabled' && event.target.id !== 'subs_region') subs_edited = true;
    };

    // The settings
    var settings = subs_el('div', 'subs-settings');
    var enabled_label = subs_el('label', '', 'Work out what each account\'s streaming subscriptions would have cost: ');
    enabled_label.htmlFor = 'subs_enabled';
    var enabled = subs_el('input', 'form-control');
    enabled.type = 'checkbox';
    enabled.id = 'subs_enabled';
    enabled.checked = !!subs.enabled;
    enabled_label.appendChild(enabled);
    settings.appendChild(enabled_label);
    settings.appendChild(subs_el('br'));
    var region_label = subs_el('label', '', 'Region (country code): ');
    region_label.htmlFor = 'subs_region';
    var region = subs_el('input', 'form-control subs-region');
    region.id = 'subs_region';
    region.maxLength = 2;
    region.value = subs.region;
    region.autocomplete = 'off';
    region_label.appendChild(region);
    settings.appendChild(region_label);
    box.appendChild(settings);

    var notes = subs_el('ul', 'visits-totals');
    if (subs.prices_problem) {
        notes.appendChild(subs_el('li', 'subs-warn', subs.prices_problem));
    }
    if (!subs.plex_auth) {
        notes.appendChild(subs_el('li', 'subs-warn', 'Plex Auth is off: users are only shown their figure when they sign in with Plex.'));
    }
    if (!subs.seerr_enabled) {
        notes.appendChild(subs_el('li', 'subs-warn', 'Seerr is off: where titles stream is looked up in Seerr, so nothing can be looked up until it is on.'));
    }
    notes.appendChild(subs_el('li', '', 'Users see it on the voyage (as the year\'s plunder' + (subs.voyage_enabled ? '' : ', once the voyage is on') + ') and on the log, ' +
        (subs.log_card ? 'where its card is on.' : 'once its card is turned on in the customisation settings ("Get the subscription figure").')));
    notes.appendChild(subs_el('li', '', 'An account\'s figure is shown to it once ' + Math.round(subs.ready_share * 100) + '% of its titles have been looked up.'));
    if (!subs.has_table) {
        notes.appendChild(subs_el('li', 'subs-warn', 'There are no prices for ' + subs.region + ' yet: add the services below and save.'));
    }
    box.appendChild(notes);

    // How far the lookups have got
    var progress = 'Of ' + subs.titles + ' played titles, ' + subs.looked_up + ' have been looked up in Seerr';
    if (subs.looking_up) progress += ' (looking up more now, a few a second)';
    progress += ', ' + subs.no_tmdb + ' have no TMDB ID in Plex (counted as on no service), ' + subs.no_metadata + ' have no Plex metadata yet, and ' + subs.gone + ' are gone from Plex (left out).';
    box.appendChild(subs_el('p', 'visits-note', progress));

    // The figures
    var shown = subs.accounts.filter(function(a) { return a.shown; });
    box.appendChild(subs_el('h4', '', 'About ' + (subs.table.currency || '') + Math.round(subs.total).toLocaleString('en-AU') + ' across ' + subs.accounts.length + ' accounts'));
    box.appendChild(subs_el('p', 'visits-note', shown.length + ' of them are shown their figure. Each month, the cheapest set of services streaming everything the account played that month; titles on no priced service are left out.'));
    if (subs.accounts.length > 0) {
        var scroll = subs_el('div', 'visits-scroll');
        var table = subs_el('table', 'voyage-report visits-table');
        var head = subs_el('tr');
        ['Username', 'Total', 'Services (months)', 'Titles: on a service, on none, not looked up', 'Shown', 'By month'].forEach(function(label) {
            head.appendChild(subs_el('th', 'subs-th', label));
        });
        table.appendChild(head);
        subs.accounts.forEach(function(a) {
            var row = subs_el('tr');
            row.appendChild(subs_el('td', '', a.username));
            row.appendChild(subs_el('td', 'visits-number', subs_money(a.total)));
            row.appendChild(subs_el('td', 'subs-wrap', subs_services(a.services) || 'None'));
            row.appendChild(subs_el('td', '', a.covered + ', ' + a.uncovered + ', ' + a.unknown));
            row.appendChild(subs_el('td', '', a.shown ? 'Yes' : a.unknown > 0 ? 'Not yet' : 'No: nothing on a priced service'));
            var months = subs_el('td');
            if (a.months.length) {
                var details = subs_el('details');
                details.appendChild(subs_el('summary', '', a.months.length + ' months'));
                a.months.forEach(function(m) {
                    details.appendChild(subs_el('div', '', m.month + ': ' + m.services.join(', ') + ' (' + subs_money(m.cost) + ')'));
                });
                months.appendChild(details);
            }
            row.appendChild(months);
            table.appendChild(row);
        });
        scroll.appendChild(table);
        box.appendChild(scroll);
    }

    // Providers seen with no price
    var unpriced = subs_el('details', 'visits-others');
    unpriced.open = subs.unpriced.length > 0 && subs.unpriced.length <= 10;
    unpriced.appendChild(subs_el('summary', '', 'Services seen with no price (' + subs.unpriced.length + ')'));
    if (subs.unpriced.length === 0) {
        unpriced.appendChild(subs_el('p2', '', 'Every subscription service the played titles stream on has a price (or is marked free).'));
    } else {
        unpriced.appendChild(subs_el('p', 'visits-note', 'Titles on these count as on no service. Add one to the table to count it, or mark it free (free and ads-only services, and stores) to leave it off this list.'));
        var list = subs_el('ul', 'visits-totals');
        subs.unpriced.forEach(function(u) {
            var item = subs_el('li', '', u.name + ' (provider ' + u.ids.join(', ') + '): ' + u.titles + (u.titles === 1 ? ' title ' : ' titles '));
            var add = subs_el('button', 'subs-small', 'Add');
            add.type = 'button';
            add.onclick = function() { subs_edited = true; subs_add_row({ name: u.name, plan: '', monthly: '', providers: u.ids }); };
            var free = subs_el('button', 'subs-small', 'Mark free');
            free.type = 'button';
            free.onclick = function() {
                var field = document.getElementById('subs_free');
                field.value = (field.value ? field.value + ', ' : '') + u.ids.join(', ');
                subs_edited = true;
            };
            item.appendChild(add);
            item.appendChild(free);
            list.appendChild(item);
        });
        unpriced.appendChild(list);
    }
    box.appendChild(unpriced);

    // The price table
    box.appendChild(subs_el('h4', '', 'Prices for ' + subs.region));
    box.appendChild(subs_el('p', 'visits-note', 'Each service\'s cheapest plan without ads, per month, and the TMDB watch provider IDs it stands for (its add-on channels and ad tiers too; a channel named after a service in the table counts as it anyway).'));
    var meta = subs_el('div', 'subs-meta');
    [['subs_currency', 'Currency symbol: ', subs.table.currency || subs.default_currency, 5], ['subs_checked', 'Prices looked up on: ', subs.table.checked || '', 40]].forEach(function(f) {
        var label = subs_el('label', '', f[1]);
        label.htmlFor = f[0];
        var input = subs_el('input', 'form-control');
        input.id = f[0];
        input.value = f[2];
        input.maxLength = f[3];
        input.autocomplete = 'off';
        label.appendChild(input);
        meta.appendChild(label);
    });
    box.appendChild(meta);

    var scroll2 = subs_el('div', 'visits-scroll');
    var prices = subs_el('table', 'voyage-report visits-table subs-prices');
    prices.id = 'subs_prices';
    var phead = subs_el('tr');
    ['Service', 'Plan', 'Per month', 'Provider IDs', ''].forEach(function(label) { phead.appendChild(subs_el('th', 'subs-th', label)); });
    prices.appendChild(phead);
    scroll2.appendChild(prices);
    box.appendChild(scroll2);
    (subs.table.services || []).forEach(subs_add_row);

    var add_row = subs_el('button', 'form-control btn subs-button', 'Add a service');
    add_row.type = 'button';
    add_row.onclick = function() { subs_edited = true; subs_add_row({ name: '', plan: '', monthly: '', providers: [] }); };
    box.appendChild(add_row);

    var free_label = subs_el('label', '', 'Free provider IDs (never counted, never listed as missing a price): ');
    free_label.htmlFor = 'subs_free';
    var free_field = subs_el('input', 'form-control');
    free_field.id = 'subs_free';
    free_field.value = (subs.table.free || []).join(', ');
    free_field.autocomplete = 'off';
    free_label.appendChild(free_field);
    box.appendChild(free_label);

    var sources_label = subs_el('label', '', 'Sources (one a line): ');
    sources_label.htmlFor = 'subs_sources';
    var sources = subs_el('textarea', 'form-control subs-sources');
    sources.id = 'subs_sources';
    sources.value = (subs.table.sources || []).join('\n');
    sources_label.appendChild(sources);
    box.appendChild(sources_label);

    var save = subs_el('button', 'form-control btn subs-button', 'Save');
    save.type = 'button';
    save.onclick = subs_save;
    box.appendChild(save);

    box.appendChild(subs_el('p', 'visits-note', 'Figures use today\'s prices and where titles stream now, not when they were watched. A title is looked up again after 30 days.'));
}

function subs_add_row(service) {
    var table = document.getElementById('subs_prices');
    var row = subs_el('tr', 'subs-row');
    var cell = function(cls, value, type) {
        var td = subs_el('td');
        var input = subs_el('input', 'form-control ' + cls);
        if (type) input.type = type;
        input.value = value;
        input.autocomplete = 'off';
        td.appendChild(input);
        row.appendChild(td);
        return input;
    };
    cell('subs-name', service.name || '');
    cell('subs-plan', service.plan || '');
    var monthly = cell('subs-monthly', service.monthly === '' ? '' : service.monthly, 'number');
    monthly.step = '0.01';
    monthly.min = '0';
    cell('subs-providers', (service.providers || []).join(', '));
    var td = subs_el('td');
    var remove = subs_el('button', 'subs-small', 'Remove');
    remove.type = 'button';
    remove.onclick = function() { subs_edited = true; row.parentNode.removeChild(row); };
    td.appendChild(remove);
    row.appendChild(td);
    table.appendChild(row);
}

function subs_ids(text) {
    return String(text).split(/[\s,]+/).filter(function(x) { return x !== ''; }).map(function(x) { return parseInt(x, 10); });
}

function subs_save() {
    var services = [];
    var problem = '';
    document.querySelectorAll('#subs_prices .subs-row').forEach(function(row) {
        var name = row.querySelector('.subs-name').value.trim();
        if (!name) return;
        var ids = subs_ids(row.querySelector('.subs-providers').value);
        if (ids.some(isNaN)) problem = 'Provider IDs for ' + name + ' must be numbers.';
        services.push({ name: name, plan: row.querySelector('.subs-plan').value.trim(), monthly: parseFloat(row.querySelector('.subs-monthly').value), providers: ids });
    });
    var free = subs_ids(document.getElementById('subs_free').value);
    if (free.some(isNaN)) problem = 'The free provider IDs must be numbers.';
    if (problem) {
        subs_status(problem, true);
        return;
    }
    var table = {
        region: document.getElementById('subs_region').value.trim().toUpperCase(),
        currency: document.getElementById('subs_currency').value,
        checked: document.getElementById('subs_checked').value.trim(),
        note: subs.table.note || '',
        sources: document.getElementById('subs_sources').value.split('\n').map(function(s) { return s.trim(); }).filter(function(s) { return s; }),
        services: services,
        free: free,
    };
    var request = { enabled: document.getElementById('subs_enabled').checked, region: table.region };
    // The table is saved only when changed (so the built-in prices stay in use until then), and never under a new
    // region: the table shown is the old region's
    if (subs_edited && table.region === subs.region) request.table = table;
    subs_status('Saving...', false);
    subs_call('set/subscriptions', request);
}
