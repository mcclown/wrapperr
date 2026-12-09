// The admin's visits page: per Plex account, when they visited and what they opened. Everything from the server is
// put in as text, never as HTML.

var VISIT_COLUMNS = [
    { key: 'username', label: 'Username', text: true },
    { key: 'first', label: 'First visit', text: true },
    { key: 'last', label: 'Last visit', text: true },
    { key: 'days', label: 'Days' },
    { key: 'log_opens', label: 'Log opens' },
    { key: 'voyage_opens', label: 'Voyage opens' },
    { key: 'voyage_ends', label: 'Reached the end' },
    { key: 'share_made', label: 'Share link', text: true },
    { key: 'share_opens', label: 'Share link opens' },
];

var visits = null;
var visits_sort = { key: 'last', descending: true };

function loadAdminPage() {
    var setup = document.getElementById('setup');
    setup.innerHTML = '';

    var back = visit_el('div', 'form-group newline');
    var button = visit_el('button', 'form-control btn');
    button.onclick = AdminPageRedirect;
    button.appendChild(visit_el('p2', '', 'Return'));
    back.appendChild(button);
    setup.appendChild(back);

    setup.appendChild(visit_el('h3', '', 'Visits'));
    var status = visit_el('p', '', 'Reading the visits...');
    status.id = 'visits_status';
    setup.appendChild(status);

    var report = visit_el('div', 'form-group newline visits');
    report.id = 'visits_report';
    setup.appendChild(report);

    var xhttp = new XMLHttpRequest();
    xhttp.onreadystatechange = function() {
        if (this.readyState != 4) return;
        var result;
        try {
            result = JSON.parse(this.responseText);
        } catch (error) {
            visits_status('Failed to read the reply.', true);
            return;
        }
        if (result.error) {
            visits_status(typeof result.error === 'string' ? result.error : 'That failed.', true);
            return;
        }
        visits = result.data;
        visits_status('', false);
        show_visits();
    };
    xhttp.open('post', api_url + 'get/visits');
    xhttp.setRequestHeader('Authorization', get_cookie('wrapperr-admin'));
    xhttp.send();
}

function visit_el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
}

function visits_status(message, failed) {
    var status = document.getElementById('visits_status');
    status.textContent = message;
    status.style.display = message ? '' : 'none';
    status.style.color = failed ? 'var(--red)' : '';
}

function show_visits() {
    var box = document.getElementById('visits_report');
    box.innerHTML = '';
    var rows = visits.accounts;

    var visited = visits.known - visits.not_visited.length;
    var count = function(key) { return rows.filter(function(r) { return r[key] > 0; }).length; };
    var totals = visit_el('ul', 'visits-totals');
    [
        visited + ' of ' + visits.known + ' users have visited.',
        count('log_opens') + ' opened the log, ' + count('voyage_opens') + ' the voyage, and ' + count('voyage_ends') + ' reached the end of it.',
        rows.filter(function(r) { return r.share_made; }).length + ' made a share link, and ' + count('share_opens') + ' had theirs opened by someone else.',
    ].forEach(function(line) { totals.appendChild(visit_el('li', '', line)); });
    box.appendChild(totals);

    var since = 'Voyage opens, voyage ends and share links are counted from ' + visits.since + ', when visits started being kept. ';
    since += visits.log_since ? 'Log opens before then were read back from the server log, from ' + visits.log_since + '.' : 'Log opens are counted from then too.';
    box.appendChild(visit_el('p', 'visits-note', since));
    box.appendChild(visit_el('p', 'visits-note', 'Times are the server\'s. Opening the same thing again within 10 minutes counts once. Share link opens are by anyone with the link other than its owner, and opens of the same link within 10 minutes of each other count once, whoever opened it; in brackets, how many of them opened the voyage. An account with share link opens but no visit made its link before visits were kept.'));

    if (rows.length === 0) {
        box.appendChild(visit_el('p', '', 'Nobody has visited yet.'));
    } else {
        var scroll = visit_el('div', 'visits-scroll');
        var table = visit_el('table', 'voyage-report visits-table');
        table.id = 'visits_table';
        scroll.appendChild(table);
        box.appendChild(scroll);
        fill_visits_table();
    }

    var others = visit_el('details', 'visits-others');
    others.appendChild(visit_el('summary', '', 'Not visited yet (' + visits.not_visited.length + ')'));
    others.appendChild(visit_el('p2', '', visits.not_visited.length ? visits.not_visited.join(', ') : 'Everyone has visited.'));
    box.appendChild(others);
}

function fill_visits_table() {
    var table = document.getElementById('visits_table');
    table.innerHTML = '';
    var head = visit_el('tr');
    VISIT_COLUMNS.forEach(function(column) {
        var th = visit_el('th');
        var sorted = visits_sort.key === column.key;
        th.setAttribute('aria-sort', sorted ? (visits_sort.descending ? 'descending' : 'ascending') : 'none');
        var button = visit_el('button', 'visits-sort', column.label + (sorted ? (visits_sort.descending ? ' ▼' : ' ▲') : ''));
        button.type = 'button';
        button.onclick = function() {
            visits_sort = { key: column.key, descending: sorted ? !visits_sort.descending : !column.text || column.key !== 'username' };
            fill_visits_table();
        };
        th.appendChild(button);
        head.appendChild(th);
    });
    table.appendChild(head);

    var column = VISIT_COLUMNS.filter(function(c) { return c.key === visits_sort.key; })[0];
    var rows = visits.accounts.slice().sort(function(a, b) {
        var x = a[column.key], y = b[column.key];
        var order = column.text ? String(x).toLowerCase().localeCompare(String(y).toLowerCase()) : x - y;
        if (order === 0) order = a.username.toLowerCase().localeCompare(b.username.toLowerCase());
        return visits_sort.descending ? -order : order;
    });
    rows.forEach(function(r) {
        var row = visit_el('tr');
        row.appendChild(visit_el('td', '', r.username));
        row.appendChild(visit_el('td', '', r.first || 'Before ' + visits.since));
        row.appendChild(visit_el('td', '', r.last || 'Before ' + visits.since));
        row.appendChild(visit_el('td', 'visits-number', r.days));
        row.appendChild(visit_el('td', 'visits-number', r.log_opens));
        row.appendChild(visit_el('td', 'visits-number', r.voyage_opens));
        row.appendChild(visit_el('td', '', r.voyage_ends > 0 ? 'Yes (' + r.voyage_ends + ')' : 'No'));
        row.appendChild(visit_el('td', '', r.share_made || 'No'));
        row.appendChild(visit_el('td', 'visits-number', r.share_opens + (r.share_voyage_opens ? ' (' + r.share_voyage_opens + ')' : '')));
        table.appendChild(row);
    });
}
