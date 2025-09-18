<?php

/**
 * Admin Management
 * 
 * @package PluginName
 * @since 1.0.0
 */

// Prevent direct access
if (!defined('ABSPATH')) {
    exit;
}

class ChartDoon_Admin
{
    public function __construct()
    {
        add_action('admin_menu', array($this, 'add_admin_menu'));
        $this->init_admin_assets();
    }

    /**
     * Add admin menu
     */
    public function add_admin_menu()
    {
        if (!$this->is_user_allowed_to_view_admin()) {
            return;
        }

        add_menu_page(
            'چارت دون',
            'چارت دون',
            'manage_options',
            'chartdoon-admin',
            array($this, 'render_admin_page'),
            'dashicons-money-alt',
            56
        );

        add_submenu_page(
            'chartdoon-admin',
            'تنظیمات',
            'تنظیمات',
            'manage_options',
            'chartdoon-admin-settings',
            array($this, 'render_admin_settings_page')
        );
    }

    /**
     * Initialize admin assets
     */
    public function init_admin_assets()
    {
        include_once CHARTDOON_PLUGIN_PATH . 'includes/class-chartdoon-admin-assets.php';
        new ChartDoon_Admin_Assets();
    }

    /**
     * Check if user is allowed to view admin
     */
    private function is_user_allowed_to_view_admin()
    {
        if (current_user_can('manage_options')) {
            return true;
        }

        $allowed_roles = get_option('chartdoon_allowed_roles');
        if (!is_array($allowed_roles) || empty($allowed_roles)) {
            return false;
        }

        $user = wp_get_current_user();
        if (!$user || empty($user->roles)) {
            return false;
        }

        foreach ($user->roles as $role) {
            if (in_array($role, $allowed_roles, true)) {
                return true;
            }
        }
        return false;
    }


    /**
     * Render main admin page
     */
    public function render_admin_page()
    {
        $current_tab = isset($_GET['tab']) ? sanitize_text_field($_GET['tab']) : 'dashboard';
?>
        <div class="wbdn-wrapper">
            <h1>مدیریت چارت دون</h1>
            <nav class="wbdn-tab-wrapper">
                <a href="?page=chartdoon-admin&tab=dashboard" class="wbdn-tab-nav-btn <?php echo $current_tab === 'dashboard' ? 'active' : ''; ?>">اسم تب</a>
                <a href="?page=chartdoon-admin&tab=settings" class="wbdn-tab-nav-btn <?php echo $current_tab === 'settings' ? 'active' : ''; ?>">تنظیمات</a>
                <a href="?page=chartdoon-admin&tab=datasets" class="wbdn-tab-nav-btn <?php echo $current_tab === 'datasets' ? 'active' : ''; ?>">نمودارها</a>
            </nav>
            <div class="tab-content">
                <?php
                switch ($current_tab) {
                    case 'dashboard':
                        $this->render_dashboard_tab();
                        break;
                    case 'settings':
                        $this->render_settings_tab();
                        break;
                    case 'datasets':
                        $this->render_datasets_tab();
                        break;
                    default:
                        $this->render_dashboard_tab();
                        break;
                }
                ?>
            </div>
        </div>
<?php
    }

    /**
     * Submenu callbacks
     */
    public function render_admin_tab_name_page()
    {
        $_GET['tab'] = 'dashboard';
        $this->render_admin_page();
    }
    /**
     * Render tab name tab
     */
    public function render_dashboard_tab()
    {
        include_once CHARTDOON_PLUGIN_PATH . 'admin/views/admin-dashboard.php';
    }

    /**
     * Render settings page for role visibility
     */
    public function render_admin_settings_page()
    {
        $settings = new ChartDoon_Settings();
        $settings->render_page();
    }
    /**
     * Render settings tab
     */
    public function render_settings_tab()
    {
        include_once CHARTDOON_PLUGIN_PATH . 'admin/views/admin-settings.php';
    }

    /**
     * Render datasets tab
     */
    public function render_datasets_tab()
    {
        include_once CHARTDOON_PLUGIN_PATH . 'admin/views/admin-datasets.php';
    }


}
