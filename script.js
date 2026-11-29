const $ = (id) => document.getElementById(id);
const todayKey = new Date().toLocaleDateString('en-CA');
let data = JSON.parse(localStorage.getItem('waterminder-data') || '{}');
if (data.date !== todayKey) data = {date: todayKey, consumed: 0, goal: data.goal || 2000, logs: []};
let selectedAmount = 150;
let reminderTimer = null;

$('today').textContent = new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'});
document.querySelectorAll('.amount').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.amount').forEach(b => b.classList.remove('active'));
    button.classList.add('active');
    selectedAmount = Number(button.dataset.amount);
  });
});

function save(){ localStorage.setItem('waterminder-data', JSON.stringify(data)); render(); }
function render(){
  const percent = Math.min(100, Math.round(data.consumed / data.goal * 100));
  $('consumed').textContent = data.consumed.toLocaleString();
  $('goalLabel').textContent = data.goal.toLocaleString();
  $('percent').textContent = percent + '%';
  $('remaining').textContent = data.consumed >= data.goal ? 'Daily goal reached — well done!' : (data.goal-data.consumed).toLocaleString() + ' ml to go';
  $('progressRing').style.background = `conic-gradient(#269bd5 ${percent*3.6}deg, #eaf1f5 0deg)`;
  $('progressBar').style.width = percent + '%';
  $('history').innerHTML = data.logs.length ? data.logs.slice().reverse().map(log =>
    `<div class="history-row"><span>💧 ${log.time}</span><b>+${log.amount} ml</b></div>`).join('') :
    '<p class="empty">No drinks logged yet. Add your first glass!</p>';
}
$('addWater').addEventListener('click', () => {
  data.consumed += selectedAmount;
  data.logs.push({amount:selectedAmount,time:new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})});
  $('status').textContent = `Added ${selectedAmount} ml. Nice work!`;
  save();
});
$('editGoal').addEventListener('click', () => {
  $('goalInput').value = data.goal;
  $('goalDialog').showModal();
});
$('goalForm').addEventListener('submit', (event) => {
  if (event.submitter && event.submitter.id === 'saveGoal') {
    const value = Number($('goalInput').value);
    if (value >= 250 && value <= 6000) { data.goal = value; save(); }
  }
});
$('resetDay').addEventListener('click', () => {
  if(confirm("Clear today's water log?")) { data.consumed=0; data.logs=[]; $('status').textContent='Today’s log has been reset.'; save(); }
});
$('reminderToggle').addEventListener('change', async (event) => {
  if(event.target.checked){
    if(!('Notification' in window)){ event.target.checked=false; $('reminderStatus').textContent='This browser does not support notifications.'; return; }
    const permission = await Notification.requestPermission();
    if(permission !== 'granted'){ event.target.checked=false; $('reminderStatus').textContent='Notification permission was not granted.'; return; }
    reminderTimer = setInterval(() => new Notification('WaterMinder 💧',{body:'A gentle reminder to take a water break.'}), 60*60*1000);
    $('reminderStatus').textContent='Hourly reminders are on while this page stays open.';
  } else {
    clearInterval(reminderTimer); reminderTimer=null; $('reminderStatus').textContent='Reminders are off.';
  }
});
render();
