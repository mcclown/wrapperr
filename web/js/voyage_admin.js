// The admin's voyage page: the voyage's adjustable rules, and who found what across the server under them.
// Everything from the server is put in as text, never as HTML.

var VOYAGE_RULES = [
    { key: 'shots', label: "Crew's-eye shots per voyage, at most", step: 1,
      help: "Past this, a voyage's commonest sightings (by how many crews found one) are sailed past with a highlighted card instead. The rarest keep their shots." },
    { key: 'rare_line', label: 'Rarity line: held by this many crews or fewer', step: 1,
      help: "An achievement this few crews hold says so on its card (\"Only 3 of 45 crews\"). 0 turns the line off." },
    { key: 'narwhal', label: 'Narwhal: the rarest achievement, held by this many crews or fewer', step: 1,
      help: "The narwhal comes to the holders of the server's rarest achievement, when this few hold it. 0 turns the narwhal off." },
    { key: 'midnight_nights', label: 'Midnight watch: nights', step: 1,
      help: "Nights with a play finished late, in the account's own time zone." },
    { key: 'midnight_from', label: 'Midnight watch: finished from (hour)', step: 1, help: "From this hour (0 to 23)..." },
    { key: 'midnight_to', label: 'Midnight watch: finished before (hour)', step: 1, help: "...up to just before this one (1 to 24)." },
    { key: 'midnight_pct', label: 'Midnight watch: finished means this far in (%)', step: 1, help: "How far into the title a play must get to count as finished." },
    { key: 'sitting_hours', label: 'Longest sitting: hours in one go', step: 0.5,
      help: "Watched plays back to back adding up to this many hours of play or more." },
    { key: 'sitting_gap', label: 'Longest sitting: minutes between plays, at most', step: 1,
      help: "From one play stopping to the next starting: a longer break ends the sitting." },
    { key: 'old_salt_films', label: 'Old salt: old films watched', step: 1, help: "How many films from before the year below." },
    { key: 'old_salt_before', label: 'Old salt: films from before (year)', step: 1, help: "Released before this year." },
    { key: 'pearl_rating', label: 'Rare pearl: rated at least', step: 0.1,
      help: "By critics and by audiences alike (Plex's ratings, out of 10)." },
    { key: 'pearl_hours', label: 'Rare pearl: hours watched, at least', step: 0.5, help: "Of that title." },
    { key: 'pearl_others', label: 'Rare pearl: other crews who saw it, at most', step: 1, help: "Others on the server who watched it." },
    { key: 'albatross', label: 'Albatross: the crews with the widest range of genres', step: 1,
      help: "This many crews (ties included) with the most genres watched get the albatross. 0 turns it off." },
    { key: 'treasure_hours', label: 'Treasure hunt: watched within (hours of arriving)', step: 1,
      help: "A request watched this soon after it arrived in Plex." },
    { key: 'spoils_crews', label: 'Shared the spoils: other crews who watched it, at least', step: 1,
      help: "Others who watched a title after you were the first to ask for it." },
    { key: 'flagship_top', label: 'Flagship: among the server\'s most watched (top)', step: 1,
      help: "A title you were first to ask for, in the server's top this many by viewers." },
    { key: 'supply_boats', label: 'Supply boats per voyage, at most', step: 1, help: "Arrivals sailed past, the ones watched most. 0 for none." },
    { key: 'sealed_days', label: 'Sealed crate: arrived and unplayed for (days)', step: 1, help: "A request that arrived this long before the crew's last play, never played." },
    { key: 'cargo', label: 'Cargo hold: crates drawn, at most', step: 1, help: "Up to 34, as many as the deck holds. The card still counts them all." },
];

var VOYAGE_KINDS = {
    kraken: 'Kraken (most episodes of a show in a day)', serpent: 'Sea serpent (most days running with a show)',
    whale: 'Leviathan (a long show seen end to end)', chart: 'First to chart it', narwhal: 'Narwhal (the rarest achievement)',
    midnight: 'Midnight watch', sitting: 'Longest sitting', line: 'Crossing the line (hours at sea)',
    oldsalt: 'Old salt (old films)', pearl: 'Rare pearl (top rated, few others saw it)', albatross: 'Albatross (the widest range of genres)',
    flagship: 'Flagship (a first request among the most watched)', spoils: 'Shared the spoils (a first request many watched)',
    treasure: 'Treasure hunt (a request watched as it arrived)', supply: 'Supply boat (a request arriving)', sealed: 'Sealed crate (a request never opened)',
    cargo: 'Cargo hold (requests delivered)',
    winds: 'Trade winds (watched every day for weeks)', twin: 'Viewing twin', wreck: 'Wreck (a show left part-way)',
    ghost: 'Ghost ship (nobody else watched it)',
};

var voyage_rules = null;

function loadAdminPage() {
    var setup = document.getElementById('setup');
    setup.innerHTML = '';

    var back = el('div', 'form-group newline');
    var button = el('button', 'form-control btn');
    button.onclick = AdminPageRedirect;
    button.appendChild(el('p2', '', 'Return'));
    back.appendChild(button);
    setup.appendChild(back);

    setup.appendChild(el('h3', '', 'YarrFlix Voyage: rules and sightings'));
    setup.appendChild(el('p', '', "Each voyage's sightings come from the rules below. The report under them is from the play cache as it was last brought up to date (open a voyage or the statistics for the latest plays). Usernames are Plex usernames; voyages only ever show counts."));

    var form = el('div', 'form-group newline');
    form.id = 'voyage_rules_form';
    setup.appendChild(form);

    var actions = el('div', 'form-group newline');
    var save = el('button', 'form-control btn');
    save.id = 'voyage_rules_save';
    save.appendChild(el('p2', '', 'Save rules'));
    save.onclick = save_voyage_rules;
    var reset = el('button', 'form-control btn');
    reset.appendChild(el('p2', '', 'Back to the defaults'));
    reset.onclick = function() { fill_voyage_rules(voyage_rules.defaults, voyage_rules.defaults); };
    actions.appendChild(save);
    actions.appendChild(reset);
    setup.appendChild(actions);

    var status = el('div', 'form-group newline');
    status.id = 'voyage_rules_status';
    setup.appendChild(status);

    var report = el('div', 'form-group newline');
    report.id = 'voyage_report';
    setup.appendChild(report);

    voyage_rules_call('get/voyage-rules', {}, 'Reading the voyages...');
}

function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
}

function voyage_status(message, failed) {
    var status = document.getElementById('voyage_rules_status');
    status.textContent = message;
    status.style.color = failed ? 'var(--red)' : '';
}

function voyage_rules_call(path, body, waiting) {
    voyage_status(waiting, false);
    var save = document.getElementById('voyage_rules_save');
    save.disabled = true;
    var xhttp = new XMLHttpRequest();
    xhttp.onreadystatechange = function() {
        if (this.readyState != 4) return;
        save.disabled = false;
        var result;
        try {
            result = JSON.parse(this.responseText);
        } catch (error) {
            voyage_status('Failed to read the reply.', true);
            return;
        }
        if (result.error) {
            voyage_status(typeof result.error === 'string' ? result.error : 'That failed.', true);
            return;
        }
        voyage_rules = result.data;
        fill_voyage_rules(voyage_rules.rules, voyage_rules.defaults);
        show_voyage_report(voyage_rules.report, voyage_rules.rules);
        voyage_status(result.message, false);
    };
    xhttp.open('post', api_url + path);
    xhttp.setRequestHeader('Authorization', get_cookie('wrapperr-admin'));
    xhttp.send(JSON.stringify(body));
}

function fill_voyage_rules(rules, defaults) {
    var form = document.getElementById('voyage_rules_form');
    form.innerHTML = '';
    VOYAGE_RULES.forEach(function(rule) {
        var label = el('label', '', rule.label + ':');
        label.htmlFor = 'voyage_rule_' + rule.key;
        label.title = rule.help;
        var input = el('input', 'form-control');
        input.type = 'number';
        input.step = rule.step;
        input.id = 'voyage_rule_' + rule.key;
        input.value = rules[rule.key];
        input.title = rule.help;
        var note = el('p2', '', rule.help + ' Default: ' + defaults[rule.key] + '.');
        note.style.display = 'block';
        note.style.fontSize = '0.8em';
        note.style.opacity = '0.85';
        var row = el('div', 'form-group newline');
        row.appendChild(label);
        row.appendChild(input);
        row.appendChild(note);
        form.appendChild(row);
    });
}

function save_voyage_rules() {
    var rules = {};
    for (var i = 0; i < VOYAGE_RULES.length; i++) {
        var rule = VOYAGE_RULES[i], value = Number(document.getElementById('voyage_rule_' + rule.key).value);
        if (document.getElementById('voyage_rule_' + rule.key).value === '' || !isFinite(value)) {
            voyage_status(rule.label + ': enter a number.', true);
            return;
        }
        rules[rule.key] = rule.step === 1 ? Math.round(value) : value;
    }
    voyage_rules_call('set/voyage-rules', { rules: rules }, 'Saving, then reading the voyages again...');
}

function show_voyage_report(report, rules) {
    var box = document.getElementById('voyage_report');
    box.innerHTML = '';
    box.appendChild(el('h3', '', 'Sightings across the server'));
    box.appendChild(el('p', '', report.crews + ' crews sailed this period (active accounts with a play).'));

    var narwhal = report.narwhal;
    var said = !narwhal.held ? 'Nobody holds an achievement the narwhal can stand for yet.'
        : 'The rarest achievement: ' + narwhal.kinds.map(function(k) { return VOYAGE_KINDS[k] || k; }).join(', ') + ', held by ' +
          narwhal.held + (narwhal.held === 1 ? ' crew' : ' crews') + '. ' +
          (narwhal.comes ? 'The narwhal comes to them.' : rules.narwhal === 0 ? 'The narwhal is turned off.' : 'More than ' + rules.narwhal + ' hold it, so no narwhal this year.');
    box.appendChild(el('p', '', said));

    var kinds = el('table', 'voyage-report');
    var head = el('tr');
    ['Sighting', 'Crews', 'Who'].forEach(function(h) { head.appendChild(el('th', '', h)); });
    kinds.appendChild(head);
    report.kinds.forEach(function(k) {
        var row = el('tr');
        var name = (VOYAGE_KINDS[k.kind] || k.kind) + (k.achievement ? ' ✦' : '');
        row.appendChild(el('td', '', name));
        var count = k.holders.length + (k.achievement && k.holders.length > 0 && k.holders.length <= rules.rare_line ? ' (rarity line)' : '');
        row.appendChild(el('td', '', count));
        var who = el('td');
        if (k.holders.length) {
            var details = el('details');
            details.appendChild(el('summary', '', 'Show'));
            details.appendChild(el('p2', '', k.holders.join(', ')));
            who.appendChild(details);
        }
        row.appendChild(who);
        kinds.appendChild(row);
    });
    box.appendChild(kinds);
    box.appendChild(el('p', '', '✦ an achievement: its card can carry the rarity line.'));

    box.appendChild(el('h3', '', 'Crew\'s-eye shots per voyage'));
    var capped = report.voyages.filter(function(v) { return v.shots >= rules.shots; }).length;
    box.appendChild(el('p', '', capped + ' of ' + report.voyages.length + ' voyages are at the cap of ' + rules.shots + ' shots.'));
    var voyages = el('table', 'voyage-report');
    var top = el('tr');
    ['Crew', 'Shots', 'Highlighted', 'In passing'].forEach(function(h) { top.appendChild(el('th', '', h)); });
    voyages.appendChild(top);
    report.voyages.slice().sort(function(a, b) { return b.shots - a.shots || a.account.localeCompare(b.account); }).forEach(function(v) {
        var row = el('tr');
        row.appendChild(el('td', '', v.account));
        row.appendChild(el('td', '', v.shots + (v.shots >= rules.shots ? ' (cap)' : '')));
        row.appendChild(el('td', '', v.highlighted));
        row.appendChild(el('td', '', v.ambient));
        voyages.appendChild(row);
    });
    box.appendChild(voyages);
}
