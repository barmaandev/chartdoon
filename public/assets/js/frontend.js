/**
 * ChartDoon Frontend JavaScript
 */
(function(){
  function init(container){
    const canvas = container.querySelector('canvas');
    const cfgEl = container.nextElementSibling && container.nextElementSibling.classList.contains('chartdoon-config') ? container.nextElementSibling : null;
    if(!canvas || !cfgEl){ return; }
    let cfg = {};
    try { cfg = JSON.parse(cfgEl.textContent || '{}'); } catch(e) { cfg = {}; }
    if(!cfg || !cfg.rest){ return; }

    const ctx = canvas.getContext('2d');
    fetch(cfg.rest.url, { headers: { 'X-WP-Nonce': cfg.rest.nonce }})
      .then(r => r.json())
      .then(payload => {
        const points = (payload && payload.data) ? payload.data : [];
        const labels = points.map(p => new Date(p.timestamp));
        const values = points.map(p => p.value);

        const gradient = ctx.createLinearGradient(0,0,0,canvas.height);
        const color = cfg.styles && cfg.styles.color ? cfg.styles.color : '#3b82f6';
        const fillOpacity = cfg.styles && cfg.styles.fillOpacity != null ? cfg.styles.fillOpacity : 0.2;
        gradient.addColorStop(0, hexToRgba(color, fillOpacity));
        gradient.addColorStop(1, hexToRgba(color, 0));

        const data = {
          labels,
          datasets: [{
            data: values,
            borderColor: color,
            backgroundColor: gradient,
            fill: true,
            borderWidth: (cfg.styles && cfg.styles.lineWidth) || 2,
            pointRadius: 0,
            pointHoverRadius: 3,
            tension: 0.3,
          }]
        };

        const fmtCurrency = (v) => {
          if (!cfg.styles || !cfg.styles.currency) return v;
          try { return new Intl.NumberFormat(undefined, { style: 'currency', currency: cfg.styles.currency }).format(v); } catch(e) { return v; }
        };

        const chart = new Chart(ctx, {
          type: 'line',
          data,
          options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
              x: {
                type: 'time',
                time: { tooltipFormat: 'yyyy-MM-dd HH:mm' },
                grid: { display: false },
              },
              y: {
                position: 'right',
                ticks: { callback: (v) => fmtCurrency(v) },
                grid: { color: 'rgba(0,0,0,0.05)' },
              },
            },
            plugins: {
              legend: { display: false },
              tooltip: { enabled: true, callbacks: { label: (ctx) => fmtCurrency(ctx.parsed.y) } },
              zoom: {
                zoom: { wheel: { enabled: true }, pinch: { enabled: true }, mode: 'x' },
                pan: { enabled: true, mode: 'x' }
              }
            },
            interaction: { intersect: false, mode: 'index' },
          }
        });

        // expose for debug
        container._chart = chart;
      })
      .catch(()=>{});
  }

  function hexToRgba(hex, alpha){
    const c = hex.replace('#','');
    const bigint = parseInt(c.length === 3 ? c.split('').map(ch=>ch+ch).join('') : c, 16);
    const r = (bigint >> 16) & 255;
    const g = (bigint >> 8) & 255;
    const b = bigint & 255;
    return 'rgba(' + r + ',' + g + ',' + b + ',' + alpha + ')';
  }

  function ready(){
    document.querySelectorAll('.chartdoon-wrap').forEach(init);
  }
  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', ready);
  } else { ready(); }
})();


