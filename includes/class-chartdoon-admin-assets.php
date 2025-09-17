<?php

/**
 * Admin Assets Management
 * 
 * @package ChartDoon
 * @since 1.0.0
 */

if (!defined('ABSPATH')) {
    exit;
}

class ChartDoon_Admin_Assets
{
    public function __construct()
    {
        add_action('admin_enqueue_scripts', array($this, 'enqueue_admin_scripts'));
    }

    /**
     * Enqueue admin scripts and styles
     */
    public function enqueue_admin_scripts($hook)
    {
        // Enqueue on all admin pages for now to ensure styles load
        if (strpos($hook, 'chartdoon') === false) {
            return;
        }

        wp_enqueue_style(
            'chartdoon-fonts',
            CHARTDOON_PLUGIN_URL . 'admin/css/fonts.css',
            array(),
            CHARTDOON_VERSION . '.1'
        );

        wp_enqueue_style(
            'chartdoon-admin',
            CHARTDOON_PLUGIN_URL . 'admin/css/admin.css',
            array('chartdoon-fonts'),
            CHARTDOON_VERSION . '.1'
        );

        wp_enqueue_script(
            'chartdoon-admin',
            CHARTDOON_PLUGIN_URL . 'admin/js/admin.js',
            array('jquery'),
            CHARTDOON_VERSION . '.2',
            true
        );

        wp_localize_script('chartdoon-admin', 'chartdoon_admin_ajax', array(
            'ajax_url' => admin_url('admin-ajax.php'),
            'nonce' => wp_create_nonce('chartdoon_nonce'),
            'export_nonce' => wp_create_nonce('chartdoon_export')
        ));
    }
}
