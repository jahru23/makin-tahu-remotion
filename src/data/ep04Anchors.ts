// Converted from 4x calibration (ep04_anchors_4x.json) /4 -> 720-base coords for RiggedActorEp04
export type HumanAnchor = {
  readonly group:string;
  readonly folder:'host' | 'actors';
  readonly width:number;
  readonly height:number;
  readonly footY:number;
  readonly headCx:number;
  readonly headCy:number;
  readonly headW:number;
  readonly headH:number;
  readonly headRot:number;
  readonly defaultDoodle:string;
  readonly hasHat:boolean;
};

export const EP04_ANCHORS = {
  "host_07_stop_warning": {
    "group": "host",
    "folder": "host",
    "width": 720.0,
    "height": 960.0,
    "footY": 945.0,
    "headCx": 378.75,
    "headCy": 262.5,
    "headW": 295.0,
    "headH": 305.0,
    "headRot": 0.0,
    "defaultDoodle": "woman_front_01_neutral_glasses",
    "hasHat": false
  },
  "act_hacker_01_sneaky_planting": {
    "group": "hacker",
    "folder": "actors",
    "width": 720.0,
    "height": 960.0,
    "footY": 945.0,
    "headCx": 270.0,
    "headCy": 280.0,
    "headW": 295.0,
    "headH": 310.0,
    "headRot": -10.0,
    "defaultDoodle": "male_3q_left_06_suspicious",
    "hasHat": false
  },
  "act_hacker_02_smug_remote": {
    "group": "hacker",
    "folder": "actors",
    "width": 720.0,
    "height": 960.0,
    "footY": 945.0,
    "headCx": 358.25,
    "headCy": 257.5,
    "headW": 292.5,
    "headH": 297.5,
    "headRot": 0.0,
    "defaultDoodle": "tycoon_front_07_smug",
    "hasHat": false
  },
  "act_researcher_01_presenting": {
    "group": "researcher",
    "folder": "actors",
    "width": 720.0,
    "height": 960.0,
    "footY": 945.0,
    "headCx": 382.5,
    "headCy": 260.0,
    "headW": 280.0,
    "headH": 290.0,
    "headRot": 8.0,
    "defaultDoodle": "woman_3q_right_01_focused",
    "hasHat": false
  },
  "act_researcher_02_warning_finger": {
    "group": "researcher",
    "folder": "actors",
    "width": 720.0,
    "height": 960.0,
    "footY": 945.0,
    "headCx": 374.5,
    "headCy": 272.5,
    "headW": 297.5,
    "headH": 305.0,
    "headRot": 0.0,
    "defaultDoodle": "male_front_02_confused",
    "hasHat": false
  },
  "act_traveler_01_panicked_lowbatt": {
    "group": "traveler",
    "folder": "actors",
    "width": 720.0,
    "height": 960.0,
    "footY": 945.0,
    "headCx": 467.5,
    "headCy": 262.5,
    "headW": 292.5,
    "headH": 300.0,
    "headRot": 8.0,
    "defaultDoodle": "male_3q_right_02_worried",
    "hasHat": false
  },
  "act_traveler_02_relieved_plugging": {
    "group": "traveler",
    "folder": "actors",
    "width": 720.0,
    "height": 960.0,
    "footY": 945.0,
    "headCx": 310.0,
    "headCy": 220.0,
    "headW": 295.0,
    "headH": 280.0,
    "headRot": 2.0,
    "defaultDoodle": "male_profile_right_07_relieved",
    "hasHat": false
  },
  "act_traveler_03_shocked_hacked": {
    "group": "traveler",
    "folder": "actors",
    "width": 720.0,
    "height": 960.0,
    "footY": 945.0,
    "headCx": 358.0,
    "headCy": 267.5,
    "headW": 277.5,
    "headH": 285.0,
    "headRot": 0.0,
    "defaultDoodle": "male_front_04_shocked",
    "hasHat": false
  },
  "act_user_01_confident_dismiss": {
    "group": "user",
    "folder": "actors",
    "width": 720.0,
    "height": 960.0,
    "footY": 945.0,
    "headCx": 345.5,
    "headCy": 252.5,
    "headW": 297.5,
    "headH": 307.5,
    "headRot": 0.0,
    "defaultDoodle": "woman_front_07_happy_glam",
    "hasHat": false
  },
  "act_user_02_stunned_freeze": {
    "group": "user",
    "folder": "actors",
    "width": 720.0,
    "height": 960.0,
    "footY": 945.0,
    "headCx": 359.5,
    "headCy": 252.5,
    "headW": 297.5,
    "headH": 307.5,
    "headRot": 0.0,
    "defaultDoodle": "woman_front_03_surprised",
    "hasHat": false
  },
} as const;

export type Ep04HumanId = keyof typeof EP04_ANCHORS;
