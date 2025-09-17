<?php
/**
 * Uninstall ChartDoon Plugin
 */

// If uninstall not called from WordPress, exit
if (!defined('WP_UNINSTALL_PLUGIN')) {
    exit;
}

// Include installation class
require_once plugin_dir_path(__FILE__) . 'includes/class-chartdoon-install.php';

// Remove database tables and options
ChartDoon_Install::uninstall();

// Remove user meta data
global $wpdb;


// Clear any cached data
wp_cache_flush();
