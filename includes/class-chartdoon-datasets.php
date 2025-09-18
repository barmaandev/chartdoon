<?php

// Prevent direct access
if (!defined('ABSPATH')) {
	exit;
}

class ChartDoon_Datasets
{
	public function __construct()
	{
		add_action('init', array($this, 'register_cpt_and_meta'));
	}

	public function register_cpt_and_meta()
	{
		$labels = array(
			'name' => 'ChartDoon Datasets',
			'singular_name' => 'ChartDoon Dataset',
		);

		register_post_type('chartdoon_dataset', array(
			'labels' => $labels,
			'public' => false,
			'show_ui' => false,
			'show_in_menu' => false,
			'show_in_nav_menus' => false,
			'supports' => array('title'),
			'show_in_rest' => true,
			'capability_type' => 'post',
			'capabilities' => array(),
			'map_meta_cap' => true,
		));

		register_post_meta('chartdoon_dataset', 'cells', array(
			'single' => true,
			'type' => 'array',
			'description' => '2D array of dataset cells',
			'show_in_rest' => array(
				'schema' => array(
					'type' => 'array',
					'items' => array(
						'type' => 'array',
						'items' => array('type' => 'string')
					)
				)
			),
			'auth_callback' => function () {
				return current_user_can('edit_posts');
			}
		));
	}
}


