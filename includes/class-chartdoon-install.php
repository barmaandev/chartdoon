<?php
/**
 * ChartDoon install/uninstall routines
 */

if (!defined('ABSPATH')) {
    exit;
}

class ChartDoon_Install {
    /**
     * Cleanup on uninstall
     */
    public static function uninstall() {
        // Implement plugin cleanup here as needed, e.g. delete options or tables
        // Example: delete_option('chartdoon_settings');
        // Use $wpdb to drop custom tables if your plugin created any
    }
}


