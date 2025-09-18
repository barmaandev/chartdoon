(function ($) {
	function apiFetch(url, method, body) {
		return fetch(url, {
			method: method || 'GET',
			headers: {
				'Content-Type': 'application/json',
				'X-WP-Nonce': chartdoonDatasets.nonce
			},
			body: body ? JSON.stringify(body) : undefined,
		}).then(function (r) { return r.json(); });
	}

	function createEmptyCells(rows, cols) {
		var cells = [];
		for (var r = 0; r < rows; r++) {
			var row = [];
			for (var c = 0; c < cols; c++) {
				row.push('');
			}
			cells.push(row);
		}
		return cells;
	}

	function renderTable($container, cells, onChange) {
		$container.empty();
		var $table = $('<table class="wbdn-table" />');
		cells.forEach(function (row, rIdx) {
			var $tr = $('<tr />');
			row.forEach(function (val, cIdx) {
				var $td = $('<td />');
				var $input = $('<input type="text" class="regular-text" />').val(val);
				$input.on('input', function () {
					cells[rIdx][cIdx] = $(this).val();
					onChange(cells);
				});
				$td.append($input);
				$tr.append($td);
			});
			$table.append($tr);
		});
		$container.append($table);
	}

	$(document).ready(function () {
		var $app = $('#chartdoon-datasets-app');
		if (!$app.length) return;

		var state = {
			postId: null,
			title: '',
			cells: createEmptyCells(3, 3)
		};

		function refreshUI() {
			$app.empty();
			var $row = $('<div class="wbdn-flex" />');
			var $title = $('<input type="text" placeholder="عنوان دیتاست" class="regular-text" />').val(state.title);
			$title.on('input', function () { state.title = $(this).val(); });
			var $loadList = $('<select class="regular-text" />');
			$loadList.append('<option value="">— انتخاب دیتاست —</option>');

			apiFetch(chartdoonDatasets.restUrl + '?per_page=100&_fields=id,title', 'GET').then(function (items) {
				(items || []).forEach(function (p) {
					$loadList.append('<option value="' + p.id + '">' + (p.title && p.title.rendered ? p.title.rendered : 'بدون عنوان') + '</option>');
				});
			});

			$loadList.on('change', function () {
				var id = $(this).val();
				if (!id) return;
				apiFetch(chartdoonDatasets.restUrl + '/' + id + '?_fields=id,title,meta', 'GET').then(function (p) {
					state.postId = p.id;
					state.title = (p.title && p.title.rendered) || '';
					state.cells = (p.meta && p.meta.cells) || createEmptyCells(3, 3);
					refreshUI();
				});
			});

			var $btnAddRow = $('<button type="button" class="button">افزودن سطر</button>');
			$btnAddRow.on('click', function () {
				var cols = state.cells.length ? state.cells[0].length : 1;
				state.cells.push(createEmptyCells(1, cols)[0]);
				renderTable($tableWrap, state.cells, function (cells) { state.cells = cells; });
			});

			var $btnAddCol = $('<button type="button" class="button">افزودن ستون</button>');
			$btnAddCol.on('click', function () {
				var rows = state.cells.length;
				for (var r = 0; r < rows; r++) {
					state.cells[r].push('');
				}
				renderTable($tableWrap, state.cells, function (cells) { state.cells = cells; });
			});

			var $btnSave = $('<button type="button" class="button button-primary">ذخیره</button>');
			$btnSave.on('click', function () {
				var payload = {
					title: state.title || 'Dataset',
					meta: { cells: state.cells }
				};
				if (state.postId) {
					apiFetch(chartdoonDatasets.restUrl + '/' + state.postId, 'POST', payload).then(function () {
						alert('ذخیره شد');
					});
				} else {
					apiFetch(chartdoonDatasets.restUrl, 'POST', payload).then(function (p) {
						state.postId = p.id;
						alert('ایجاد شد');
						refreshUI();
					});
				}
			});

			var $btnDelete = $('<button type="button" class="button button-secondary">حذف</button>');
			$btnDelete.on('click', function () {
				if (!state.postId) { alert('چیزی برای حذف نیست'); return; }
				if (!confirm('از حذف مطمئن هستید؟')) return;
				apiFetch(chartdoonDatasets.restUrl + '/' + state.postId, 'DELETE').then(function () {
					state.postId = null;
					state.title = '';
					state.cells = createEmptyCells(3, 3);
					alert('حذف شد');
					refreshUI();
				});
			});

			var $controls = $('<div class="wbdn-gap" />');
			$controls.append($title, $loadList, $btnAddRow, $btnAddCol, $btnSave, $btnDelete);

			var $tableWrap = $('<div class="wbdn-table-wrap" />');
			renderTable($tableWrap, state.cells, function (cells) { state.cells = cells; });

			$app.append($controls, $tableWrap);
		}

		refreshUI();
	});
})(jQuery);


