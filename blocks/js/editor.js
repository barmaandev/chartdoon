(function(blocks, element, components, i18n, apiFetch) {
    'use strict';

    var el = element.createElement;
    var Fragment = element.Fragment;
    var useState = element.useState;
    var useEffect = element.useEffect;
    var __ = i18n.__;

    var InspectorControls = (window.wp.blockEditor || window.wp.editor).InspectorControls;
    var data = window.wp.data;
    var notices = window.wp.data && window.wp.data.dispatch ? window.wp.data.dispatch('core/notices') : null;
    var PanelBody = components.PanelBody;
    var Button = components.Button;
    var TextControl = components.TextControl;
    var SelectControl = components.SelectControl;

    blocks.registerBlockType('chartdoon/chartdoon', {
        title: __('ChartDoon', 'chartdoon'),
        description: __('Dynamic chart with customizable rows and columns', 'chartdoon'),
        icon: 'chart-bar',
        category: 'widgets',
        supports: { inserter: true },
        keywords: ['chartdoon','چارت‌دونگ','چارت دون','chart', 'table', 'data', 'نمودار', 'جدول'],
        attributes: {
            dataset_id: {
                type: 'number',
                default: 0
            },
            rows: {
                type: 'number',
                default: 3
            },
            cols: {
                type: 'number',
                default: 3
            },
            cells: {
                type: 'array',
                default: []
            }
        },

        edit: function(props) {
            var attributes = props.attributes;
            var setAttributes = props.setAttributes;
            var clientId = props.clientId;

            var [datasets, setDatasets] = useState([]);
            var [loading, setLoading] = useState(false);
            var [autoSaving, setAutoSaving] = useState(false);

            // Initialize cells if empty
            useEffect(function() {
                if (attributes.cells.length === 0) {
                    var initialCells = [];
                    for (var r = 0; r < attributes.rows; r++) {
                        var row = [];
                        for (var c = 0; c < attributes.cols; c++) {
                            row.push('');
                        }
                        initialCells.push(row);
                    }
                    setAttributes({ cells: initialCells });
                }
            }, []);

            // Load datasets
            useEffect(function() {
                setLoading(true);
                apiFetch({ path: '/wp/v2/chartdoon_dataset?per_page=100&_fields=id,title' })
                    .then(function(data) {
                        var options = [{ label: __('Select a dataset', 'chartdoon'), value: 0 }];
                        data.forEach(function(dataset) {
                            options.push({
                                label: dataset.title.rendered || 'Untitled',
                                value: dataset.id
                            });
                        });
                        setDatasets(options);
                        setLoading(false);
                    })
                    .catch(function() {
                        setLoading(false);
                    });
            }, []);

            // Auto-create dataset on publish if none selected
            useEffect(function() {
                var prevIsPublishing = false;
                var unsubscribe = data.subscribe(function() {
                    try {
                        var editorSelect = data.select('core/editor');
                        var isPublishing = editorSelect && editorSelect.isPublishingPost && editorSelect.isPublishingPost();
                        var needsDataset = (!attributes.dataset_id || attributes.dataset_id === 0) && attributes.cells && attributes.cells.length > 0;

                        // Trigger only on rising edge of publishing
                        if (!prevIsPublishing && isPublishing && needsDataset && !autoSaving) {
                            setAutoSaving(true);
                            var editorDispatch = data.dispatch('core/editor');
                            editorDispatch && editorDispatch.lockPostSaving && editorDispatch.lockPostSaving('chartdoon-autosave');

                            var randomTitle = __('Dataset', 'chartdoon') + ' ' + Math.random().toString(36).slice(2, 8);
                            apiFetch({
                                path: '/wp/v2/chartdoon_dataset',
                                method: 'POST',
                                data: {
                                    title: randomTitle,
                                    status: 'draft',
                                    meta: { cells: attributes.cells }
                                }
                            }).then(function(response) {
                                if (response && response.id) {
                                    setAttributes({ dataset_id: response.id });
                                    notices && notices.createNotice && notices.createNotice('success', __('Dataset created automatically', 'chartdoon'));
                                } else {
                                    notices && notices.createNotice && notices.createNotice('error', __('Failed to create dataset', 'chartdoon'));
                                }
                            }).catch(function() {
                                notices && notices.createNotice && notices.createNotice('error', __('Failed to create dataset', 'chartdoon'));
                            }).finally(function() {
                                editorDispatch && editorDispatch.unlockPostSaving && editorDispatch.unlockPostSaving('chartdoon-autosave');
                                setAutoSaving(false);
                            });
                        }
                        prevIsPublishing = isPublishing;
                    } catch (e) {}
                });
                return function() { if (unsubscribe) unsubscribe(); };
            }, [attributes.dataset_id, attributes.cells, autoSaving]);

            function addRow() {
                var newCells = attributes.cells.slice();
                var newRow = [];
                for (var c = 0; c < attributes.cols; c++) {
                    newRow.push('');
                }
                newCells.push(newRow);
                setAttributes({ 
                    cells: newCells,
                    rows: attributes.rows + 1
                });
            }

            function addColumn() {
                var newCells = attributes.cells.slice();
                for (var r = 0; r < newCells.length; r++) {
                    newCells[r].push('');
                }
                setAttributes({ 
                    cells: newCells,
                    cols: attributes.cols + 1
                });
            }

            function removeRow() {
                if (attributes.rows <= 1) return;
                var newCells = attributes.cells.slice();
                newCells.pop();
                setAttributes({ 
                    cells: newCells,
                    rows: attributes.rows - 1
                });
            }

            function removeColumn() {
                if (attributes.cols <= 1) return;
                var newCells = attributes.cells.slice();
                for (var r = 0; r < newCells.length; r++) {
                    newCells[r].pop();
                }
                setAttributes({ 
                    cells: newCells,
                    cols: attributes.cols - 1
                });
            }

            function updateCell(rowIndex, colIndex, value) {
                var newCells = attributes.cells.slice();
                newCells[rowIndex][colIndex] = value;
                setAttributes({ cells: newCells });
            }

            function loadDataset(datasetId) {
                if (!datasetId) return;
                setLoading(true);
                apiFetch({ path: '/wp/v2/chartdoon_dataset/' + datasetId })
                    .then(function(dataset) {
                        var cells = dataset.meta.cells || [];
                        setAttributes({
                            dataset_id: datasetId,
                            cells: cells,
                            rows: cells.length,
                            cols: cells.length > 0 ? cells[0].length : 3
                        });
                        setLoading(false);
                    })
                    .catch(function() {
                        setLoading(false);
                    });
            }

            function saveAsDataset() {
                if (!attributes.cells.length) return;
                
                var title = prompt(__('Enter dataset title:', 'chartdoon')) || 'Dataset ' + Date.now();
                var data = {
                    title: title,
                    meta: {
                        cells: attributes.cells
                    }
                };

                setLoading(true);
                apiFetch({
                    path: '/wp/v2/chartdoon_dataset',
                    method: 'POST',
                    data: data
                }).then(function(response) {
                    setAttributes({ dataset_id: response.id });
                    // Reload datasets
                    apiFetch({ path: '/wp/v2/chartdoon_dataset?per_page=100&_fields=id,title' })
                        .then(function(data) {
                            var options = [{ label: __('Select a dataset', 'chartdoon'), value: 0 }];
                            data.forEach(function(dataset) {
                                options.push({
                                    label: dataset.title.rendered || 'Untitled',
                                    value: dataset.id
                                });
                            });
                            setDatasets(options);
                        });
                    setLoading(false);
                }).catch(function() {
                    setLoading(false);
                });
            }

            return el(Fragment, null,
                el(InspectorControls, null,
                    el(PanelBody, { title: __('Chart Settings', 'chartdoon') },
                        el(SelectControl, {
                            label: __('Load Dataset', 'chartdoon'),
                            value: attributes.dataset_id,
                            options: datasets,
                            onChange: loadDataset,
                            disabled: loading
                        }),
                        el(Button, {
                            isPrimary: true,
                            onClick: saveAsDataset,
                            disabled: loading || !attributes.cells.length
                        }, __('Save as Dataset', 'chartdoon')),
                        el('hr'),
                        el('h4', null, __('Grid Controls', 'chartdoon')),
                        el('div', { style: { display: 'flex', gap: '10px', marginBottom: '10px' } },
                            el(Button, {
                                onClick: addRow,
                                disabled: loading
                            }, __('Add Row', 'chartdoon')),
                            el(Button, {
                                onClick: removeRow,
                                disabled: loading || attributes.rows <= 1
                            }, __('Remove Row', 'chartdoon'))
                        ),
                        el('div', { style: { display: 'flex', gap: '10px' } },
                            el(Button, {
                                onClick: addColumn,
                                disabled: loading
                            }, __('Add Column', 'chartdoon')),
                            el(Button, {
                                onClick: removeColumn,
                                disabled: loading || attributes.cols <= 1
                            }, __('Remove Column', 'chartdoon'))
                        )
                    )
                ),
                el('div', { className: 'chartdoon-block-editor' },
                    el('h4', null, __('Chart Data', 'chartdoon')),
                    // Inline grid controls inside the editor canvas (in addition to Inspector)
                    el('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '8px', margin: '6px 0 12px' } },
                        el(Button, { onClick: addRow, disabled: loading }, __('Add Row', 'chartdoon')),
                        el(Button, { onClick: removeRow, disabled: loading || attributes.rows <= 1 }, __('Remove Row', 'chartdoon')),
                        el(Button, { onClick: addColumn, disabled: loading }, __('Add Column', 'chartdoon')),
                        el(Button, { onClick: removeColumn, disabled: loading || attributes.cols <= 1 }, __('Remove Column', 'chartdoon'))
                    ),
                    el('table', { className: 'chartdoon-editor-table' },
                        el('tbody', null,
                            attributes.cells.map(function(row, rowIndex) {
                                return el('tr', { key: rowIndex },
                                    row.map(function(cell, colIndex) {
                                        return el('td', { key: colIndex },
                                            el(TextControl, {
                                                value: cell,
                                                onChange: function(value) {
                                                    updateCell(rowIndex, colIndex, value);
                                                },
                                                placeholder: 'Cell ' + (rowIndex + 1) + ',' + (colIndex + 1)
                                            })
                                        );
                                    })
                                );
                            })
                        )
                    )
                )
            );
        },

        save: function() {
            return null; // Dynamic block
        }
    });

})(
    window.wp.blocks,
    window.wp.element,
    window.wp.components,
    window.wp.i18n,
    window.wp.apiFetch
);
