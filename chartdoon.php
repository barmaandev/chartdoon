<?php

/**
 * Plugin Name: ChartDoon
 * Description: Responsive, interactive time-series charts with Gutenberg block and shortcode.
 * Version: 1.0.0
 * Author: Barmaan Shokoohi
 * Author URI: https://webdoon.ir
 * Text Domain: wp-dynamic-charts
 */

// Prevent direct access
if (!defined('ABSPATH')) {
    exit;
}
// Define plugin constants (unique to avoid collisions with other plugins)
if (!defined('CHARTDOON_VERSION')) {
    define('CHARTDOON_VERSION', '1.0.0');
}
if (!defined('CHARTDOON_PLUGIN_URL')) {
    define('CHARTDOON_PLUGIN_URL', plugin_dir_url(__FILE__));
}
if (!defined('CHARTDOON_PLUGIN_PATH')) {
    define('CHARTDOON_PLUGIN_PATH', plugin_dir_path(__FILE__));
}

// Includes
require_once CHARTDOON_PLUGIN_PATH . 'includes/helpers.php';
require_once CHARTDOON_PLUGIN_PATH . 'includes/class-chartdoon-frontend.php';
require_once CHARTDOON_PLUGIN_PATH . 'includes/class-chartdoon-admin.php';
require_once CHARTDOON_PLUGIN_PATH . 'includes/class-chartdoon-settings.php';
require_once CHARTDOON_PLUGIN_PATH . 'includes/class-chartdoon-datasets.php';

// Include JDF library for Persian dates only if not already loaded by another plugin
if (!function_exists('jdate') && file_exists(CHARTDOON_PLUGIN_PATH . 'includes/libraries/jdf/jdf.php')) {
    require_once CHARTDOON_PLUGIN_PATH . 'includes/libraries/jdf/jdf.php';
}

// Activation hook
register_activation_hook(__FILE__, function () {
    flush_rewrite_rules();
});

class ChartDoon
{

    private $chartdoon_admin;

    public function __construct()
    {
        // Initialize hooks
        $this->init_hooks();
    }

    private function init_hooks()
    {
        // Initialize immediately
        if (class_exists('ChartDoon_Frontend')) {
            new ChartDoon_Frontend();
        }

        // Initialize datasets CPT/meta
        if (class_exists('ChartDoon_Datasets')) {
            new ChartDoon_Datasets();
        }

        // Admin only
        if (is_admin() && class_exists('ChartDoon_Admin')) {
            $this->chartdoon_admin = new ChartDoon_Admin();
        }

        add_action('activate_plugin', array($this, 'activate'));
        add_action('deactivate_plugin', array($this, 'deactivate'));
    }

    public function activate()
    {

        flush_rewrite_rules();
    }

    public function deactivate()
    {
        flush_rewrite_rules();
    }
}
// Initialize the plugin
new ChartDoon();
