function loadAdminPage() {
    topFunction();

    var html = '<div class="form-group newline">';
    html += `<button class="form-control btn" name="admin_menu_return_button" id="admin_menu_return_button" onclick="AdminPageRedirect();"><img src="${root}/assets/trash.svg" class="btn_logo"></img><p2 id="admin_menu_return_button_text">Return</p2></button>`;
    html += '</div>';

    html += '<div class="form-group newline">';
    html += '<hr>';
    html += '</div>';

    html += '<form id="wrapperr_customization_form" onsubmit="return false;">'

    html += '<div class="form-group">';
    html += '<label for="stats_order_by_plays" title="Whether top lists can be ordered by plays.">Order lists by plays:<br>';
    html += '<input type="checkbox" class="form-control" id="stats_order_by_plays" ';
    if(stats_order_by_plays) {
        html += 'checked="' + stats_order_by_plays + '" ';
    }
    html += '/><br>';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="stats_order_by_duration" title="Whether top lists can be ordered by duration. Automatically enabled if Wrapperr can\'t order by plays.">Order lists by duration:<br>';
    html += '<input type="checkbox" class="form-control" id="stats_order_by_duration" ';
    if(stats_order_by_duration) {
        html += 'checked="' + stats_order_by_duration + '" ';
    }
    html += '/><br>';
    html += '</div>';

    html += '<div class="form-group newline">';
    html += '<hr>';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="stats_top_list_length" title="Use 0 for no limit.">Maximum length of top lists:<br>';
    html += '<input type="number" class="form-control" id="stats_top_list_length" value="' + stats_top_list_length + '" autocomplete="off" placeholder="" required /><br>';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="obfuscate_other_users" title="How to display other users\' names in top lists.">Display other usernames as:<br>';
    html += '<select class="form-control" id="obfuscate_other_users">';
    html += '<option value="plex_username"' + (obfuscate_other_users === 'plex_username' ? ' selected' : '') + '>Plex username</option>';
    html += '<option value="friendly_name"' + (obfuscate_other_users === 'friendly_name' ? ' selected' : '') + '>Tautulli friendly name</option>';
    html += '<option value="obfuscate"' + (obfuscate_other_users === 'obfuscate' ? ' selected' : '') + '>Obfuscated (random names)</option>';
    html += '</select><br>';
    html += '</div>';

    html += '<div class="form-group newline">';
    html += '<hr>';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="enable_posters" title="Display movie and TV show posters in statistics. Posters are downloaded from Tautulli and cached locally.">Enable Posters:<br>';
    html += '<input type="checkbox" class="form-control" id="enable_posters" ';
    if(enable_posters) {
        html += 'checked="' + enable_posters + '" ';
    }
    html += '/><br>';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="get_log_map" title="Draws the statistics page as a sketched treasure map, in the style of the voyage: a trail that draws itself down the page as you scroll, past islands and sea creatures, to each section laid on the map like a sheet of parchment.">Draw the statistics as a treasure map:<br>';
    html += '<input type="checkbox" class="form-control" id="get_log_map" ';
    if(get_log_map) {
        html += 'checked="' + get_log_map + '" ';
    }
    html += '/><br>';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="poster_cache_max_age_days" title="Maximum age in days before posters are re-downloaded. Default: 30 days.">Poster Cache Age (days):<br>';
    html += '<input type="number" class="form-control" id="poster_cache_max_age_days" value="' + poster_cache_max_age_days + '" min="1" max="365" autocomplete="off" placeholder="30" required /><br>';
    html += '</div>';

    html += '<div class="form-group newline">';
    html += '<hr>';
    html += '</div>';

    html += '<div class="form-group newline">';
    html += '<div class="warning">!<br>You can use string variables within the custom text.<br><a style="text-decoration: underline; cursor: pointer;" href="https://github.com/aunefyren/wrapperr/wiki/Wrapperr-customization" target="_blank">Read more here</a>.</div>';
    html += '</div>';

    html += '<div class="form-group newline">';
    html += '<hr>';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="wrapperr_front_page_title" title="Introduction title that is shown on top of the front page.">Introduction title for the front page:<br>';
    html += '<textarea cols="40" rows="5" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 5em;" id="wrapperr_front_page_title" name="wrapperr_front_page_title" value="" autocomplete="off"></textarea></label>';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="wrapperr_front_page_subtitle" title="Introduction subtitle text that is shown on the front page.">Introduction subtitle for the front page:<br>';
    html += '<textarea cols="40" rows="5" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 5em;" id="wrapperr_front_page_subtitle" name="wrapperr_front_page_subtitle" value="" autocomplete="off"></textarea></label>';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="wrapperr_front_page_search_title" title="Introduction title that is shown when searching for a user.">Search title when searching (Non Plex-Auth):<br>';
    html += '<textarea cols="40" rows="5" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 5em;" id="wrapperr_front_page_search_title" name="wrapperr_front_page_search_title" value="" autocomplete="off"></textarea></label>';
    html += '</div>';

    html += '<div class="form-group newline">';
    html += '<hr>';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="stats_intro_title" title="Introduction title that is shown when the statistics are done loading.">Introduction title for statistics page:<br>';
    html += '<textarea cols="40" rows="5" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 5em;" id="stats_intro_title" name="stats_intro_title" value="" autocomplete="off"></textarea></label>';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="stats_intro_subtitle" title="Introduction subtitle text that is shown when the statistics are done loading. Could be used to inform about chosen timeframe.">Introduction subtitle for statistics page:<br>';
    html += '<textarea cols="40" rows="5" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 5em;" id="stats_intro_subtitle" name="stats_intro_subtitle" value="" autocomplete="off"></textarea></label>';
    html += '</div>';

    html += '<div class="form-group newline">';
    html += '<hr>';
    html += '</div>';

    html += '<div class="form-group newline">';
    html += '<label for="get_user_movie_stats" title="Includes movie statistics in your wrapped period.">Get users movie statistics:<br>';
    html += '<input type="checkbox" class="form-control" id="get_user_movie_stats" ';
    if(get_user_movie_stats) {
        html += 'checked="' + get_user_movie_stats + '" ';
    }
    html += '/><br>';
    html += '</div>';

    html += '<div class="form_hidden" id="get_user_movie_stats_custom">';

        html += '<div class="form_block" id="plural">';
        
            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_title" title="Title on top of this section.">Movies title:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_movie_stats_title" name="get_user_movie_stats_title" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_subtitle" title="Subtitle underneath title on top of this section.">Movies subtitle:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_movie_stats_subtitle" name="get_user_movie_stats_subtitle" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_subsubtitle" title="Sub-subtitle underneath subtitle on top of this section.">Movies sub-subtitle:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_movie_stats_subsubtitle" name="get_user_movie_stats_subsubtitle" value="" autocomplete="off"></textarea></label>';
            html += '</div>';
        
        html += '</div>';

        html += '<div class="form_block" id="singular">';

            html += '<div class="form-group" id="singular">';
            html += '<label for="get_user_movie_stats_subtitle_one" title="Subtitle underneath title on top of this section.">Movies subtitle for one movie:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_movie_stats_subtitle_one" name="get_user_movie_stats_subtitle_one" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_subsubtitle_one" title="Sub-subtitle underneath subtitle on top of this section.">Movies sub-subtitle for one movie:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_movie_stats_subsubtitle_one" name="get_user_movie_stats_subsubtitle_one" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

        html += '</div>';

        html += '<div class="form_block" id="none">';

            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_subtitle_none" title="Subtitle underneath title on top of this section.">Movies subtitle for no movies:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_movie_stats_subtitle_none" name="get_user_movie_stats_subtitle_none" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_subsubtitle_none" title="Sub-subtitle underneath subtitle on top of this section.">Movies sub-subtitle for no movies:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_movie_stats_subsubtitle_none" name="get_user_movie_stats_subsubtitle_none" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

        html += '</div>';

        html += '<div class="form_block">';
        
            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_top_movie" title="Custom title of the list of top movies (singular).">Title of top movie list:<br>';
            html += '<input type="text" class="form-control" id="get_user_movie_stats_top_movie" value="' + get_user_movie_stats_top_movie + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_top_movie_plural" title="Custom title of the list of top movies (plural).">Title of top movies list:<br>';
            html += '<input type="text" class="form-control" id="get_user_movie_stats_top_movie_plural" value="' + get_user_movie_stats_top_movie_plural + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';
        
        html += '</div>';

        html += '<div class="form_block">';
        
            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_movie_completion_title" title="Title stating the completion of the seen movie.">Movie completion title:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_movie_stats_movie_completion_title" name="get_user_movie_stats_movie_completion_title" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_movie_completion_title_plural" title="Title stating the average completion of the seen movies.">Movies average completion title:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_movie_stats_movie_completion_title_plural" name="get_user_movie_stats_movie_completion_title_plural" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_movie_completion_subtitle" title="Subtitle underneath the movie-completion title.">Movies/movie completion subtitle:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_movie_stats_movie_completion_subtitle" name="get_user_movie_stats_movie_completion_subtitle" value="" autocomplete="off"></textarea></label>';
            html += '</div>';
        
        html += '</div>';

        html += '<div class="form_block" id="plural">';
        
            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_pause_title" title="Title of the paused movie section.">Movie paused title:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_movie_stats_pause_title" name="get_user_movie_stats_pause_title" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_pause_subtitle" title="Subtitle of the paused movie section.">Movie paused subtitle:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_movie_stats_pause_subtitle" name="get_user_movie_stats_pause_subtitle" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

        html += '</div>';
        
        html += '<div class="form_block" id="singular">';
        
            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_pause_title_one" title="Title of the paused movie section when one movie was watched, but still paused.">One movie paused title:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_movie_stats_pause_title_one" name="get_user_movie_stats_pause_title_one" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_pause_subtitle_one" title="Subtitle of the paused movie section when one movie was watched, but still paused paused.">One movie paused subtitle:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_movie_stats_pause_subtitle_one" name="get_user_movie_stats_pause_subtitle_one" value="" autocomplete="off"></textarea></label>';
            html += '</div>';
        
        html += '</div>';

        html += '<div class="form_block" id="none">';
        
            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_pause_title_none" title="Title of the paused movie section when no movies were ever paused.">No movie paused title:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_movie_stats_pause_title_none" name="get_user_movie_stats_pause_title_none" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_pause_subtitle_none" title="Subtitle of the paused movie section when no movies were ever paused.">No movie paused subtitle:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_movie_stats_pause_subtitle_none" name="get_user_movie_stats_pause_subtitle_none" value="" autocomplete="off"></textarea></label>';
            html += '</div>';
        
        html += '</div>';

        html += '<div class="form_block">';
        
            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_oldest_title" title="Title of the oldest movie section.">Movie oldest title:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_movie_stats_oldest_title" name="get_user_movie_stats_oldest_title" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_oldest_subtitle" title="Subtitle of the oldest movie section. Applied if the other specific ones are not applicable.">Movie oldest subtitle:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_movie_stats_oldest_subtitle" name="get_user_movie_stats_oldest_subtitle" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_oldest_subtitle_pre_1950" title="Subtitle of the oldest movie section. Applied if movie is older than 1950.">Movie oldest subtitle (<1950):<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_movie_stats_oldest_subtitle_pre_1950" name="get_user_movie_stats_oldest_subtitle_pre_1950" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_oldest_subtitle_pre_1975" title="Subtitle of the oldest movie section. Applied if movie is older than 1975.">Movie oldest subtitle (<1975):<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_movie_stats_oldest_subtitle_pre_1975" name="get_user_movie_stats_oldest_subtitle_pre_1975" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_oldest_subtitle_pre_2000" title="Subtitle of the oldest movie section. Applied if movie is older than 2000.">Movie oldest subtitle (<2000):<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_movie_stats_oldest_subtitle_pre_2000" name="get_user_movie_stats_oldest_subtitle_pre_2000" value="" autocomplete="off"></textarea></label>';
            html += '</div>';
        
        html += '</div>';

        html += '<div class="form_block">';

            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_spent_title" title="Title of the time spent on movies section.">Movie spent title:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_movie_stats_spent_title" name="get_user_movie_stats_spent_title" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

        html += '</div>';

        html += '<div class="form_block">';

            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_birth_decade_title" title="Title for the birth decade prediction section (normal case).">Movie birth decade title:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_movie_stats_birth_decade_title" name="get_user_movie_stats_birth_decade_title" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_birth_decade_subtitle" title="Subtitle for the birth decade prediction section (normal case).">Movie birth decade subtitle:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_movie_stats_birth_decade_subtitle" name="get_user_movie_stats_birth_decade_subtitle" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_birth_decade_title_recent" title="Title for birth decade when peak year is very recent (time traveler case).">Movie birth decade title (recent):<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_movie_stats_birth_decade_title_recent" name="get_user_movie_stats_birth_decade_title_recent" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_birth_decade_subtitle_recent" title="Subtitle for birth decade when peak year is very recent.">Movie birth decade subtitle (recent):<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_movie_stats_birth_decade_subtitle_recent" name="get_user_movie_stats_birth_decade_subtitle_recent" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_birth_decade_title_ancient" title="Title for birth decade when calculated age is very old.">Movie birth decade title (ancient):<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_movie_stats_birth_decade_title_ancient" name="get_user_movie_stats_birth_decade_title_ancient" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_birth_decade_subtitle_ancient" title="Subtitle for birth decade when calculated age is very old.">Movie birth decade subtitle (ancient):<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_movie_stats_birth_decade_subtitle_ancient" name="get_user_movie_stats_birth_decade_subtitle_ancient" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_birth_decade_title_error" title="Title for birth decade when not enough data is available.">Movie birth decade title (error):<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_movie_stats_birth_decade_title_error" name="get_user_movie_stats_birth_decade_title_error" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_birth_decade_subtitle_error" title="Subtitle for birth decade when not enough data is available.">Movie birth decade subtitle (error):<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_movie_stats_birth_decade_subtitle_error" name="get_user_movie_stats_birth_decade_subtitle_error" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_birth_decade_chart_title" title="Title for the birth decade chart.">Movie birth decade chart title:<br>';
            html += '<input type="text" class="form-control" id="get_user_movie_stats_birth_decade_chart_title" value="' + get_user_movie_stats_birth_decade_chart_title + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_movie_stats_birth_decade_chart_legend" title="Legend for the birth decade chart.">Movie birth decade chart legend:<br>';
            html += '<input type="text" class="form-control" id="get_user_movie_stats_birth_decade_chart_legend" value="' + get_user_movie_stats_birth_decade_chart_legend + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';

        html += '</div>';

    html += '</div>';

    html += '<div class="form-group newline">';
    html += `<button class="form-control btn" name="get_user_movie_stats_custom_button" id="get_user_movie_stats_custom_button" onclick="toggle_hidden_form(\'get_user_movie_stats_custom\')"><img src="${root}/assets/tweak.svg" class="btn_logo"></img><p2 id="get_user_movie_stats_custom_button_text">Custom text</p2></button>`;
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="get_user_movie_stats_birth_decade" title="Includes the estimated viewing age card in the movie section.">Get movie viewing age:<br>';
    html += '<input type="checkbox" class="form-control" id="get_user_movie_stats_birth_decade" ';
    if(get_user_movie_stats_birth_decade) {
        html += 'checked="' + get_user_movie_stats_birth_decade + '" ';
    }
    html += '/><br>';
    html += '</div>';

    html += '<div class="form-group newline">';
    html += '<hr>';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="get_user_show_stats" title="Includes show statistics in your wrapped period.">Get users show statistics:<br>';
    html += '<input type="checkbox" class="form-control" id="get_user_show_stats" ';
    if(get_user_show_stats) {
        html += 'checked="' + get_user_show_stats + '" ';
    }
    html += '/><br>';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="get_user_show_stats_buddy" title="Includes the users top show-buddy in your wrapped period. Requires show stats.">Get users show-buddy:<br>';
    html += '<input type="checkbox" class="form-control" id="get_user_show_stats_buddy" ';
    if(get_user_show_stats_buddy) {
        html += 'checked="' + get_user_show_stats_buddy + '" ';
    }
    html += '/><br>';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="get_user_show_stats_birth_decade" title="Includes the estimated viewing age card in the show section.">Get show viewing age:<br>';
    html += '<input type="checkbox" class="form-control" id="get_user_show_stats_birth_decade" ';
    if(get_user_show_stats_birth_decade) {
        html += 'checked="' + get_user_show_stats_birth_decade + '" ';
    }
    html += '/><br>';
    html += '</div>';

    html += '<div class="form-group newline">';
    html += '</div>';

    html += '<div class="form_hidden" id="get_user_show_stats_custom">';

        html += '<div class="form_block" id="plural">';
        
            html += '<div class="form-group">';
            html += '<label for="get_user_show_stats_title" title="Title on top of this section.">Shows title:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_show_stats_title" name="get_user_show_stats_title" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_show_stats_subtitle" title="Subtitle underneath title on top of this section.">Shows subtitle:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_show_stats_subtitle" name="get_user_show_stats_subtitle" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_show_stats_subsubtitle" title="Sub-subtitle underneath subtitle on top of this section.">Shows sub-subtitle:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_show_stats_subsubtitle" name="get_user_show_stats_subsubtitle" value="" autocomplete="off"></textarea></label>';
            html += '</div>';
        
        html += '</div>';

        html += '<div class="form_block" id="singular">';

            html += '<div class="form-group">';
            html += '<label for="get_user_show_stats_subtitle_one" title="Subtitle underneath title on top of this section.">Shows subtitle for one show:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_show_stats_subtitle_one" name="get_user_show_stats_subtitle_one" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_show_stats_subsubtitle_one" title="Sub-subtitle underneath subtitle on top of this section.">Shows sub-subtitle for one show:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_show_stats_subsubtitle_one" name="get_user_show_stats_subsubtitle_one" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

        html += '</div>';

        html += '<div class="form_block" id="none">';

            html += '<div class="form-group">';
            html += '<label for="get_user_show_stats_subtitle_none" title="Subtitle underneath title on top of this section.">Shows subtitle for no shows:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_show_stats_subtitle_none" name="get_user_show_stats_subtitle_none" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_show_stats_subsubtitle_none" title="Sub-subtitle underneath subtitle on top of this section.">Shows sub-subtitle for no shows:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_show_stats_subsubtitle_none" name="get_user_show_stats_subsubtitle_none" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

        html += '</div>';

        html += '<div class="form_block">';
        
            html += '<div class="form-group">';
            html += '<label for="get_user_show_stats_top_show" title="Custom title of the list of top show (singular).">Title of top show list:<br>';
            html += '<input type="text" class="form-control" id="get_user_show_stats_top_show" value="' + get_user_show_stats_top_show + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_show_stats_top_show_plural" title="Custom title of the list of top shows (plural).">Title of top shows list:<br>';
            html += '<input type="text" class="form-control" id="get_user_show_stats_top_show_plural" value="' + get_user_show_stats_top_show_plural + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';
        
        html += '</div>';

        html += '<div class="form_block">';

            html += '<div class="form-group">';
            html += '<label for="get_user_show_stats_most_played_title" title="Title on top of this section showing the top played episode.">Shows title for top episode:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_show_stats_most_played_title" name="get_user_show_stats_most_played_title" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_show_stats_most_played_subtitle" title="Subtitle underneath the title of this section.">Shows subtitle for top episode:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_show_stats_most_played_subtitle" name="get_user_show_stats_most_played_subtitle" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

        html += '</div>';

        html += '<div class="form_block">';

            html += '<div class="form-group">';
            html += '<label for="get_user_show_stats_buddy_title" title="Title on top of this section showing the top show and the buddy who watches it as well.">Shows title buddy section:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_show_stats_buddy_title" name="get_user_show_stats_buddy_title" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_show_stats_buddy_subtitle" title="Subtitle underneath the title of this section.">Shows subtitle buddy section:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_show_stats_buddy_subtitle" name="get_user_show_stats_buddy_subtitle" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

        html += '</div>';

        html += '<div class="form_block" id="none">';

            html += '<div class="form-group">';
            html += '<label for="get_user_show_stats_buddy_title_none" title="Title on top of this section showing the top show and the buddy who watches it as well, only, no buddy could be found.">Shows title buddy section (none):<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_show_stats_buddy_title_none" name="get_user_show_stats_buddy_title_none" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_show_stats_buddy_subtitle_none" title="Subtitle underneath the title of this section.">Shows subtitle buddy section (none):<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_show_stats_buddy_subtitle_none" name="get_user_show_stats_buddy_subtitle_none" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

        html += '</div>';

        html += '<div class="form_block">';

            html += '<div class="form-group">';
            html += '<label for="get_user_show_stats_spent_title" title="Title of the time spent on shows section.">Show spent title:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_show_stats_spent_title" name="get_user_show_stats_spent_title" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

        html += '</div>';

        html += '<div class="form_block">';

            html += '<div class="form-group">';
            html += '<label for="get_user_show_stats_birth_decade_title" title="Title for the birth decade prediction section (normal case).">Show birth decade title:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_show_stats_birth_decade_title" name="get_user_show_stats_birth_decade_title" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_show_stats_birth_decade_subtitle" title="Subtitle for the birth decade prediction section (normal case).">Show birth decade subtitle:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_show_stats_birth_decade_subtitle" name="get_user_show_stats_birth_decade_subtitle" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_show_stats_birth_decade_title_recent" title="Title for birth decade when peak year is very recent (time traveler case).">Show birth decade title (recent):<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_show_stats_birth_decade_title_recent" name="get_user_show_stats_birth_decade_title_recent" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_show_stats_birth_decade_subtitle_recent" title="Subtitle for birth decade when peak year is very recent.">Show birth decade subtitle (recent):<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_show_stats_birth_decade_subtitle_recent" name="get_user_show_stats_birth_decade_subtitle_recent" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_show_stats_birth_decade_title_ancient" title="Title for birth decade when calculated age is very old.">Show birth decade title (ancient):<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_show_stats_birth_decade_title_ancient" name="get_user_show_stats_birth_decade_title_ancient" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_show_stats_birth_decade_subtitle_ancient" title="Subtitle for birth decade when calculated age is very old.">Show birth decade subtitle (ancient):<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_show_stats_birth_decade_subtitle_ancient" name="get_user_show_stats_birth_decade_subtitle_ancient" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_show_stats_birth_decade_title_error" title="Title for birth decade when not enough data is available.">Show birth decade title (error):<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_show_stats_birth_decade_title_error" name="get_user_show_stats_birth_decade_title_error" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_show_stats_birth_decade_subtitle_error" title="Subtitle for birth decade when not enough data is available.">Show birth decade subtitle (error):<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_show_stats_birth_decade_subtitle_error" name="get_user_show_stats_birth_decade_subtitle_error" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_show_stats_birth_decade_chart_title" title="Title for the birth decade chart.">Show birth decade chart title:<br>';
            html += '<input type="text" class="form-control" id="get_user_show_stats_birth_decade_chart_title" value="' + get_user_show_stats_birth_decade_chart_title + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_show_stats_birth_decade_chart_legend" title="Legend for the birth decade chart.">Show birth decade chart legend:<br>';
            html += '<input type="text" class="form-control" id="get_user_show_stats_birth_decade_chart_legend" value="' + get_user_show_stats_birth_decade_chart_legend + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';

        html += '</div>';


    html += '</div>';

    html += '<div class="form-group newline">';
    html += `<button class="form-control btn" name="get_user_show_stats_custom_button" id="get_user_show_stats_custom_button" onclick="toggle_hidden_form(\'get_user_show_stats_custom\')"><img src="${root}/assets/tweak.svg" class="btn_logo"></img><p2 id="get_user_show_stats_custom_button_text">Custom text</p2></button>`;
    html += '</div>';

    html += '<div class="form-group newline">';
    html += '<hr>';
    html += '</div>';

    html += '<div class="form-group newline">';
    html += '<label for="get_user_music_stats" title="Includes music statistics in your wrapped period.">Get users music statistics:<br>';
    html += '<input type="checkbox" class="form-control" id="get_user_music_stats" ';
    if(get_user_music_stats) {
        html += 'checked="' + get_user_music_stats + '" ';
    }
    html += '/><br>';
    html += '</div>';

    html += '<div class="form_hidden" id="get_user_music_stats_custom">';

        html += '<div class="form_block">';
        
            html += '<div class="form-group" id="plural">';
            html += '<label for="get_user_music_stats_title" title="Title on top of this section.">Music title:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_music_stats_title" name="get_user_music_stats_title" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_music_stats_subtitle" title="Subtitle underneath title on top of this section.">Music subtitle:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_music_stats_subtitle" name="get_user_music_stats_subtitle" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_music_stats_subsubtitle" title="Sub-subtitle underneath subtitle on top of this section.">Music sub-subtitle:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_music_stats_subsubtitle" name="get_user_music_stats_subsubtitle" value="" autocomplete="off"></textarea></label>';
            html += '</div>';
        
        html += '</div>';

        html += '<div class="form_block" id="singular">';

            html += '<div class="form-group">';
            html += '<label for="get_user_music_stats_subtitle_one" title="Subtitle underneath title on top of this section.">Music subtitle for one track:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_music_stats_subtitle_one" name="get_user_music_stats_subtitle_one" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_music_stats_subsubtitle_one" title="Sub-subtitle underneath subtitle on top of this section.">Music sub-subtitle for one track:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_music_stats_subsubtitle_one" name="get_user_music_stats_subsubtitle_one" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

        html += '</div>';

        html += '<div class="form_block" id="none">';

            html += '<div class="form-group">';
            html += '<label for="get_user_music_stats_subtitle_none" title="Subtitle underneath title on top of this section.">Music subtitle for no tracks:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_music_stats_subtitle_none" name="get_user_music_stats_subtitle_none" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_music_stats_subsubtitle_none" title="Sub-subtitle underneath subtitle on top of this section.">Music sub-subtitle for no tracks:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_music_stats_subsubtitle_none" name="get_user_music_stats_subsubtitle_none" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

        html += '</div>';

        html += '<div class="form_block" id="singular">';
        
            html += '<div class="form-group">';
            html += '<label for="get_user_music_stats_top_track" title="Custom title of the list of top track (singular).">Title of top track list:<br>';
            html += '<input type="text" class="form-control" id="get_user_music_stats_top_track" value="' + get_user_music_stats_top_track + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';

        html += '</div>';

        html += '<div class="form_block" id="plural">';

            html += '<div class="form-group">';
            html += '<label for="get_user_music_stats_top_track_plural" title="Custom title of the list of top tracks (plural).">Title of top tracks list:<br>';
            html += '<input type="text" class="form-control" id="get_user_music_stats_top_track_plural" value="' + get_user_music_stats_top_track_plural + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_music_stats_top_album_plural" title="Custom title of the list of top albums (plural).">Title of top albums list:<br>';
            html += '<input type="text" class="form-control" id="get_user_music_stats_top_album_plural" value="' + get_user_music_stats_top_album_plural + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_music_stats_top_artist_plural" title="Custom title of the list of top artists (plural).">Title of top artists list:<br>';
            html += '<input type="text" class="form-control" id="get_user_music_stats_top_artist_plural" value="' + get_user_music_stats_top_artist_plural + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';
        
        html += '</div>';

        html += '<div class="form_block">';

            html += '<div class="form-group">';
            html += '<label for="get_user_music_stats_oldest_album_title" title="Title on top of this section.">Music title for oldest album:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_music_stats_oldest_album_title" name="get_user_music_stats_oldest_album_title" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_music_stats_oldest_album_subtitle" title="Subtitle underneath title of this section.">Music subtitle for oldest album:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_music_stats_oldest_album_subtitle" name="get_user_music_stats_oldest_album_subtitle" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

        html += '</div>';

        html += '<div class="form_block">';

            html += '<div class="form-group">';
            html += '<label for="get_user_music_stats_spent_title" title="Title on top of this section showing time spent listening to music.">Music spent title:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_music_stats_spent_title" name="get_user_music_stats_spent_title" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_music_stats_spent_subtitle" title="Subtitle underneath title of this section.">Music spent subtitle:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_music_stats_spent_subtitle" name="get_user_music_stats_spent_subtitle" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

        html += '</div>';

    html += '</div>';

    html += '<div class="form-group newline">';
    html += `<button class="form-control btn" name="get_user_music_stats_custom_button" id="get_user_music_stats_custom_button" onclick="toggle_hidden_form(\'get_user_music_stats_custom\')"><img src="${root}/assets/tweak.svg" class="btn_logo"></img><p2 id="get_user_music_stats_custom_button_text">Custom text</p2></button>`;
    html += '</div>';

    html += '<div class="form-group newline">';
    html += '<hr>';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="get_user_request_stats" title="Includes Seerr request statistics for the user in your wrapped period. Requires Seerr to be enabled.">Get user request statistics:<br>';
    html += '<input type="checkbox" class="form-control" id="get_user_request_stats" ';
    if(get_user_request_stats) {
        html += 'checked="' + get_user_request_stats + '" ';
    }
    html += '/><br>';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="get_year_stats_requests" title="Includes the top requesters and server-wide Seerr request statistics in your wrapped period. Requires Seerr to be enabled.">Get server-wide request statistics:<br>';
    html += '<input type="checkbox" class="form-control" id="get_year_stats_requests" ';
    if(get_year_stats_requests) {
        html += 'checked="' + get_year_stats_requests + '" ';
    }
    html += '/><br>';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="get_user_request_stats_followers" title="Shows how many other people watched what the user requested, their most watched request and the people who watched the most of their requests.">Get user request followers:<br>';
    html += '<input type="checkbox" class="form-control" id="get_user_request_stats_followers" ';
    if(get_user_request_stats_followers) {
        html += 'checked="' + get_user_request_stats_followers + '" ';
    }
    html += '/><br>';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="get_year_stats_requests_trendsetters" title="Ranks requesters by how many of their requested titles other people watched.">Get server-wide trendsetters:<br>';
    html += '<input type="checkbox" class="form-control" id="get_year_stats_requests_trendsetters" ';
    if(get_year_stats_requests_trendsetters) {
        html += 'checked="' + get_year_stats_requests_trendsetters + '" ';
    }
    html += '/><br>';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="get_user_request_stats_following" title="Shows whose requests the user watched the most.">Get user request following:<br>';
    html += '<input type="checkbox" class="form-control" id="get_user_request_stats_following" ';
    if(get_user_request_stats_following) {
        html += 'checked="' + get_user_request_stats_following + '" ';
    }
    html += '/><br>';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="stats_order_requests_by_titles" title="Whether trendsetters and following can be ordered by number of requested titles watched. Automatically enabled if neither ordering is enabled.">Order request lists by titles watched:<br>';
    html += '<input type="checkbox" class="form-control" id="stats_order_requests_by_titles" ';
    if(stats_order_requests_by_titles) {
        html += 'checked="' + stats_order_requests_by_titles + '" ';
    }
    html += '/><br>';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="stats_order_requests_by_percent" title="Whether trendsetters and following can be ordered by the percentage of requested titles watched.">Order request lists by percentage watched:<br>';
    html += '<input type="checkbox" class="form-control" id="stats_order_requests_by_percent" ';
    if(stats_order_requests_by_percent) {
        html += 'checked="' + stats_order_requests_by_percent + '" ';
    }
    html += '/><br>';
    html += '</div>';

    html += '<div class="form-group newline">';
    html += '</div>';

    html += '<div class="form_hidden" id="get_request_stats_custom">';

        html += '<div class="form_block">';

            html += '<div class="form-group">';
            html += '<label for="get_user_request_stats_title" title="Title on top of the requests section. Requires Seerr to be enabled.">Requests title:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_request_stats_title" name="get_user_request_stats_title" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_request_stats_subtitle" title="Subtitle when the user made several requests. Use {request_count}, {request_rank} and {requester_count}.">Requests subtitle:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_request_stats_subtitle" name="get_user_request_stats_subtitle" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_request_stats_subtitle_one" title="Subtitle when the user made one request.">Requests subtitle (one):<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_request_stats_subtitle_one" name="get_user_request_stats_subtitle_one" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_request_stats_subtitle_none" title="Subtitle when the user made no requests.">Requests subtitle (none):<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_request_stats_subtitle_none" name="get_user_request_stats_subtitle_none" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_request_stats_timeline_title" title="Title above the chart of requests per month made by the user.">Title of user request timeline:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_request_stats_timeline_title" name="get_user_request_stats_timeline_title" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

        html += '</div>';

        html += '<div class="form_block">';

            html += '<div class="form-group">';
            html += '<label for="get_year_stats_requests_title" title="Custom title of the list of top requesters.">Title of top requesters list:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_year_stats_requests_title" name="get_year_stats_requests_title" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_year_stats_requests_heroes" title="A tribute to the requesters, at the top of the server-wide requests.">Tribute to the requesters:<br>';
            html += '<textarea cols="40" rows="3" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_year_stats_requests_heroes" name="get_year_stats_requests_heroes" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_year_stats_requests_total_title" title="Text showing the server-wide request total. Use {server_request_count}.">Server-wide request total:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_year_stats_requests_total_title" name="get_year_stats_requests_total_title" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_year_stats_requests_timeline_title" title="Title above the chart of all requests per month.">Title of server-wide request timeline:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_year_stats_requests_timeline_title" name="get_year_stats_requests_timeline_title" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_request_stats_reach_title" title="Text about who watched the requests of the user. Use {request_viewers}, {top_request_title} and {top_request_viewers}.">Requests reach text:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_request_stats_reach_title" name="get_user_request_stats_reach_title" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_request_stats_reach_title_none" title="Text when nobody else watched the requests of the user.">Requests reach text (none):<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_request_stats_reach_title_none" name="get_user_request_stats_reach_title_none" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_request_stats_followers_title" title="Custom title of the list of people who watched the most of the requests of the user.">Title of followers list:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_request_stats_followers_title" name="get_user_request_stats_followers_title" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_year_stats_requests_trendsetters_title" title="Custom title of the list of top trendsetters.">Title of trendsetters list:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_year_stats_requests_trendsetters_title" name="get_year_stats_requests_trendsetters_title" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_user_request_stats_following_title" title="Custom title of the list of requesters whose requests the user watched the most.">Title of following list:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_user_request_stats_following_title" name="get_user_request_stats_following_title" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

        html += '</div>';

    html += '</div>';

    html += '<div class="form-group newline">';
    html += `<button class="form-control btn" name="get_request_stats_custom_button" id="get_request_stats_custom_button" onclick="toggle_hidden_form(\'get_request_stats_custom\')"><img src="${root}/assets/tweak.svg" class="btn_logo"></img><p2 id="get_request_stats_custom_button_text">Custom text</p2></button>`;
    html += '</div>';

    html += '<div class="form-group newline">';
    html += '<hr>';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="get_year_stats_movies" title="Includes server-wide movie statistics in your wrapped period.">Get server-wide movie statistics:<br>';
    html += '<input type="checkbox" class="form-control" id="get_year_stats_movies" ';
    if(get_year_stats_movies) {
        html += 'checked="' + get_year_stats_movies + '" ';
    }
    html += '/><br>';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="get_year_stats_shows" title="Includes server-wide show statistics in your wrapped period.">Get server-wide show statistics:<br>';
    html += '<input type="checkbox" class="form-control" id="get_year_stats_shows" ';
    if(get_year_stats_shows) {
        html += 'checked="' + get_year_stats_shows + '" ';
    }
    html += '/><br>';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="get_year_stats_music" title="Includes server-wide music statistics in your wrapped period.">Get server-wide music statistics:<br>';
    html += '<input type="checkbox" class="form-control" id="get_year_stats_music" ';
    if(get_year_stats_music) {
        html += 'checked="' + get_year_stats_music + '" ';
    }
    html += '/><br>';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="get_year_stats_leaderboard" title="Creates a user leaderboard based on the server-wide statistics in your wrapped period.">Get server-wide leaderboard rankings:<br>';
    html += '<input type="checkbox" class="form-control" id="get_year_stats_leaderboard" ';
    if(get_year_stats_leaderboard) {
        html += 'checked="' + get_year_stats_leaderboard + '" ';
    }
    html += '/><br>';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="get_year_stats_leaderboard_numbers" title="Displays the statistics of users on the leaderboard.">Display server-wide leaderboard numbers:<br>';
    html += '<input type="checkbox" class="form-control" id="get_year_stats_leaderboard_numbers" ';
    if(get_year_stats_leaderboard_numbers) {
        html += 'checked="' + get_year_stats_leaderboard_numbers + '" ';
    }
    html += '/><br>';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="get_year_stats_popular" title="Adds server-wide lists of the movies and shows the most users watched, next to the top movies and shows.">Get server-wide most popular lists:<br>';
    html += '<input type="checkbox" class="form-control" id="get_year_stats_popular" ';
    if(get_year_stats_popular) {
        html += 'checked="' + get_year_stats_popular + '" ';
    }
    html += '/><br>';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="get_year_compare" title="Compares the year with last year, for the viewer and for the server. Last year has to be cached once on the caching page.">Get the comparison with last year:<br>';
    html += '<input type="checkbox" class="form-control" id="get_year_compare" ';
    if(get_year_compare) {
        html += 'checked="' + get_year_compare + '" ';
    }
    html += '/><br>';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="get_subscriptions" title="Shows the user roughly what the streaming subscriptions covering what they watched would have cost. The figures are turned on, and their prices set, on the Subscriptions page of the admin settings.">Get the subscription figure:<br>';
    html += '<input type="checkbox" class="form-control" id="get_subscriptions" ';
    if(get_subscriptions) {
        html += 'checked="' + get_subscriptions + '" ';
    }
    html += '/><br>';
    html += '</div>';

    html += '<div class="form-group newline">';
    html += '</div>';

    html += '<div class="form_hidden" id="get_year_stats_custom">';

        html += '<div class="form_block">';
        
            html += '<div class="form-group">';
            html += '<label for="get_year_stats_title" title="Title on top of this section.">Server-wide title:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_year_stats_title" name="get_year_stats_title" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_year_stats_subtitle" title="Subtitle underneath title on top of this section.">Server-wide subtitle:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_year_stats_subtitle" name="get_year_stats_subtitle" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_year_stats_subsubtitle" title="Sub-subtitle underneath subtitle on top of this section.">Server-wide sub-subtitle:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_year_stats_subsubtitle" name="get_year_stats_subsubtitle" value="" autocomplete="off"></textarea></label>';
            html += '</div>';
        
        html += '</div>';

        html += '<div class="form_block" id="">';

            html += '<div class="form-group">';
            html += '<label for="get_year_stats_movies_title" title="Custom title of the list of top movies.">Title of top movies list:<br>';
            html += '<input type="text" class="form-control" id="get_year_stats_movies_title" value="' + get_year_stats_movies_title + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_year_stats_shows_title" title="Custom title of the list of top shows.">Title of top shows list:<br>';
            html += '<input type="text" class="form-control" id="get_year_stats_shows_title" value="' + get_year_stats_shows_title + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_year_stats_movies_popular_title" title="Custom title of the list of the movies the most users watched.">Title of most popular movies list:<br>';
            html += '<input type="text" class="form-control" id="get_year_stats_movies_popular_title" value="' + get_year_stats_movies_popular_title + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_year_stats_shows_popular_title" title="Custom title of the list of the shows the most users watched.">Title of most popular shows list:<br>';
            html += '<input type="text" class="form-control" id="get_year_stats_shows_popular_title" value="' + get_year_stats_shows_popular_title + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_year_stats_popular_viewer" title="The word for one user who watched a title, in the most popular lists.">Most popular lists, one viewer:<br>';
            html += '<input type="text" class="form-control" id="get_year_stats_popular_viewer" value="' + get_year_stats_popular_viewer + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_year_stats_popular_viewer_plural" title="The word for several users who watched a title, in the most popular lists.">Most popular lists, several viewers:<br>';
            html += '<input type="text" class="form-control" id="get_year_stats_popular_viewer_plural" value="' + get_year_stats_popular_viewer_plural + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_year_stats_music_title" title="Custom title of the list of top artists.">Title of top artists list:<br>';
            html += '<input type="text" class="form-control" id="get_year_stats_music_title" value="' + get_year_stats_music_title + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_year_stats_leaderboard_title" title="Custom title of the list of top users.">Title of top users list:<br>';
            html += '<input type="text" class="form-control" id="get_year_stats_leaderboard_title" value="' + get_year_stats_leaderboard_title + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_year_compare_title" title="Title of the comparison with last year.">Comparison title:<br>';
            html += '<input type="text" class="form-control" id="get_year_compare_title" value="' + get_year_compare_title + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_year_compare_subtitle" title="Subtitle of the comparison. Use {this_year} and {last_year}.">Comparison subtitle:<br>';
            html += '<input type="text" class="form-control" id="get_year_compare_subtitle" value="' + get_year_compare_subtitle + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_year_compare_you" title="Heading over the cards about the viewer.">Comparison, heading for the viewer:<br>';
            html += '<input type="text" class="form-control" id="get_year_compare_you" value="' + get_year_compare_you + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_year_compare_everyone" title="Heading over the cards about the whole server.">Comparison, heading for the server:<br>';
            html += '<input type="text" class="form-control" id="get_year_compare_everyone" value="' + get_year_compare_everyone + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_year_compare_split_title" title="Title of the card comparing movies and TV.">Comparison, movies and TV card title:<br>';
            html += '<input type="text" class="form-control" id="get_year_compare_split_title" value="' + get_year_compare_split_title + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_year_compare_movies" title="The word for movies in the comparison.">Comparison, movies:<br>';
            html += '<input type="text" class="form-control" id="get_year_compare_movies" value="' + get_year_compare_movies + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_year_compare_shows" title="The word for TV in the comparison.">Comparison, TV:<br>';
            html += '<input type="text" class="form-control" id="get_year_compare_shows" value="' + get_year_compare_shows + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_year_compare_none" title="Shown for a year with nothing watched. Use {year}.">Comparison, nothing watched:<br>';
            html += '<input type="text" class="form-control" id="get_year_compare_none" value="' + get_year_compare_none + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_year_compare_requests_title" title="Title of the card comparing requests.">Comparison, requests card title:<br>';
            html += '<input type="text" class="form-control" id="get_year_compare_requests_title" value="' + get_year_compare_requests_title + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_year_compare_requests_line" title="The requests of a year. Use {requests} and {watched}.">Comparison, requests line:<br>';
            html += '<input type="text" class="form-control" id="get_year_compare_requests_line" value="' + get_year_compare_requests_line + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_subscriptions_title" title="Title of the card with the subscription figure.">Subscription figure title:<br>';
            html += '<input type="text" class="form-control" id="get_subscriptions_title" value="' + String(get_subscriptions_title).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;') + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';
        
        html += '</div>';

        html += '<div class="form_block">';
        
            html += '<div class="form-group">';
            html += '<label for="get_year_stats_movies_duration_title" title="Title on top of this section showing duration spent on movies.">Server-wide movie duration:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_year_stats_movies_duration_title" name="get_year_stats_movies_duration_title" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_year_stats_shows_duration_title" title="Title on top of this section showing duration spent on shows.">Server-wide show duration:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_year_stats_shows_duration_title" name="get_year_stats_shows_duration_title" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_year_stats_music_duration_title" title="Title on top of this section showing duration spent on music.">Server-wide music duration:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_year_stats_music_duration_title" name="get_year_stats_music_duration_title" value="" autocomplete="off"></textarea></label>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="get_year_stats_duration_sum_title" title="Title on top of this section showing duration spent on all categories.">Server-wide content duration:<br>';
            html += '<textarea cols="40" rows="2" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 2em;" id="get_year_stats_duration_sum_title" name="get_year_stats_duration_sum_title" value="" autocomplete="off"></textarea></label>';
            html += '</div>';
        
        html += '</div>';

    html += '</div>';

    html += '<div class="form-group newline">';
    html += `<button class="form-control btn" name="get_year_stats_custom_button" id="get_year_stats_custom_button" onclick="toggle_hidden_form(\'get_year_stats_custom\')"><img src="${root}/assets/tweak.svg" class="btn_logo"></img><p2 id="get_year_stats_custom_button_text">Custom text</p2></button>`;
    html += '</div>';

    html += '<div class="form-group newline">';
    html += '<hr>';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="stats_outro_title" title="Title that is shown at the bottom, when the statistics are done.">Outro title for statistics page:<br>';
    html += '<textarea cols="40" rows="5" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 5em;" id="stats_outro_title" name="stats_outro_title" value="" autocomplete="off"></textarea></label>';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="stats_outro_subtitle" title="Subtitle that is shown at the bottom, when the statistics are done.">Outro subtitle for statistics page:<br>';
    html += '<textarea cols="40" rows="5" class="form-control" style="overflow-x: hidden;resize:vertical;min-height: 5em;" id="stats_outro_subtitle" name="stats_outro_subtitle" value="" autocomplete="off"></textarea></label>';
    html += '</div>';

    html += '<div class="form-group newline">';
    html += '<hr>';
    html += '</div>';

    html += '<div class="form_hidden" id="wrapperr_language">';

        html += '<div class="form_block">';
        
            html += '<div class="form-group">';
            html += '<label for="wrapperr_and" title="Word alternative for when \'and\' appears.">Alternative for \'and\':<br>';
            html += '<input type="text" class="form-control" id="wrapperr_and" value="' + wrapperr_and + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';
        
        html += '</div>';

        html += '<div class="form_block">';
        
            html += '<div class="form-group">';
            html += '<label for="wrapperr_play" title="Word alternative for when \'play\' appears.">Alternative for \'play\':<br>';
            html += '<input type="text" class="form-control" id="wrapperr_play" value="' + wrapperr_play + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="wrapperr_play_plural" title="Word alternative for when \'plays\' appears.">Alternative for \'plays\':<br>';
            html += '<input type="text" class="form-control" id="wrapperr_play_plural" value="' + wrapperr_play_plural + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';
        
        html += '</div>';

        html += '<div class="form_block">';
        
            html += '<div class="form-group">';
            html += '<label for="wrapperr_day" title="Word alternative for when \'day\' appears.">Alternative for \'day\':<br>';
            html += '<input type="text" class="form-control" id="wrapperr_day" value="' + wrapperr_day + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="wrapperr_day_plural" title="Word alternative for when \'days\' appears.">Alternative for \'days\':<br>';
            html += '<input type="text" class="form-control" id="wrapperr_day_plural" value="' + wrapperr_day_plural + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';
        
        html += '</div>';

        html += '<div class="form_block">';
        
            html += '<div class="form-group">';
            html += '<label for="wrapperr_hour" title="Word alternative for when \'hour\' appears.">Alternative for \'hour\':<br>';
            html += '<input type="text" class="form-control" id="wrapperr_hour" value="' + wrapperr_hour + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="wrapperr_hour_plural" title="Word alternative for when \'hours\' appears.">Alternative for \'hours\':<br>';
            html += '<input type="text" class="form-control" id="wrapperr_hour_plural" value="' + wrapperr_hour_plural + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';
        
        html += '</div>';

        html += '<div class="form_block">';
        
            html += '<div class="form-group">';
            html += '<label for="wrapperr_minute" title="Word alternative for when \'minute\' appears.">Alternative for \'minute\':<br>';
            html += '<input type="text" class="form-control" id="wrapperr_minute" value="' + wrapperr_minute + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="wrapperr_minute_plural" title="Word alternative for when \'minutes\' appears.">Alternative for \'minutes\':<br>';
            html += '<input type="text" class="form-control" id="wrapperr_minute_plural" value="' + wrapperr_minute_plural + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';
        
        html += '</div>';

        html += '<div class="form_block">';
        
            html += '<div class="form-group">';
            html += '<label for="wrapperr_second" title="Word alternative for when \'second\' appears.">Alternative for \'second\':<br>';
            html += '<input type="text" class="form-control" id="wrapperr_second" value="' + wrapperr_second + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="wrapperr_second_plural" title="Word alternative for when \'seconds\' appears.">Alternative for \'seconds\':<br>';
            html += '<input type="text" class="form-control" id="wrapperr_second_plural" value="' + wrapperr_second_plural + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';
        
        html += '</div>';

        html += '<div class="form_block">';
        
            html += '<div class="form-group">';
            html += '<label for="wrapperr_order_plays" title="The end of a list\'s title when it is ordered by plays, as in \'Your top movies by plays\'. Click it to change the order.">\'by plays\' alternative:<br>';
            html += '<input type="text" class="form-control" id="wrapperr_order_plays" value="' + wrapperr_order_plays + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="wrapperr_order_duration" title="The end of a list\'s title when it is ordered by duration, as in \'Your top movies by duration\'. Click it to change the order.">\'by duration\' alternative:<br>';
            html += '<input type="text" class="form-control" id="wrapperr_order_duration" value="' + wrapperr_order_duration + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="wrapperr_order_titles" title="The end of a request list\'s title when it is ordered by titles watched, as in \'Trendsetters by titles watched\'. Click it to change the order.">\'by titles watched\' alternative:<br>';
            html += '<input type="text" class="form-control" id="wrapperr_order_titles" value="' + wrapperr_order_titles + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="wrapperr_order_percent" title="The end of a request list\'s title when it is ordered by percentage watched, as in \'Trendsetters by percentage watched\'. Click it to change the order.">\'by percentage watched\' alternative:<br>';
            html += '<input type="text" class="form-control" id="wrapperr_order_percent" value="' + wrapperr_order_percent + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="wrapperr_order_viewers" title="The end of a request list\'s title when it is ordered by viewers reached, as in \'Trendsetters by viewers reached\'. Click it to change the order.">\'by viewers reached\' alternative:<br>';
            html += '<input type="text" class="form-control" id="wrapperr_order_viewers" value="' + wrapperr_order_viewers + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="wrapperr_viewer" title="Word alternative for when \'viewer\' appears.">Alternative for \'viewer\':<br>';
            html += '<input type="text" class="form-control" id="wrapperr_viewer" value="' + wrapperr_viewer + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="wrapperr_viewer_plural" title="Word alternative for when \'viewers\' appears.">Alternative for \'viewers\':<br>';
            html += '<input type="text" class="form-control" id="wrapperr_viewer_plural" value="' + wrapperr_viewer_plural + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="wrapperr_request_top_hit" title="Trendsetters: the label above the most watched request of each requester.">Trendsetters, biggest hit label:<br>';
            html += '<input type="text" class="form-control" id="wrapperr_request_top_hit" value="' + wrapperr_request_top_hit + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="wrapperr_request_top_watched" title="Whose requests you watch: the label above the request you spent the most time on.">Whose requests you watch, top request label:<br>';
            html += '<input type="text" class="form-control" id="wrapperr_request_top_watched" value="' + wrapperr_request_top_watched + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="wrapperr_request_trend_line" title="Trendsetters: how many of the requests of a requester others watched. Use {titles_watched} and {requested_titles}.">Trendsetters, requests watched line:<br>';
            html += '<input type="text" class="form-control" id="wrapperr_request_trend_line" value="' + wrapperr_request_trend_line + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="wrapperr_request_reach_line" title="Trendsetters: how many people watched the requests of a requester. Use {viewers}.">Trendsetters, viewers line:<br>';
            html += '<input type="text" class="form-control" id="wrapperr_request_reach_line" value="' + wrapperr_request_reach_line + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="wrapperr_request_following_line" title="Whose requests you watch: how many of the requests of a requester you watched. Use {titles_watched} and {requested_titles}.">Whose requests you watch, line:<br>';
            html += '<input type="text" class="form-control" id="wrapperr_request_following_line" value="' + wrapperr_request_following_line + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';

            html += '<div class="form-group">';
            html += '<label for="wrapperr_request_followers_line" title="Your followers: how many of your requests a follower watched. Use {titles_watched} and {requested_titles}.">Your followers, line:<br>';
            html += '<input type="text" class="form-control" id="wrapperr_request_followers_line" value="' + wrapperr_request_followers_line + '" autocomplete="off" placeholder="" required /><br>';
            html += '</div>';
        
        html += '</div>';

    html += '</div>';

    html += '<div class="form-group newline">';
    html += `<button class="form-control btn" name="wrapperr_language_button" id="get_user_show_stats_custom_button" onclick="toggle_hidden_form(\'wrapperr_language\')"><img src="${root}/assets/tweak.svg" class="btn_logo"></img><p2 id="wrapperr_language_button_text">Custom language</p2></button>`;
    html += '</div>';

    html += '<div class="form-group newline">';
    html += '<hr>';
    html += '</div>';

    html += '<div class="form-group newline">';
    html += '<div class="warning">!<br>Many of the settings here need a clean cache to be applied.</div>';
    html += '</div>';

    html += '<div class="form-group" title="Clear the cache now to include the newest settings.">';
    html += '<label for="clear_cache">Clear cache now:<br>';
    html += '<input type="checkbox" class="form-control" id="clear_cache" checked /></label>';
    html += '</div>';

    html += '<div class="form-group" title="Delete all cached posters. They will be re-downloaded when needed.">';
    html += '<label for="clear_poster_cache">Clear photo cache now:<br>';
    html += '<input type="checkbox" class="form-control" id="clear_poster_cache" checked /></label>';
    html += '</div>';

    html += '<div class="form-group newline">';
    html += `<button type="submit" class="form-control btn" onclick="set_wrapperr_customization_call();" id="set_wrapperr_customization_form_button"><img src="${root}/assets/done.svg" class="btn_logo"></img><p2 id="set_wrapperr_customization_form_button_text">Save</p2></button>`;
    html += '</div>';

    html += '</form>';

    // Place content from config
    document.getElementById("setup").innerHTML = html;

    document.getElementById("wrapperr_front_page_title").value = wrapperr_front_page_title;
    document.getElementById("wrapperr_front_page_subtitle").value = wrapperr_front_page_subtitle;
    document.getElementById("wrapperr_front_page_search_title").value = wrapperr_front_page_search_title;
    document.getElementById("stats_intro_title").value = stats_intro_title;
    document.getElementById("stats_intro_subtitle").value = stats_intro_subtitle;
    document.getElementById("stats_outro_title").value = stats_outro_title;
    document.getElementById("stats_outro_subtitle").value = stats_outro_subtitle;
    document.getElementById("stats_top_list_length").value = stats_top_list_length;
    document.getElementById("poster_cache_max_age_days").value = poster_cache_max_age_days;

    document.getElementById("get_user_movie_stats_title").value = get_user_movie_stats_title;
    document.getElementById("get_user_movie_stats_subtitle").value = get_user_movie_stats_subtitle;
    document.getElementById("get_user_movie_stats_subsubtitle").value = get_user_movie_stats_subsubtitle;
    document.getElementById("get_user_movie_stats_subtitle_one").value = get_user_movie_stats_subtitle_one;
    document.getElementById("get_user_movie_stats_subsubtitle_one").value = get_user_movie_stats_subsubtitle_one;
    document.getElementById("get_user_movie_stats_subtitle_none").value = get_user_movie_stats_subtitle_none;
    document.getElementById("get_user_movie_stats_subsubtitle_none").value = get_user_movie_stats_subsubtitle_none;
    document.getElementById("get_user_movie_stats_movie_completion_title").value = get_user_movie_stats_movie_completion_title;
    document.getElementById("get_user_movie_stats_movie_completion_title_plural").value = get_user_movie_stats_movie_completion_title_plural;
    document.getElementById("get_user_movie_stats_movie_completion_subtitle").value = get_user_movie_stats_movie_completion_subtitle;
    document.getElementById("get_user_movie_stats_pause_title").value = get_user_movie_stats_pause_title;
    document.getElementById("get_user_movie_stats_pause_subtitle").value = get_user_movie_stats_pause_subtitle;
    document.getElementById("get_user_movie_stats_pause_title_one").value = get_user_movie_stats_pause_title_one;
    document.getElementById("get_user_movie_stats_pause_subtitle_one").value = get_user_movie_stats_pause_subtitle_one;
    document.getElementById("get_user_movie_stats_pause_title_none").value = get_user_movie_stats_pause_title_none;
    document.getElementById("get_user_movie_stats_pause_subtitle_none").value = get_user_movie_stats_pause_subtitle_none;
    document.getElementById("get_user_movie_stats_oldest_title").value = get_user_movie_stats_oldest_title;
    document.getElementById("get_user_movie_stats_oldest_subtitle").value = get_user_movie_stats_oldest_subtitle;
    document.getElementById("get_user_movie_stats_oldest_subtitle_pre_1950").value = get_user_movie_stats_oldest_subtitle_pre_1950;
    document.getElementById("get_user_movie_stats_oldest_subtitle_pre_1975").value = get_user_movie_stats_oldest_subtitle_pre_1975;
    document.getElementById("get_user_movie_stats_oldest_subtitle_pre_2000").value = get_user_movie_stats_oldest_subtitle_pre_2000;
    document.getElementById("get_user_movie_stats_spent_title").value = get_user_movie_stats_spent_title;
    document.getElementById("get_user_movie_stats_birth_decade_title").value = get_user_movie_stats_birth_decade_title;
    document.getElementById("get_user_movie_stats_birth_decade_subtitle").value = get_user_movie_stats_birth_decade_subtitle;
    document.getElementById("get_user_movie_stats_birth_decade_title_recent").value = get_user_movie_stats_birth_decade_title_recent;
    document.getElementById("get_user_movie_stats_birth_decade_subtitle_recent").value = get_user_movie_stats_birth_decade_subtitle_recent;
    document.getElementById("get_user_movie_stats_birth_decade_title_ancient").value = get_user_movie_stats_birth_decade_title_ancient;
    document.getElementById("get_user_movie_stats_birth_decade_subtitle_ancient").value = get_user_movie_stats_birth_decade_subtitle_ancient;
    document.getElementById("get_user_movie_stats_birth_decade_title_error").value = get_user_movie_stats_birth_decade_title_error;
    document.getElementById("get_user_movie_stats_birth_decade_subtitle_error").value = get_user_movie_stats_birth_decade_subtitle_error;

    document.getElementById("get_user_show_stats_title").value = get_user_show_stats_title;
    document.getElementById("get_user_show_stats_subtitle").value = get_user_show_stats_subtitle;
    document.getElementById("get_user_show_stats_subsubtitle").value = get_user_show_stats_subsubtitle;
    document.getElementById("get_user_show_stats_subtitle_one").value = get_user_show_stats_subtitle_one;
    document.getElementById("get_user_show_stats_subsubtitle_one").value = get_user_show_stats_subsubtitle_one;
    document.getElementById("get_user_show_stats_subtitle_none").value = get_user_show_stats_subtitle_none;
    document.getElementById("get_user_show_stats_subsubtitle_none").value = get_user_show_stats_subsubtitle_none;
    document.getElementById("get_user_show_stats_most_played_title").value = get_user_show_stats_most_played_title;
    document.getElementById("get_user_show_stats_most_played_subtitle").value = get_user_show_stats_most_played_subtitle;
    document.getElementById("get_user_show_stats_buddy_title").value = get_user_show_stats_buddy_title;
    document.getElementById("get_user_show_stats_buddy_subtitle").value = get_user_show_stats_buddy_subtitle;
    document.getElementById("get_user_show_stats_buddy_title_none").value = get_user_show_stats_buddy_title_none;
    document.getElementById("get_user_show_stats_buddy_subtitle_none").value = get_user_show_stats_buddy_subtitle_none;
    document.getElementById("get_user_show_stats_spent_title").value = get_user_show_stats_spent_title;
    document.getElementById("get_user_show_stats_birth_decade_title").value = get_user_show_stats_birth_decade_title;
    document.getElementById("get_user_show_stats_birth_decade_subtitle").value = get_user_show_stats_birth_decade_subtitle;
    document.getElementById("get_user_show_stats_birth_decade_title_recent").value = get_user_show_stats_birth_decade_title_recent;
    document.getElementById("get_user_show_stats_birth_decade_subtitle_recent").value = get_user_show_stats_birth_decade_subtitle_recent;
    document.getElementById("get_user_show_stats_birth_decade_title_ancient").value = get_user_show_stats_birth_decade_title_ancient;
    document.getElementById("get_user_show_stats_birth_decade_subtitle_ancient").value = get_user_show_stats_birth_decade_subtitle_ancient;
    document.getElementById("get_user_show_stats_birth_decade_title_error").value = get_user_show_stats_birth_decade_title_error;
    document.getElementById("get_user_show_stats_birth_decade_subtitle_error").value = get_user_show_stats_birth_decade_subtitle_error;

    document.getElementById("get_user_music_stats_title").value = get_user_music_stats_title;
    document.getElementById("get_user_music_stats_subtitle").value = get_user_music_stats_subtitle;
    document.getElementById("get_user_music_stats_subsubtitle").value = get_user_music_stats_subsubtitle;
    document.getElementById("get_user_music_stats_subtitle_one").value = get_user_music_stats_subtitle_one;
    document.getElementById("get_user_music_stats_subsubtitle_one").value = get_user_music_stats_subsubtitle_one;
    document.getElementById("get_user_music_stats_subtitle_none").value = get_user_music_stats_subtitle_none;
    document.getElementById("get_user_music_stats_subsubtitle_none").value = get_user_music_stats_subsubtitle_none;
    document.getElementById("get_user_music_stats_spent_title").value = get_user_music_stats_spent_title;
    document.getElementById("get_user_music_stats_spent_subtitle").value = get_user_music_stats_spent_subtitle;
    document.getElementById("get_user_music_stats_oldest_album_title").value = get_user_music_stats_oldest_album_title;
    document.getElementById("get_user_music_stats_oldest_album_subtitle").value = get_user_music_stats_oldest_album_subtitle;

    document.getElementById("get_year_stats_title").value = get_year_stats_title;
    document.getElementById("get_year_stats_subtitle").value = get_year_stats_subtitle;
    document.getElementById("get_year_stats_subsubtitle").value = get_year_stats_subsubtitle;
    document.getElementById("get_year_stats_movies_duration_title").value = get_year_stats_movies_duration_title;
    document.getElementById("get_year_stats_shows_duration_title").value = get_year_stats_shows_duration_title;
    document.getElementById("get_year_stats_music_duration_title").value = get_year_stats_music_duration_title;
    document.getElementById("get_year_stats_duration_sum_title").value = get_year_stats_duration_sum_title;

    document.getElementById("get_user_request_stats_title").value = get_user_request_stats_title;
    document.getElementById("get_user_request_stats_subtitle").value = get_user_request_stats_subtitle;
    document.getElementById("get_user_request_stats_subtitle_one").value = get_user_request_stats_subtitle_one;
    document.getElementById("get_user_request_stats_subtitle_none").value = get_user_request_stats_subtitle_none;
    document.getElementById("get_user_request_stats_timeline_title").value = get_user_request_stats_timeline_title;
    document.getElementById("get_year_stats_requests_title").value = get_year_stats_requests_title;
    document.getElementById("get_year_stats_requests_heroes").value = get_year_stats_requests_heroes;
    document.getElementById("get_year_stats_requests_total_title").value = get_year_stats_requests_total_title;
    document.getElementById("get_year_stats_requests_timeline_title").value = get_year_stats_requests_timeline_title;
    document.getElementById("get_user_request_stats_reach_title").value = get_user_request_stats_reach_title;
    document.getElementById("get_user_request_stats_reach_title_none").value = get_user_request_stats_reach_title_none;
    document.getElementById("get_user_request_stats_followers_title").value = get_user_request_stats_followers_title;
    document.getElementById("get_year_stats_requests_trendsetters_title").value = get_year_stats_requests_trendsetters_title;
    document.getElementById("get_user_request_stats_following_title").value = get_user_request_stats_following_title;

}

function set_wrapperr_customization_call() {

    document.getElementById("set_wrapperr_customization_form_button").disabled = true;
    document.getElementById("set_wrapperr_customization_form_button").style.opacity = '0.5';

    wrapperr_front_page_title = document.getElementById('wrapperr_front_page_title').value;
    wrapperr_front_page_subtitle = document.getElementById('wrapperr_front_page_subtitle').value;
    wrapperr_front_page_search_title = document.getElementById('wrapperr_front_page_search_title').value;
    stats_intro_title = document.getElementById('stats_intro_title').value;
    stats_intro_subtitle = document.getElementById('stats_intro_subtitle').value;
    stats_outro_title = document.getElementById('stats_outro_title').value;
    stats_outro_subtitle = document.getElementById('stats_outro_subtitle').value;
    stats_order_by_plays = document.getElementById('stats_order_by_plays').checked;
    stats_order_by_duration = document.getElementById('stats_order_by_duration').checked;
    stats_top_list_length = parseInt(document.getElementById("stats_top_list_length").value);
    enable_posters = document.getElementById('enable_posters').checked;
    get_log_map = document.getElementById('get_log_map').checked;
    poster_cache_max_age_days = parseInt(document.getElementById("poster_cache_max_age_days").value) || 30;
    obfuscate_other_users = document.getElementById('obfuscate_other_users').value;

    get_user_movie_stats = document.getElementById('get_user_movie_stats').checked;
    get_user_movie_stats_title = document.getElementById('get_user_movie_stats_title').value;
    get_user_movie_stats_subtitle = document.getElementById('get_user_movie_stats_subtitle').value;
    get_user_movie_stats_subsubtitle = document.getElementById('get_user_movie_stats_subsubtitle').value;
    get_user_movie_stats_subtitle_one = document.getElementById('get_user_movie_stats_subtitle_one').value;
    get_user_movie_stats_subsubtitle_one = document.getElementById('get_user_movie_stats_subsubtitle_one').value;
    get_user_movie_stats_subtitle_none = document.getElementById('get_user_movie_stats_subtitle_none').value;
    get_user_movie_stats_subsubtitle_none = document.getElementById('get_user_movie_stats_subsubtitle_none').value;
    get_user_movie_stats_top_movie = document.getElementById('get_user_movie_stats_top_movie').value;
    get_user_movie_stats_top_movie_plural = document.getElementById('get_user_movie_stats_top_movie_plural').value;
    get_user_movie_stats_movie_completion_title = document.getElementById('get_user_movie_stats_movie_completion_title').value;
    get_user_movie_stats_movie_completion_title_plural = document.getElementById('get_user_movie_stats_movie_completion_title_plural').value;
    get_user_movie_stats_movie_completion_subtitle = document.getElementById('get_user_movie_stats_movie_completion_subtitle').value;
    get_user_movie_stats_pause_title = document.getElementById('get_user_movie_stats_pause_title').value;
    get_user_movie_stats_pause_subtitle = document.getElementById('get_user_movie_stats_pause_subtitle').value;
    get_user_movie_stats_pause_title_one = document.getElementById('get_user_movie_stats_pause_title_one').value;
    get_user_movie_stats_pause_subtitle_one = document.getElementById('get_user_movie_stats_pause_subtitle_one').value;
    get_user_movie_stats_pause_title_none = document.getElementById('get_user_movie_stats_pause_title_none').value;
    get_user_movie_stats_pause_subtitle_none = document.getElementById('get_user_movie_stats_pause_subtitle_none').value;
    get_user_movie_stats_oldest_title = document.getElementById('get_user_movie_stats_oldest_title').value;
    get_user_movie_stats_oldest_subtitle = document.getElementById('get_user_movie_stats_oldest_subtitle').value;
    get_user_movie_stats_oldest_subtitle_pre_1950 = document.getElementById('get_user_movie_stats_oldest_subtitle_pre_1950').value;
    get_user_movie_stats_oldest_subtitle_pre_1975 = document.getElementById('get_user_movie_stats_oldest_subtitle_pre_1975').value;
    get_user_movie_stats_oldest_subtitle_pre_2000 = document.getElementById('get_user_movie_stats_oldest_subtitle_pre_2000').value;
    get_user_movie_stats_spent_title = document.getElementById('get_user_movie_stats_spent_title').value;
    get_user_movie_stats_birth_decade = document.getElementById('get_user_movie_stats_birth_decade').checked;
    get_user_movie_stats_birth_decade_title = document.getElementById('get_user_movie_stats_birth_decade_title').value;
    get_user_movie_stats_birth_decade_subtitle = document.getElementById('get_user_movie_stats_birth_decade_subtitle').value;
    get_user_movie_stats_birth_decade_title_recent = document.getElementById('get_user_movie_stats_birth_decade_title_recent').value;
    get_user_movie_stats_birth_decade_subtitle_recent = document.getElementById('get_user_movie_stats_birth_decade_subtitle_recent').value;
    get_user_movie_stats_birth_decade_title_ancient = document.getElementById('get_user_movie_stats_birth_decade_title_ancient').value;
    get_user_movie_stats_birth_decade_subtitle_ancient = document.getElementById('get_user_movie_stats_birth_decade_subtitle_ancient').value;
    get_user_movie_stats_birth_decade_title_error = document.getElementById('get_user_movie_stats_birth_decade_title_error').value;
    get_user_movie_stats_birth_decade_subtitle_error = document.getElementById('get_user_movie_stats_birth_decade_subtitle_error').value;
    get_user_movie_stats_birth_decade_chart_title = document.getElementById('get_user_movie_stats_birth_decade_chart_title').value;
    get_user_movie_stats_birth_decade_chart_legend = document.getElementById('get_user_movie_stats_birth_decade_chart_legend').value;

    get_user_show_stats = document.getElementById('get_user_show_stats').checked;
    get_user_show_stats_buddy = document.getElementById('get_user_show_stats_buddy').checked;
    get_user_show_stats_birth_decade = document.getElementById('get_user_show_stats_birth_decade').checked;
    get_user_show_stats_title = document.getElementById('get_user_show_stats_title').value;
    get_user_show_stats_subtitle = document.getElementById('get_user_show_stats_subtitle').value;
    get_user_show_stats_subsubtitle = document.getElementById('get_user_show_stats_subsubtitle').value;
    get_user_show_stats_subtitle_one = document.getElementById('get_user_show_stats_subtitle_one').value;
    get_user_show_stats_subsubtitle_one = document.getElementById('get_user_show_stats_subsubtitle_one').value;
    get_user_show_stats_subtitle_none = document.getElementById('get_user_show_stats_subtitle_none').value;
    get_user_show_stats_subsubtitle_none = document.getElementById('get_user_show_stats_subsubtitle_none').value;
    get_user_show_stats_top_show = document.getElementById('get_user_show_stats_top_show').value;
    get_user_show_stats_top_show_plural = document.getElementById('get_user_show_stats_top_show_plural').value;
    get_user_show_stats_most_played_title = document.getElementById('get_user_show_stats_most_played_title').value;
    get_user_show_stats_most_played_subtitle = document.getElementById('get_user_show_stats_most_played_subtitle').value;
    get_user_show_stats_buddy_title = document.getElementById('get_user_show_stats_buddy_title').value;
    get_user_show_stats_buddy_subtitle = document.getElementById('get_user_show_stats_buddy_subtitle').value;
    get_user_show_stats_buddy_title_none = document.getElementById('get_user_show_stats_buddy_title_none').value;
    get_user_show_stats_buddy_subtitle_none = document.getElementById('get_user_show_stats_buddy_subtitle_none').value;
    get_user_show_stats_spent_title = document.getElementById('get_user_show_stats_spent_title').value;
    get_user_show_stats_birth_decade_title = document.getElementById('get_user_show_stats_birth_decade_title').value;
    get_user_show_stats_birth_decade_subtitle = document.getElementById('get_user_show_stats_birth_decade_subtitle').value;
    get_user_show_stats_birth_decade_title_recent = document.getElementById('get_user_show_stats_birth_decade_title_recent').value;
    get_user_show_stats_birth_decade_subtitle_recent = document.getElementById('get_user_show_stats_birth_decade_subtitle_recent').value;
    get_user_show_stats_birth_decade_title_ancient = document.getElementById('get_user_show_stats_birth_decade_title_ancient').value;
    get_user_show_stats_birth_decade_subtitle_ancient = document.getElementById('get_user_show_stats_birth_decade_subtitle_ancient').value;
    get_user_show_stats_birth_decade_title_error = document.getElementById('get_user_show_stats_birth_decade_title_error').value;
    get_user_show_stats_birth_decade_subtitle_error = document.getElementById('get_user_show_stats_birth_decade_subtitle_error').value;
    get_user_show_stats_birth_decade_chart_title = document.getElementById('get_user_show_stats_birth_decade_chart_title').value;
    get_user_show_stats_birth_decade_chart_legend = document.getElementById('get_user_show_stats_birth_decade_chart_legend').value;

    get_user_music_stats = document.getElementById('get_user_music_stats').checked;
    get_user_music_stats_title = document.getElementById('get_user_music_stats_title').value;
    get_user_music_stats_subtitle = document.getElementById('get_user_music_stats_subtitle').value;
    get_user_music_stats_subsubtitle = document.getElementById('get_user_music_stats_subsubtitle').value;
    get_user_music_stats_subtitle_one = document.getElementById('get_user_music_stats_subtitle_one').value;
    get_user_music_stats_subsubtitle_one = document.getElementById('get_user_music_stats_subsubtitle_one').value;
    get_user_music_stats_subtitle_none = document.getElementById('get_user_music_stats_subtitle_none').value;
    get_user_music_stats_subsubtitle_none = document.getElementById('get_user_music_stats_subsubtitle_none').value;
    get_user_music_stats_top_track = document.getElementById('get_user_music_stats_top_track').value;
    get_user_music_stats_top_track_plural = document.getElementById('get_user_music_stats_top_track_plural').value;
    get_user_music_stats_top_album_plural = document.getElementById('get_user_music_stats_top_album_plural').value;
    get_user_music_stats_top_artist_plural = document.getElementById('get_user_music_stats_top_artist_plural').value;
    get_user_music_stats_spent_title = document.getElementById('get_user_music_stats_spent_title').value;
    get_user_music_stats_spent_subtitle = document.getElementById('get_user_music_stats_spent_subtitle').value;
    get_user_music_stats_oldest_album_title = document.getElementById('get_user_music_stats_oldest_album_title').value;
    get_user_music_stats_oldest_album_subtitle = document.getElementById('get_user_music_stats_oldest_album_subtitle').value;

    get_user_request_stats = document.getElementById('get_user_request_stats').checked;
    get_year_stats_requests = document.getElementById('get_year_stats_requests').checked;
    get_user_request_stats_title = document.getElementById('get_user_request_stats_title').value;
    get_user_request_stats_subtitle = document.getElementById('get_user_request_stats_subtitle').value;
    get_user_request_stats_subtitle_one = document.getElementById('get_user_request_stats_subtitle_one').value;
    get_user_request_stats_subtitle_none = document.getElementById('get_user_request_stats_subtitle_none').value;
    get_user_request_stats_timeline_title = document.getElementById('get_user_request_stats_timeline_title').value;
    get_year_stats_requests_title = document.getElementById('get_year_stats_requests_title').value;
    get_year_stats_requests_heroes = document.getElementById('get_year_stats_requests_heroes').value;
    get_year_stats_requests_total_title = document.getElementById('get_year_stats_requests_total_title').value;
    get_year_stats_requests_timeline_title = document.getElementById('get_year_stats_requests_timeline_title').value;
    get_user_request_stats_followers = document.getElementById('get_user_request_stats_followers').checked;
    get_year_stats_requests_trendsetters = document.getElementById('get_year_stats_requests_trendsetters').checked;
    get_user_request_stats_reach_title = document.getElementById('get_user_request_stats_reach_title').value;
    get_user_request_stats_reach_title_none = document.getElementById('get_user_request_stats_reach_title_none').value;
    get_user_request_stats_followers_title = document.getElementById('get_user_request_stats_followers_title').value;
    get_year_stats_requests_trendsetters_title = document.getElementById('get_year_stats_requests_trendsetters_title').value;
    get_user_request_stats_following = document.getElementById('get_user_request_stats_following').checked;
    stats_order_requests_by_titles = document.getElementById('stats_order_requests_by_titles').checked;
    stats_order_requests_by_percent = document.getElementById('stats_order_requests_by_percent').checked;
    get_user_request_stats_following_title = document.getElementById('get_user_request_stats_following_title').value;

    get_year_stats_title = document.getElementById('get_year_stats_title').value;
    get_year_stats_subtitle = document.getElementById('get_year_stats_subtitle').value;
    get_year_stats_subsubtitle = document.getElementById('get_year_stats_subsubtitle').value;
    get_year_stats_movies = document.getElementById('get_year_stats_movies').checked;
    get_year_stats_movies_title = document.getElementById('get_year_stats_movies_title').value;
    get_year_stats_movies_duration_title = document.getElementById('get_year_stats_movies_duration_title').value;
    get_year_stats_shows = document.getElementById('get_year_stats_shows').checked;
    get_year_stats_shows_title = document.getElementById('get_year_stats_shows_title').value;
    get_year_stats_shows_duration_title = document.getElementById('get_year_stats_shows_duration_title').value;
    get_year_stats_music = document.getElementById('get_year_stats_music').checked;
    get_year_stats_music_title = document.getElementById('get_year_stats_music_title').value;
    get_year_stats_music_duration_title = document.getElementById('get_year_stats_music_duration_title').value;
    get_year_stats_leaderboard = document.getElementById('get_year_stats_leaderboard').checked;
    get_year_stats_leaderboard_numbers = document.getElementById('get_year_stats_leaderboard_numbers').checked;
    get_year_stats_leaderboard_title = document.getElementById('get_year_stats_leaderboard_title').value;
    get_year_stats_popular = document.getElementById('get_year_stats_popular').checked;
    get_year_stats_movies_popular_title = document.getElementById('get_year_stats_movies_popular_title').value;
    get_year_stats_shows_popular_title = document.getElementById('get_year_stats_shows_popular_title').value;
    get_year_stats_popular_viewer = document.getElementById('get_year_stats_popular_viewer').value;
    get_year_stats_popular_viewer_plural = document.getElementById('get_year_stats_popular_viewer_plural').value;
    get_year_compare = document.getElementById('get_year_compare').checked;
    get_year_compare_title = document.getElementById('get_year_compare_title').value;
    get_year_compare_subtitle = document.getElementById('get_year_compare_subtitle').value;
    get_year_compare_you = document.getElementById('get_year_compare_you').value;
    get_year_compare_everyone = document.getElementById('get_year_compare_everyone').value;
    get_year_compare_split_title = document.getElementById('get_year_compare_split_title').value;
    get_year_compare_movies = document.getElementById('get_year_compare_movies').value;
    get_year_compare_shows = document.getElementById('get_year_compare_shows').value;
    get_year_compare_none = document.getElementById('get_year_compare_none').value;
    get_year_compare_requests_title = document.getElementById('get_year_compare_requests_title').value;
    get_year_compare_requests_line = document.getElementById('get_year_compare_requests_line').value;
    get_subscriptions = document.getElementById('get_subscriptions').checked;
    get_subscriptions_title = document.getElementById('get_subscriptions_title').value;
    get_year_stats_duration_sum_title = document.getElementById('get_year_stats_duration_sum_title').value;
    clear_cache = document.getElementById('clear_cache').checked;
    clear_poster_cache = document.getElementById('clear_poster_cache').checked;

    wrapperr_and = document.getElementById("wrapperr_and").value;
    wrapperr_play = document.getElementById("wrapperr_play").value;
    wrapperr_play_plural = document.getElementById("wrapperr_play_plural").value;
    wrapperr_day = document.getElementById("wrapperr_day").value;
    wrapperr_day_plural = document.getElementById("wrapperr_day_plural").value;
    wrapperr_hour = document.getElementById("wrapperr_hour").value;
    wrapperr_hour_plural = document.getElementById("wrapperr_hour_plural").value;
    wrapperr_minute = document.getElementById("wrapperr_minute").value;
    wrapperr_minute_plural = document.getElementById("wrapperr_minute_plural").value;
    wrapperr_second = document.getElementById("wrapperr_second").value;
    wrapperr_second_plural = document.getElementById("wrapperr_second_plural").value;
    wrapperr_order_plays = document.getElementById("wrapperr_order_plays").value;
    wrapperr_order_duration = document.getElementById("wrapperr_order_duration").value;
    wrapperr_order_titles = document.getElementById("wrapperr_order_titles").value;
    wrapperr_order_percent = document.getElementById("wrapperr_order_percent").value;
    wrapperr_order_viewers = document.getElementById("wrapperr_order_viewers").value;
    wrapperr_viewer = document.getElementById("wrapperr_viewer").value;
    wrapperr_viewer_plural = document.getElementById("wrapperr_viewer_plural").value;
    wrapperr_request_top_hit = document.getElementById("wrapperr_request_top_hit").value;
    wrapperr_request_top_watched = document.getElementById("wrapperr_request_top_watched").value;
    wrapperr_request_trend_line = document.getElementById("wrapperr_request_trend_line").value;
    wrapperr_request_reach_line = document.getElementById("wrapperr_request_reach_line").value;
    wrapperr_request_following_line = document.getElementById("wrapperr_request_following_line").value;
    wrapperr_request_followers_line = document.getElementById("wrapperr_request_followers_line").value;
    
    wrapperr_customization_form = {
        "clear_cache" : clear_cache,
        "clear_poster_cache" : clear_poster_cache,
        "data_type" : "wrapperr_customize",
        "tautulli_config" : [],
        "wrapperr_data" : {},
        "wrapperr_customize" : {
            "wrapperr_front_page_title" : wrapperr_front_page_title,
            "wrapperr_front_page_subtitle" : wrapperr_front_page_subtitle,
            "wrapperr_front_page_search_title": wrapperr_front_page_search_title,
            "stats_intro_title" : stats_intro_title,
            "stats_intro_subtitle" : stats_intro_subtitle,
            "stats_outro_title" : stats_outro_title,
            "stats_outro_subtitle" : stats_outro_subtitle,
            "stats_order_by_plays" : stats_order_by_plays,
            "stats_order_by_duration" : stats_order_by_duration,
            "stats_top_list_length" : stats_top_list_length,
            "enable_posters" : enable_posters,
            "get_log_map" : get_log_map,
            "poster_cache_max_age_days" : poster_cache_max_age_days,
            "obfuscate_other_users": obfuscate_other_users,
            "get_user_movie_stats" : get_user_movie_stats,
            "get_user_movie_stats_title" : get_user_movie_stats_title,
            "get_user_movie_stats_subtitle" : get_user_movie_stats_subtitle,
            "get_user_movie_stats_subsubtitle" : get_user_movie_stats_subsubtitle,
            "get_user_movie_stats_subtitle_one" : get_user_movie_stats_subtitle_one,
            "get_user_movie_stats_subsubtitle_one" : get_user_movie_stats_subsubtitle_one,
            "get_user_movie_stats_subtitle_none" : get_user_movie_stats_subtitle_none,
            "get_user_movie_stats_subsubtitle_none" : get_user_movie_stats_subsubtitle_none,
            "get_user_movie_stats_top_movie" : get_user_movie_stats_top_movie,
            "get_user_movie_stats_top_movie_plural" : get_user_movie_stats_top_movie_plural,
            "get_user_movie_stats_movie_completion_title" : get_user_movie_stats_movie_completion_title,
            "get_user_movie_stats_movie_completion_title_plural" : get_user_movie_stats_movie_completion_title_plural,
            "get_user_movie_stats_movie_completion_subtitle" : get_user_movie_stats_movie_completion_subtitle,
            "get_user_movie_stats_pause_title" : get_user_movie_stats_pause_title,
            "get_user_movie_stats_pause_subtitle" : get_user_movie_stats_pause_subtitle,
            "get_user_movie_stats_pause_title_one" : get_user_movie_stats_pause_title_one,
            "get_user_movie_stats_pause_subtitle_one" : get_user_movie_stats_pause_subtitle_one,
            "get_user_movie_stats_pause_title_none" : get_user_movie_stats_pause_title_none,
            "get_user_movie_stats_pause_subtitle_none" : get_user_movie_stats_pause_subtitle_none,
            "get_user_movie_stats_oldest_title" : get_user_movie_stats_oldest_title,
            "get_user_movie_stats_oldest_subtitle" : get_user_movie_stats_oldest_subtitle,
            "get_user_movie_stats_oldest_subtitle_pre_1950" : get_user_movie_stats_oldest_subtitle_pre_1950,
            "get_user_movie_stats_oldest_subtitle_pre_1975" : get_user_movie_stats_oldest_subtitle_pre_1975,
            "get_user_movie_stats_oldest_subtitle_pre_2000" : get_user_movie_stats_oldest_subtitle_pre_2000,
            "get_user_movie_stats_spent_title" : get_user_movie_stats_spent_title,
            "get_user_movie_stats_birth_decade" : get_user_movie_stats_birth_decade,
            "get_user_movie_stats_birth_decade_title" : get_user_movie_stats_birth_decade_title,
            "get_user_movie_stats_birth_decade_subtitle" : get_user_movie_stats_birth_decade_subtitle,
            "get_user_movie_stats_birth_decade_title_recent" : get_user_movie_stats_birth_decade_title_recent,
            "get_user_movie_stats_birth_decade_subtitle_recent" : get_user_movie_stats_birth_decade_subtitle_recent,
            "get_user_movie_stats_birth_decade_title_ancient" : get_user_movie_stats_birth_decade_title_ancient,
            "get_user_movie_stats_birth_decade_subtitle_ancient" : get_user_movie_stats_birth_decade_subtitle_ancient,
            "get_user_movie_stats_birth_decade_title_error" : get_user_movie_stats_birth_decade_title_error,
            "get_user_movie_stats_birth_decade_subtitle_error" : get_user_movie_stats_birth_decade_subtitle_error,
            "get_user_movie_stats_birth_decade_chart_title" : get_user_movie_stats_birth_decade_chart_title,
            "get_user_movie_stats_birth_decade_chart_legend" : get_user_movie_stats_birth_decade_chart_legend,
            "get_user_show_stats" : get_user_show_stats,
            "get_user_show_stats_buddy" : get_user_show_stats_buddy,
            "get_user_show_stats_birth_decade" : get_user_show_stats_birth_decade,
            "get_user_show_stats_title" : get_user_show_stats_title,
            "get_user_show_stats_subtitle" : get_user_show_stats_subtitle,
            "get_user_show_stats_subsubtitle" : get_user_show_stats_subsubtitle,
            "get_user_show_stats_subtitle_one" : get_user_show_stats_subtitle_one,
            "get_user_show_stats_subsubtitle_one" : get_user_show_stats_subsubtitle_one,
            "get_user_show_stats_subtitle_none" : get_user_show_stats_subtitle_none,
            "get_user_show_stats_subsubtitle_none" : get_user_show_stats_subsubtitle_none,
            "get_user_show_stats_top_show" : get_user_show_stats_top_show,
            "get_user_show_stats_top_show_plural" : get_user_show_stats_top_show_plural,
            "get_user_show_stats_spent_title" : get_user_show_stats_spent_title,
            "get_user_show_stats_most_played_title" : get_user_show_stats_most_played_title,
            "get_user_show_stats_most_played_subtitle" : get_user_show_stats_most_played_subtitle,
            "get_user_show_stats_buddy_title" : get_user_show_stats_buddy_title,
            "get_user_show_stats_buddy_subtitle" : get_user_show_stats_buddy_subtitle,
            "get_user_show_stats_buddy_title_none" : get_user_show_stats_buddy_title_none,
            "get_user_show_stats_buddy_subtitle_none" : get_user_show_stats_buddy_subtitle_none,
            "get_user_show_stats_birth_decade_title" : get_user_show_stats_birth_decade_title,
            "get_user_show_stats_birth_decade_subtitle" : get_user_show_stats_birth_decade_subtitle,
            "get_user_show_stats_birth_decade_title_recent" : get_user_show_stats_birth_decade_title_recent,
            "get_user_show_stats_birth_decade_subtitle_recent" : get_user_show_stats_birth_decade_subtitle_recent,
            "get_user_show_stats_birth_decade_title_ancient" : get_user_show_stats_birth_decade_title_ancient,
            "get_user_show_stats_birth_decade_subtitle_ancient" : get_user_show_stats_birth_decade_subtitle_ancient,
            "get_user_show_stats_birth_decade_title_error" : get_user_show_stats_birth_decade_title_error,
            "get_user_show_stats_birth_decade_subtitle_error" : get_user_show_stats_birth_decade_subtitle_error,
            "get_user_show_stats_birth_decade_chart_title" : get_user_show_stats_birth_decade_chart_title,
            "get_user_show_stats_birth_decade_chart_legend" : get_user_show_stats_birth_decade_chart_legend,
            "get_user_music_stats" : get_user_music_stats,
            "get_user_music_stats_title" : get_user_music_stats_title,
            "get_user_music_stats_subtitle" : get_user_music_stats_subtitle,
            "get_user_music_stats_subsubtitle" : get_user_music_stats_subsubtitle,
            "get_user_music_stats_subtitle_one" : get_user_music_stats_subtitle_one,
            "get_user_music_stats_subsubtitle_one" : get_user_music_stats_subsubtitle_one,
            "get_user_music_stats_subtitle_none" : get_user_music_stats_subtitle_none,
            "get_user_music_stats_subsubtitle_none" : get_user_music_stats_subsubtitle_none,
            "get_user_music_stats_top_track" : get_user_music_stats_top_track,
            "get_user_music_stats_top_track_plural" : get_user_music_stats_top_track_plural,
            "get_user_music_stats_top_album_plural" : get_user_music_stats_top_album_plural,
            "get_user_music_stats_top_artist_plural" : get_user_music_stats_top_artist_plural,
            "get_user_music_stats_spent_title" : get_user_music_stats_spent_title,
            "get_user_music_stats_spent_subtitle" : get_user_music_stats_spent_subtitle,
            "get_user_music_stats_oldest_album_title" : get_user_music_stats_oldest_album_title,
            "get_user_music_stats_oldest_album_subtitle" : get_user_music_stats_oldest_album_subtitle,
            "get_year_stats_title" : get_year_stats_title,
            "get_year_stats_subtitle" : get_year_stats_subtitle,
            "get_year_stats_subsubtitle" : get_year_stats_subsubtitle,
            "get_year_stats_movies" : get_year_stats_movies,
            "get_year_stats_movies_title" : get_year_stats_movies_title,
            "get_year_stats_movies_duration_title" : get_year_stats_movies_duration_title,
            "get_year_stats_shows" : get_year_stats_shows,
            "get_year_stats_shows_title" : get_year_stats_shows_title,
            "get_year_stats_shows_duration_title" : get_year_stats_shows_duration_title,
            "get_year_stats_music" : get_year_stats_music,
            "get_year_stats_music_title" : get_year_stats_music_title,
            "get_year_stats_music_duration_title" : get_year_stats_music_duration_title,
            "get_year_stats_leaderboard" : get_year_stats_leaderboard,
            "get_year_stats_leaderboard_numbers" : get_year_stats_leaderboard_numbers,
            "get_year_stats_leaderboard_title" : get_year_stats_leaderboard_title,
            "get_year_stats_popular" : get_year_stats_popular,
            "get_year_stats_movies_popular_title" : get_year_stats_movies_popular_title,
            "get_year_stats_shows_popular_title" : get_year_stats_shows_popular_title,
            "get_year_stats_popular_viewer" : get_year_stats_popular_viewer,
            "get_year_stats_popular_viewer_plural" : get_year_stats_popular_viewer_plural,
            "get_year_compare" : get_year_compare,
            "get_year_compare_title" : get_year_compare_title,
            "get_year_compare_subtitle" : get_year_compare_subtitle,
            "get_year_compare_you" : get_year_compare_you,
            "get_year_compare_everyone" : get_year_compare_everyone,
            "get_year_compare_split_title" : get_year_compare_split_title,
            "get_year_compare_movies" : get_year_compare_movies,
            "get_year_compare_shows" : get_year_compare_shows,
            "get_year_compare_none" : get_year_compare_none,
            "get_year_compare_requests_title" : get_year_compare_requests_title,
            "get_year_compare_requests_line" : get_year_compare_requests_line,
            "get_subscriptions" : get_subscriptions,
            "get_subscriptions_title" : get_subscriptions_title,
            "get_year_stats_duration_sum_title" : get_year_stats_duration_sum_title,
            "get_user_request_stats" : get_user_request_stats,
            "get_year_stats_requests" : get_year_stats_requests,
            "get_user_request_stats_title" : get_user_request_stats_title,
            "get_user_request_stats_subtitle" : get_user_request_stats_subtitle,
            "get_user_request_stats_subtitle_one" : get_user_request_stats_subtitle_one,
            "get_user_request_stats_subtitle_none" : get_user_request_stats_subtitle_none,
            "get_user_request_stats_timeline_title" : get_user_request_stats_timeline_title,
            "get_year_stats_requests_title" : get_year_stats_requests_title,
            "get_year_stats_requests_heroes" : get_year_stats_requests_heroes,
            "get_year_stats_requests_total_title" : get_year_stats_requests_total_title,
            "get_year_stats_requests_timeline_title" : get_year_stats_requests_timeline_title,
            "get_user_request_stats_followers" : get_user_request_stats_followers,
            "get_year_stats_requests_trendsetters" : get_year_stats_requests_trendsetters,
            "get_user_request_stats_reach_title" : get_user_request_stats_reach_title,
            "get_user_request_stats_reach_title_none" : get_user_request_stats_reach_title_none,
            "get_user_request_stats_followers_title" : get_user_request_stats_followers_title,
            "get_year_stats_requests_trendsetters_title" : get_year_stats_requests_trendsetters_title,
            "get_user_request_stats_following" : get_user_request_stats_following,
            "stats_order_requests_by_titles" : stats_order_requests_by_titles,
            "stats_order_requests_by_percent" : stats_order_requests_by_percent,
            "get_user_request_stats_following_title" : get_user_request_stats_following_title,
            "wrapperr_and" : wrapperr_and,
            "wrapperr_play" : wrapperr_play,
            "wrapperr_play_plural" : wrapperr_play_plural,
            "wrapperr_day" : wrapperr_day,
            "wrapperr_day_plural" : wrapperr_day_plural,
            "wrapperr_hour" : wrapperr_hour,
            "wrapperr_hour_plural" : wrapperr_hour_plural,
            "wrapperr_minute" : wrapperr_minute,
            "wrapperr_minute_plural" : wrapperr_minute_plural,
            "wrapperr_second" : wrapperr_second,
            "wrapperr_second_plural" : wrapperr_second_plural,
            "wrapperr_order_plays" : wrapperr_order_plays,
            "wrapperr_order_duration" : wrapperr_order_duration,
            "wrapperr_order_titles" : wrapperr_order_titles,
            "wrapperr_order_percent" : wrapperr_order_percent,
            "wrapperr_order_viewers" : wrapperr_order_viewers,
            "wrapperr_viewer" : wrapperr_viewer,
            "wrapperr_viewer_plural" : wrapperr_viewer_plural,
            "wrapperr_request_top_hit" : wrapperr_request_top_hit,
            "wrapperr_request_top_watched" : wrapperr_request_top_watched,
            "wrapperr_request_trend_line" : wrapperr_request_trend_line,
            "wrapperr_request_reach_line" : wrapperr_request_reach_line,
            "wrapperr_request_following_line" : wrapperr_request_following_line,
            "wrapperr_request_followers_line" : wrapperr_request_followers_line
        }
    };

    var wrapperr_customization_data = JSON.stringify(wrapperr_customization_form);

    // Debug line
    // console.log(wrapperr_customization_data);

    var xhttp = new XMLHttpRequest();
    xhttp.onreadystatechange = function() {
        if (this.readyState == 4) {

            try {
                var result= JSON.parse(this.responseText);
            } catch(error) {
                alert('Failed to parse API response.');
                console.log('Failed to parse API response. Response: ' + this.responseText);
                document.getElementById("set_wrapperr_customization_form_button").disabled = false;
                document.getElementById("set_wrapperr_customization_form_button").style.opacity = '1';
                return;
            }
            
            if(result.error) {
                alert(result.error);
                document.getElementById("set_wrapperr_customization_form_button").disabled = false;
                document.getElementById("set_wrapperr_customization_form_button").style.opacity = '1';
            } else {
                AdminPageRedirect();
            }

        }
    };
    xhttp.withCredentials = true;
    xhttp.open("post", api_url + "set/config");
    xhttp.setRequestHeader("Content-Type", "application/json;charset=UTF-8");
    xhttp.setRequestHeader("Authorization", cookie);
    xhttp.send(wrapperr_customization_data);
    return;
}