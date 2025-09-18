<?php
if (!defined('ABSPATH')) {
    exit;
}

class ChartDoon_Frontend
{
    public function __construct()
    {
        add_action('wp_enqueue_scripts', array($this, 'enqueue_public_assets'));


        add_action('init', array($this, 'register_block_assets'), 5);
        add_action('init', array($this, 'register_block'), 10);

        add_shortcode('wp_dynamic_chart', array($this, 'shortcode'));
    }

    public function enqueue_public_assets()
    {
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

    public function register_block_assets()
    {
        // Register editor and front styles/scripts on init so they're available in admin
        wp_register_script(
            'chartdoon-block-editor',
            CHARTDOON_PLUGIN_URL . 'blocks/js/editor.js',
            array('wp-blocks', 'wp-element', 'wp-components', 'wp-i18n', 'wp-api-fetch', 'wp-block-editor'),
            CHARTDOON_VERSION,
            true
        );

        wp_register_style(
            'chartdoon-block-editor',
            CHARTDOON_PLUGIN_URL . 'blocks/css/editor.css',
            array(),
            CHARTDOON_VERSION
        );

        wp_register_style(
            'chartdoon-block',
            CHARTDOON_PLUGIN_URL . 'blocks/css/style.css',
            array(),
            CHARTDOON_VERSION
        );
    }


    public function register_block()
    {
        register_block_type('chartdoon/chartdoon', array(
            'editor_script' => 'chartdoon-block-editor',
            'editor_style' => 'chartdoon-block-editor',
            'style' => 'chartdoon-block',
            'render_callback' => array($this, 'render_chartdoon_block'),
            'attributes' => array(
                'dataset_id' => array(
                    'type' => 'number',
                    'default' => 0
                ),
                'rows' => array(
                    'type' => 'number',
                    'default' => 3
                ),
                'cols' => array(
                    'type' => 'number',
                    'default' => 3
                ),
                'cells' => array(
                    'type' => 'array',
                    'default' => array()
                )
            )
        ));
    }

    public function render_chartdoon_block($attributes)
    {
        wp_enqueue_script('chartdoon-frontend');
        wp_enqueue_style('chartdoon-frontend');

        $dataset_id = $attributes['dataset_id'] ?? 0;
        $cells = $attributes['cells'] ?? array();

        if (empty($cells)) {
            return '<p>No data available</p>';
        }

        $output = '<div class="chartdoon-block">';
        $output .= '<table class="chartdoon-table">';

        foreach ($cells as $row) {
            $output .= '<tr>';
            foreach ($row as $cell) {
                $output .= '<td>' . esc_html($cell) . '</td>';
            }
            $output .= '</tr>';
        }

        $output .= '</table>';
        $output .= '</div>';

        return $output;
    }

    public function render_chart($atts) {}
    public function shortcode($atts)
    {
        return $this->render_chartdoon_block($atts);
    }
}
