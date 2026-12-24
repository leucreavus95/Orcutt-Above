/* A short made-up lesson that shows how the player works: lesson.html#sample. It has no recording, so the browser reads it.
   Real lessons are never in this repository. */
const LESSON_SAMPLE={id:'sample',title:'Percent of a number',grade:7,lesson:{format:1,id:'sample',grade:7,title:'Percent of a number',target:'I can find a percent of a number.',
  steps:[{id:'one',title:'What percent means',who:'I DO',page:[
      {id:'t',type:'text',text:'Percent means out of [[100]]. So 25% is {25/100}, or [[0.25]].'},
      {id:'w',type:'work',title:'25% of 80 stickers',lines:['0.25 × 80 = 20']},
      {id:'q',type:'ask',kind:'number',q:'What is 50% of 80?',answer:40,check:'0.5*80',hint:'50% is half.',explain:'Half of 80 is 40.'}],
    cues:['This is a sample lesson. Percent means out of {t.1} one hundred.','So twenty five percent is {t.2} twenty five hundredths.','To find it, multiply. {w.1} Twenty five hundredths times eighty is twenty. {circle w.1}',{ask:'q'},'Half of eighty is forty. That is how every lesson works.']}],
  practice:[{id:'p1',type:'number',q:'What is 10% of 60?',answer:6,check:'0.1*60',hint:'Move the decimal point one place.',explain:'0.10 × 60 = 6'}],
  quiz:[{id:'z1',type:'number',q:'What is 20% of 50?',answer:10,check:'0.2*50',explain:'0.20 × 50 = 10'}]}};
if(typeof module!=='undefined')module.exports=LESSON_SAMPLE;
