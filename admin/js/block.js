(function(wp){
  const { __ } = wp.i18n;
  const { registerBlockType } = wp.blocks;
  const { PanelBody, TextControl, RangeControl, ToggleControl } = wp.components;
  const { InspectorControls } = wp.blockEditor || wp.editor;

  registerBlockType('chartdoon/chart', {
    title: __('ChartDoon', 'wp-dynamic-charts'),
    icon: 'chart-line',
    category: 'widgets',
    attributes: {
      id: { type: 'number', default: 0 },
      height: { type: 'number', default: 300 },
      range: { type: 'string', default: '' },
      color: { type: 'string', default: '#3b82f6' },
      linewidth: { type: 'number', default: 2 },
      fillopacity: { type: 'number', default: 0.2 },
      timezone: { type: 'string', default: 'UTC' },
      showyaxis: { type: 'boolean', default: true },
      currency: { type: 'string', default: '' }
    },
    edit: (props) => {
      const { attributes, setAttributes } = props;
      return (
        wp.element.createElement('div', { className: 'chartdoon-block-editor' },
          wp.element.createElement(InspectorControls, {},
            wp.element.createElement(PanelBody, { title: __('Settings', 'wp-dynamic-charts') },
              wp.element.createElement(TextControl, {
                label: __('Chart ID', 'wp-dynamic-charts'),
                value: attributes.id,
                onChange: (v)=> setAttributes({ id: parseInt(v || '0', 10) || 0 })
              }),
              wp.element.createElement(RangeControl, {
                label: __('Height', 'wp-dynamic-charts'),
                min: 180,
                max: 800,
                value: attributes.height,
                onChange: (v)=> setAttributes({ height: v })
              }),
              wp.element.createElement(TextControl, {
                label: __('Color', 'wp-dynamic-charts'),
                value: attributes.color,
                onChange: (v)=> setAttributes({ color: v })
              }),
              wp.element.createElement(RangeControl, {
                label: __('Line width', 'wp-dynamic-charts'),
                min: 1,
                max: 8,
                value: attributes.linewidth,
                onChange: (v)=> setAttributes({ linewidth: v })
              }),
              wp.element.createElement(RangeControl, {
                label: __('Fill opacity', 'wp-dynamic-charts'),
                min: 0,
                max: 1,
                step: 0.05,
                value: attributes.fillopacity,
                onChange: (v)=> setAttributes({ fillopacity: v })
              }),
              wp.element.createElement(TextControl, {
                label: __('Timezone', 'wp-dynamic-charts'),
                value: attributes.timezone,
                onChange: (v)=> setAttributes({ timezone: v })
              }),
              wp.element.createElement(ToggleControl, {
                label: __('Show Y axis', 'wp-dynamic-charts'),
                checked: attributes.showyaxis,
                onChange: (v)=> setAttributes({ showyaxis: v })
              }),
              wp.element.createElement(TextControl, {
                label: __('Currency (e.g. USD)', 'wp-dynamic-charts'),
                value: attributes.currency,
                onChange: (v)=> setAttributes({ currency: v })
              })
            )
          ),
          wp.element.createElement('div', { style: { padding: '12px', border: '1px dashed #ccc' } },
            __('Chart preview will render on the site. Chart ID: ', 'wp-dynamic-charts') + attributes.id
          )
        )
      );
    },
    save: () => null
  });
})(window.wp);


