<?php
if (!defined('ABSPATH')) { exit; }

class ChartDoon_Frontend {
    public function __construct() {
        add_action('wp_enqueue_scripts', array($this, 'enqueue_public_assets'));
        add_shortcode('wp_dynamic_chart', array($this, 'shortcode'));
        add_action('init', array($this, 'register_block'));
    }

    public function enqueue_public_assets() {
        // Chart.js, date adapter, and zoom plugin from CDN, versions pinned
        wp_register_script('chartjs', 'https://cdn.jsdelivr.net/npm/chart.js@4.4.4/dist/chart.umd.min.js', array(), '4.4.4', true);
        wp_register_script('chartjs-adapter-date-fns', 'https://cdn.jsdelivr.net/npm/chartjs-adapter-date-fns@3.0.0/dist/chartjs-adapter-date-fns.bundle.min.js', array('chartjs'), '3.0.0', true);
        wp_register_script('chartjs-zoom', 'https://cdn.jsdelivr.net/npm/chartjs-plugin-zoom@2.0.1/dist/chartjs-plugin-zoom.umd.min.js', array('chartjs'), '2.0.1', true);

        wp_register_script(
            'chartdoon-frontend',
            CHARTDOON_PLUGIN_URL . 'public/assets/js/frontend.js',
            array('chartjs', 'chartjs-adapter-date-fns', 'chartjs-zoom'),
            CHARTDOON_VERSION,
            true
        );

        wp_register_style(
            'chartdoon-frontend',
            CHARTDOON_PLUGIN_URL . 'public/assets/css/frontend.css',
            array(),
            CHARTDOON_VERSION
        );
    }

    public function render_chart($atts) {
        
    }


}