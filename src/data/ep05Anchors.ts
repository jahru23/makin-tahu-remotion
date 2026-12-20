// Converted from 4x calibration (ep05_anchors_4x.json) /4 -> 720-base coords for RiggedActorEp04
// Reconstruction: final spec = v1 + rotasi sheet v3 sesi sebelumnya (host09 0, pengguna02 +5, pemilikbaru01 0, pemilikbaru02 -7) + koreksi pengguna02 cx1390/cy1060/W1420/H1500 dari QA close-up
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

export const EP05_ANCHORS = {
  "host_08_stop_warning": {
    "group": "host",
    "folder": "host",
    "width": 720.0,
    "height": 960.0,
    "footY": 945.0,
    "headCx": 367.5,
    "headCy": 262.5,
    "headW": 287.5,
    "headH": 297.5,
    "headRot": 0.0,
    "defaultDoodle": "woman_front_01_neutral_glasses",
    "hasHat": false
  },
  "host_09_questioning": {
    "group": "host",
    "folder": "host",
    "width": 720.0,
    "height": 960.0,
    "footY": 945.0,
    "headCx": 365.0,
    "headCy": 263.75,
    "headW": 292.5,
    "headH": 302.5,
    "headRot": 0.0,
    "defaultDoodle": "woman_front_03_surprised",
    "hasHat": false
  },
  "host_10_presenting_relaxed": {
    "group": "host",
    "folder": "host",
    "width": 720.0,
    "height": 960.0,
    "footY": 945.0,
    "headCx": 363.75,
    "headCy": 265.0,
    "headW": 287.5,
    "headH": 297.5,
    "headRot": 0.0,
    "defaultDoodle": "woman_front_08_blissful",
    "hasHat": false
  },
  "act_pengguna_01_panic_deadphone": {
    "group": "pengguna",
    "folder": "actors",
    "width": 720.0,
    "height": 960.0,
    "footY": 945.0,
    "headCx": 380.0,
    "headCy": 265.0,
    "headW": 280.0,
    "headH": 287.5,
    "headRot": 8.0,
    "defaultDoodle": "male_3q_right_02_worried",
    "hasHat": false
  },
  "act_pengguna_02_relieved_reactivate": {
    "group": "pengguna",
    "folder": "actors",
    "width": 720.0,
    "height": 960.0,
    "footY": 945.0,
    "headCx": 347.5,
    "headCy": 265.0,
    "headW": 355.0,
    "headH": 375.0,
    "headRot": 5.0,
    "defaultDoodle": "male_3q_right_07_happy",
    "hasHat": false
  },
  "act_pemilikbaru_01_confused_calls": {
    "group": "pemilikbaru",
    "folder": "actors",
    "width": 720.0,
    "height": 960.0,
    "footY": 945.0,
    "headCx": 350.0,
    "headCy": 266.25,
    "headW": 290.0,
    "headH": 297.5,
    "headRot": 0.0,
    "defaultDoodle": "male_front_02_confused",
    "hasHat": false
  },
  "act_pemilikbaru_02_annoyed_spam": {
    "group": "pemilikbaru",
    "folder": "actors",
    "width": 720.0,
    "height": 960.0,
    "footY": 945.0,
    "headCx": 370.0,
    "headCy": 275.0,
    "headW": 280.0,
    "headH": 287.5,
    "headRot": -7.0,
    "defaultDoodle": "male_3q_left_06_suspicious",
    "hasHat": false
  },
  "act_petugas_01_presenting": {
    "group": "petugas",
    "folder": "actors",
    "width": 720.0,
    "height": 960.0,
    "footY": 945.0,
    "headCx": 384.5,
    "headCy": 263.75,
    "headW": 287.5,
    "headH": 297.5,
    "headRot": 0.0,
    "defaultDoodle": "woman_front_07_happy_glam",
    "hasHat": false
  },
} as const;

export type Ep05HumanId = keyof typeof EP05_ANCHORS;
