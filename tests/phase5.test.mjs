import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateGoal } from '../src/features/goals/calculations.ts';
import { buildExerciseProgress } from '../src/features/analytics/progression.ts';
import { parseReportRange, buildReport, createWorkoutCsv } from '../src/features/analytics/reports.ts';

const baseGoal = { id:'goal-1',user_id:'student-1',title:'Bench goal',metric:'max_weight',
  exercise_id:1,baseline_value:20,target_value:50,start_date:'2026-11-01',
  target_date:'2026-11-30',status:'active',created_at:'2026-11-01T00:00:00Z' };
function workout(id, day, weights, exercise=1) {
  return {id,workout_date:day,notes: id==='a'?'=4+5 dangerous note':'PUSH',status:'completed',
    workout_exercises:[{id:`${id}-entry`,position:1,exercise_id:exercise, exercises:{name:'Bench Press'},
      workout_sets:weights.map((weight,index)=>({id:`${id}-${index}`,set_number:index+1,reps:10,weight_kg:weight,is_completed:true}))}]};
}
test('strength goal automatically changes when a workout is edited or deleted',()=>{
  const original = workout('a','2026-11-21',[30,40]);
  const edited = workout('a','2026-11-21',[30,50]);
  assert.equal(calculateGoal(baseGoal,[original],'2026-11-21').current,40);
  assert.equal(calculateGoal(baseGoal,[original],'2026-11-21').percentage,66.67);
  assert.equal(calculateGoal(baseGoal,[edited],'2026-11-21').effectiveStatus,'completed');
  assert.equal(calculateGoal(baseGoal,[],'2026-11-21').current,0);
  assert.equal(calculateGoal(baseGoal,[],'2026-12-01').effectiveStatus,'overdue');
});
test('weekly workout goal resets on Monday and stays recurring',()=>{
  const goal = {...baseGoal,metric:'weekly_workouts',exercise_id:null,baseline_value:0,target_value:2};
  const workouts=[workout('a','2026-11-14',[30]),workout('b','2026-11-16',[30]),workout('c','2026-11-21',[30])];
  assert.equal(calculateGoal(goal,workouts,'2026-11-21').effectiveStatus,'achieved_this_week');
  assert.equal(calculateGoal(goal,workouts,'2026-11-23').current,0);
  assert.equal(calculateGoal(goal,workouts,'2026-11-23').effectiveStatus,'active');
});
test('goal counts only sessions after start date, through today',()=>{
  const goal = {...baseGoal,metric:'workout_count',exercise_id:null,baseline_value:0,target_value:2,start_date:'2026-11-15'};
  assert.equal(calculateGoal(goal,[workout('x','2026-11-14',[30]),workout('b','2026-11-16',[30]),workout('future','2026-12-01',[30])],'2026-11-21').current,1);
});
test('all-time exercise personal records include earlier workouts, but not future-dated ones',()=>{
  const rows=[workout('a','2026-01-10',[50]),workout('b','2026-11-21',[20,30]),workout('future','2026-11-30',[100])];
  const progress=buildExerciseProgress(rows,'2026-11-21');
  assert.equal(progress.length,1);
  assert.equal(progress[0].topWeight,50);
  assert.equal(progress[0].totalVolume,1000);
  assert.equal(progress[0].sessions,2);
});
test('date ranges reject invalid, future, or overlong windows',()=>{
  assert.equal(parseReportRange('2026-02-30','2026-03-01','2026-11-21').error, 'Enter valid start and end dates.');
  assert.ok(parseReportRange('2026-11-22','2026-11-23','2026-11-21').error);
  assert.ok(parseReportRange('2025-01-01','2026-11-21','2026-11-21').error);
  assert.equal(parseReportRange('2026-11-01','2026-11-21','2026-11-21').range.from,'2026-11-01');
});
test('report and CSV only include selected period; CSV escapes formula injection',()=>{
  const rows=[workout('a','2026-11-21',[40,20]),workout('old','2026-10-01',[100])];
  const range={from:'2026-11-01',to:'2026-11-21'};
  const report=buildReport(rows,range);
  assert.equal(report.sessions,1);
  assert.equal(report.volume,600);
  assert.equal(report.completedSets,2);
  const csv=createWorkoutCsv(rows,range);
  assert.ok(csv.includes("'=4+5 dangerous note"));
  assert.ok(!csv.includes('2026-10-01'));
  assert.equal(csv.trim().split('\r\n').length,3);
});
