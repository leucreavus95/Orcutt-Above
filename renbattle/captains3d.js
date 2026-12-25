// The camp captains' moves in battles, in the same form as FOES in foe3d.js. Cataclysm (ward) plays a captain's second move.
// Each line: the first skill's clip, when it lands and when it ends; the same for the second; the bone his blow lands from, and a second place light or breath comes from.
// tops: what else stands on or above his head (a hat, mushrooms), so that his health bar goes over it.
// Their names, sizes and effects are in realm-captains.js.
const cap=(a,at,aEnd,b,bt,bEnd,hand='R_Claw',open='L_Claw',hit=.94,down=2.5,tops)=>({moves:{slash:{clip:a,beat:at,end:aEnd,after:1},bolt:{clip:b,beat:bt,end:bEnd,after:1},ward:{clip:b,beat:bt,end:bEnd,after:1},hit:{end:hit},down:{end:down}},body:'pTrunk',top:'pHead',tops,hand,open});
export const CAPTAINS={
  cap_puddle:cap('belly',.8,1.95,'bucket',.95,2.3,'R_Claw','L_Claw',.94,2.4,['pHead','pHat']),
  cap_mossback:cap('swing',.76,1.7,'spores',1.2,2.2,'R_Claw','L_Claw',.94,2.5,['pHead','pShr','pR_Shr','pL_Shr']),
  cap_briar:cap('mace',.78,1.75,'hide',.95,1.95),
  cap_cinderpaw:cap('claws',.5,1.6,'howl',.9,2.3),
  cap_slagtooth:cap('hook',.72,1.65,'stoke',.95,1.9),
  cap_scorchwing:cap('dive',.8,1.6,'furnace',.9,2.45,'R_Claw','pHead'),
  cap_pinchworth:cap('anchor',.8,1.75,'batten',.66,2.1,'R_Claw','Crown',.84,2.6,['pHead','pHat']),
  cap_tangle:cap('net',.8,1.75,'kelp',.95,2.15),
  cap_ness:cap('tail',.72,1.75,'storm',1,2.2,'pT4'),
  cap_glint:cap('strike',.76,1.7,'bedrock',.9,1.9),
  cap_shrill:cap('staccato',.42,1.6,'crescendo',1.15,2.3,'R_Claw','L_Claw',.94,2.5,['pHead','pHat']),
  cap_vane:cap('blade',.8,1.7,'halo',1,2.2,'pT3'),
  cap_drip:cap('glob',.78,1.6,'spill',.85,2.2,'R_Claw','L_Claw',.94,2.5,['pHead','pHat']),
  cap_nil:cap('notice',.74,1.6,'deadletters',1,2.25),
  cap_hollow:cap('oath',.44,1.65,'wall',.86,2.05),
  cap_longtooth:cap('tusk',.82,1.75,'whitebreath',.95,2.5,'pHead','pHead',.92),
  cap_sleet:cap('clap',.7,1.65,'shell',.88,2),
  cap_howler:cap('hornram',.74,1.7,'blizzard',.9,2.7,'pHead','pHead',.88),
  cap_overdue:cap('stamp',.74,1.65,'closed',.9,1.95),
  cap_bookworm:cap('pageslam',.78,1.7,'speedread',.95,2.5,'pHead','pHead',.94,2.5,['pHead','pFan']),
  cap_sentinel:cap('turnkey',.7,1.7,'lockdown',.84,1.9),
  // the bandit of the roads (realm-caravan.js)
  cap_bandit:cap('twin',.5,1.55,'vanish',.8,2.25),
};
