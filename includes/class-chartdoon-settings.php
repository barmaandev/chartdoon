<?php
if (!defined('ABSPATH')) { exit; }

class ChartDoon_Settings {
    public function render_page()
    {
        include_once CHARTDOON_PLUGIN_PATH . 'admin/views/admin-settings.php';
    }
}

