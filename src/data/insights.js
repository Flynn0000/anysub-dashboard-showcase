/* extracted from the legacy dashboard */
export const ALERT_ACTIONS={
  'Which decaf beans work for pour-over?':'Share the tasting notes and a filter brewing guide.',
  'Day hikers compare pack sizes':'Explain capacity with a realistic packing example.',
  'Customer switching to a competitor':'Review why the customer is considering a competitor and whether support has addressed it.',
  'Buyer considering the Air carry-on':'Share sizing or fit guidance if the buyer has an open question.',
  'Charging heat raised in USB-C discussion':'Check the device and charging setup before responding.',
  'Buyers ask about online ordering and lens clarity':'Share lens options and ordering guidance if relevant.',
  'Thread asking for alternatives to a competitor':'Review the context and share relevant product guidance if it would help.'
};
export const alertExamples={
  'Which decaf beans work for pour-over?':{sub:'r/pourover',excerpt:'I like medium roasts. Does Daybreak make a decaf that works well for pour-over?',why:'The author asks for a specific roast and brewing method.'},
  'Day hikers compare pack sizes':{sub:'r/hiking',excerpt:'I’m considering the Trailbound 20L. Will it fit a jacket, water and lunch?',why:'The buyer wants to confirm capacity before choosing a pack.'},
  'Customer switching to a competitor':{sub:'r/usbchardware',excerpt:'I’m comparing other chargers after having trouble with my current setup.',why:'The sample conversation suggests a possible switch after a product concern. The cause and purchase decision are not confirmed.'},
  'Buyer considering the Air carry-on':{sub:'r/manybaggers',excerpt:'I’m considering the Air carry-on for an upcoming trip. Is it a good fit for carry-on size limits?',why:'The example includes a product under consideration and a specific purchase question.'},
  'Charging heat raised in USB-C discussion':{sub:'r/usbchardware',excerpt:'My charger gets warmer than expected when I use both ports. Is that normal?',why:'A reported charging concern may warrant support guidance; the setup and cause are not established.'},
  'Buyers ask about online ordering and lens clarity':{sub:'r/glasses',excerpt:'I’m ordering glasses online and want to understand the lens options before I choose.',why:'A specific product decision and request for guidance indicate relevance.'}
};
export const briefExamples={
  'Daybreak':{finding:'Home brewers are looking for decaf beans that still taste like a medium roast. They want to know the flavour notes and how the beans work in a filter brewer.',sources:[['Which decaf beans work well in a filter brewer?','The buyer prefers a rounded, medium roast.'],['Choosing beans for an afternoon pour-over','The buyer asks for a low-caffeine option.']]},
  'Trailbound':{finding:'Hikers are weighing pack capacity against comfort on longer day hikes. A fit guide and a simple packing example can help them decide.',sources:[['How big a pack do I need for a day hike?','The shopper wants room for a rain jacket, water and lunch.'],['Finding a lightweight pack that fits','The discussion compares torso fit and strap comfort.']]},
  'LEVEL8 Cases':{finding:'Carry-on buyers ask about airline size limits, cabin fit and the dimensions of bags they are considering. Clear sizing guidance can help buyers evaluate their options.',sources:[['Will this carry-on fit airline size limits?','The sample discussion asks about cabin dimensions before purchase.'],['Choosing a carry-on for an upcoming trip','The example compares fit and size requirements.']]},
  'DDPAI':{finding:'Questions about footage access and reliability suggest an opportunity to share practical troubleshooting guidance.',sources:[['How do I recover footage from my dashcam?','Footage recovery and exporting are the main questions.'],['Dashcam reliability and recording issues','The discussion concerns recording and reliability.']]},
  'INIU shop':{finding:'Charging temperature and USB-C compatibility are recurring questions. Helpful guidance can address device setup before recommending a product.',sources:[['Charger gets warm while using two ports','The example raises a temperature and configuration concern.'],['USB-C charger compatibility for multiple devices','The example asks about charging different devices.']]},
  'Firmoo':{finding:'Online ordering and lens selection are common questions. Clear guidance about fit and prescription options may be useful.',sources:[['How do I choose lens options online?','The example concerns lens selection and clarity.'],['Ordering prescription glasses online for the first time','The example raises ordering and fit questions.']]}
};
export const dailyExamples={
  'INIU shop':{
    short:'Switching risk',rank:1,tag:'Risk',delta:'Escalated',title:'A customer is considering another charger',
    line:'Ask what went wrong. Send a separate report of charging heat to support.',
    change:'One owner is comparing alternatives. Another reports heat while using two ports. We don’t know why the first owner is considering a switch.',
    action:'Send the heat report to support. Ask the other customer what went wrong before suggesting a fix.',
    sources:[['Comparing other chargers','I’m comparing other chargers after having trouble with my current setup.','9h ago'],['Warmth when both ports are in use','My charger gets warmer than expected when I use both ports. Is that normal?','19h ago']],
    reply:'I’m with INIU. Would you mind sharing the charger model and what happened with your setup? Please keep order details private. I can help you find the right support contact.',
    post:'What details help support investigate a charger issue?\n\nI’m with INIU. If you’ve already seen a problem, the model number, connected devices and which ports were in use can help our support team investigate. Please keep personal and order details out of public comments.',
    prior:['Support question','Can this charger handle two devices?','A shopper wants to check compatibility before connecting two devices.','Confirm the exact model and refer to the published port specifications.',1]
  },
  'LEVEL8 Cases':{
    short:'Cabin fit',rank:2,tag:'Buyer question',delta:'New',sub:'r/manybaggers',title:'An Air buyer wants to confirm cabin fit',
    line:'A shopper has narrowed it down to the Air. Ask which airline and fare they booked.',
    change:'Yesterday’s discussion covered general size limits. Today a shopper named the Air and has a trip coming up.',
    action:'Check whether someone has already answered. Compare the bag’s full dimensions, including wheels and handles, with the airline’s published limits.',
    sources:[['Will the Air fit my flight?','I’m considering the Air carry-on for an upcoming trip. Is it a good fit for carry-on size limits?','1h ago']],
    reply:'I’m with LEVEL8. Which airline and fare are you flying, and which Air size are you considering? I’d compare the outside measurements, including wheels and handles, with the allowance on your ticket.',
    post:'Will your carry-on fit? Three things to check before buying\n\nI work with LEVEL8. Check the allowance for your exact fare, compare it with the bag’s outside measurements including wheels and handles, then check the packed weight separately.',
    prior:['Buyer question','Which carry-on fits the airline limit?','Travelers are comparing cabin size rules ahead of a trip.','Ask which airline they booked and check the full exterior measurements.',0]
  },
  'Firmoo':{
    short:'Lens choices',rank:3,tag:'Follow-up',delta:'Updated',title:'A first-time buyer is stuck on lens options',
    line:'Explain which options are included in the order and which cost extra.',
    change:'The question has shifted from how online ordering works to how to compare lens options before checkout.',
    action:'Share the verified ordering guide. Ask which options they are comparing and leave prescription-specific advice to their eye care professional.',
    sources:[['Choosing lenses online','I’m ordering glasses online and want to understand the lens options before I choose.','4h ago']],
    reply:'I’m with Firmoo. Which lens options are you comparing at checkout? I can help explain what’s included in the price and which extras are optional. No need to share your prescription here.',
    post:'What to check before ordering glasses online\n\nI’m with Firmoo. When comparing prices, check which lenses are included, what the optional extras cost and what the return policy covers. What part of checkout would you like explained?',
    prior:['Question','How does a first online order work?','A first-time shopper needs help understanding the ordering process.','Point to the ordering guide and offer help with the step they find confusing.',1]
  },
  'DDPAI':{
    short:'Footage guide',rank:4,tag:'Content idea',delta:'Updated',title:'Drivers want to know if a clip was saved',
    line:'Two drivers need help with recording and recovery. A short walkthrough could answer both.',
    change:'A recording question adds a step before yesterday’s recovery request. Drivers need to check whether the clip exists before trying to export it.',
    action:'Prepare a model-specific guide showing where to check recordings and how to export an existing clip. Avoid promising that missing footage can be recovered.',
    sources:[['Did my dash cam record the clip?','A driver asks how to confirm that a clip was recorded.','6h ago'],['How do I recover footage from my dashcam?','A driver needs help finding and exporting a saved clip.','Yesterday']],
    reply:'I’m with DDPAI. Which model do you have, and can you see the clip in the recording list? That helps narrow down whether the issue is finding the file or exporting it.',
    post:'Did my dash cam save the clip?\n\nI’m with DDPAI. Start by identifying the camera model and the approximate time of the drive. Check the recording list and any separate event folder described in the manual. If the clip is listed, use the model’s export instructions to save a copy.',
    prior:['Support question','A driver needs help recovering a clip','A driver is trying to find and export saved footage.','Ask for the camera model and point to its export guide.',0]
  },
  Daybreak:{short:'Decaf choice',rank:1,tag:'Buyer question',delta:'New',title:'A brewer asks about Daybreak decaf',line:'Share the roast profile and a verified pour-over recipe.',change:'A new question names Daybreak and specifies both the brew method and the preferred roast.',action:'Check the roast notes and share a filter recipe for the exact coffee.',sources:[['Choosing a decaf for pour-over','I like medium roasts. Does Daybreak make a decaf that works well for pour-over?','35m ago']],reply:'I’m with Daybreak. What kind of filter brewer do you use? I can help compare the tasting notes and find a starting recipe.',post:'Choosing decaf for pour-over\n\nI’m with Daybreak. Which details help you choose a bag, roast level, tasting notes or a brew recipe?'},
  Trailbound:{short:'Pack capacity',rank:2,tag:'Follow-up',delta:'Updated',title:'Will lunch and a jacket fit in the 20L?',line:'Show a real packing example for the 20L instead of quoting capacity alone.',change:'Today a hiker supplied an exact pack size and a list of items.',action:'Verify the fit with the product team and share a packing example.',sources:[['Choosing the 20L daypack','I’m considering the Trailbound 20L. Will it fit a jacket, water and lunch?','3h ago']],reply:'I’m with Trailbound. How large is the water bottle, and is the jacket insulated? That will help us check the fit with a comparable load.',post:'What do you carry on a day hike?\n\nI’m with Trailbound. We’re putting together a packing example for the 20L. What size jacket and water bottle would make a useful test?',prior:['Buyer question','What fits in a daypack?','A hiker asks about capacity for a day trip.','Prepare a short packing list.',0]}
};
