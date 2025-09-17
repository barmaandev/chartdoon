<?php
if (!defined('ABSPATH')) {
    exit;
}

class ChartDoon_Helpers
{
    public static function sanitize_chart_args($args)
    {
        return array(
            'title' => isset($args['title']) ? sanitize_text_field($args['title']) : '',
            'color' => isset($args['color']) ? sanitize_hex_color($args['color']) : '#3b82f6',
            'lineWidth' => isset($args['lineWidth']) ? max(1, min(8, intval($args['lineWidth']))) : 2,
            'fillOpacity' => isset($args['fillOpacity']) ? min(1, max(0, floatval($args['fillOpacity']))) : 0.2,
            'timezone' => isset($args['timezone']) ? sanitize_text_field($args['timezone']) : 'UTC',
            'height' => isset($args['height']) ? max(180, intval($args['height'])) : 300,
            'showYAxis' => isset($args['showYAxis']) ? (bool)$args['showYAxis'] : true,
            'currency' => isset($args['currency']) ? sanitize_text_field($args['currency']) : '',
        );
    }

    public static function parse_csv_to_pairs($csv_contents)
    {
        $rows = array_map('trim', explode("\n", $csv_contents));
        $pairs = array();
        $headerParsed = false;
        foreach ($rows as $row) {
            if ($row === '') {
                continue;
            }
            $cols = str_getcsv($row);
            if (!$headerParsed) {
                $headerParsed = true;
                continue; // skip header
            }
            if (count($cols) < 2) {
                continue;
            }
            $ts = trim($cols[0]);
            $val = floatval($cols[1]);
            $timestamp = is_numeric($ts) ? intval($ts) : strtotime($ts);
            if ($timestamp) {
                $pairs[] = array('timestamp' => $timestamp * 1000, 'value' => $val);
            }
        }
        return $pairs;
    }

    public static function parse_json_to_pairs($json)
    {
        $data = json_decode($json, true);
        if (!is_array($data)) {
            return array();
        }
        $pairs = array();
        foreach ($data as $row) {
            if (!isset($row['timestamp']) || !isset($row['value'])) {
                continue;
            }
            $ts = $row['timestamp'];
            $timestamp = is_numeric($ts) ? intval($ts) : strtotime($ts);
            if ($timestamp) {
                $pairs[] = array('timestamp' => $timestamp * 1000, 'value' => floatval($row['value']));
            }
        }
        return $pairs;
    }

    public static function get_transient_key($chart_id)
    {
        return 'chartdoon_data_' . intval($chart_id);
    }

    public static function cache_chart_data($chart_id, $data, $ttl)
    {
        set_transient(self::get_transient_key($chart_id), $data, intval($ttl));
    }

    public static function get_cached_chart_data($chart_id)
    {
        return get_transient(self::get_transient_key($chart_id));
    }
}


