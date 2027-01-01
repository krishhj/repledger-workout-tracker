// Reference programme supplied for the Training plan section.
const trainingDays=[
  {
    day:'Monday', title:'Push A', focus:'Chest focus',
    muscles:'Chest, front shoulders, side shoulders, triceps',
    exercises:[
      ['Barbell bench press',3,'8–12'],
      ['Incline dumbbell press',3,'8–12'],
      ['Pec deck fly',2,'12–15'],
      ['Dumbbell shoulder press',3,'8–12'],
      ['Dumbbell lateral raises',3,'12–15'],
      ['Rope triceps pushdown',3,'10–15']
    ],cardio:'15–20 minutes incline treadmill walking.'
  },
  {
    day:'Tuesday', title:'Pull A', focus:'Back width',
    muscles:'Back, rear shoulders, biceps',
    exercises:[
      ['Lat pulldown',3,'8–12'],
      ['Seated cable row',3,'10–12'],
      ['Single-arm dumbbell row',2,'10–12'],
      ['Face pulls',3,'12–15'],
      ['EZ-bar biceps curls',3,'10–12'],
      ['Hammer curls',2,'10–12']
    ],cardio:'15–20 minutes incline treadmill walking.',
    note:'Face pulls target the rear deltoids and upper back. They belong on Pull Day.'
  },
  {
    day:'Wednesday', title:'Legs A + Abs', focus:'Leg strength',
    muscles:'Quads, hamstrings, glutes, calves, abs',
    exercises:[
      ['Goblet squat',3,'10–12'],
      ['Leg press',3,'10–12'],
      ['Romanian deadlift',3,'8–12'],
      ['Seated leg curl',2,'12–15'],
      ['Standing calf raises',3,'15–20'],
      ['Cable crunches',3,'12–15'],
      ['Plank',2,'30–45 sec']
    ],cardio:'10 minutes easy walking.'
  },
  {
    day:'Thursday', title:'Push B', focus:'Shoulder focus',
    muscles:'Chest, shoulders, triceps',
    exercises:[
      ['Incline dumbbell press',3,'8–12'],
      ['Machine chest press',3,'10–12'],
      ['Machine shoulder press',2,'8–12'],
      ['Cable lateral raises',3,'12–15'],
      ['Cable chest fly',2,'12–15'],
      ['Overhead cable triceps extension',3,'10–15']
    ],cardio:'15–20 minutes incline treadmill walking.'
  },
  {
    day:'Friday', title:'Pull B', focus:'Back thickness',
    muscles:'Back, rear shoulders, biceps',
    exercises:[
      ['Assisted pull-ups',3,'8–12'],
      ['Chest-supported row',3,'8–12'],
      ['Close-grip lat pulldown',2,'10–12'],
      ['Reverse pec deck',3,'12–15'],
      ['Incline dumbbell curls',3,'10–12'],
      ['Preacher curls',2,'10–12']
    ],cardio:'15–20 minutes incline treadmill walking.'
  },
  {
    day:'Saturday', title:'Legs B + Abs', focus:'Leg development',
    muscles:'Quads, hamstrings, glutes, calves, abs',
    exercises:[
      ['Hack squat or leg press',3,'10–12'],
      ['Bulgarian split squats',2,'8–10 each leg'],
      ['Hip thrusts',3,'10–12'],
      ['Leg extensions',2,'12–15'],
      ['Leg curls',2,'12–15'],
      ['Calf raises',3,'15–20'],
      ['Hanging knee raises',3,'10–15'],
      ['Side plank',2,'30 sec each side']
    ],cardio:'10 minutes easy walking.'
  },
  {
    day:'Sunday', title:'Rest', focus:'Recovery', muscles:'Recovery and light walking',
    exercises:[],recovery:['No heavy gym training.','Light walking.','Stretching.','Proper nutrition.','7–9 hours of sleep.']
  }
];
let planDay=(new Date().getDay()+6)%7;
function planDayContent(index){
  const day=trainingDays[index];
  return '<div class="plan-day-head"><div><span class="plan-focus">'+escapeHTML(day.focus)+'</span><h2>'+escapeHTML(day.day)+' · '+escapeHTML(day.title)+'</h2><p>'+escapeHTML(day.muscles)+'</p></div></div>'+
    (day.exercises.length?
      '<div class="plan-table-wrap"><table class="plan-table"><thead><tr><th scope="col">Exercise</th><th scope="col">Sets</th><th scope="col">Reps / time</th></tr></thead><tbody>'+
      day.exercises.map(([name,sets,reps])=>'<tr><th scope="row">'+escapeHTML(name)+'</th><td>'+sets+'</td><td>'+escapeHTML(reps)+'</td></tr>').join('')+'</tbody></table></div>'+
      (day.note?'<p class="plan-note">'+escapeHTML(day.note)+'</p>':'')+
      '<div class="plan-cardio"><strong>Cardio</strong><p>'+escapeHTML(day.cardio)+'</p></div>'
      :'<ul class="plan-bullets">'+day.recovery.map(item=>'<li>'+escapeHTML(item)+'</li>').join('')+'</ul>');
}
function planSection(){
  return '<section class="plan-section"><div class="plan-intro"><span class="eyebrow">Push · Pull · Legs</span><h2>Weekly programme</h2><p>Six training days and one recovery day. Each major muscle group is trained twice weekly.</p></div>'+
    '<p class="plan-starter"><strong>First 2 weeks</strong> · Do two working sets per exercise and build up gradually.</p>'+
    '<div class="plan-days" role="group" aria-label="Choose a training day">'+trainingDays.map((d,i)=>
      '<button type="button" data-plan-day="'+i+'" class="'+(i===planDay?'selected':'')+'" aria-label="'+d.day+', '+d.title+'" aria-pressed="'+(i===planDay)+'"><span>'+d.day.slice(0,3)+'</span><small>'+d.title.replace(' + Abs','')+'</small></button>').join('')+'</div>'+
    '<article class="plan-day-card" id="plan-day-content">'+planDayContent(planDay)+'</article>'+
    '<section class="plan-notes"><div class="section-head"><h2>Programme notes</h2></div>'+
    '<details class="plan-detail" open><summary>Goals &amp; progression</summary><div><p>Build a lean, muscular, athletic physique. Reduce overall body fat, including around the belly and love handles, while developing the chest, wider shoulders, a V-shaped back, muscular arms, proportionate legs and stronger abdominal muscles.</p><p>Follow the programme for 8–12 weeks. Record weights and repetitions, and track waist measurements every two weeks. Aim to get stronger while your waist gradually gets smaller.</p></div></details>'+
    '<details class="plan-detail"><summary>Gym rules</summary><div><ul class="plan-bullets">'+
    ['Warm up for 5–10 minutes.','Start with manageable weights and maintain proper technique.','Keep 1–3 repetitions in reserve.','Rest 2–3 minutes on compound lifts and 60–90 seconds on isolation exercises.','Increase weights gradually when you can complete all prescribed reps comfortably.','For the first two weeks, do two working sets per exercise and build up gradually.'].map(t=>'<li>'+t+'</li>').join('')+
    '</ul></div></details>'+
    '<details class="plan-detail"><summary>Cardio routine</summary><div><p>Incline treadmill walking</p><dl class="plan-facts"><dt>Speed</dt><dd>4–5 km/h</dd><dt>Incline</dt><dd>4–8%</dd><dt>Duration</dt><dd>15–20 minutes</dd><dt>Frequency</dt><dd>4 days weekly</dd></dl><p>Gradually increase walking volume toward 8,000–10,000 daily steps.</p></div></details>'+
    '<details class="plan-detail"><summary>Shoulder development</summary><div><dl class="plan-facts"><dt>Front deltoid</dt><dd>Shoulder press · Push</dd><dt>Side deltoid</dt><dd>Lateral raises · Push</dd><dt>Rear deltoid</dt><dd>Face pulls · Pull</dd><dt>Rear deltoid</dt><dd>Reverse pec deck · Pull</dd></dl><p>These movements support rounded shoulders and a broader-looking upper body.</p></div></details>'+
    '<details class="plan-detail"><summary>Fitness targets</summary><div><dl class="plan-facts"><dt>Calories</dt><dd>2,300 kcal/day starting estimate</dd><dt>Protein</dt><dd>150–160 g/day · vegetarian sources</dd><dt>Steps</dt><dd>8,000–10,000 daily</dd><dt>Sleep</dt><dd>7–9 hours nightly</dd></dl></div></details>'+
    '<details class="plan-detail health-note"><summary>Health precaution</summary><div><p>If pallor is a concern, discuss a CBC, ferritin and vitamin B12 assessment with your doctor before progressing to intensive six-day training. Stop training and get checked if you experience dizziness or unusual fatigue.</p></div></details>'+
    '</section></section>';
}
function updatePlanDay(index){
  if(!Number.isInteger(index)||index<0||index>=trainingDays.length)return;
  planDay=index;
  document.querySelectorAll('[data-plan-day]').forEach(button=>{
    const selected=Number(button.dataset.planDay)===index;
    button.classList.toggle('selected',selected);button.setAttribute('aria-pressed',String(selected));
  });
  document.getElementById('plan-day-content').innerHTML=planDayContent(index);
}
