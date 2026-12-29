// Fictional demonstration. Everything here is made up, is shown only on the example page,
// and is never saved to the shared atlas or counted in Results.
export const DEMO={
 fictional:true as const,
 q:'How should downtown handle parking?',
 place:'A made-up town centre',
 roles:['Resident','Business owner','City official','Future tenant'],
 options:[
  {id:'demo-a',l:'Free overnight street parking for residents',s:'Free overnight parking',h:'People who live downtown and work late',c:'Less income for the parking fund'},
  {id:'demo-b',l:'Paid meters until 10 pm, first 30 minutes free',s:'Paid meters',h:'Shops that need spaces to turn over',c:'Residents coming home in the evening'},
  {id:'demo-c',l:'Build a new 300-space garage',s:'New garage',h:'Future tenants and long-stay visitors',c:'The city takes on new debt'},
 ],
 people:[
  {id:'demo-p1',who:'Person 1',role:'Resident',order:['demo-a','demo-b','demo-c'],why:'I work late and can’t pay to park outside my own home.'},
  {id:'demo-p2',who:'Person 2',role:'Resident',order:['demo-a','demo-c','demo-b'],why:'Meters push visitors onto our street.'},
  {id:'demo-p3',who:'Person 3',role:'Business owner',order:['demo-b','demo-c','demo-a'],why:'Customers need a space near the door that turns over.'},
  {id:'demo-p4',who:'Person 4',role:'City official',order:['demo-b','demo-a','demo-c'],why:'The parking fund has to cover upkeep without new debt.'},
  {id:'demo-p5',who:'Person 5',role:'Future tenant',order:['demo-c','demo-b','demo-a'],why:'New homes need somewhere to park or the project stalls.'},
 ],
 // How the four other people answer, by which option leads. No answer is written for Person 5: that chair is the visitor's.
 answers:{
  'demo-a':{
   'demo-p1':{v:'yes',note:''},'demo-p2':{v:'yes',note:''},
   'demo-p3':{v:'no',note:'Only if spaces near shops still turn over during the day.'},
   'demo-p4':{v:'but',note:'If the parking fund still covers upkeep.'},
  },
  'demo-b':{
   'demo-p1':{v:'no',note:'Only if residents can park free overnight.'},
   'demo-p2':{v:'but',note:'If meters stop at 6 pm on residential blocks.'},
   'demo-p3':{v:'yes',note:''},'demo-p4':{v:'yes',note:''},
  },
 } as Record<string,Record<string,{v:'yes'|'but'|'no';note:string}>>,
 common:{
  shared:[{text:'People want a space to be there when they need it: after a late shift, or near a shop door.',basis:'said',roles:['Resident','Business owner']},{text:'Nobody here seems to object to daytime visitors paying.',basis:'reading',roles:['Resident','Business owner','City official']}],
  conflicts:[{text:'Who pays in the evening: residents coming home, or the parking fund.',basis:'said',roles:['Resident','City official']}],
  missing:[{text:'How full the streets are after 10 pm. Nobody gave a count.',basis:'reading',roles:[]}],
  misunderstandings:[{text:'“Overnight” may mean different hours to residents and to the city.',basis:'reading',roles:['Resident','City official']}],
 },
 morphs:[
  {kind:'minimum',title:'Meters until 10 pm, free overnight permits for residents',description:'Keep the meters and the free first 30 minutes. Residents of downtown blocks get a free permit that covers 6 pm to 8 am on their own block.',from:['demo-b','demo-a'],needs:['A space after a late shift','Spaces that turn over near shops'],objections:['The future tenant’s need for long-stay parking is not addressed'],tradeoffs:['Less evening meter income, borne by the parking fund'],assumptions:['How many permits would be needed','Whether evening income matters to the fund']},
  {kind:'integrated',title:'Daytime meters pay for evening use of existing lots',description:'Meters run until 6 pm. Meter income rents existing office and bank lots in the evening for residents and new tenants.',from:['demo-a','demo-b','demo-c'],needs:['Evening parking for residents','Customer turnover by day','Parking for new homes without new debt'],objections:['Shops open late lose turnover after 6 pm'],tradeoffs:['Lot owners carry wear and liability','Evening shoppers may find fewer free spaces'],assumptions:['Lot owners are willing','The lots are within walking distance']},
  {kind:'creative',title:'One-year shared-space pilot with a public count',description:'No new rules yet. For one year the town counts spaces each evening, opens two private lots at night, and publishes the numbers before choosing.',from:[],needs:['Decide on evidence everyone can see'],objections:['Nobody gets certainty this year'],tradeoffs:['The town pays for the count','The housing project waits for an answer'],assumptions:['A year’s delay is acceptable to the developer','Two lots are enough to learn from']},
 ],
};
