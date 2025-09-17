(function($){
  $(document).on('submit', '#chartdoon-upload-form', function(e){
    e.preventDefault();
    var fd = new FormData(this);
    var chartId = window.ChartDoonCurrentChartId || 0;
    if(!chartId){ return; }
    var root = (window.ChartDoonAdmin && ChartDoonAdmin.rest && ChartDoonAdmin.rest.root) || (window.wpApiSettings && window.wpApiSettings.root) || '/wp-json/';
    $.ajax({
      url: root.replace(/\/$/, '') + '/chartdoon/v1/charts/' + chartId + '/upload',
      method: 'POST',
      processData: false,
      contentType: false,
      headers: { 'X-WP-Nonce': (window.ChartDoonAdmin && ChartDoonAdmin.nonce) || '' },
      data: fd
    }).done(function(){
      alert((window.ChartDoonAdmin && ChartDoonAdmin.i18n && ChartDoonAdmin.i18n.uploadSuccess) || 'Uploaded');
      // reload to refresh preview
      window.location.reload();
    }).fail(function(){
      alert((window.ChartDoonAdmin && ChartDoonAdmin.i18n && ChartDoonAdmin.i18n.uploadFailed) || 'Failed');
    });
  });
})(jQuery);

/**
 * ChartDoon Admin JavaScript
 */
