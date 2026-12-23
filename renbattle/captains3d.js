// The camp captains' moves in battles, in the same form as FOES in foe3d.js. Cataclysm (ward) plays a captain's second move.
// Each line: the first skill's clip, when it lands and when it ends; the same for the second; the bone his blow lands from, and a second place light or breath comes from.
// Their names, sizes and effects are in realm-captains.js.
const cap=(a,at,aEnd,b,bt,bEnd,hand='R_Claw',open='L_Claw',hit=.94,down=2.5)=>({moves:{slash:{clip:a,beat:at,end:aEnd,after:1},bolt:{clip:b,beat:bt,end:bEnd,after:1},ward:{clip:b,beat:bt,end:bEnd,after:1},hit:{end:hit},down:{end:down}},body:'pTrunk',top:'pHead',hand,open});
export const CAPTAINS={
  cap_puddle:cap('belly',0.8,1.95,'bucket',0.95,2.3,'R_Claw','L_Claw',0.94,2.4),
  cap_mossback:cap('swing',0.76,1.7,'spores',1.2,2.2),
  cap_briar:cap('mace',0.78,1.75,'hide',0.95,1.95),
  cap_cinderpaw:cap('claws',0.5,1.6,'howl',0.9,2.3),
  cap_slagtooth:cap('hook',0.72,1.65,'stoke',0.95,1.9),
  cap_scorchwing:cap('dive',0.8,1.6,'furnace',0.9,2.45,'R_Claw','pHead'),
  cap_pinchworth:cap('anchor',0.8,1.75,'batten',0.66,2.1,'R_Claw','Crown',0.84,2.6),
  cap_tangle:cap('net',0.8,1.75,'kelp',0.95,2.15),
  cap_ness:cap('tail',0.72,1.75,'storm',1,2.2,'pT4'),
  cap_glint:cap('strike',0.76,1.7,'bedrock',0.9,1.9),
  cap_shrill:cap('staccato',0.42,1.6,'crescendo',1.15,2.3),
  cap_vane:cap('blade',0.8,1.7,'halo',1,2.2,'pT3'),
  cap_drip:cap('glob',0.78,1.6,'spill',0.85,2.2),
  cap_nil:cap('notice',0.74,1.6,'deadletters',1,2.25),
  cap_hollow:cap('oath',0.44,1.65,'wall',0.86,2.05),
  cap_longtooth:cap('tusk',0.82,1.75,'whitebreath',0.95,2.5,'pHead','pHead',0.92),
  cap_sleet:cap('clap',0.7,1.65,'shell',0.88,2),
  cap_howler:cap('hornram',0.74,1.7,'blizzard',0.9,2.7,'pHead','pHead',0.88),
  cap_overdue:cap('stamp',0.74,1.65,'closed',0.9,1.95),
  cap_bookworm:cap('pageslam',0.78,1.7,'speedread',0.95,2.5,'pHead','pHead'),
  cap_sentinel:cap('turnkey',0.7,1.7,'lockdown',0.84,1.9),
};
