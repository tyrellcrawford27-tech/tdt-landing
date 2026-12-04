// Clearly labelled synthetic drafts only. Never submit, book or send email.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';
import { APPLICATION_SCREENS, EMPTY_APPLICATION, ONLINE_FIT_OPTIONS, applicationAnswers } from '../lib/applicationForm.ts';

const target = new URL(process.env.TDT_APPLY_VERIFY_ORIGIN || 'http://localhost:3000');
if (!['localhost','127.0.0.1','thinkdifferenttraining.com','www.thinkdifferenttraining.com','tdt-landing.vercel.app'].includes(target.hostname)) {
  throw new Error('Choose the existing public application origin explicitly.');
}
const client = createClient('https://eyqlgdlovvipidpdraqb.supabase.co', process.env.SUPABASE_SERVICE_ROLE_KEY, {auth:{persistSession:false}});

for (const [age, online_fit] of [['15', ONLINE_FIT_OPTIONS[0]], ['20', ONLINE_FIT_OPTIONS[1]]]) {
  const key = randomUUID();
  const desired = {
    ...EMPTY_APPLICATION, full_name:'TDT Release QA ' + age, age,
    email:`tdt-v8-qa-${key}@example.invalid`, phone:'416-555-0100', social_link:'@tdt_qa_test',
    goal:'Become a starting player', online_fit,
  };
  const form = {...EMPTY_APPLICATION};
  try {
    for (const [index, question] of APPLICATION_SCREENS.entries()) {
      const fields = question.type === 'group' ? question.subs.map(sub=>sub.field) : [question.field];
      for (const field of fields) form[field] = desired[field];
      const response = await fetch(new URL('/api/apply/save-progress',target), {
        method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({draft_key:key,revision:Date.now()+index,form_version:8,question_key:question.key,completed:true,
          identity:{athlete_name:form.full_name,athlete_email:form.email},answers:applicationAnswers(form)}),
      });
      assert.equal(response.status,200,`Live ${question.key} draft save must succeed.`);
      const {data,error} = await client.from('applications').select('application_state,form_version,total_questions,current_question_key,last_answered_question_key,athlete_email,social_link,goal,online_fit,city,guardian_email,submitted_at').eq('draft_key',key).single();
      assert.equal(error,null,'Read back only this synthetic draft.');
      assert.equal(data.application_state,'draft');
      assert.equal(data.submitted_at,null);
      assert.equal(data.form_version,8);
      assert.equal(data.total_questions,6);
      assert.equal(data.last_answered_question_key,question.key);
      assert.equal(data.current_question_key,(APPLICATION_SCREENS[index+1] ?? question).key);
      if (index >= 2) assert.equal(data.athlete_email,desired.email);
      if (index >= 3) assert.equal(data.social_link,desired.social_link);
      if (index >= 4) assert.equal(data.goal,desired.goal);
      if (index >= 5) assert.equal(data.online_fit,online_fit);
      assert.equal(data.city,null);
      assert.equal(data.guardian_email,null);
    }
    console.log(`PASS: age ${age}, 6 live question saves and readbacks, online_fit "${online_fit}". No submission or email.`);
  } finally {
    const {error} = await client.from('applications').update({deleted_at:new Date().toISOString(),deleted_by:'application-v8-release-qa'}).eq('draft_key',key).eq('application_state','draft');
    if(error) throw new Error('QA draft retirement failed: '+error.code);
    console.log('Synthetic draft retired with recoverable soft delete.');
  }
}
