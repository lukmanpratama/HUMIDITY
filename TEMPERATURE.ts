<iframe width="100%" height="350" style="border:none;"
srcdoc="
<!DOCTYPE html>
<html>
<head>
  <meta charset='utf-8'>
  <title>Temperature Chart 24 Jam Rolling</title>
  <script src='https://code.highcharts.com/highcharts.js'></script>
</head>
<body style='margin:0'>
<div id='chart-container' style='height: 350px; width: 100%;'></div>

<script>
var channelID = 2913917;
var readAPIKey = 'QDO74TZH8LB7BY2J1';
var fieldNumber = 1; // Field Temperature

// Format tanggal Indonesia
function formatDateIndo(dateString) {
    const date = new Date(dateString);
    const pad = num => num.toString().padStart(2, '0');
    return pad(date.getDate())+'-'+pad(date.getMonth()+1)+'-'+date.getFullYear().toString().slice(-2)+' '+pad(date.getHours())+':'+pad(date.getMinutes())+':'+pad(date.getSeconds());
}

// Format jam untuk X axis
function formatTime(dateValue) {
    const date = new Date(dateValue);
    const pad = num => num.toString().padStart(2, '0');
    return pad(date.getHours())+':'+pad(date.getMinutes());
}

// Load data rolling 24 jam
function loadChartData() {
    let now = new Date();
    let oneDayAgo = new Date(now.getTime() - (24 * 60 * 60 * 1000));
    let endISO = now.toISOString();
    let startISO = oneDayAgo.toISOString();

    let url = 'https://api.thingspeak.com/channels/'+channelID+'/fields/'+fieldNumber+'.json?api_key='+readAPIKey+'&start='+startISO+'&end='+endISO+'&timezone=Asia/Jakarta';

    fetch(url)
    .then(response => response.json())
    .then(data => {
        let filteredData = [];

        data.feeds.forEach(feed => {
            let feedDate = new Date(feed.created_at);
            let value = parseFloat(feed['field'+fieldNumber]);
            filteredData.push({
                x: feedDate.getTime(),
                y: isNaN(value) ? null : value
            });
        });

        Highcharts.chart('chart-container', {
            chart: {
                type: 'line',
                backgroundColor: '#00FFFF' // biru aqua
            },
            title: {
                text: 'TEMPERATURE FACTORY 3'
            },
            xAxis: {
                type: 'datetime',
                labels: {
                    formatter: function() { return formatTime(this.value); },
                    rotation: -45
                }
            },
            yAxis: {
                min: 0,
                max: 50,
                tickInterval: 10,
                title: { text: 'Temperature (°C)' },
                plotLines: [{
                    value: 25,
                    color: 'black',
                    dashStyle: 'Dash',
                    width: 2,
                    label: { text: 'Standar ≤25°C', align: 'right', style: { color: 'black', fontWeight: 'bold' } }
                }]
            },
            tooltip: {
                formatter: function() {
                    return '<b>'+formatDateIndo(this.x)+'</b><br/>Temperature: <b>'+(this.y!==null?this.y.toFixed(1):'N/A')+' °C</b>';
                }
            },
            plotOptions: {
                series: {
                    connectNulls: true,
                    marker: { enabled: true, radius: 3 }
                }
            },
           series: [{
                name: 'Temperature',
                data: filteredData,
                zoneAxis: 'y',
                zones: [{
                    value: 25, // sampai 25 biru
                    color: 'blue'
                }, {
                    color: 'red' // di atas 25 merah
                }]
            }]
        });
    });
}

loadChartData();
setInterval(loadChartData, 60*1000);
</script>
</body>
</html>
"></iframe>
