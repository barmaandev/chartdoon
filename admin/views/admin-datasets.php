<?php

// Prevent direct access
if (!defined('ABSPATH')) {
	exit;
}
?>

<div class="wbdn-section-box">
	<h3>مدیریت داده‌های نمودار</h3>
	<p>در این بخش می‌توانید دیتاست‌ها را بسازید، ویرایش کنید و ذخیره نمایید.</p>

	<div id="chartdoon-datasets-app" data-nonce="<?php echo esc_attr(wp_create_nonce('wp_rest')); ?>"></div>
</div>


