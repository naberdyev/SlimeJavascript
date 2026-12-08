/*
 * NeonSkin.js — Optional Neon Synthwave 3-Level Skin for Slime Volleyball.
 * Pure visual layer: renders exact game coordinates and hitboxes without touching physics or AI.
 */
(function(global) {
  'use strict';

  var LOGICAL_W = 750;
  var LOGICAL_H = 375;
  var MAX_WEBGL_DPR = 2;
  var COURT_Y = 300; // 4 * 375 / 5
  var HORIZON_UV_Y = 1.0 - COURT_Y / LOGICAL_H; // 0.20 in bottom-up WebGL UVs
  var TWO_PI = Math.PI * 2;
  var DEG = Math.PI / 180;
  var CLOUD_LAYER_H = 230;
  var SCORE_LAYER_H = 60;
  var WIN_POINTS = 7;

  // Exact Classic pixel geometry parity:
  // viewWidth = 750 (1000 * 0.75), viewHeight = 375 (1000 * 0.375)
  var SLIME_R = 37.5;     // 100 * 0.375
  var SLIME_PAD = 22;
  var BALL_R = 11.375;    // 25 * 0.375 + 2
  var BALL_PAD = 18;
  var NET_W = 4;
  var NET_H = 37.5;       // COURT_Y (300) - 7 * viewHeight / 10 (262.5)
  var NET_PAD = 18;

  var LEVEL_MAP = {
    sky: 'neonCity',
    cave: 'cyberCave',
    sunset: 'synthSunset'
  };

  var PALETTES = {
    neonCity: {
      sceneType: 'city',
      skyStops: [
        [0.00, '#060524'],
        [0.36, '#0b0736'],
        [0.58, '#17084a'],
        [0.77, '#3a0b5b'],
        [0.91, '#751153'],
        [1.00, '#9f1c54']
      ],
      horizonGlow: ['rgba(236, 48, 118, 0.44)', 'rgba(155, 22, 92, 0.16)', 'rgba(155, 22, 92, 0)'],
      skylineFar: '#190c42',
      skylineMid: '#110733',
      skylineNear: '#090420',
      windowRgb: '175, 138, 248',
      floorStops: [[0, '#220b56'], [0.46, '#120636'], [1, '#08031c']],
      rippleLineRgb: '185, 135, 255',
      horizonCore: '#fff6ff',
      horizonGlowColor: '#e288ff',
      horizonOuterGlow: 'rgba(226, 136, 255, 0.34)',
      netPostColor: '#ffffff',
      netPostGlow: '#df8cff',
      netReflectRgb: '225, 185, 255',
      ballGlow: '#a92cff',
      ballCoreLight: '#ffffff',
      ballCoreMid: '#efe1ff',
      ballCoreEdge: '#d8baff',
      ballSeam: '#4a108f',
      trailRgb: '190, 95, 255',
      leftSlime: {
        rimTop: '#d4ffff',
        rim: '#3cfaff',
        rimBottom: '#b0ffff',
        glow: '#00f0ff',
        top: '#04a6ba',
        mid: '#01a4b6',
        bottom: '#00aabf',
        reflectRgb: '0, 238, 255',
        reflectCoreRgb: '125, 252, 255',
        scoreFill: '#3afbff',
        scoreRing: '#28e9f5'
      },
      rightSlime: {
        rimTop: '#ffe4f1',
        rim: '#ff66b5',
        rimBottom: '#ffbadc',
        glow: '#ff1b8a',
        top: '#f41f8b',
        mid: '#ea1b85',
        bottom: '#ef1a86',
        reflectRgb: '255, 32, 138',
        reflectCoreRgb: '255, 135, 198',
        scoreFill: '#ff52a8',
        scoreRing: '#f23c94'
      },
      clouds: {
        top: '#110838',
        mid: '#250e54',
        rim: '#ea469c',
        rimGlow: 'rgba(255, 96, 178, 0.55)',
        wisp: 'rgba(54, 16, 86, 0.58)',
        wispRim: 'rgba(232, 68, 148, 0.44)'
      },
      gl: {
        colorL: [0.00, 0.94, 1.00],
        colorR: [1.00, 0.14, 0.56],
        colorB: [0.72, 0.25, 1.00],
        colorNet: [0.92, 0.72, 1.00],
        colorGrid: [0.74, 0.32, 1.00],
        colorHorizon: [0.92, 0.48, 1.00],
        floorTop: [0.16, 0.055, 0.40],
        floorBot: [0.032, 0.012, 0.13],
        starStrength: 1.0,
        floorTexMix: 0.0,
        gridStrength: 1.0,
        sunReflStrength: 0.0
      }
    },
    cyberCave: {
      sceneType: 'cave',
      skyStops: [
        [0.00, '#040e1c'],
        [0.38, '#071c32'],
        [0.62, '#0b2d49'],
        [0.82, '#1d3262'],
        [0.94, '#43256d'],
        [1.00, '#622876']
      ],
      horizonGlow: ['rgba(0, 210, 240, 0.28)', 'rgba(130, 62, 215, 0.15)', 'rgba(130, 62, 215, 0)'],
      floorStops: [[0, '#220b52'], [0.46, '#120633'], [1, '#07021a']],
      rippleLineRgb: '185, 130, 255',
      horizonCore: '#fff6ff',
      horizonGlowColor: '#d88cff',
      horizonOuterGlow: 'rgba(210, 118, 255, 0.34)',
      netPostColor: '#ffffff',
      netPostGlow: '#d88cff',
      netReflectRgb: '220, 175, 255',
      ballGlow: '#b644ff',
      ballCoreLight: '#ffffff',
      ballCoreMid: '#efe1ff',
      ballCoreEdge: '#d8baff',
      ballSeam: '#4a108f',
      trailRgb: '190, 95, 255',
      leftSlime: {
        rimTop: '#d4ffff',
        rim: '#3cfaff',
        rimBottom: '#b0ffff',
        glow: '#00f0ff',
        top: '#04a6ba',
        mid: '#01a4b6',
        bottom: '#00aabf',
        reflectRgb: '0, 238, 255',
        reflectCoreRgb: '125, 252, 255',
        scoreFill: '#3afbff',
        scoreRing: '#28e9f5'
      },
      rightSlime: {
        rimTop: '#ffe5e9',
        rim: '#ff5c78',
        rimBottom: '#ffbac6',
        glow: '#ff2b4e',
        top: '#f0294b',
        mid: '#e01b3d',
        bottom: '#c41231',
        reflectRgb: '255, 48, 82',
        reflectCoreRgb: '255, 145, 162',
        scoreFill: '#ff4f6c',
        scoreRing: '#eb3655'
      },
      gl: {
        colorL: [0.00, 0.94, 1.00],
        colorR: [1.00, 0.18, 0.34],
        colorB: [0.72, 0.28, 1.00],
        colorNet: [0.92, 0.72, 1.00],
        colorGrid: [0.66, 0.26, 1.00],
        colorHorizon: [0.88, 0.45, 1.00],
        floorTop: [0.15, 0.05, 0.36],
        floorBot: [0.04, 0.015, 0.14],
        starStrength: 0.0,
        floorTexMix: 0.55,
        gridStrength: 1.0,
        sunReflStrength: 0.0
      }
    },
    synthSunset: {
      sceneType: 'savanna',
      skyStops: [
        [0.00, '#0c0531'],
        [0.14, '#140639'],
        [0.28, '#2b0442'],
        [0.44, '#60034c'],
        [0.60, '#a60551'],
        [0.74, '#de154f'],
        [0.86, '#f63648'],
        [1.00, '#b5144a']
      ],
      horizonGlow: ['rgba(255, 128, 64, 0.44)', 'rgba(218, 62, 92, 0.16)', 'rgba(218, 62, 92, 0)'],
      floorStops: [[0, '#440438'], [0.42, '#220331'], [1, '#100124']],
      rippleLineRgb: '235, 118, 128',
      horizonCore: '#fff3df',
      horizonGlowColor: '#ff8a5c',
      horizonOuterGlow: 'rgba(255, 132, 86, 0.38)',
      netPostColor: '#ffffff',
      netPostGlow: '#ffb485',
      netReflectRgb: '255, 185, 145',
      ballGlow: '#b832ff',
      ballCoreLight: '#ffffff',
      ballCoreMid: '#f3e5ff',
      ballCoreEdge: '#debfff',
      ballSeam: '#4a108f',
      trailRgb: '220, 105, 255',
      leftSlime: {
        rimTop: '#d4ffff',
        rim: '#3cfaff',
        rimBottom: '#b0ffff',
        glow: '#00f0ff',
        top: '#04a6ba',
        mid: '#01a4b6',
        bottom: '#00aabf',
        reflectRgb: '0, 238, 255',
        reflectCoreRgb: '125, 252, 255',
        scoreFill: '#3afbff',
        scoreRing: '#28e9f5'
      },
      rightSlime: {
        rimTop: '#ffe4f1',
        rim: '#ff66b5',
        rimBottom: '#ffbadc',
        glow: '#ff1b8a',
        top: '#f41f8b',
        mid: '#ea1b85',
        bottom: '#ef1a86',
        reflectRgb: '255, 32, 138',
        reflectCoreRgb: '255, 135, 198',
        scoreFill: '#ff52a8',
        scoreRing: '#f23c94'
      },
      gl: {
        colorL: [0.00, 0.94, 1.00],
        colorR: [1.00, 0.14, 0.56],
        colorB: [0.76, 0.28, 1.00],
        colorNet: [1.00, 0.78, 0.62],
        colorGrid: [0.74, 0.20, 0.34],
        colorHorizon: [1.00, 0.56, 0.36],
        floorTop: [0.23, 0.024, 0.18],
        floorBot: [0.052, 0.006, 0.11],
        starStrength: 0.0,
        floorTexMix: 0.0,
        gridStrength: 0.28,
        sunReflStrength: 0.95
      }
    }
  };

  // Level 1 3-layer muted skyline: dense edge-tall flanks + continuous mid-distance center
  var FAR_BUILDINGS = [
    { x: 0, w: 18, h: 122, roof: 'slantR', slant: 14 },
    { x: 16, w: 22, h: 108, roof: 'step', t1h: 10, t2h: 8, spire: 18 },
    { x: 36, w: 20, h: 96, roof: 'twin', crownH: 10, spire: 12 },
    { x: 54, w: 18, h: 80, roof: 'slantL', slant: 11 },
    { x: 70, w: 18, h: 66, roof: 'pyramid', crownH: 11 },
    { x: 86, w: 18, h: 52, roof: 'flat', mech: 6 },
    { x: 102, w: 18, h: 38, roof: 'slantR', slant: 8 },
    { x: 118, w: 20, h: 28, roof: 'flat' },
    { x: 136, w: 26, h: 22 }, { x: 160, w: 28, h: 18 }, { x: 186, w: 30, h: 24 },
    { x: 214, w: 26, h: 19 }, { x: 238, w: 28, h: 26 }, { x: 264, w: 26, h: 28, roof: 'step', t1h: 5, t2h: 0 },
    { x: 288, w: 30, h: 20 }, { x: 316, w: 28, h: 22 }, { x: 342, w: 32, h: 17 },
    { x: 372, w: 32, h: 19 }, { x: 402, w: 28, h: 22 }, { x: 428, w: 28, h: 27, roof: 'flat', mech: 4 },
    { x: 454, w: 26, h: 24 }, { x: 478, w: 30, h: 25 }, { x: 506, w: 30, h: 20 },
    { x: 534, w: 28, h: 21 }, { x: 560, w: 26, h: 24 }, { x: 584, w: 22, h: 27 },
    { x: 604, w: 20, h: 30, roof: 'flat' },
    { x: 622, w: 18, h: 42, roof: 'slantL', slant: 9 },
    { x: 638, w: 18, h: 58, roof: 'dome', crownH: 8 },
    { x: 654, w: 18, h: 74, roof: 'pyramid', crownH: 12, spire: 12 },
    { x: 670, w: 20, h: 92, roof: 'twin', crownH: 10, spire: 14 },
    { x: 688, w: 24, h: 116, roof: 'step', t1h: 12, t2h: 9, spire: 20 },
    { x: 710, w: 22, h: 102, roof: 'slantL', slant: 14 },
    { x: 730, w: 20, h: 128, roof: 'slantR', slant: 12 }
  ];

  var MID_BUILDINGS = [
    { x: 0, w: 14, h: 100, roof: 'flat', mech: 7, win: [[3, 14, 7], [3, 24, 5]] },
    { x: 12, w: 18, h: 118, roof: 'pyramid', crownH: 13, spire: 18, vwin: [[5, 16, 12], [11, 22, 10]] },
    { x: 28, w: 16, h: 86, roof: 'slantR', slant: 11, win: [[3, 16, 8]] },
    { x: 43, w: 18, h: 98, roof: 'step', t1h: 8, t2h: 7, spire: 14, vwin: [[4, 14, 10]] },
    { x: 60, w: 15, h: 72, roof: 'dome', crownH: 7, win: [[4, 12, 5]] },
    { x: 74, w: 16, h: 58, roof: 'twin', crownH: 7, win: [[3, 10, 6]] },
    { x: 89, w: 15, h: 46, roof: 'slantL', slant: 8 },
    { x: 103, w: 16, h: 36, roof: 'flat', mech: 4 },
    { x: 118, w: 16, h: 25, roof: 'flat' },
    { x: 132, w: 22, h: 21, roof: 'flat' },
    { x: 152, w: 24, h: 17, roof: 'flat' },
    { x: 174, w: 22, h: 22, roof: 'flat', mech: 3 },
    { x: 194, w: 24, h: 18, roof: 'flat' },
    { x: 216, w: 22, h: 24, roof: 'slantR', slant: 4 },
    { x: 236, w: 24, h: 26, roof: 'flat', win: [[4, 8, 6]] },
    { x: 258, w: 20, h: 29, roof: 'flat', mech: 4 },
    { x: 276, w: 26, h: 20, roof: 'flat' },
    { x: 300, w: 22, h: 23, roof: 'slantL', slant: 4 },
    { x: 320, w: 26, h: 18, roof: 'flat' },
    { x: 344, w: 24, h: 16, roof: 'flat' },
    { x: 366, w: 28, h: 19, roof: 'flat' },
    { x: 392, w: 24, h: 17, roof: 'flat' },
    { x: 414, w: 24, h: 23, roof: 'flat', mech: 3 },
    { x: 436, w: 22, h: 28, roof: 'flat', win: [[4, 7, 5]] },
    { x: 456, w: 24, h: 21, roof: 'flat' },
    { x: 478, w: 22, h: 26, roof: 'step', t1h: 4, t2h: 0 },
    { x: 498, w: 24, h: 19, roof: 'flat' },
    { x: 520, w: 26, h: 18, roof: 'flat' },
    { x: 544, w: 24, h: 21, roof: 'slantR', slant: 4 },
    { x: 566, w: 26, h: 22, roof: 'flat' },
    { x: 590, w: 28, h: 24, roof: 'flat', mech: 3 },
    { x: 616, w: 16, h: 27, roof: 'flat' },
    { x: 631, w: 16, h: 38, roof: 'slantR', slant: 8 },
    { x: 646, w: 16, h: 52, roof: 'twin', crownH: 8, win: [[4, 11, 6]] },
    { x: 661, w: 16, h: 68, roof: 'slantL', slant: 10, win: [[4, 14, 6]] },
    { x: 676, w: 18, h: 86, roof: 'dome', crownH: 8, spire: 12, vwin: [[5, 14, 10]] },
    { x: 693, w: 20, h: 106, roof: 'step', t1h: 10, t2h: 8, spire: 18, vwin: [[5, 16, 12], [12, 24, 10]] },
    { x: 712, w: 19, h: 94, roof: 'pyramid', crownH: 12, spire: 15, win: [[4, 16, 8]] },
    { x: 730, w: 20, h: 112, roof: 'slantL', slant: 13, vwin: [[11, 18, 12]] }
  ];

  var NEAR_BUILDINGS = [
    { x: 0, w: 13, h: 112, roof: 'slantL', slant: 14, spire: 16, vwin: [[4, 20, 12]], win: [[3, 38, 6]] },
    { x: 11, w: 18, h: 92, roof: 'step', t1h: 9, t2h: 7, spire: 18, vwin: [[4, 14, 11]], win: [[10, 16, 5], [4, 30, 8]] },
    { x: 27, w: 14, h: 74, roof: 'twin', crownH: 9, spire: 11, win: [[3, 12, 6]] },
    { x: 39, w: 17, h: 88, roof: 'pyramid', crownH: 12, spire: 20, vwin: [[4, 12, 11], [10, 20, 8]], win: [[4, 34, 7]] },
    { x: 54, w: 13, h: 58, roof: 'slantR', slant: 10, win: [[3, 14, 5]] },
    { x: 65, w: 16, h: 66, roof: 'dome', crownH: 7, spire: 9, win: [[4, 10, 6], [4, 18, 5]] },
    { x: 79, w: 13, h: 48, roof: 'step', t1h: 6, t2h: 5, win: [[3, 9, 5]] },
    { x: 90, w: 15, h: 40, roof: 'slantR', slant: 7, win: [[3, 10, 6]] },
    { x: 103, w: 14, h: 30, roof: 'flat', mech: 4, win: [[3, 7, 5]] },
    { x: 115, w: 14, h: 22, roof: 'flat' },
    { x: 127, w: 15, h: 16, roof: 'flat' },
    { x: 140, w: 18, h: 17, roof: 'flat' },
    { x: 156, w: 20, h: 19, roof: 'flat' },
    { x: 174, w: 18, h: 15, roof: 'flat' },
    { x: 190, w: 20, h: 21, roof: 'flat', mech: 3 },
    { x: 208, w: 18, h: 16, roof: 'flat' },
    { x: 224, w: 18, h: 18, roof: 'flat' },
    { x: 240, w: 16, h: 23, roof: 'flat', mech: 3 },
    { x: 254, w: 18, h: 32, roof: 'step', t1h: 5, t2h: 0, spire: 12, win: [[3, 8, 5], [3, 15, 4]] },
    { x: 270, w: 18, h: 24, roof: 'flat', win: [[4, 7, 5]] },
    { x: 286, w: 18, h: 19, roof: 'flat' },
    { x: 302, w: 16, h: 24, roof: 'slantR', slant: 4 },
    { x: 316, w: 20, h: 15, roof: 'flat' },
    { x: 334, w: 18, h: 18, roof: 'flat', mech: 3 },
    { x: 350, w: 20, h: 14, roof: 'flat' },
    { x: 368, w: 18, h: 16, roof: 'flat' },
    { x: 384, w: 18, h: 15, roof: 'flat' },
    { x: 400, w: 18, h: 19, roof: 'flat' },
    { x: 416, w: 16, h: 23, roof: 'flat' },
    { x: 430, w: 19, h: 34, roof: 'flat', mech: 4, win: [[4, 6, 5], [4, 12, 6], [4, 18, 4]] },
    { x: 447, w: 18, h: 22, roof: 'flat' },
    { x: 463, w: 18, h: 27, roof: 'step', t1h: 4, t2h: 0, win: [[4, 8, 5]] },
    { x: 479, w: 18, h: 20, roof: 'flat' },
    { x: 495, w: 18, h: 23, roof: 'slantL', slant: 4 },
    { x: 511, w: 18, h: 17, roof: 'flat' },
    { x: 527, w: 20, h: 19, roof: 'flat' },
    { x: 545, w: 20, h: 16, roof: 'flat' },
    { x: 563, w: 20, h: 21, roof: 'flat', mech: 3 },
    { x: 581, w: 25, h: 19, roof: 'flat' },
    { x: 604, w: 15, h: 18, roof: 'flat' },
    { x: 617, w: 14, h: 26, roof: 'slantL', slant: 6, win: [[4, 9, 4]] },
    { x: 629, w: 15, h: 36, roof: 'flat', mech: 4, win: [[4, 7, 5]] },
    { x: 642, w: 15, h: 48, roof: 'dome', crownH: 7, win: [[4, 9, 6]] },
    { x: 655, w: 16, h: 62, roof: 'slantL', slant: 10, spire: 10, win: [[4, 14, 6], [4, 21, 5]] },
    { x: 669, w: 17, h: 76, roof: 'twin', crownH: 9, spire: 13, vwin: [[4, 10, 9]], win: [[9, 13, 5]] },
    { x: 684, w: 21, h: 106, roof: 'step', t1h: 11, t2h: 9, spire: 26, vwin: [[4, 12, 14], [13, 22, 11]], win: [[4, 34, 8], [4, 43, 6]] },
    { x: 703, w: 16, h: 82, roof: 'slantR', slant: 11, win: [[4, 14, 6], [4, 22, 6]] },
    { x: 717, w: 18, h: 118, roof: 'pyramid', crownH: 14, spire: 22, vwin: [[5, 14, 13], [11, 24, 10]], win: [[4, 40, 8]] },
    { x: 733, w: 17, h: 98, roof: 'step', t1h: 9, t2h: 7, spire: 14, vwin: [[4, 14, 10]], win: [[4, 30, 7]] }
  ];

  // Runtime & DOM state
  var stageWrap = null;
  var glCanvas = null;
  var fallbackCanvas = null;
  var fallbackCtx = null;

  var sceneCanvas = document.createElement('canvas');
  var sceneCtx = sceneCanvas.getContext('2d', { alpha: false });
  var skyCanvas = document.createElement('canvas');
  var skyCtx = skyCanvas.getContext('2d', { alpha: false });
  var cloudFarCanvas = document.createElement('canvas');
  var cloudFarCtx = cloudFarCanvas.getContext('2d');
  var cloudNearCanvas = document.createElement('canvas');
  var cloudNearCtx = cloudNearCanvas.getContext('2d');
  var cloudScratch = document.createElement('canvas');
  var cloudScratchCtx = cloudScratch.getContext('2d');
  var sunScratch = document.createElement('canvas');
  var sunScratchCtx = sunScratch.getContext('2d');
  var treeScratch = document.createElement('canvas');
  var treeScratchCtx = treeScratch.getContext('2d');
  var skylineCanvas = document.createElement('canvas');
  var skylineCtx = skylineCanvas.getContext('2d');
  var scoreCanvas = document.createElement('canvas');
  var scoreCtx = scoreCanvas.getContext('2d');
  var netCanvas = document.createElement('canvas');
  var netCtx = netCanvas.getContext('2d');
  var ballCanvas = document.createElement('canvas');
  var ballCtx = ballCanvas.getContext('2d');
  var slimeLeftCanvas = document.createElement('canvas');
  var slimeLeftCtx = slimeLeftCanvas.getContext('2d');
  var slimeRightCanvas = document.createElement('canvas');
  var slimeRightCtx = slimeRightCanvas.getContext('2d');

  var caveBgImg = new Image();
  var caveBgReady = false;
  caveBgImg.onload = function() {
    caveBgReady = true;
    if (currentPaletteKey === 'cyberCave' && stageWrap) {
      bakeBackgroundCache();
    }
  };
  caveBgImg.src = 'cave_neon.webp';

  var requestedDpr = 1;
  var dpr = 1;
  var currentPaletteKey = 'neonCity';
  var cachedScoreLeft = -1;
  var cachedScoreRight = -1;
  var cachedScorePalette = '';
  var cachedScoreDpr = -1;
  var cachesBuiltFor = '';
  var cachesBuiltDpr = -1;

  var shadersEnabled = true;
  var webglSupported = false;
  var isVisible = false;
  var gl = null;
  var glResources = null;
  var glTainted = false;

  var shaderTime = 0;
  var ballTrail = [];
  var hitShockwave = { x: 0, y: 0, age: 1.0, active: false, color: '#00f0ff' };
  var glHitStrength = 0.0;
  var glHitPos = [0.5, 0.35];

  // ================================================================
  // WebGL1 3-pass GLSL Pipeline (Bright-pass+BlurH, BlurV, Composite+Floor)
  // ================================================================
  var VERT_SRC = [
    'attribute vec2 aPos;',
    'varying vec2 vUv;',
    'void main() {',
    '  vUv = aPos * 0.5 + 0.5;',
    '  gl_Position = vec4(aPos, 0.0, 1.0);',
    '}'
  ].join('\n');

  var BLUR_H_FRAG = [
    'precision mediump float;',
    'varying vec2 vUv;',
    'uniform sampler2D uScene;',
    'uniform vec2 uTexel;',
    'vec3 extractBright(vec2 uv, float horizonMask) {',
    '  vec3 c = texture2D(uScene, clamp(uv, 0.0, 1.0)).rgb;',
    '  float signal = max(max(c.r, c.g), c.b);',
    '  float knee = smoothstep(0.66, 0.98, signal);',
    '  return c * knee + c * horizonMask * 0.45;',
    '}',
    'void main() {',
    '  if (vUv.y < 0.194) {',
    '    gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);',
    '    return;',
    '  }',
    '  float horizonMask = exp(-abs(vUv.y - 0.20) * 140.0);',
    '  vec3 sum = extractBright(vUv, horizonMask) * 0.227027;',
    '  float o1 = 1.384615 * uTexel.x;',
    '  float o2 = 3.230769 * uTexel.x;',
    '  sum += extractBright(vUv + vec2( o1, 0.0), horizonMask) * 0.316216;',
    '  sum += extractBright(vUv + vec2(-o1, 0.0), horizonMask) * 0.316216;',
    '  sum += extractBright(vUv + vec2( o2, 0.0), horizonMask) * 0.070270;',
    '  sum += extractBright(vUv + vec2(-o2, 0.0), horizonMask) * 0.070270;',
    '  gl_FragColor = vec4(sum, 1.0);',
    '}'
  ].join('\n');

  var BLUR_V_FRAG = [
    'precision mediump float;',
    'varying vec2 vUv;',
    'uniform sampler2D uTex;',
    'uniform vec2 uTexel;',
    'void main() {',
    '  vec3 sum = texture2D(uTex, vUv).rgb * 0.227027;',
    '  float o1 = 1.384615 * uTexel.y;',
    '  float o2 = 3.230769 * uTexel.y;',
    '  sum += texture2D(uTex, clamp(vUv + vec2(0.0,  o1), 0.0, 1.0)).rgb * 0.316216;',
    '  sum += texture2D(uTex, clamp(vUv + vec2(0.0, -o1), 0.0, 1.0)).rgb * 0.316216;',
    '  sum += texture2D(uTex, clamp(vUv + vec2(0.0,  o2), 0.0, 1.0)).rgb * 0.070270;',
    '  sum += texture2D(uTex, clamp(vUv + vec2(0.0, -o2), 0.0, 1.0)).rgb * 0.070270;',
    '  gl_FragColor = vec4(sum, 1.0);',
    '}'
  ].join('\n');

  var COMPOSITE_FRAG = [
    'precision highp float;',
    'varying vec2 vUv;',
    'uniform sampler2D uScene;',
    'uniform sampler2D uBloom;',
    'uniform vec2 uResolution;',
    'uniform float uTime;',
    'uniform vec3 uLightL;',
    'uniform vec3 uColorL;',
    'uniform vec3 uLightR;',
    'uniform vec3 uColorR;',
    'uniform vec3 uLightB;',
    'uniform vec3 uColorB;',
    'uniform vec3 uColorNet;',
    'uniform vec3 uColorGrid;',
    'uniform vec3 uColorHorizon;',
    'uniform vec3 uFloorTop;',
    'uniform vec3 uFloorBot;',
    'uniform vec2 uHitPos;',
    'uniform float uHitStrength;',
    'uniform float uStarStrength;',
    'uniform float uFloorTexMix;',
    'uniform float uGridStrength;',
    'uniform float uSunReflStrength;',
    '',
    'const float HORIZON_Y = 0.20;',
    '',
    'float hash21(vec2 p) {',
    '  p = fract(p * vec2(123.34, 456.21));',
    '  p += dot(p, p + 45.32);',
    '  return fract(p.x * p.y);',
    '}',
    '',
    'vec3 sampleSceneCA(vec2 uv, float caAmt) {',
    '  vec2 dir = uv - vec2(0.5);',
    '  vec2 off = dir * caAmt;',
    '  float r = texture2D(uScene, clamp(uv + off, 0.0, 1.0)).r;',
    '  float g = texture2D(uScene, clamp(uv, 0.0, 1.0)).g;',
    '  float b = texture2D(uScene, clamp(uv - off, 0.0, 1.0)).b;',
    '  return vec3(r, g, b);',
    '}',
    '',
    'vec3 renderStars(vec2 uv, float skyLum) {',
    '  if (uv.y < 0.44 || skyLum > 0.14) return vec3(0.0);',
    '  vec2 aspectUv = vec2(uv.x * 2.0, uv.y) * 58.0;',
    '  vec2 id = floor(aspectUv);',
    '  vec2 gv = fract(aspectUv) - 0.5;',
    '  float rnd = hash21(id);',
    '  if (rnd < 0.90) return vec3(0.0);',
    '  vec2 starPos = vec2(fract(rnd * 17.3) - 0.5, fract(rnd * 31.7) - 0.5) * 0.65;',
    '  float d = length(gv - starPos);',
    '  float twinkle = 0.55 + 0.45 * sin(uTime * (1.2 + fract(rnd * 9.1) * 2.6) + rnd * 40.0);',
    '  float star = smoothstep(0.11, 0.015, d) * twinkle;',
    '  float heightMask = smoothstep(0.44, 0.72, uv.y) * smoothstep(0.14, 0.03, skyLum);',
    '  vec3 starTint = mix(vec3(0.75, 0.85, 1.0), uColorHorizon, fract(rnd * 5.3) * 0.55);',
    '  return starTint * star * heightMask * 0.48;',
    '}',
    '',
    'void main() {',
    '  vec2 uv = vUv;',
    '  vec3 col = vec3(0.0);',
    '  float hitWave = 0.0;',
    '',
    '  if (uHitStrength > 0.005) {',
    '    vec2 dHit = (uv - uHitPos) * vec2(2.0, 1.0);',
    '    float distHit = length(dHit);',
    '    float ringRadius = (1.0 - uHitStrength) * 0.10 + 0.015;',
    '    hitWave = exp(-pow((distHit - ringRadius) * 42.0, 2.0)) * (uHitStrength * uHitStrength);',
    '  }',
    '',
    '  if (uv.y >= HORIZON_Y) {',
    '    float caAmt = 0.00045 + uHitStrength * 0.0010 * hitWave;',
    '    col = sampleSceneCA(uv, caAmt);',
    '    float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));',
    '',
    '    if (uStarStrength > 0.01) {',
    '      col += renderStars(uv, lum) * uStarStrength;',
    '    }',
    '',
    '    float skyDist = uv.y - HORIZON_Y;',
    '    float mistWave = 0.88 + 0.12 * sin(uv.x * 11.0 + uTime * 0.45);',
    '    float mist = exp(-skyDist * 9.5) * mistWave * smoothstep(0.24, 0.02, lum);',
    '    col += uColorHorizon * mist * 0.10;',
    '',
    '    vec2 dBall = (uv - uLightB.xy) * vec2(2.0, 1.0);',
    '    float bDist = length(dBall);',
    '    col += uColorB * exp(-bDist * 14.0) * 0.18;',
    '',
    '    vec3 bloom = texture2D(uBloom, uv).rgb;',
    '    col += bloom * 0.44;',
    '    col += uColorHorizon * hitWave * 0.06;',
    '  } else {',
    '    float d = clamp((HORIZON_Y - uv.y) / HORIZON_Y, 0.0, 1.0);',
    '    vec3 floorCol = mix(uFloorTop, uFloorBot, pow(d, 0.72));',
    '    if (uFloorTexMix > 0.01) {',
    '      floorCol = mix(floorCol, texture2D(uScene, uv).rgb * 1.15, uFloorTexMix);',
    '    }',
    '',
    '    float ripple = sin(d * 86.0 - uTime * 2.4) * 0.0020 * (0.25 + d)',
    '                 + sin(d * 185.0 + uv.x * 24.0 + uTime * 1.6) * 0.0008 * d;',
    '',
    '    float srcY = clamp(HORIZON_Y + d * 0.34, HORIZON_Y + 0.002, 0.78);',
    '    float blurX = 0.0020 * (0.35 + d * 1.55);',
    '    vec3 refl = vec3(0.0);',
    '    refl += texture2D(uScene, vec2(clamp(uv.x + ripple - 2.0 * blurX, 0.0, 1.0), srcY)).rgb * 0.12;',
    '    refl += texture2D(uScene, vec2(clamp(uv.x + ripple - 1.0 * blurX, 0.0, 1.0), srcY)).rgb * 0.22;',
    '    refl += texture2D(uScene, vec2(clamp(uv.x + ripple,               0.0, 1.0), srcY)).rgb * 0.32;',
    '    refl += texture2D(uScene, vec2(clamp(uv.x + ripple + 1.0 * blurX, 0.0, 1.0), srcY)).rgb * 0.22;',
    '    refl += texture2D(uScene, vec2(clamp(uv.x + ripple + 2.0 * blurX, 0.0, 1.0), srcY)).rgb * 0.12;',
    '',
    '    refl = pow(max(refl, 0.0), vec3(0.92)) * 1.18;',
    '    float waveShimmer = 0.78 + 0.24 * sin(d * 124.0 - uTime * 2.1);',
    '    float fresnel = pow(1.0 - d, 1.05) * 0.80;',
    '    floorCol += refl * waveShimmer * fresnel;',
    '',
    '    float dxL = uv.x - uLightL.x;',
    '    float fadeL = 1.0 / (1.0 + uLightL.z * 2.2);',
    '    float spreadL = 0.0032 + uLightL.z * 0.0035;',
    '    float poolL = exp(-dxL * dxL / spreadL) * exp(-d * 1.8) * fadeL * 0.66',
    '                + exp(-dxL * dxL / 0.0012) * exp(-d * 8.5) * fadeL * 0.56;',
    '',
    '    float dxR = uv.x - uLightR.x;',
    '    float fadeR = 1.0 / (1.0 + uLightR.z * 2.2);',
    '    float spreadR = 0.0032 + uLightR.z * 0.0035;',
    '    float poolR = exp(-dxR * dxR / spreadR) * exp(-d * 1.8) * fadeR * 0.66',
    '                + exp(-dxR * dxR / 0.0012) * exp(-d * 8.5) * fadeR * 0.56;',
    '',
    '    float dxN = uv.x - 0.5;',
    '    float poolN = exp(-dxN * dxN / 0.00018) * exp(-d * 2.4) * 0.44',
    '                + exp(-dxN * dxN / 0.0016) * exp(-d * 5.0) * 0.18;',
    '',
    '    float dxB = uv.x - uLightB.x;',
    '    float bHeight = clamp((uLightB.y - HORIZON_Y) / 0.80, 0.0, 1.0);',
    '    float fadeB = 1.0 / (1.0 + bHeight * 5.0);',
    '    float poolB = exp(-dxB * dxB / (0.0014 + bHeight * 0.004)) * exp(-d * 3.0) * fadeB * 0.40;',
    '',
    '    vec3 floorLight = uColorL * poolL + uColorR * poolR + uColorB * poolB + uColorNet * (poolN * 0.55);',
    '    floorCol += floorLight * waveShimmer;',
    '',
    '    if (uSunReflStrength > 0.01) {',
    '      float dxSun = uv.x - 0.761;',
    '      float sunPool = exp(-dxSun * dxSun / (0.0085 + d * 0.014)) * exp(-d * 1.65) * 0.28;',
    '      floorCol += uColorHorizon * sunPool * waveShimmer * uSunReflStrength;',
    '    }',
    '',
    '    float z = 1.0 / (d + 0.085);',
    '    float horizonFade = smoothstep(0.015, 0.085, d);',
    '    float hPhase = abs(fract(z * 0.85) - 0.5);',
    '    float hCore = smoothstep(0.052 + (1.0 - d) * 0.045, 0.0, hPhase);',
    '    float hAura = exp(-hPhase * 12.0) * 0.34;',
    '',
    '    float vPhase = abs(fract((uv.x - 0.5) * z * 1.05) - 0.5);',
    '    float vCore = smoothstep(0.026 + (1.0 - d) * 0.032, 0.0, vPhase) * horizonFade * uGridStrength;',
    '    float vAura = exp(-vPhase * 16.0) * 0.18 * horizonFade * uGridStrength;',
    '',
    '    float gridMask = clamp(hCore * 0.85 + hAura * 0.52 + vCore * 0.62 + vAura * 0.35, 0.0, 1.35) * (0.28 + 0.72 * uGridStrength);',
    '    vec3 gridCol = uColorGrid * 0.78 + floorLight * 1.35 + uColorHorizon * 0.24 * (hCore + vCore);',
    '    floorCol += gridCol * gridMask * (0.48 + 0.52 * horizonFade);',
    '',
    '    vec3 floorBloom = texture2D(uBloom, vec2(clamp(uv.x + ripple * 0.5, 0.0, 1.0), clamp(HORIZON_Y + d * 0.28, 0.0, 1.0))).rgb;',
    '    floorCol += floorBloom * pow(1.0 - d, 1.35) * 0.42;',
    '    floorCol += uColorHorizon * hitWave * 0.07;',
    '    col = floorCol;',
    '  }',
    '',
    '  float hDist = abs(uv.y - HORIZON_Y);',
    '  col += vec3(1.0, 0.97, 1.0) * exp(-hDist * 420.0) * 1.15;',
    '  col += uColorHorizon * exp(-hDist * 105.0) * 0.72;',
    '  col += uColorHorizon * exp(-hDist * 28.0) * 0.26;',
    '',
    '  vec2 vigUv = (uv - 0.5) * vec2(1.18, 1.0);',
    '  float vig = 1.0 - dot(vigUv, vigUv) * 0.22;',
    '  col *= clamp(vig, 0.80, 1.0);',
    '',
    '  col = col / (1.0 + col * 0.14);',
    '  col += (hash21(gl_FragCoord.xy + fract(uTime) * 13.0) - 0.5) * (1.5 / 255.0);',
    '  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);',
    '}'
  ].join('\n');

  function compileShader(glCtx, type, src) {
    var sh = glCtx.createShader(type);
    glCtx.shaderSource(sh, src);
    glCtx.compileShader(sh);
    if (!glCtx.getShaderParameter(sh, glCtx.COMPILE_STATUS)) {
      console.error('NeonSkin WebGL shader error:', glCtx.getShaderInfoLog(sh));
      glCtx.deleteShader(sh);
      return null;
    }
    return sh;
  }

  function createProgram(glCtx, vSrc, fSrc) {
    var vs = compileShader(glCtx, glCtx.VERTEX_SHADER, vSrc);
    var fs = compileShader(glCtx, glCtx.FRAGMENT_SHADER, fSrc);
    if (!vs || !fs) return null;
    var prog = glCtx.createProgram();
    glCtx.attachShader(prog, vs);
    glCtx.attachShader(prog, fs);
    glCtx.linkProgram(prog);
    if (!glCtx.getProgramParameter(prog, glCtx.LINK_STATUS)) {
      console.error('NeonSkin WebGL link error:', glCtx.getProgramInfoLog(prog));
      glCtx.deleteProgram(prog);
      return null;
    }
    return prog;
  }

  function createRenderTarget(glCtx, w, h) {
    var tex = glCtx.createTexture();
    glCtx.bindTexture(glCtx.TEXTURE_2D, tex);
    glCtx.texImage2D(glCtx.TEXTURE_2D, 0, glCtx.RGBA, w, h, 0, glCtx.RGBA, glCtx.UNSIGNED_BYTE, null);
    glCtx.texParameteri(glCtx.TEXTURE_2D, glCtx.TEXTURE_MIN_FILTER, glCtx.LINEAR);
    glCtx.texParameteri(glCtx.TEXTURE_2D, glCtx.TEXTURE_MAG_FILTER, glCtx.LINEAR);
    glCtx.texParameteri(glCtx.TEXTURE_2D, glCtx.TEXTURE_WRAP_S, glCtx.CLAMP_TO_EDGE);
    glCtx.texParameteri(glCtx.TEXTURE_2D, glCtx.TEXTURE_WRAP_T, glCtx.CLAMP_TO_EDGE);

    var fbo = glCtx.createFramebuffer();
    glCtx.bindFramebuffer(glCtx.FRAMEBUFFER, fbo);
    glCtx.framebufferTexture2D(glCtx.FRAMEBUFFER, glCtx.COLOR_ATTACHMENT0, glCtx.TEXTURE_2D, tex, 0);
    glCtx.bindFramebuffer(glCtx.FRAMEBUFFER, null);
    return { fbo: fbo, tex: tex, w: w, h: h };
  }

  function initWebGL() {
    if (!glCanvas) return false;
    try {
      var opts = {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        preserveDrawingBuffer: true
      };
      gl = glCanvas.getContext('webgl', opts) || glCanvas.getContext('experimental-webgl', opts);
    } catch (e) {
      gl = null;
    }
    if (!gl) return false;

    var progH = createProgram(gl, VERT_SRC, BLUR_H_FRAG);
    var progV = createProgram(gl, VERT_SRC, BLUR_V_FRAG);
    var progComp = createProgram(gl, VERT_SRC, COMPOSITE_FRAG);
    if (!progH || !progV || !progComp) return false;

    var quadBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    var sceneTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, sceneTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    var fboA = createRenderTarget(gl, 384, 192);
    var fboB = createRenderTarget(gl, 384, 192);
    if (!fboA || !fboB) return false;

    glResources = {
      quadBuf: quadBuf,
      sceneTex: sceneTex,
      sceneTexWidth: 0,
      sceneTexHeight: 0,
      fboA: fboA,
      fboB: fboB,
      progH: progH,
      progV: progV,
      progComp: progComp,
      uH: {
        aPos: gl.getAttribLocation(progH, 'aPos'),
        uScene: gl.getUniformLocation(progH, 'uScene'),
        uTexel: gl.getUniformLocation(progH, 'uTexel')
      },
      uV: {
        aPos: gl.getAttribLocation(progV, 'aPos'),
        uTex: gl.getUniformLocation(progV, 'uTex'),
        uTexel: gl.getUniformLocation(progV, 'uTexel')
      },
      uC: {
        aPos: gl.getAttribLocation(progComp, 'aPos'),
        uScene: gl.getUniformLocation(progComp, 'uScene'),
        uBloom: gl.getUniformLocation(progComp, 'uBloom'),
        uResolution: gl.getUniformLocation(progComp, 'uResolution'),
        uTime: gl.getUniformLocation(progComp, 'uTime'),
        uLightL: gl.getUniformLocation(progComp, 'uLightL'),
        uColorL: gl.getUniformLocation(progComp, 'uColorL'),
        uLightR: gl.getUniformLocation(progComp, 'uLightR'),
        uColorR: gl.getUniformLocation(progComp, 'uColorR'),
        uLightB: gl.getUniformLocation(progComp, 'uLightB'),
        uColorB: gl.getUniformLocation(progComp, 'uColorB'),
        uColorNet: gl.getUniformLocation(progComp, 'uColorNet'),
        uColorGrid: gl.getUniformLocation(progComp, 'uColorGrid'),
        uColorHorizon: gl.getUniformLocation(progComp, 'uColorHorizon'),
        uFloorTop: gl.getUniformLocation(progComp, 'uFloorTop'),
        uFloorBot: gl.getUniformLocation(progComp, 'uFloorBot'),
        uHitPos: gl.getUniformLocation(progComp, 'uHitPos'),
        uHitStrength: gl.getUniformLocation(progComp, 'uHitStrength'),
        uStarStrength: gl.getUniformLocation(progComp, 'uStarStrength'),
        uFloorTexMix: gl.getUniformLocation(progComp, 'uFloorTexMix'),
        uGridStrength: gl.getUniformLocation(progComp, 'uGridStrength'),
        uSunReflStrength: gl.getUniformLocation(progComp, 'uSunReflStrength')
      }
    };
    return true;
  }

  // ================================================================
  // Level 1 Vector City + Synthwave Cloud Layers
  // ================================================================
  function drawBuildingSilhouette(bCtx, b, fillColor, windowRgb, winAlpha) {
    var topY = COURT_Y - b.h;
    var roof = b.roof || 'flat';
    bCtx.fillStyle = fillColor;

    if (roof === 'slantL') {
      var dropL = b.slant || 12;
      bCtx.beginPath();
      bCtx.moveTo(b.x, COURT_Y);
      bCtx.lineTo(b.x, topY + dropL);
      bCtx.lineTo(b.x + b.w, topY);
      bCtx.lineTo(b.x + b.w, COURT_Y);
      bCtx.closePath();
      bCtx.fill();
      if (b.spire) bCtx.fillRect(b.x + b.w - 3, topY - b.spire, 1.3, b.spire);
    } else if (roof === 'slantR') {
      var dropR = b.slant || 12;
      bCtx.beginPath();
      bCtx.moveTo(b.x, COURT_Y);
      bCtx.lineTo(b.x, topY);
      bCtx.lineTo(b.x + b.w, topY + dropR);
      bCtx.lineTo(b.x + b.w, COURT_Y);
      bCtx.closePath();
      bCtx.fill();
      if (b.spire) bCtx.fillRect(b.x + 2, topY - b.spire, 1.3, b.spire);
    } else if (roof === 'step') {
      bCtx.fillRect(b.x, topY, b.w, b.h);
      var t1w = Math.round(b.w * 0.72);
      var t1h = b.t1h || 9;
      var t2h = b.t2h || 0;
      bCtx.fillRect(b.x + (b.w - t1w) * 0.5, topY - t1h, t1w, t1h);
      if (t2h > 0) {
        var t2w = Math.max(4, Math.round(b.w * 0.44));
        bCtx.fillRect(b.x + (b.w - t2w) * 0.5, topY - t1h - t2h, t2w, t2h);
      }
      if (b.spire) bCtx.fillRect(b.x + b.w * 0.5 - 0.65, topY - t1h - t2h - b.spire, 1.3, b.spire);
    } else if (roof === 'twin') {
      bCtx.fillRect(b.x, topY, b.w, b.h);
      var tw = Math.max(3, Math.round(b.w * 0.28));
      var th = b.crownH || 10;
      bCtx.fillRect(b.x + 1, topY - th, tw, th);
      bCtx.fillRect(b.x + b.w - 1 - tw, topY - th, tw, th);
      if (b.spire) {
        bCtx.fillRect(b.x + 1 + tw * 0.5 - 0.55, topY - th - b.spire, 1.1, b.spire);
        bCtx.fillRect(b.x + b.w - 1 - tw * 0.5 - 0.55, topY - th - b.spire * 0.85, 1.1, b.spire * 0.85);
      }
    } else if (roof === 'pyramid') {
      bCtx.fillRect(b.x, topY, b.w, b.h);
      var ph = b.crownH || 12;
      bCtx.beginPath();
      bCtx.moveTo(b.x + 1, topY);
      bCtx.lineTo(b.x + b.w * 0.5, topY - ph);
      bCtx.lineTo(b.x + b.w - 1, topY);
      bCtx.closePath();
      bCtx.fill();
      if (b.spire) bCtx.fillRect(b.x + b.w * 0.5 - 0.65, topY - ph - b.spire, 1.3, b.spire);
    } else if (roof === 'dome') {
      bCtx.fillRect(b.x, topY, b.w, b.h);
      var dr = Math.min(b.w * 0.42, b.crownH || 8);
      bCtx.beginPath();
      bCtx.arc(b.x + b.w * 0.5, topY, dr, Math.PI, TWO_PI);
      bCtx.closePath();
      bCtx.fill();
      if (b.spire) bCtx.fillRect(b.x + b.w * 0.5 - 0.6, topY - dr - b.spire, 1.2, b.spire);
    } else {
      bCtx.fillRect(b.x, topY, b.w, b.h);
      var mh = b.mech || 0;
      if (mh > 0) {
        var mw = Math.max(4, Math.round(b.w * 0.46));
        bCtx.fillRect(b.x + (b.w - mw) * 0.4, topY - mh, mw, mh);
      }
      if (b.spire) bCtx.fillRect(b.x + b.w * 0.5 - 0.65, topY - mh - b.spire, 1.3, b.spire);
    }

    if (winAlpha > 0) {
      if (b.win) {
        bCtx.fillStyle = 'rgba(' + windowRgb + ', ' + winAlpha.toFixed(2) + ')';
        for (var wi = 0; wi < b.win.length; wi++) {
          var win = b.win[wi];
          bCtx.fillRect(b.x + win[0], topY + win[1], win[2], 1.6);
        }
      }
      if (b.vwin) {
        bCtx.fillStyle = 'rgba(' + windowRgb + ', ' + Math.min(0.45, winAlpha * 1.25).toFixed(2) + ')';
        for (var vi = 0; vi < b.vwin.length; vi++) {
          var vw = b.vwin[vi];
          bCtx.fillRect(b.x + vw[0], topY + vw[1], 2.0, vw[2]);
        }
      }
    }
  }

  function drawSynthCloud(targetCtx, cx, baseY, width, lobes, cloudSpec, isFar) {
    var padX = 32;
    var maxH = 0;
    for (var i = 0; i < lobes.length; i++) {
      var topExtent = lobes[i].cy + lobes[i].r;
      if (topExtent > maxH) maxH = topExtent;
    }
    var sw = Math.ceil(width + padX * 2);
    var sh = Math.ceil(maxH + 34);
    cloudScratch.width = Math.round(sw * dpr);
    cloudScratch.height = Math.round(sh * dpr);
    cloudScratchCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cloudScratchCtx.globalCompositeOperation = 'source-over';
    cloudScratchCtx.clearRect(0, 0, sw, sh);

    var localCx = sw * 0.5;
    var localBaseY = sh - 16;

    cloudScratchCtx.save();
    cloudScratchCtx.beginPath();
    cloudScratchCtx.rect(0, 0, sw, localBaseY);
    cloudScratchCtx.clip();

    cloudScratchCtx.fillStyle = '#ffffff';
    cloudScratchCtx.beginPath();
    cloudScratchCtx.ellipse(localCx, localBaseY, width * 0.5, isFar ? 6.5 : 8.0, 0, Math.PI, TWO_PI);
    cloudScratchCtx.fill();

    for (var j = 0; j < lobes.length; j++) {
      var lb = lobes[j];
      var px = localCx + lb.dx * (width * 0.5);
      var py = localBaseY - lb.cy;
      cloudScratchCtx.beginPath();
      cloudScratchCtx.arc(px, py, lb.r, 0, TWO_PI);
      cloudScratchCtx.fill();
    }
    cloudScratchCtx.restore();

    cloudScratchCtx.save();
    cloudScratchCtx.globalCompositeOperation = 'source-in';
    if (isFar) {
      var farGrad = cloudScratchCtx.createLinearGradient(0, localBaseY - maxH, 0, localBaseY);
      farGrad.addColorStop(0.00, cloudSpec.wisp);
      farGrad.addColorStop(0.72, cloudSpec.wisp);
      farGrad.addColorStop(1.00, cloudSpec.wispRim);
      cloudScratchCtx.fillStyle = farGrad;
    } else {
      var nearGrad = cloudScratchCtx.createLinearGradient(0, localBaseY - maxH, 0, localBaseY);
      nearGrad.addColorStop(0.00, cloudSpec.top);
      nearGrad.addColorStop(0.62, cloudSpec.mid);
      nearGrad.addColorStop(0.92, cloudSpec.rim);
      nearGrad.addColorStop(1.00, cloudSpec.rim);
      cloudScratchCtx.fillStyle = nearGrad;
    }
    cloudScratchCtx.fillRect(0, 0, sw, localBaseY + 1);
    cloudScratchCtx.restore();

    cloudScratchCtx.save();
    cloudScratchCtx.globalCompositeOperation = 'source-atop';
    var rimRise = cloudScratchCtx.createLinearGradient(0, localBaseY - (isFar ? 8 : 14), 0, localBaseY);
    rimRise.addColorStop(0, 'rgba(255, 255, 255, 0)');
    rimRise.addColorStop(1, isFar ? 'rgba(255, 230, 248, 0.14)' : 'rgba(255, 235, 250, 0.30)');
    cloudScratchCtx.fillStyle = rimRise;
    cloudScratchCtx.fillRect(0, localBaseY - 15, sw, 15);

    if (!isFar) {
      var edgeGrad = cloudScratchCtx.createLinearGradient(localCx - width * 0.46, 0, localCx + width * 0.46, 0);
      edgeGrad.addColorStop(0.0, 'rgba(255, 255, 255, 0)');
      edgeGrad.addColorStop(0.2, cloudSpec.rim);
      edgeGrad.addColorStop(0.8, cloudSpec.rim);
      edgeGrad.addColorStop(1.0, 'rgba(255, 255, 255, 0)');
      cloudScratchCtx.fillStyle = edgeGrad;
      cloudScratchCtx.fillRect(localCx - width * 0.46, localBaseY - 1.5, width * 0.92, 1.5);
    }
    cloudScratchCtx.restore();

    cloudScratchCtx.save();
    cloudScratchCtx.globalCompositeOperation = 'destination-over';
    var glowGrad = cloudScratchCtx.createLinearGradient(localCx - width * 0.42, 0, localCx + width * 0.42, 0);
    glowGrad.addColorStop(0.0, 'rgba(0, 0, 0, 0)');
    glowGrad.addColorStop(0.25, cloudSpec.rimGlow);
    glowGrad.addColorStop(0.75, cloudSpec.rimGlow);
    glowGrad.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
    cloudScratchCtx.shadowColor = cloudSpec.rimGlow;
    cloudScratchCtx.shadowBlur = isFar ? 8 : 11;
    cloudScratchCtx.fillStyle = glowGrad;
    cloudScratchCtx.fillRect(localCx - width * 0.42, localBaseY - 2, width * 0.84, 2);
    cloudScratchCtx.restore();
    cloudScratchCtx.globalCompositeOperation = 'source-over';

    var drawX = cx - sw * 0.5;
    var drawY = baseY - localBaseY;
    targetCtx.drawImage(cloudScratch, 0, 0, cloudScratch.width, cloudScratch.height, drawX, drawY, sw, sh);
    if (drawX < 0) {
      targetCtx.drawImage(cloudScratch, 0, 0, cloudScratch.width, cloudScratch.height, drawX + LOGICAL_W, drawY, sw, sh);
    } else if (drawX + sw > LOGICAL_W) {
      targetCtx.drawImage(cloudScratch, 0, 0, cloudScratch.width, cloudScratch.height, drawX - LOGICAL_W, drawY, sw, sh);
    }
  }

  function bakeCloudLayers() {
    var p = PALETTES[currentPaletteKey];
    var w = Math.round(LOGICAL_W * dpr);
    var h = Math.round(CLOUD_LAYER_H * dpr);

    cloudFarCanvas.width = w;
    cloudFarCanvas.height = h;
    cloudFarCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cloudFarCtx.clearRect(0, 0, LOGICAL_W, CLOUD_LAYER_H);

    cloudNearCanvas.width = w;
    cloudNearCanvas.height = h;
    cloudNearCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cloudNearCtx.clearRect(0, 0, LOGICAL_W, CLOUD_LAYER_H);

    if (!p.clouds) return;

    var farSpecs = [
      { x: 112, y: 146, w: 150, lobes: [{ dx: -0.52, cy: 1, r: 10 }, { dx: -0.24, cy: 2, r: 16 }, { dx: 0.04, cy: 3, r: 19 }, { dx: 0.32, cy: 2, r: 14 }, { dx: 0.56, cy: 1, r: 9 }] },
      { x: 325, y: 168, w: 144, lobes: [{ dx: -0.50, cy: 1, r: 9 },  { dx: -0.20, cy: 2, r: 15 }, { dx: 0.10, cy: 2, r: 17 }, { dx: 0.40, cy: 1, r: 12 }] },
      { x: 528, y: 142, w: 146, lobes: [{ dx: -0.50, cy: 1, r: 10 }, { dx: -0.18, cy: 3, r: 18 }, { dx: 0.14, cy: 2, r: 15 }, { dx: 0.48, cy: 1, r: 10 }] },
      { x: 688, y: 164, w: 128, lobes: [{ dx: -0.48, cy: 1, r: 9 },  { dx: -0.12, cy: 2, r: 16 }, { dx: 0.22, cy: 2, r: 14 }, { dx: 0.52, cy: 1, r: 9 }] }
    ];
    cloudFarCtx.save();
    cloudFarCtx.globalAlpha = 0.50;
    for (var f = 0; f < farSpecs.length; f++) {
      var fs = farSpecs[f];
      drawSynthCloud(cloudFarCtx, fs.x, fs.y, fs.w, fs.lobes, p.clouds, true);
    }
    cloudFarCtx.restore();

    var nearSpecs = [
      { x: 152, y: 92,  w: 156, lobes: [{ dx: -0.56, cy: 1, r: 12 }, { dx: -0.30, cy: 3, r: 19 }, { dx: -0.02, cy: 4, r: 24 }, { dx: 0.28, cy: 2, r: 18 }, { dx: 0.54, cy: 1, r: 11 }] },
      { x: 382, y: 78,  w: 138, lobes: [{ dx: -0.54, cy: 1, r: 11 }, { dx: -0.24, cy: 2, r: 17 }, { dx: 0.04, cy: 4, r: 22 }, { dx: 0.34, cy: 2, r: 15 }, { dx: 0.56, cy: 1, r: 10 }] },
      { x: 582, y: 96,  w: 164, lobes: [{ dx: -0.56, cy: 1, r: 11 }, { dx: -0.28, cy: 2, r: 18 }, { dx: 0.02, cy: 4, r: 25 }, { dx: 0.32, cy: 3, r: 19 }, { dx: 0.56, cy: 1, r: 11 }] },
      { x: 722, y: 126, w: 116, lobes: [{ dx: -0.52, cy: 1, r: 10 }, { dx: -0.20, cy: 2, r: 16 }, { dx: 0.14, cy: 3, r: 18 }, { dx: 0.46, cy: 1, r: 11 }] }
    ];
    cloudNearCtx.save();
    cloudNearCtx.globalAlpha = 0.88;
    for (var n = 0; n < nearSpecs.length; n++) {
      var ns = nearSpecs[n];
      drawSynthCloud(cloudNearCtx, ns.x, ns.y, ns.w, ns.lobes, p.clouds, false);
    }
    cloudNearCtx.restore();
  }

  function drawWrappedCloudLayer(targetCtx, cloudLayer, speedPxPerSec) {
    var drift = (shaderTime * speedPxPerSec) % LOGICAL_W;
    var ox = -drift;
    targetCtx.drawImage(cloudLayer, 0, 0, cloudLayer.width, cloudLayer.height, ox, 0, LOGICAL_W, CLOUD_LAYER_H);
    targetCtx.drawImage(cloudLayer, 0, 0, cloudLayer.width, cloudLayer.height, ox + LOGICAL_W, 0, LOGICAL_W, CLOUD_LAYER_H);
  }

  // ================================================================
  // Level 3 Pure-Vector Savanna Sunset Renderers
  // ================================================================
  function fillPolyGrad(ctx, pts, y0, y1, stops) {
    var g = ctx.createLinearGradient(0, y0, 0, y1);
    for (var i = 0; i < stops.length; i++) g.addColorStop(stops[i][0], stops[i][1]);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (var j = 1; j < pts.length; j++) ctx.lineTo(pts[j][0], pts[j][1]);
    ctx.closePath();
    ctx.fill();
  }

  function drawSavannaSun(targetCtx, cx, cy, r) {
    targetCtx.save();
    var halo = targetCtx.createRadialGradient(cx, cy, r * 0.35, cx, cy, r * 2.25);
    halo.addColorStop(0.00, 'rgba(255, 174, 88, 0.36)');
    halo.addColorStop(0.42, 'rgba(255, 56, 102, 0.24)');
    halo.addColorStop(0.76, 'rgba(200, 14, 92, 0.10)');
    halo.addColorStop(1.00, 'rgba(180, 10, 92, 0)');
    targetCtx.fillStyle = halo;
    targetCtx.beginPath();
    targetCtx.arc(cx, cy, r * 2.25, 0, TWO_PI);
    targetCtx.fill();
    targetCtx.restore();

    var pad = 22;
    var side = r * 2 + pad * 2;
    sunScratch.width = Math.round(side * dpr);
    sunScratch.height = Math.round(side * dpr);
    sunScratchCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sunScratchCtx.globalCompositeOperation = 'source-over';
    sunScratchCtx.shadowBlur = 0;
    sunScratchCtx.clearRect(0, 0, side, side);

    var localCx = side * 0.5;
    var localCy = side * 0.5;
    var sunGrad = sunScratchCtx.createLinearGradient(0, localCy - r, 0, localCy + r * 0.58);
    sunGrad.addColorStop(0.00, '#ffbe5c');
    sunGrad.addColorStop(0.24, '#ff9c4e');
    sunGrad.addColorStop(0.48, '#ff5a54');
    sunGrad.addColorStop(0.72, '#fb206b');
    sunGrad.addColorStop(1.00, '#ea1278');

    sunScratchCtx.save();
    sunScratchCtx.shadowColor = 'rgba(255, 118, 84, 0.45)';
    sunScratchCtx.shadowBlur = 10;
    sunScratchCtx.fillStyle = sunGrad;
    sunScratchCtx.beginPath();
    sunScratchCtx.arc(localCx, localCy, r, 0, TWO_PI);
    sunScratchCtx.fill();
    sunScratchCtx.restore();
    sunScratchCtx.shadowBlur = 0;

    var stripes = [
      [105.0, 1.5],
      [114.0, 2.0],
      [123.5, 2.5],
      [133.5, 3.0],
      [144.5, 3.5],
      [156.5, 3.9],
      [169.5, 4.3]
    ];
    sunScratchCtx.save();
    sunScratchCtx.globalCompositeOperation = 'destination-out';
    sunScratchCtx.fillStyle = '#000000';
    for (var i = 0; i < stripes.length; i++) {
      var sy = localCy + (stripes[i][0] - cy);
      var sh = stripes[i][1];
      sunScratchCtx.fillRect(0, sy - sh * 0.5, side, sh);
    }
    sunScratchCtx.restore();
    sunScratchCtx.globalCompositeOperation = 'source-over';

    targetCtx.save();
    targetCtx.drawImage(sunScratch, 0, 0, sunScratch.width, sunScratch.height, cx - localCx, cy - localCy, side, side);
    targetCtx.restore();
  }

  function drawSavannaMountains(targetCtx) {
    // 1. Far-left sculpted sunlit massif
    fillPolyGrad(targetCtx, [[-8, 204], [-2, 146], [14, 116], [28, 162], [24, 204]], 116, 204, [[0, '#960a4f'], [1, '#58043b']]);
    fillPolyGrad(targetCtx, [[14, 116], [38, 128], [56, 134], [82, 146], [98, 150], [146, 174], [146, 204], [22, 204]], 116, 184, [[0, '#ff8e58'], [0.46, '#f73b56'], [1, '#be0e52']]);
    fillPolyGrad(targetCtx, [[14, 116], [36, 144], [48, 162], [22, 204]], 116, 192, [[0, 'rgba(170, 14, 72, 0.44)'], [1, 'rgba(110, 6, 58, 0.55)']]);
    fillPolyGrad(targetCtx, [[56, 134], [76, 154], [90, 170], [64, 204]], 134, 196, [[0, 'rgba(162, 12, 68, 0.42)'], [1, 'rgba(105, 6, 54, 0.52)']]);

    // 2. Hero left-center sculpted massif
    fillPolyGrad(targetCtx, [[72, 204], [114, 166], [146, 144], [176, 132], [206, 118], [218, 204]], 118, 194, [[0, '#b80c53'], [0.65, '#860649'], [1, '#68043f']]);
    fillPolyGrad(targetCtx, [[146, 144], [178, 158], [162, 204], [110, 204]], 144, 196, [[0, 'rgba(92, 4, 52, 0.46)'], [1, 'rgba(62, 2, 40, 0.58)']]);
    fillPolyGrad(targetCtx, [[206, 118], [236, 133], [254, 140], [282, 152], [298, 158], [352, 180], [352, 204], [216, 204]], 118, 192, [[0, '#ff945a'], [0.42, '#ff4852'], [0.78, '#da1956'], [1, '#a80b4f']]);
    fillPolyGrad(targetCtx, [[206, 118], [234, 148], [252, 168], [218, 204]], 118, 196, [[0, 'rgba(255, 168, 102, 0.34)'], [0.55, 'rgba(208, 28, 78, 0.25)'], [1, 'rgba(138, 10, 66, 0.42)']]);
    fillPolyGrad(targetCtx, [[254, 140], [274, 164], [296, 184], [262, 204], [240, 204]], 140, 198, [[0, 'rgba(176, 14, 72, 0.38)'], [1, 'rgba(116, 6, 58, 0.48)']]);
    fillPolyGrad(targetCtx, [[298, 158], [318, 174], [344, 188], [308, 204]], 158, 200, [[0, 'rgba(255, 110, 82, 0.32)'], [1, 'rgba(148, 12, 68, 0.36)']]);

    // 3. Distant misty rose peaks behind grand acacia
    fillPolyGrad(targetCtx, [[296, 204], [336, 166], [364, 146], [380, 204]], 146, 200, [[0, '#a60c50'], [1, '#6c0442']]);
    fillPolyGrad(targetCtx, [[364, 146], [392, 162], [416, 156], [476, 184], [476, 204], [376, 204]], 146, 200, [[0, '#ef485a'], [0.52, '#c81654'], [1, '#7e0646']]);
    fillPolyGrad(targetCtx, [[416, 156], [440, 174], [468, 204], [414, 204]], 156, 200, [[0, 'rgba(255, 118, 86, 0.28)'], [1, 'rgba(155, 14, 70, 0.32)']]);

    targetCtx.save();
    targetCtx.strokeStyle = 'rgba(255, 174, 112, 0.72)';
    targetCtx.lineWidth = 1.4;
    targetCtx.lineCap = 'round';
    targetCtx.beginPath();
    targetCtx.moveTo(14, 116);
    targetCtx.lineTo(56, 134);
    targetCtx.lineTo(98, 150);
    targetCtx.moveTo(176, 132);
    targetCtx.lineTo(206, 118);
    targetCtx.lineTo(254, 140);
    targetCtx.lineTo(298, 158);
    targetCtx.stroke();
    targetCtx.restore();

    var mistFar = targetCtx.createLinearGradient(0, 152, 0, 190);
    mistFar.addColorStop(0.0, 'rgba(235, 38, 92, 0)');
    mistFar.addColorStop(0.6, 'rgba(235, 38, 92, 0.14)');
    mistFar.addColorStop(1.0, 'rgba(205, 22, 82, 0)');
    targetCtx.fillStyle = mistFar;
    targetCtx.fillRect(0, 152, LOGICAL_W, 38);

    // 4. Mid-left sculpted mountain range + center sun valley
    fillPolyGrad(targetCtx, [[0, 152], [38, 144], [78, 152], [116, 140], [148, 131], [174, 204], [0, 204]], 131, 202, [[0, '#7c0647'], [1, '#4b0335']]);
    fillPolyGrad(targetCtx, [[38, 144], [62, 166], [78, 182], [44, 204], [18, 204]], 144, 202, [[0, 'rgba(182, 18, 78, 0.38)'], [1, 'rgba(98, 5, 52, 0.45)']]);
    fillPolyGrad(targetCtx, [[148, 131], [192, 148], [234, 156], [276, 168], [326, 178], [326, 204], [166, 204]], 131, 202, [[0, '#d61854'], [0.5, '#920849'], [1, '#58033c']]);
    fillPolyGrad(targetCtx, [[192, 148], [220, 172], [204, 204], [172, 204]], 148, 202, [[0, 'rgba(72, 4, 46, 0.42)'], [1, 'rgba(48, 2, 34, 0.50)']]);

    fillPolyGrad(targetCtx, [[245, 204], [282, 178], [308, 162], [330, 204]], 162, 204, [[0, '#880848'], [1, '#520338']]);
    fillPolyGrad(targetCtx, [[308, 162], [348, 172], [395, 184], [438, 198], [438, 204], [326, 204]], 162, 204, [[0, '#bc1252'], [0.6, '#820646'], [1, '#520339']]);

    fillPolyGrad(targetCtx, [[438, 204], [488, 178], [516, 164], [526, 204]], 164, 204, [[0, '#720545'], [1, '#470233']]);
    fillPolyGrad(targetCtx, [[516, 164], [546, 178], [576, 194], [576, 204], [524, 204]], 164, 204, [[0, '#da185e'], [0.6, '#90074a'], [1, '#55033a']]);

    // 5. Right detailed massif facing the sun
    fillPolyGrad(targetCtx, [[576, 196], [618, 180], [648, 164], [688, 146], [684, 204], [576, 204]], 146, 204, [[0, '#df1e5e'], [0.55, '#96084c'], [1, '#58033a']]);
    fillPolyGrad(targetCtx, [[648, 164], [666, 180], [654, 204], [616, 204]], 164, 204, [[0, 'rgba(84, 4, 52, 0.42)'], [1, 'rgba(56, 2, 38, 0.50)']]);
    fillPolyGrad(targetCtx, [[688, 146], [718, 158], [750, 168], [750, 204], [682, 204]], 146, 204, [[0, '#63043f'], [1, '#3c022e']]);
    fillPolyGrad(targetCtx, [[688, 146], [708, 174], [728, 198], [682, 204]], 146, 204, [[0, 'rgba(48, 2, 36, 0.46)'], [1, 'rgba(34, 1, 28, 0.56)']]);

    targetCtx.save();
    targetCtx.strokeStyle = 'rgba(255, 108, 114, 0.78)';
    targetCtx.lineWidth = 1.4;
    targetCtx.lineCap = 'round';
    targetCtx.beginPath();
    targetCtx.moveTo(618, 180);
    targetCtx.lineTo(648, 164);
    targetCtx.lineTo(688, 146);
    targetCtx.stroke();
    targetCtx.restore();

    // 6. Near craggy dark-plum foothills across horizon
    fillPolyGrad(targetCtx, [[0, 164], [46, 174], [96, 168], [146, 158], [192, 170], [234, 184], [278, 196], [312, 204], [0, 204]], 158, 204, [[0, '#5a033b'], [1, '#3a022c']]);
    fillPolyGrad(targetCtx, [[146, 158], [176, 184], [202, 204], [134, 204]], 158, 204, [[0, 'rgba(38, 1, 30, 0.38)'], [1, 'rgba(28, 1, 24, 0.50)']]);
    fillPolyGrad(targetCtx, [[252, 204], [296, 186], [326, 177], [368, 188], [412, 204]], 177, 204, [[0, '#60043e'], [1, '#3d022e']]);
    fillPolyGrad(targetCtx, [[444, 204], [486, 189], [528, 182], [568, 194], [608, 204]], 182, 204, [[0, '#56033a'], [1, '#39022c']]);
    fillPolyGrad(targetCtx, [[586, 204], [626, 188], [674, 166], [714, 176], [750, 186], [750, 204]], 166, 204, [[0, '#57033b'], [1, '#37022a']]);

    targetCtx.save();
    targetCtx.strokeStyle = 'rgba(225, 42, 96, 0.30)';
    targetCtx.lineWidth = 1.0;
    targetCtx.beginPath();
    targetCtx.moveTo(146, 158);
    targetCtx.lineTo(192, 170);
    targetCtx.moveTo(626, 188);
    targetCtx.lineTo(674, 166);
    targetCtx.stroke();
    targetCtx.restore();
  }

  function drawSavannaPlains(targetCtx) {
    var baseGrad = targetCtx.createLinearGradient(0, 198, 0, COURT_Y);
    baseGrad.addColorStop(0.00, '#960a35');
    baseGrad.addColorStop(0.32, '#5e0430');
    baseGrad.addColorStop(0.74, '#360228');
    baseGrad.addColorStop(1.00, '#260123');
    targetCtx.fillStyle = baseGrad;
    targetCtx.fillRect(0, 199, LOGICAL_W, COURT_Y - 199);

    targetCtx.save();
    targetCtx.translate(571, 200);
    targetCtx.scale(4.2, 1.0);
    var sunPlainGlow = targetCtx.createRadialGradient(0, 0, 4, 0, 0, 32);
    sunPlainGlow.addColorStop(0, 'rgba(255, 114, 78, 0.24)');
    sunPlainGlow.addColorStop(1, 'rgba(255, 86, 86, 0)');
    targetCtx.fillStyle = sunPlainGlow;
    targetCtx.beginPath();
    targetCtx.arc(0, 0, 32, 0, Math.PI);
    targetCtx.fill();
    targetCtx.restore();

    var horizonLit = targetCtx.createLinearGradient(0, 198, 0, 212);
    horizonLit.addColorStop(0, 'rgba(255, 88, 86, 0.34)');
    horizonLit.addColorStop(1, 'rgba(255, 88, 86, 0)');
    targetCtx.fillStyle = horizonLit;
    targetCtx.fillRect(0, 198, LOGICAL_W, 14);

    function drawDuneBand(c0, c1, c2, c3, crestAlpha, topCol, botCol) {
      var yMin = Math.min(c0[1], c1[1], c2[1], c3[1]) - 8;
      var g = targetCtx.createLinearGradient(0, yMin, 0, COURT_Y);
      g.addColorStop(0, topCol);
      g.addColorStop(0.55, botCol);
      g.addColorStop(1, '#260123');
      targetCtx.fillStyle = g;
      targetCtx.beginPath();
      targetCtx.moveTo(0, c0[1]);
      targetCtx.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], LOGICAL_W, c3[1]);
      targetCtx.lineTo(LOGICAL_W, COURT_Y);
      targetCtx.lineTo(0, COURT_Y);
      targetCtx.closePath();
      targetCtx.fill();

      if (crestAlpha > 0) {
        targetCtx.save();
        targetCtx.strokeStyle = 'rgba(255, 96, 86, ' + crestAlpha + ')';
        targetCtx.lineWidth = 1.5;
        targetCtx.beginPath();
        targetCtx.moveTo(0, c0[1]);
        targetCtx.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], LOGICAL_W, c3[1]);
        targetCtx.stroke();
        targetCtx.restore();
      }
    }

    drawDuneBand([0, 220], [210, 206], [470, 229], [750, 214], 0.28, '#aa0f33', '#600430');
    drawDuneBand([0, 241], [190, 254], [430, 227], [750, 240], 0.16, '#7d0631', '#46022d');
    drawDuneBand([0, 265], [235, 255], [510, 275], [750, 261], 0.08, '#46022e', '#260123');

    var bounce = targetCtx.createLinearGradient(0, COURT_Y - 12, 0, COURT_Y);
    bounce.addColorStop(0, 'rgba(185, 24, 76, 0)');
    bounce.addColorStop(1, 'rgba(185, 24, 76, 0.16)');
    targetCtx.fillStyle = bounce;
    targetCtx.fillRect(0, COURT_Y - 12, LOGICAL_W, 12);
  }

  function sampleCubicBezier(p0, p1, p2, p3, t) {
    var mt = 1 - t;
    var mt2 = mt * mt;
    var t2 = t * t;
    return {
      x: mt2 * mt * p0[0] + 3 * mt2 * t * p1[0] + 3 * mt * t2 * p2[0] + t2 * t * p3[0],
      y: mt2 * mt * p0[1] + 3 * mt2 * t * p1[1] + 3 * mt * t2 * p2[1] + t2 * t * p3[1],
      dx: 3 * mt2 * (p1[0] - p0[0]) + 6 * mt * t * (p2[0] - p1[0]) + 3 * t2 * (p3[0] - p2[0]),
      dy: 3 * mt2 * (p1[1] - p0[1]) + 6 * mt * t * (p2[1] - p1[1]) + 3 * t2 * (p3[1] - p2[1])
    };
  }

  function drawSavannaTrail(targetCtx) {
    var segs = [
      [[518, 199.5], [568, 203.0], [608, 207.0], [592, 212.5]],
      [[592, 212.5], [568, 220.5], [402, 223.5], [418, 234.5]],
      [[418, 234.5], [430, 243.5], [504, 244.5], [474, 255.0]],
      [[474, 255.0], [436, 268.0], [310, 276.0], [218, 294.0]]
    ];

    var leftPts = [];
    var rightPts = [];
    var midLeftPts = [];
    var midRightPts = [];
    var stepsPerSeg = 22;
    var totalSamples = segs.length * stepsPerSeg;

    for (var s = 0; s < segs.length; s++) {
      var seg = segs[s];
      var startStep = s === 0 ? 0 : 1;
      for (var i = startStep; i <= stepsPerSeg; i++) {
        var u = i / stepsPerSeg;
        var gT = (s * stepsPerSeg + i) / totalSamples;
        var pt = sampleCubicBezier(seg[0], seg[1], seg[2], seg[3], u);
        var hw = 1.4 + Math.pow(gT, 1.85) * 20.5;
        var len = Math.hypot(pt.dx, pt.dy) || 1;
        var nx = -pt.dy / len;
        var ny = pt.dx / len;
        var sgn = pt.dy >= 0 ? 1 : -1;
        var ox = (0.76 * sgn + 0.24 * nx) * hw;
        var oy = (0.24 * ny) * hw * 0.35;

        leftPts.push([pt.x - ox, pt.y - oy]);
        rightPts.push([pt.x + ox, pt.y + oy]);
        midLeftPts.push([pt.x - ox * 0.36, pt.y - oy * 0.36]);
        midRightPts.push([pt.x + ox * 0.36, pt.y + oy * 0.36]);
      }
    }

    var roadGrad = targetCtx.createLinearGradient(0, 199, 0, 294);
    roadGrad.addColorStop(0.00, 'rgba(210, 38, 60, 0.72)');
    roadGrad.addColorStop(0.32, 'rgba(138, 12, 42, 0.78)');
    roadGrad.addColorStop(0.75, 'rgba(72, 5, 36, 0.42)');
    roadGrad.addColorStop(1.00, 'rgba(42, 2, 32, 0)');

    targetCtx.save();
    targetCtx.fillStyle = roadGrad;
    targetCtx.beginPath();
    targetCtx.moveTo(leftPts[0][0], leftPts[0][1]);
    for (var li = 1; li < leftPts.length; li++) targetCtx.lineTo(leftPts[li][0], leftPts[li][1]);
    for (var ri = rightPts.length - 1; ri >= 0; ri--) targetCtx.lineTo(rightPts[ri][0], rightPts[ri][1]);
    targetCtx.closePath();
    targetCtx.fill();

    function strokePolyline(pts) {
      targetCtx.beginPath();
      targetCtx.moveTo(pts[0][0], pts[0][1]);
      for (var k = 1; k < pts.length; k++) targetCtx.lineTo(pts[k][0], pts[k][1]);
      targetCtx.stroke();
    }

    var rimOuterGrad = targetCtx.createLinearGradient(0, 199, 0, 294);
    rimOuterGrad.addColorStop(0.00, 'rgba(255, 174, 102, 0.38)');
    rimOuterGrad.addColorStop(0.42, 'rgba(244, 88, 76, 0.30)');
    rimOuterGrad.addColorStop(0.78, 'rgba(214, 52, 74, 0.14)');
    rimOuterGrad.addColorStop(1.00, 'rgba(170, 20, 62, 0)');

    var rimCoreGrad = targetCtx.createLinearGradient(0, 199, 0, 294);
    rimCoreGrad.addColorStop(0.00, '#ffb26c');
    rimCoreGrad.addColorStop(0.36, '#ef564c');
    rimCoreGrad.addColorStop(0.72, 'rgba(228, 66, 74, 0.46)');
    rimCoreGrad.addColorStop(1.00, 'rgba(170, 20, 62, 0)');

    targetCtx.lineCap = 'round';
    targetCtx.lineJoin = 'round';

    targetCtx.strokeStyle = rimOuterGrad;
    targetCtx.lineWidth = 3.2;
    strokePolyline(leftPts);
    strokePolyline(rightPts);

    targetCtx.strokeStyle = rimCoreGrad;
    targetCtx.lineWidth = 1.4;
    strokePolyline(leftPts);
    strokePolyline(rightPts);

    var trackGrad = targetCtx.createLinearGradient(0, 206, 0, 290);
    trackGrad.addColorStop(0.0, 'rgba(255, 132, 92, 0.26)');
    trackGrad.addColorStop(0.65, 'rgba(212, 58, 74, 0.16)');
    trackGrad.addColorStop(1.0, 'rgba(160, 24, 62, 0)');
    targetCtx.strokeStyle = trackGrad;
    targetCtx.lineWidth = 0.95;
    strokePolyline(midLeftPts);
    strokePolyline(midRightPts);
    targetCtx.restore();
  }

  function makeRng(seed) {
    var s = seed >>> 0;
    return function() {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function drawSmoothBranch(ctx, ctrlPts, widths, color) {
    if (ctrlPts.length < 2) return;
    var samples = [];
    var segSamples = 14;
    for (var i = 0; i < ctrlPts.length - 1; i++) {
      var p0 = ctrlPts[Math.max(0, i - 1)];
      var p1 = ctrlPts[i];
      var p2 = ctrlPts[i + 1];
      var p3 = ctrlPts[Math.min(ctrlPts.length - 1, i + 2)];
      var w1 = widths[i];
      var w2 = widths[i + 1];
      var startStep = i === 0 ? 0 : 1;
      for (var j = startStep; j <= segSamples; j++) {
        var t = j / segSamples;
        var t2 = t * t;
        var t3 = t2 * t;
        var x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
        var y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
        var smoothT = t * t * (3 - 2 * t);
        var hw = w1 + (w2 - w1) * (0.65 * t + 0.35 * smoothT);
        samples.push([x, y, hw]);
      }
    }

    var leftSide = [];
    var rightSide = [];
    for (var k = 0; k < samples.length; k++) {
      var prev = samples[Math.max(0, k - 1)];
      var next = samples[Math.min(samples.length - 1, k + 1)];
      var dx = next[0] - prev[0];
      var dy = next[1] - prev[1];
      var len = Math.hypot(dx, dy) || 1;
      var nx = -dy / len;
      var ny = dx / len;
      var w = samples[k][2];
      leftSide.push([samples[k][0] + nx * w, samples[k][1] + ny * w]);
      rightSide.push([samples[k][0] - nx * w, samples[k][1] - ny * w]);
    }

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(leftSide[0][0], leftSide[0][1]);
    for (var li = 1; li < leftSide.length; li++) ctx.lineTo(leftSide[li][0], leftSide[li][1]);
    for (var ri = rightSide.length - 1; ri >= 0; ri--) ctx.lineTo(rightSide[ri][0], rightSide[ri][1]);
    ctx.closePath();
    ctx.fill();
  }

  function drawOrganicAcaciaCanopy(targetCtx, padSpecs, color, seed, rimTint) {
    var rng = makeRng(seed);
    var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (var p = 0; p < padSpecs.length; p++) {
      var pd = padSpecs[p];
      minX = Math.min(minX, pd.cx - pd.rx - 14);
      maxX = Math.max(maxX, pd.cx + pd.rx + 14);
      minY = Math.min(minY, pd.cy - pd.ry - 12);
      maxY = Math.max(maxY, pd.cy + pd.ry + 12);
    }
    var ox = Math.floor(minX);
    var oy = Math.floor(minY);
    var sw = Math.ceil(maxX - ox);
    var sh = Math.ceil(maxY - oy);

    treeScratch.width = Math.max(1, Math.round(sw * dpr));
    treeScratch.height = Math.max(1, Math.round(sh * dpr));
    treeScratchCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    treeScratchCtx.globalCompositeOperation = 'source-over';
    treeScratchCtx.clearRect(0, 0, sw, sh);

    treeScratchCtx.fillStyle = color;
    for (var i = 0; i < padSpecs.length; i++) {
      var pad = padSpecs[i];
      var lcx = pad.cx - ox;
      var lcy = pad.cy - oy;

      treeScratchCtx.beginPath();
      treeScratchCtx.ellipse(lcx, lcy + pad.ry * 0.16, pad.rx * 0.72, Math.max(1.2, pad.ry * 0.18), 0, 0, TWO_PI);
      treeScratchCtx.fill();

      var count = pad.density || 60;
      for (var j = 0; j < count; j++) {
        var u = rng() - rng();
        var edgeFrac = Math.abs(u);
        var archY = Math.sqrt(Math.max(0.05, 1.0 - edgeFrac * edgeFrac * 0.88));
        var v = rng();
        var px = lcx + u * pad.rx * (0.94 + 0.10 * (rng() - 0.5));
        var py = lcy + (0.28 - v * (0.55 + 0.65 * archY)) * pad.ry;

        var tuftRx = (2.4 + rng() * 5.2) * (1.08 - edgeFrac * 0.35);
        var tuftRy = (1.0 + rng() * 2.2) * (1.05 - edgeFrac * 0.28);
        var tilt = (rng() - 0.5) * 0.24 - u * 0.08;

        treeScratchCtx.beginPath();
        treeScratchCtx.ellipse(px, py, tuftRx, tuftRy, tilt, 0, TWO_PI);
        treeScratchCtx.fill();
      }

      for (var e = 0; e < 12; e++) {
        var sideSign = e < 6 ? -1 : 1;
        var tipX = lcx + sideSign * pad.rx * (0.78 + rng() * 0.32);
        var tipY = lcy + (rng() - 0.55) * pad.ry * 0.42;
        treeScratchCtx.beginPath();
        treeScratchCtx.ellipse(tipX, tipY, 1.8 + rng() * 3.2, 0.7 + rng() * 1.1, sideSign * (rng() * 0.18 - 0.06), 0, TWO_PI);
        treeScratchCtx.fill();
      }
    }

    treeScratchCtx.save();
    treeScratchCtx.globalCompositeOperation = 'destination-out';
    treeScratchCtx.fillStyle = '#000000';
    for (var pIdx = 0; pIdx < padSpecs.length; pIdx++) {
      var pdSpec = padSpecs[pIdx];
      var lcxH = pdSpec.cx - ox;
      var lcyH = pdSpec.cy - oy;
      var holes = pdSpec.holes !== undefined ? pdSpec.holes : Math.round((pdSpec.density || 50) * 0.28);
      for (var h = 0; h < holes; h++) {
        var hu = (rng() - 0.5) * 1.75;
        var hx = lcxH + hu * pdSpec.rx;
        var hy = lcyH + (rng() * 0.75 - 0.22) * pdSpec.ry;
        var hrx = 1.0 + rng() * 2.4;
        var hry = 0.65 + rng() * 1.15;
        treeScratchCtx.beginPath();
        treeScratchCtx.ellipse(hx, hy, hrx, hry, (rng() - 0.5) * 0.3, 0, TWO_PI);
        treeScratchCtx.fill();
      }
    }
    treeScratchCtx.restore();
    treeScratchCtx.globalCompositeOperation = 'source-over';

    if (rimTint) {
      treeScratchCtx.save();
      treeScratchCtx.globalCompositeOperation = 'source-atop';
      var rimGrad = treeScratchCtx.createLinearGradient(0, sh * 0.45, 0, sh);
      rimGrad.addColorStop(0.0, 'rgba(255, 100, 110, 0)');
      rimGrad.addColorStop(1.0, rimTint);
      treeScratchCtx.fillStyle = rimGrad;
      treeScratchCtx.fillRect(0, 0, sw, sh);
      treeScratchCtx.restore();
      treeScratchCtx.globalCompositeOperation = 'source-over';
    }

    targetCtx.save();
    targetCtx.drawImage(treeScratch, 0, 0, treeScratch.width, treeScratch.height, ox, oy, sw, sh);
    targetCtx.restore();
  }

  function drawWildGrassClump(ctx, cx, baseY, blades, scale, lean, color, seed) {
    var rng = makeRng(seed);
    ctx.save();
    ctx.fillStyle = color;
    for (var i = 0; i < blades; i++) {
      var frac = blades > 1 ? (i / (blades - 1) - 0.5) * 2 : 0;
      var bx = cx + frac * 5.2 * scale + (rng() - 0.5) * 1.4 * scale;
      var h = (3.4 + (1.0 - Math.abs(frac) * 0.52) * 5.5 + rng() * 3.2) * scale;
      var spread = (frac * 5.6 + lean * 2.2 + (rng() - 0.5) * 2.4) * scale;
      var tipX = bx + spread;
      var tipY = baseY - h;
      var ctrlX = bx + spread * 0.42;
      var ctrlY = baseY - h * 0.56;
      var baseHW = (0.45 + rng() * 0.42) * scale;

      ctx.beginPath();
      ctx.moveTo(bx - baseHW, baseY + 1.1);
      ctx.quadraticCurveTo(ctrlX - baseHW * 0.3, ctrlY, tipX, tipY);
      ctx.quadraticCurveTo(ctrlX + baseHW * 0.45, ctrlY, bx + baseHW, baseY + 1.1);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawScrubBush(ctx, cx, baseY, rx, ry, color, seed) {
    var rng = makeRng(seed);
    ctx.save();
    ctx.fillStyle = color;
    var count = 16;
    for (var i = 0; i < count; i++) {
      var t = (i / (count - 1) - 0.5) * 2;
      var dist = 1.0 - Math.abs(t) * 0.45;
      var x = cx + t * rx + (rng() - 0.5) * 2.2;
      var h = ry * (0.45 + 0.55 * dist) * (0.65 + rng() * 0.55);
      var lean = t * rx * 0.25 + (rng() - 0.5) * 3.0;
      ctx.beginPath();
      ctx.moveTo(x - 1.1, baseY + 0.8);
      ctx.quadraticCurveTo(x + lean * 0.4, baseY - h * 0.55, x + lean, baseY - h);
      ctx.quadraticCurveTo(x + lean * 0.5 + 1.1, baseY - h * 0.45, x + 1.2, baseY + 0.8);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawSavannaGrassAndBushes(targetCtx) {
    var grassRng = makeRng(91234);

    targetCtx.save();
    var seamMist = targetCtx.createLinearGradient(0, 196, 0, 203);
    seamMist.addColorStop(0.0, 'rgba(34, 2, 42, 0)');
    seamMist.addColorStop(0.55, 'rgba(34, 2, 42, 0.52)');
    seamMist.addColorStop(1.0, 'rgba(34, 2, 42, 0)');
    targetCtx.fillStyle = seamMist;
    targetCtx.fillRect(0, 196, 511, 7);
    targetCtx.fillRect(528, 196, LOGICAL_W - 528, 7);

    targetCtx.fillStyle = '#270334';
    for (var gx = 2; gx < LOGICAL_W; gx += 3.0) {
      if (gx > 507 && gx < 533) continue;
      var bh = 1.2 + grassRng() * 3.6;
      var bLean = (grassRng() - 0.46) * 2.8;
      var baseDrop = (grassRng() - 0.5) * 1.2;
      targetCtx.beginPath();
      targetCtx.moveTo(gx - 0.65, 200.6 + baseDrop);
      targetCtx.quadraticCurveTo(gx + bLean * 0.4, 200.0 + baseDrop - bh * 0.55, gx + bLean, 199.8 + baseDrop - bh);
      targetCtx.lineTo(gx + 0.65, 200.6 + baseDrop);
      targetCtx.closePath();
      targetCtx.fill();
    }
    targetCtx.restore();

    var clumpSpecs = [
      [16, 200, 11, 0.95, -0.25], [38, 201, 8, 0.68, 0.20], [58, 200, 12, 1.08, -0.15],
      [86, 201, 9, 0.74, 0.30], [116, 200, 13, 1.15, -0.10], [146, 201, 8, 0.66, 0.15],
      [184, 200, 12, 0.96, 0.25], [220, 201, 9, 0.72, -0.20], [258, 200, 11, 0.92, 0.15],
      [294, 201, 7, 0.60, -0.10], [386, 200, 10, 0.86, -0.22], [416, 201, 7, 0.64, 0.18],
      [474, 201, 9, 0.78, -0.15], [568, 201, 7, 0.58, 0.20], [634, 200, 11, 0.94, 0.12],
      [662, 201, 8, 0.70, -0.20], [708, 200, 10, 0.85, 0.18], [738, 200, 12, 1.02, -0.22]
    ];
    for (var ci = 0; ci < clumpSpecs.length; ci++) {
      var cs = clumpSpecs[ci];
      drawWildGrassClump(targetCtx, cs[0], cs[1], cs[2], cs[3], cs[4], '#250334', 3000 + ci * 97);
    }

    drawScrubBush(targetCtx, 132, 201, 13, 6.0, '#240334', 4401);
    drawScrubBush(targetCtx, 650, 201, 14, 6.2, '#240334', 4417);
    drawScrubBush(targetCtx, 732, 201, 15, 6.6, '#230334', 4423);
  }

  function drawSavannaTreesAndGrass(targetCtx) {
    drawSavannaGrassAndBushes(targetCtx);

    var farCol = '#240434';
    drawSmoothBranch(targetCtx, [[669, 202], [668, 191], [666, 179]], [2.2, 1.3, 0.75], farCol);
    drawSmoothBranch(targetCtx, [[667, 189], [662, 184], [657, 179]], [1.1, 0.75, 0.45], farCol);
    drawSmoothBranch(targetCtx, [[667, 188], [672, 183], [677, 178]], [1.1, 0.75, 0.45], farCol);

    drawSmoothBranch(targetCtx, [[692, 202], [691, 189], [692, 174]], [2.5, 1.5, 0.8], farCol);
    drawSmoothBranch(targetCtx, [[691, 187], [685, 180], [679, 175]], [1.2, 0.8, 0.45], farCol);
    drawSmoothBranch(targetCtx, [[691, 186], [697, 180], [703, 175]], [1.2, 0.8, 0.45], farCol);

    drawSmoothBranch(targetCtx, [[715, 202], [716, 191], [718, 178]], [2.2, 1.3, 0.75], farCol);
    drawSmoothBranch(targetCtx, [[716, 189], [711, 183], [706, 178]], [1.1, 0.75, 0.45], farCol);
    drawSmoothBranch(targetCtx, [[716, 188], [722, 183], [728, 177]], [1.1, 0.75, 0.45], farCol);

    drawOrganicAcaciaCanopy(
      targetCtx,
      [
        { cx: 666, cy: 175, rx: 22, ry: 7.5, density: 44, holes: 12 },
        { cx: 693, cy: 170, rx: 32, ry: 9.5, density: 62, holes: 16 },
        { cx: 719, cy: 174, rx: 23, ry: 7.5, density: 44, holes: 12 }
      ],
      farCol,
      7101,
      'rgba(255, 86, 108, 0.16)'
    );

    var midCol = '#1f0333';
    drawSmoothBranch(targetCtx, [[445, 203], [444, 194], [443, 182], [442, 168]], [5.4, 2.7, 1.85, 1.05], midCol);
    drawSmoothBranch(targetCtx, [[443, 180], [431, 171], [414, 162]], [1.65, 1.05, 0.5], midCol);
    drawSmoothBranch(targetCtx, [[442, 176], [435, 165], [428, 157]], [1.35, 0.85, 0.42], midCol);
    drawSmoothBranch(targetCtx, [[443, 175], [450, 165], [458, 157]], [1.35, 0.85, 0.42], midCol);
    drawSmoothBranch(targetCtx, [[443, 180], [457, 171], [472, 163]], [1.65, 1.05, 0.5], midCol);

    drawOrganicAcaciaCanopy(
      targetCtx,
      [
        { cx: 443, cy: 155, rx: 44, ry: 10.5, density: 85, holes: 22 },
        { cx: 416, cy: 161, rx: 19, ry: 5.5, density: 34, holes: 9 },
        { cx: 468, cy: 162, rx: 20, ry: 5.5, density: 34, holes: 9 }
      ],
      midCol,
      7209,
      'rgba(255, 92, 112, 0.18)'
    );

    var heroCol = '#18022d';
    drawSmoothBranch(targetCtx, [[346, 204], [345, 192], [347, 174], [347, 152]], [9.6, 4.6, 3.3, 2.3], heroCol);
    drawSmoothBranch(targetCtx, [[344, 194], [338, 200], [333, 204]], [2.8, 1.6, 0.7], heroCol);
    drawSmoothBranch(targetCtx, [[348, 194], [354, 200], [359, 204]], [2.8, 1.6, 0.7], heroCol);

    drawSmoothBranch(targetCtx, [[347, 158], [326, 144], [298, 133], [268, 125]], [2.45, 1.75, 1.1, 0.5], heroCol);
    drawSmoothBranch(targetCtx, [[316, 140], [302, 129], [288, 120]], [1.45, 0.9, 0.45], heroCol);
    drawSmoothBranch(targetCtx, [[347, 155], [336, 138], [324, 123], [312, 114]], [2.1, 1.45, 0.95, 0.45], heroCol);
    drawSmoothBranch(targetCtx, [[347, 154], [352, 136], [359, 120], [364, 112]], [2.1, 1.4, 0.85, 0.42], heroCol);
    drawSmoothBranch(targetCtx, [[348, 157], [369, 143], [392, 133], [416, 124]], [2.35, 1.7, 1.05, 0.5], heroCol);
    drawSmoothBranch(targetCtx, [[378, 139], [390, 127], [402, 118]], [1.35, 0.85, 0.42], heroCol);

    drawOrganicAcaciaCanopy(
      targetCtx,
      [
        { cx: 344, cy: 112, rx: 92, ry: 17.5, density: 145, holes: 36 },
        { cx: 288, cy: 123, rx: 38, ry: 8.0, density: 56, holes: 15 },
        { cx: 398, cy: 124, rx: 36, ry: 8.0, density: 54, holes: 14 },
        { cx: 345, cy: 102, rx: 58, ry: 9.5, density: 75, holes: 16 }
      ],
      heroCol,
      7331,
      'rgba(255, 88, 110, 0.16)'
    );

    var fgCol = '#130127';
    targetCtx.save();
    var hillGrad = targetCtx.createLinearGradient(0, 222, 0, COURT_Y);
    hillGrad.addColorStop(0, '#17022c');
    hillGrad.addColorStop(1, '#100120');
    targetCtx.fillStyle = hillGrad;
    targetCtx.beginPath();
    targetCtx.moveTo(0, 222);
    targetCtx.bezierCurveTo(44, 225, 76, 236, 102, 252);
    targetCtx.bezierCurveTo(126, 267, 138, 284, 149, 300);
    targetCtx.lineTo(0, 300);
    targetCtx.closePath();
    targetCtx.fill();
    targetCtx.restore();

    drawScrubBush(targetCtx, 14, 226, 20, 10, fgCol, 8101);
    drawScrubBush(targetCtx, 74, 240, 14, 7, fgCol, 8111);
    drawWildGrassClump(targetCtx, 92, 249, 10, 0.95, 0.25, fgCol, 8201);
    drawWildGrassClump(targetCtx, 112, 264, 9, 0.82, 0.35, fgCol, 8209);

    drawSmoothBranch(targetCtx, [[16, 242], [35, 212], [50, 182], [53, 144], [61, 104], [58, 70], [49, 48]], [11.2, 8.2, 6.2, 4.9, 3.5, 2.0, 0.85], fgCol);
    drawSmoothBranch(targetCtx, [[51, 152], [32, 135], [14, 120], [-6, 104]], [3.6, 2.4, 1.5, 0.75], fgCol);
    drawSmoothBranch(targetCtx, [[22, 128], [18, 111], [10, 96]], [1.4, 0.85, 0.35], fgCol);
    drawSmoothBranch(targetCtx, [[59, 102], [38, 86], [16, 72], [-6, 58]], [2.9, 1.9, 1.15, 0.6], fgCol);
    drawSmoothBranch(targetCtx, [[30, 81], [27, 66], [20, 52]], [1.15, 0.65, 0.28], fgCol);

    drawSmoothBranch(targetCtx, [[53, 142], [84, 121], [116, 105], [148, 92], [175, 80]], [3.7, 2.65, 1.85, 1.15, 0.45], fgCol);
    drawSmoothBranch(targetCtx, [[96, 114], [106, 98], [118, 84]], [1.5, 0.85, 0.35], fgCol);
    drawSmoothBranch(targetCtx, [[138, 96], [150, 82], [163, 66]], [1.25, 0.75, 0.32], fgCol);
    drawSmoothBranch(targetCtx, [[156, 88], [168, 93], [178, 90]], [0.85, 0.48, 0.24], fgCol);

    drawSmoothBranch(targetCtx, [[60, 102], [90, 84], [122, 70], [150, 58]], [2.5, 1.7, 1.0, 0.4], fgCol);
    drawSmoothBranch(targetCtx, [[108, 76], [122, 62], [137, 50]], [1.15, 0.65, 0.28], fgCol);
    drawSmoothBranch(targetCtx, [[58, 74], [84, 60], [114, 52], [134, 48]], [1.9, 1.15, 0.55, 0.28], fgCol);
    drawSmoothBranch(targetCtx, [[54, 62], [41, 53], [22, 47]], [1.65, 0.95, 0.38], fgCol);

    drawOrganicAcaciaCanopy(
      targetCtx,
      [
        { cx: 122, cy: 52, rx: 28, ry: 4.5, density: 28, holes: 10 },
        { cx: 42, cy: 52, rx: 22, ry: 4.2, density: 24, holes: 8 },
        { cx: 152, cy: 61, rx: 14, ry: 3.2, density: 14, holes: 4 }
      ],
      fgCol,
      8305,
      null
    );
  }

  // ================================================================
  // Score Ring HUD, Sprites, and Cached Background Baking
  // ================================================================
  function drawScoreGroup(targetCtx, count, startX, stepX, colorSpec, darkBack) {
    var r = 8.2;
    var y = 26;
    for (var i = 0; i < WIN_POINTS; i++) {
      var cx = startX + i * stepX;
      targetCtx.save();
      if (i < count) {
        targetCtx.shadowColor = colorSpec.scoreFill;
        targetCtx.shadowBlur = 11;
        targetCtx.fillStyle = colorSpec.scoreFill;
        targetCtx.beginPath();
        targetCtx.arc(cx, y, r, 0, TWO_PI);
        targetCtx.fill();
        targetCtx.shadowBlur = 0;
        targetCtx.strokeStyle = 'rgba(255, 255, 255, 0.38)';
        targetCtx.lineWidth = 0.8;
        targetCtx.stroke();
      } else {
        if (darkBack) {
          targetCtx.shadowColor = 'rgba(6, 2, 20, 0.85)';
          targetCtx.shadowBlur = 6;
        }
        targetCtx.strokeStyle = colorSpec.scoreRing;
        targetCtx.lineWidth = 1.6;
        targetCtx.beginPath();
        targetCtx.arc(cx, y, r, 0, TWO_PI);
        targetCtx.stroke();
      }
      targetCtx.restore();
    }
  }

  function bakeScoreCache(leftScore, rightScore) {
    var p = PALETTES[currentPaletteKey];
    var w = Math.round(LOGICAL_W * dpr);
    var h = Math.round(SCORE_LAYER_H * dpr);
    scoreCanvas.width = w;
    scoreCanvas.height = h;
    scoreCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    scoreCtx.clearRect(0, 0, LOGICAL_W, SCORE_LAYER_H);

    var darkBack = p.sceneType === 'cave';
    drawScoreGroup(scoreCtx, leftScore, 30, 27, p.leftSlime, darkBack);
    drawScoreGroup(scoreCtx, rightScore, LOGICAL_W - 30, -27, p.rightSlime, darkBack);

    cachedScoreLeft = leftScore;
    cachedScoreRight = rightScore;
    cachedScorePalette = currentPaletteKey;
    cachedScoreDpr = dpr;
  }

  function bakeBackgroundCache() {
    var p = PALETTES[currentPaletteKey];
    var w = Math.round(LOGICAL_W * dpr);
    var h = Math.round(LOGICAL_H * dpr);

    skyCanvas.width = w;
    skyCanvas.height = h;
    skyCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    skylineCanvas.width = w;
    skylineCanvas.height = h;
    skylineCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    skylineCtx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);

    cloudFarCanvas.width = w;
    cloudFarCanvas.height = Math.round(CLOUD_LAYER_H * dpr);
    cloudFarCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cloudFarCtx.clearRect(0, 0, LOGICAL_W, CLOUD_LAYER_H);

    cloudNearCanvas.width = w;
    cloudNearCanvas.height = Math.round(CLOUD_LAYER_H * dpr);
    cloudNearCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cloudNearCtx.clearRect(0, 0, LOGICAL_W, CLOUD_LAYER_H);

    if (p.sceneType === 'savanna') {
      var savSkyGrad = skyCtx.createLinearGradient(0, 0, 0, 214);
      for (var si = 0; si < p.skyStops.length; si++) {
        savSkyGrad.addColorStop(p.skyStops[si][0], p.skyStops[si][1]);
      }
      skyCtx.fillStyle = savSkyGrad;
      skyCtx.fillRect(0, 0, LOGICAL_W, COURT_Y);

      drawSavannaSun(skyCtx, 571, 152, 77);

      var savFloorGrad = skyCtx.createLinearGradient(0, COURT_Y, 0, LOGICAL_H);
      for (var sfi = 0; sfi < p.floorStops.length; sfi++) {
        savFloorGrad.addColorStop(p.floorStops[sfi][0], p.floorStops[sfi][1]);
      }
      skyCtx.fillStyle = savFloorGrad;
      skyCtx.fillRect(0, COURT_Y, LOGICAL_W, LOGICAL_H - COURT_Y);

      drawSavannaMountains(skylineCtx);
      drawSavannaPlains(skylineCtx);
      drawSavannaTrail(skylineCtx);
      drawSavannaTreesAndGrass(skylineCtx);
      return;
    }

    if (p.sceneType === 'cave') {
      if (caveBgReady && caveBgImg.complete && caveBgImg.naturalWidth > 0) {
        var nw = caveBgImg.naturalWidth;
        var nh = caveBgImg.naturalHeight;
        var topCut = Math.round(nh * 0.796);
        var botStart = Math.round(nh * 0.810);
        skyCtx.drawImage(caveBgImg, 0, 0, nw, topCut, 0, 0, LOGICAL_W, COURT_Y);
        skyCtx.drawImage(caveBgImg, 0, botStart, nw, nh - botStart, 0, COURT_Y, LOGICAL_W, LOGICAL_H - COURT_Y);
        return;
      }
      // Graceful fallback while cave_neon.webp is loading
      var fallbackCaveSky = skyCtx.createLinearGradient(0, 0, 0, COURT_Y);
      for (var ci = 0; ci < p.skyStops.length; ci++) {
        fallbackCaveSky.addColorStop(p.skyStops[ci][0], p.skyStops[ci][1]);
      }
      skyCtx.fillStyle = fallbackCaveSky;
      skyCtx.fillRect(0, 0, LOGICAL_W, COURT_Y);

      var fallbackCaveFloor = skyCtx.createLinearGradient(0, COURT_Y, 0, LOGICAL_H);
      for (var cfi = 0; cfi < p.floorStops.length; cfi++) {
        fallbackCaveFloor.addColorStop(p.floorStops[cfi][0], p.floorStops[cfi][1]);
      }
      skyCtx.fillStyle = fallbackCaveFloor;
      skyCtx.fillRect(0, COURT_Y, LOGICAL_W, LOGICAL_H - COURT_Y);
      return;
    }

    // Level 1: Neon City + 2-layer Drifting Clouds + 3-layer Muted Skyline
    var skyGrad = skyCtx.createLinearGradient(0, 0, 0, COURT_Y);
    for (var i = 0; i < p.skyStops.length; i++) {
      skyGrad.addColorStop(p.skyStops[i][0], p.skyStops[i][1]);
    }
    skyCtx.fillStyle = skyGrad;
    skyCtx.fillRect(0, 0, LOGICAL_W, COURT_Y);

    skyCtx.save();
    skyCtx.translate(LOGICAL_W / 2, COURT_Y);
    skyCtx.scale(1.65, 0.72);
    var rad = skyCtx.createRadialGradient(0, 0, 10, 0, 0, 320);
    rad.addColorStop(0, p.horizonGlow[0]);
    rad.addColorStop(0.55, p.horizonGlow[1]);
    rad.addColorStop(1, p.horizonGlow[2]);
    skyCtx.fillStyle = rad;
    skyCtx.beginPath();
    skyCtx.arc(0, 0, 320, Math.PI, TWO_PI);
    skyCtx.fill();
    skyCtx.restore();

    var floorGrad = skyCtx.createLinearGradient(0, COURT_Y, 0, LOGICAL_H);
    for (var fi = 0; fi < p.floorStops.length; fi++) {
      floorGrad.addColorStop(p.floorStops[fi][0], p.floorStops[fi][1]);
    }
    skyCtx.fillStyle = floorGrad;
    skyCtx.fillRect(0, COURT_Y, LOGICAL_W, LOGICAL_H - COURT_Y);

    bakeCloudLayers();

    for (var f = 0; f < FAR_BUILDINGS.length; f++) {
      drawBuildingSilhouette(skylineCtx, FAR_BUILDINGS[f], p.skylineFar, p.windowRgb, 0);
    }
    for (var m = 0; m < MID_BUILDINGS.length; m++) {
      drawBuildingSilhouette(skylineCtx, MID_BUILDINGS[m], p.skylineMid, p.windowRgb, 0.14);
    }
    for (var n = 0; n < NEAR_BUILDINGS.length; n++) {
      drawBuildingSilhouette(skylineCtx, NEAR_BUILDINGS[n], p.skylineNear, p.windowRgb, 0.28);
    }
  }

  function bakeNetSprite() {
    var p = PALETTES[currentPaletteKey];
    var lw = NET_W + NET_PAD * 2;
    var lh = NET_H + NET_PAD * 2;
    netCanvas.width = Math.round(lw * dpr);
    netCanvas.height = Math.round(lh * dpr);
    netCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    netCtx.clearRect(0, 0, lw, lh);

    var cx = lw / 2;
    var y0 = NET_PAD;
    var barW = NET_W;

    netCtx.save();
    netCtx.shadowColor = p.netPostGlow;
    netCtx.shadowBlur = 14;
    netCtx.fillStyle = p.netPostColor;
    netCtx.beginPath();
    if (typeof netCtx.roundRect === 'function') {
      netCtx.roundRect(cx - barW / 2, y0, barW, NET_H, [2, 2, 0, 0]);
    } else {
      netCtx.rect(cx - barW / 2, y0, barW, NET_H);
    }
    netCtx.fill();
    netCtx.shadowBlur = 6;
    netCtx.fill();
    netCtx.restore();
  }

  function bakeBallSprite() {
    var p = PALETTES[currentPaletteKey];
    var size = (BALL_R + BALL_PAD) * 2;
    ballCanvas.width = Math.round(size * dpr);
    ballCanvas.height = Math.round(size * dpr);
    ballCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ballCtx.clearRect(0, 0, size, size);

    var cx = size / 2;
    var cy = size / 2;

    ballCtx.save();
    ballCtx.shadowColor = p.ballGlow;
    ballCtx.shadowBlur = 15;
    ballCtx.fillStyle = p.ballGlow;
    ballCtx.beginPath();
    ballCtx.arc(cx, cy, BALL_R, 0, TWO_PI);
    ballCtx.fill();
    ballCtx.restore();

    ballCtx.save();
    ballCtx.beginPath();
    ballCtx.arc(cx, cy, BALL_R, 0, TWO_PI);
    ballCtx.clip();

    var grad = ballCtx.createRadialGradient(
      cx - BALL_R * 0.28, cy - BALL_R * 0.28, BALL_R * 0.12,
      cx, cy, BALL_R * 1.1
    );
    grad.addColorStop(0, p.ballCoreLight);
    grad.addColorStop(0.68, p.ballCoreMid);
    grad.addColorStop(1, p.ballCoreEdge);
    ballCtx.fillStyle = grad;
    ballCtx.fillRect(cx - BALL_R - 1, cy - BALL_R - 1, BALL_R * 2 + 2, BALL_R * 2 + 2);

    ballCtx.strokeStyle = p.ballSeam;
    ballCtx.lineWidth = 1.25;
    ballCtx.lineCap = 'round';
    for (var s = 0; s < 3; s++) {
      ballCtx.save();
      ballCtx.translate(cx, cy);
      ballCtx.rotate(s * (TWO_PI / 3));

      ballCtx.beginPath();
      ballCtx.moveTo(0, 0);
      ballCtx.quadraticCurveTo(BALL_R * 0.56, -BALL_R * 0.22, BALL_R * 1.05, -BALL_R * 0.45);
      ballCtx.stroke();

      ballCtx.beginPath();
      ballCtx.moveTo(BALL_R * 0.28, -BALL_R * 0.14);
      ballCtx.quadraticCurveTo(BALL_R * 0.42, BALL_R * 0.46, 0.08 * BALL_R, BALL_R * 1.04);
      ballCtx.stroke();

      ballCtx.beginPath();
      ballCtx.moveTo(BALL_R * 0.58, -BALL_R * 0.26);
      ballCtx.quadraticCurveTo(BALL_R * 0.72, BALL_R * 0.34, BALL_R * 0.48, BALL_R * 0.94);
      ballCtx.stroke();

      ballCtx.restore();
    }
    ballCtx.restore();

    ballCtx.strokeStyle = 'rgba(255, 245, 255, 0.8)';
    ballCtx.lineWidth = 0.8;
    ballCtx.beginPath();
    ballCtx.arc(cx, cy, BALL_R - 0.3, 0, TWO_PI);
    ballCtx.stroke();
  }

  function traceSlimeDome(targetCtx, cx, baseY, r) {
    var f = 2.0;
    targetCtx.beginPath();
    targetCtx.moveTo(cx - r + f, baseY);
    targetCtx.arc(cx, baseY, r, Math.PI, TWO_PI);
    targetCtx.arcTo(cx + r, baseY, cx + r - f, baseY, f);
    targetCtx.lineTo(cx - r + f, baseY);
    targetCtx.closePath();
  }

  function drawSlimeSpecular(targetCtx, cx, baseY, r, isLeft) {
    targetCtx.save();
    targetCtx.translate(cx, baseY);
    if (!isLeft) targetCtx.scale(-1, 1);

    // 1. Plump curved glossy pill inside dome
    targetCtx.save();
    var rMid = r * 0.805;
    var aMid = -102 * DEG;
    targetCtx.fillStyle = '#ffffff';
    targetCtx.strokeStyle = 'rgba(255, 255, 255, 0.96)';
    targetCtx.shadowColor = 'rgba(255, 255, 255, 0.55)';
    targetCtx.shadowBlur = 1.6;
    targetCtx.lineWidth = r * 0.102;
    targetCtx.lineCap = 'round';
    targetCtx.beginPath();
    targetCtx.arc(0, 0, rMid, -108.5 * DEG, -95.5 * DEG);
    targetCtx.stroke();

    targetCtx.translate(Math.cos(aMid) * rMid, Math.sin(aMid) * rMid);
    targetCtx.rotate(aMid + Math.PI / 2);
    targetCtx.beginPath();
    targetCtx.ellipse(0, 0, r * 0.135, r * 0.062, 0, 0, TWO_PI);
    targetCtx.fill();
    targetCtx.restore();

    // 2. Tilted lower glossy droplet highlight
    targetCtx.save();
    targetCtx.fillStyle = 'rgba(255, 255, 255, 0.96)';
    targetCtx.shadowColor = 'rgba(255, 255, 255, 0.5)';
    targetCtx.shadowBlur = 1.2;
    targetCtx.translate(-0.386 * r, -0.669 * r);
    targetCtx.rotate(-31 * DEG);
    targetCtx.beginPath();
    targetCtx.ellipse(0, 0, r * 0.048, r * 0.032, 0, 0, TWO_PI);
    targetCtx.fill();
    targetCtx.restore();

    targetCtx.restore();
  }

  function bakeSlimeSprite(targetCanvas, targetCtx, spec, isLeft) {
    var w = (SLIME_R + SLIME_PAD) * 2;
    var h = SLIME_R + SLIME_PAD * 2;
    targetCanvas.width = Math.round(w * dpr);
    targetCanvas.height = Math.round(h * dpr);
    targetCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    targetCtx.clearRect(0, 0, w, h);

    var cx = w / 2;
    var baseY = h - SLIME_PAD;

    targetCtx.save();
    traceSlimeDome(targetCtx, cx, baseY, SLIME_R);
    targetCtx.shadowColor = spec.glow;
    targetCtx.shadowBlur = 16;
    targetCtx.fillStyle = spec.mid;
    targetCtx.fill();
    targetCtx.shadowBlur = 7;
    targetCtx.strokeStyle = spec.rim;
    targetCtx.lineWidth = 2.6;
    targetCtx.stroke();
    targetCtx.restore();

    targetCtx.save();
    traceSlimeDome(targetCtx, cx, baseY, SLIME_R);
    targetCtx.clip();

    var bodyGrad = targetCtx.createLinearGradient(cx, baseY - SLIME_R, cx, baseY);
    bodyGrad.addColorStop(0.00, spec.top);
    bodyGrad.addColorStop(0.48, spec.mid);
    bodyGrad.addColorStop(1.00, spec.bottom);
    targetCtx.fillStyle = bodyGrad;
    targetCtx.fillRect(cx - SLIME_R - 2, baseY - SLIME_R - 2, SLIME_R * 2 + 4, SLIME_R + 4);

    drawSlimeSpecular(targetCtx, cx, baseY, SLIME_R, isLeft);
    targetCtx.restore();

    targetCtx.save();
    traceSlimeDome(targetCtx, cx, baseY, SLIME_R);
    var rimGrad = targetCtx.createLinearGradient(cx, baseY - SLIME_R, cx, baseY);
    rimGrad.addColorStop(0.00, spec.rimTop);
    rimGrad.addColorStop(0.55, spec.rim);
    rimGrad.addColorStop(1.00, spec.rimBottom);
    targetCtx.strokeStyle = rimGrad;
    targetCtx.lineWidth = 2.4;
    targetCtx.stroke();

    var apexBoost = targetCtx.createRadialGradient(cx, baseY - SLIME_R, 1, cx, baseY - SLIME_R, SLIME_R * 0.78);
    apexBoost.addColorStop(0.00, 'rgba(255, 255, 255, 0.72)');
    apexBoost.addColorStop(0.50, 'rgba(255, 255, 255, 0.22)');
    apexBoost.addColorStop(1.00, 'rgba(255, 255, 255, 0)');
    targetCtx.strokeStyle = apexBoost;
    targetCtx.lineCap = 'round';
    targetCtx.lineWidth = 1.9;
    targetCtx.beginPath();
    targetCtx.arc(cx, baseY, SLIME_R, -142 * DEG, -38 * DEG);
    targetCtx.stroke();
    targetCtx.restore();
  }

  function ensureStaticCaches() {
    if (cachesBuiltFor === currentPaletteKey && cachesBuiltDpr === dpr) return;
    var p = PALETTES[currentPaletteKey];
    bakeBackgroundCache();
    bakeNetSprite();
    bakeBallSprite();
    bakeSlimeSprite(slimeLeftCanvas, slimeLeftCtx, p.leftSlime, true);
    bakeSlimeSprite(slimeRightCanvas, slimeRightCtx, p.rightSlime, false);
    cachesBuiltFor = currentPaletteKey;
    cachesBuiltDpr = dpr;
  }

  // ================================================================
  // Scene Rendering + WebGL/2D Compositing
  // ================================================================
  function drawSlimeEye(targetCtx, sx, sy, isLeft, ballX, ballY) {
    // Exact Classic eye geometry: eyeX = x +- r/4 (in units -> SLIME_R * 0.50), eyeY = y + r/2 (-> SLIME_R * 0.50)
    var eyeX = sx + (isLeft ? 1 : -1) * (SLIME_R * 0.50);
    var eyeY = sy - SLIME_R * 0.50;
    var eyeR = SLIME_R * 0.25;   // SLIME_R / 4
    var pupilR = SLIME_R * 0.125; // SLIME_R / 8

    targetCtx.fillStyle = '#ffffff';
    targetCtx.beginPath();
    targetCtx.arc(eyeX, eyeY, eyeR, 0, TWO_PI);
    targetCtx.fill();

    var dx = ballX - eyeX;
    var dy = ballY - eyeY;
    var dist = Math.sqrt(dx * dx + dy * dy);
    var px = dist > 0 ? eyeX + (dx / dist) * pupilR : eyeX;
    var py = dist > 0 ? eyeY + (dy / dist) * pupilR : eyeY;

    targetCtx.fillStyle = '#070614';
    targetCtx.beginPath();
    targetCtx.arc(px, py, pupilR, 0, TWO_PI);
    targetCtx.fill();
  }

  function renderVectorScene(targetCtx, frame, draw2DFloor) {
    var p = PALETTES[currentPaletteKey];
    var showSprites = frame.showSprites !== false;
    var showScores = frame.showScores !== false;
    var lx = frame.lx;
    var ly = frame.ly;
    var rx = frame.rx;
    var ry = frame.ry;
    var bx = frame.bx;
    var by = frame.by;
    var brot = frame.brot || 0;

    var leftScreenY = COURT_Y - ly;
    var rightScreenY = COURT_Y - ry;
    var ballScreenY = COURT_Y - by;

    targetCtx.setTransform(1, 0, 0, 1, 0, 0);
    targetCtx.drawImage(skyCanvas, 0, 0);
    targetCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (p.sceneType === 'city') {
      targetCtx.save();
      targetCtx.beginPath();
      targetCtx.rect(0, 0, LOGICAL_W, COURT_Y);
      targetCtx.clip();
      drawWrappedCloudLayer(targetCtx, cloudFarCanvas, 2.4);
      drawWrappedCloudLayer(targetCtx, cloudNearCanvas, 5.2);
      targetCtx.restore();
    }

    if (p.sceneType !== 'cave') {
      targetCtx.setTransform(1, 0, 0, 1, 0, 0);
      targetCtx.drawImage(skylineCanvas, 0, 0);
      targetCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    if (showScores && cachedScoreDpr > 0) {
      targetCtx.setTransform(1, 0, 0, 1, 0, 0);
      targetCtx.drawImage(scoreCanvas, 0, 0);
      targetCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    if (draw2DFloor) {
      targetCtx.save();
      targetCtx.beginPath();
      targetCtx.rect(0, COURT_Y, LOGICAL_W, LOGICAL_H - COURT_Y);
      targetCtx.clip();

      targetCtx.globalCompositeOperation = 'lighter';
      if (showSprites) {
        function draw2DPool(cx, slimeY, spec) {
          var fade = Math.max(0.16, 1 - slimeY / 210);
          var rxPool = SLIME_R * 1.25 + slimeY * 0.12;
          targetCtx.save();
          targetCtx.translate(cx, COURT_Y);
          targetCtx.scale(1, 66 / rxPool);
          var g = targetCtx.createRadialGradient(0, 0, 2, 0, 0, rxPool);
          g.addColorStop(0.0, 'rgba(' + spec.reflectCoreRgb + ', ' + (0.48 * fade).toFixed(3) + ')');
          g.addColorStop(0.42, 'rgba(' + spec.reflectRgb + ', ' + (0.30 * fade).toFixed(3) + ')');
          g.addColorStop(1.0, 'rgba(' + spec.reflectRgb + ', 0)');
          targetCtx.fillStyle = g;
          targetCtx.beginPath();
          targetCtx.arc(0, 0, rxPool, 0, Math.PI);
          targetCtx.fill();
          targetCtx.restore();
        }
        draw2DPool(lx, ly, p.leftSlime);
        draw2DPool(rx, ry, p.rightSlime);

        var gNet = targetCtx.createLinearGradient(0, COURT_Y, 0, COURT_Y + 52);
        gNet.addColorStop(0, 'rgba(' + p.netReflectRgb + ', 0.36)');
        gNet.addColorStop(1, 'rgba(' + p.netReflectRgb + ', 0)');
        targetCtx.fillStyle = gNet;
        targetCtx.fillRect(LOGICAL_W / 2 - NET_W * 0.5, COURT_Y, NET_W, 52);
      }

      for (var i = 1; i <= 14; i++) {
        var gy = COURT_Y + Math.pow(i / 14, 1.45) * (LOGICAL_H - COURT_Y - 1);
        targetCtx.fillStyle = 'rgba(' + p.rippleLineRgb + ', 0.22)';
        targetCtx.fillRect(0, gy, LOGICAL_W, 1.2);
      }
      targetCtx.restore();
    }

    if (showSprites) {
      targetCtx.save();
      targetCtx.beginPath();
      targetCtx.rect(0, 0, LOGICAL_W, COURT_Y);
      targetCtx.clip();

      if (ballTrail.length > 1) {
        targetCtx.save();
        targetCtx.globalCompositeOperation = 'lighter';
        for (var ti = 0; ti < ballTrail.length; ti++) {
          var pt = ballTrail[ti];
          var frac = (ti + 1) / (ballTrail.length + 1);
          var tr = BALL_R * (0.28 + 0.52 * frac);
          targetCtx.fillStyle = 'rgba(' + p.trailRgb + ', ' + (0.24 * frac * frac).toFixed(3) + ')';
          targetCtx.beginPath();
          targetCtx.arc(pt.x, COURT_Y - pt.y, tr, 0, TWO_PI);
          targetCtx.fill();
        }
        targetCtx.restore();
      }

      if (hitShockwave.active && hitShockwave.age < 1.0) {
        var fade = Math.max(0, 1.0 - hitShockwave.age);
        var alphaFade = fade * fade;
        var swRadius = 11 + hitShockwave.age * 24;
        targetCtx.save();
        targetCtx.globalCompositeOperation = 'lighter';
        targetCtx.strokeStyle = hitShockwave.color;
        targetCtx.globalAlpha = alphaFade * 0.24;
        targetCtx.lineWidth = 1.4 * alphaFade + 0.4;
        targetCtx.beginPath();
        targetCtx.arc(hitShockwave.x, COURT_Y - hitShockwave.y, swRadius, 0, TWO_PI);
        targetCtx.stroke();
        targetCtx.restore();
      }

      var netDrawW = NET_W + NET_PAD * 2;
      var netDrawH = NET_H + NET_PAD * 2;
      targetCtx.drawImage(
        netCanvas,
        LOGICAL_W / 2 - netDrawW / 2,
        COURT_Y - NET_H - NET_PAD,
        netDrawW,
        netDrawH
      );

      var ballSize = (BALL_R + BALL_PAD) * 2;
      targetCtx.save();
      targetCtx.translate(bx, ballScreenY);
      targetCtx.rotate(brot);
      targetCtx.drawImage(ballCanvas, -ballSize / 2, -ballSize / 2, ballSize, ballSize);
      targetCtx.restore();

      var slimeDrawW = (SLIME_R + SLIME_PAD) * 2;
      var slimeDrawH = SLIME_R + SLIME_PAD * 2;
      targetCtx.drawImage(
        slimeLeftCanvas,
        lx - slimeDrawW / 2,
        leftScreenY - (slimeDrawH - SLIME_PAD),
        slimeDrawW,
        slimeDrawH
      );
      targetCtx.drawImage(
        slimeRightCanvas,
        rx - slimeDrawW / 2,
        rightScreenY - (slimeDrawH - SLIME_PAD),
        slimeDrawW,
        slimeDrawH
      );

      drawSlimeEye(targetCtx, lx, leftScreenY, true, bx, ballScreenY);
      drawSlimeEye(targetCtx, rx, rightScreenY, false, bx, ballScreenY);
      targetCtx.restore();
    }

    if (draw2DFloor) {
      targetCtx.save();
      targetCtx.strokeStyle = p.horizonOuterGlow;
      targetCtx.lineWidth = 8;
      targetCtx.beginPath();
      targetCtx.moveTo(0, COURT_Y);
      targetCtx.lineTo(LOGICAL_W, COURT_Y);
      targetCtx.stroke();

      targetCtx.strokeStyle = p.horizonGlowColor;
      targetCtx.lineWidth = 3.2;
      targetCtx.beginPath();
      targetCtx.moveTo(0, COURT_Y);
      targetCtx.lineTo(LOGICAL_W, COURT_Y);
      targetCtx.stroke();

      targetCtx.strokeStyle = p.horizonCore;
      targetCtx.lineWidth = 1.8;
      targetCtx.beginPath();
      targetCtx.moveTo(0, COURT_Y);
      targetCtx.lineTo(LOGICAL_W, COURT_Y);
      targetCtx.stroke();
      targetCtx.restore();
    }
  }

  function renderWebGLPass(frame) {
    var r = glResources;
    var p = PALETTES[currentPaletteKey].gl;
    var showSprites = frame.showSprites !== false;

    try {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, r.sceneTex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
      if (r.sceneTexWidth !== sceneCanvas.width || r.sceneTexHeight !== sceneCanvas.height) {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sceneCanvas);
        r.sceneTexWidth = sceneCanvas.width;
        r.sceneTexHeight = sceneCanvas.height;
      } else {
        gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, sceneCanvas);
      }
    } catch (e) {
      glTainted = true;
      return false;
    }

    glTainted = false;
    gl.bindBuffer(gl.ARRAY_BUFFER, r.quadBuf);

    // Pass 1: Bright-pass + Horizontal Gaussian Blur -> fboA
    gl.bindFramebuffer(gl.FRAMEBUFFER, r.fboA.fbo);
    gl.viewport(0, 0, r.fboA.w, r.fboA.h);
    gl.useProgram(r.progH);
    gl.enableVertexAttribArray(r.uH.aPos);
    gl.vertexAttribPointer(r.uH.aPos, 2, gl.FLOAT, false, 0, 0);
    gl.uniform1i(r.uH.uScene, 0);
    gl.uniform2f(r.uH.uTexel, 1.0 / r.fboA.w, 1.0 / r.fboA.h);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    // Pass 2: Vertical Gaussian Blur -> fboB
    gl.bindFramebuffer(gl.FRAMEBUFFER, r.fboB.fbo);
    gl.viewport(0, 0, r.fboB.w, r.fboB.h);
    gl.useProgram(r.progV);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, r.fboA.tex);
    gl.enableVertexAttribArray(r.uV.aPos);
    gl.vertexAttribPointer(r.uV.aPos, 2, gl.FLOAT, false, 0, 0);
    gl.uniform1i(r.uV.uTex, 0);
    gl.uniform2f(r.uV.uTexel, 1.0 / r.fboB.w, 1.0 / r.fboB.h);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    // Pass 3: Final composite + wet reflective neon floor -> Screen
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, glCanvas.width, glCanvas.height);
    gl.useProgram(r.progComp);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, r.sceneTex);
    gl.uniform1i(r.uC.uScene, 0);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, r.fboB.tex);
    gl.uniform1i(r.uC.uBloom, 1);

    gl.enableVertexAttribArray(r.uC.aPos);
    gl.vertexAttribPointer(r.uC.aPos, 2, gl.FLOAT, false, 0, 0);

    gl.uniform2f(r.uC.uResolution, glCanvas.width, glCanvas.height);
    gl.uniform1f(r.uC.uTime, shaderTime);

    if (showSprites) {
      gl.uniform3f(r.uC.uLightL, frame.lx / LOGICAL_W, HORIZON_UV_Y + frame.ly / LOGICAL_H, frame.ly / 160.0);
      gl.uniform3fv(r.uC.uColorL, p.colorL);
      gl.uniform3f(r.uC.uLightR, frame.rx / LOGICAL_W, HORIZON_UV_Y + frame.ry / LOGICAL_H, frame.ry / 160.0);
      gl.uniform3fv(r.uC.uColorR, p.colorR);
      gl.uniform3f(r.uC.uLightB, frame.bx / LOGICAL_W, HORIZON_UV_Y + frame.by / LOGICAL_H, 0.0);
      gl.uniform3fv(r.uC.uColorB, p.colorB);
      gl.uniform3fv(r.uC.uColorNet, p.colorNet);
    } else {
      gl.uniform3f(r.uC.uLightL, 0.25, HORIZON_UV_Y, 10.0);
      gl.uniform3f(r.uC.uColorL, 0.0, 0.0, 0.0);
      gl.uniform3f(r.uC.uLightR, 0.75, HORIZON_UV_Y, 10.0);
      gl.uniform3f(r.uC.uColorR, 0.0, 0.0, 0.0);
      gl.uniform3f(r.uC.uLightB, 0.5, 1.5, 0.0);
      gl.uniform3f(r.uC.uColorB, 0.0, 0.0, 0.0);
      gl.uniform3f(r.uC.uColorNet, 0.0, 0.0, 0.0);
    }

    gl.uniform3fv(r.uC.uColorGrid, p.colorGrid);
    gl.uniform3fv(r.uC.uColorHorizon, p.colorHorizon);
    gl.uniform3fv(r.uC.uFloorTop, p.floorTop);
    gl.uniform3fv(r.uC.uFloorBot, p.floorBot);
    gl.uniform2f(r.uC.uHitPos, glHitPos[0], glHitPos[1]);
    gl.uniform1f(r.uC.uHitStrength, showSprites ? glHitStrength : 0.0);
    gl.uniform1f(r.uC.uStarStrength, p.starStrength !== undefined ? p.starStrength : 1.0);
    gl.uniform1f(r.uC.uFloorTexMix, p.floorTexMix || 0.0);
    gl.uniform1f(r.uC.uGridStrength, p.gridStrength !== undefined ? p.gridStrength : 1.0);
    gl.uniform1f(r.uC.uSunReflStrength, p.sunReflStrength || 0.0);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    return true;
  }

  function syncRenderResolution() {
    if (!glCanvas || !fallbackCanvas) return;
    // The composite shader and scene upload both scale with the number of pixels.
    var nextDpr = shadersEnabled && webglSupported ? Math.min(requestedDpr, MAX_WEBGL_DPR) : requestedDpr;
    if (dpr !== nextDpr) {
      dpr = nextDpr;
      cachesBuiltFor = '';
      cachedScoreDpr = -1;
    }

    var targetW = Math.round(LOGICAL_W * dpr);
    var targetH = Math.round(LOGICAL_H * dpr);
    if (sceneCanvas.width !== targetW || sceneCanvas.height !== targetH) {
      sceneCanvas.width = targetW;
      sceneCanvas.height = targetH;
      sceneCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      glCanvas.width = targetW;
      glCanvas.height = targetH;

      fallbackCanvas.width = targetW;
      fallbackCanvas.height = targetH;
      fallbackCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  function syncActiveCanvas() {
    if (!glCanvas || !fallbackCanvas) return;
    var useGL = shadersEnabled && webglSupported && glResources && !glTainted;
    glCanvas.style.display = useGL ? 'block' : 'none';
    fallbackCanvas.style.display = useGL ? 'none' : 'block';
  }

  function renderInternal(frame) {
    if (!stageWrap) return;
    ensureStaticCaches();

    if (shadersEnabled && webglSupported && glResources) {
      renderVectorScene(sceneCtx, frame, false);
      if (renderWebGLPass(frame)) {
        glCanvas.style.display = 'block';
        fallbackCanvas.style.display = 'none';
        return;
      }
    }

    renderVectorScene(fallbackCtx, frame, true);
    glCanvas.style.display = 'none';
    fallbackCanvas.style.display = 'block';
  }

  // ================================================================
  // Public API exposed on window.NeonSkin
  // ================================================================
  var NeonSkin = {
    init: function(containerEl) {
      if (stageWrap || !containerEl) return;

      stageWrap = document.createElement('div');
      stageWrap.id = 'NeonStageWrap';
      stageWrap.style.cssText = 'position:absolute;left:0;top:0;width:750px;height:375px;display:none;pointer-events:none;';

      glCanvas = document.createElement('canvas');
      glCanvas.id = 'NeonGlCanvas';
      glCanvas.style.cssText = 'position:absolute;left:0;top:0;width:750px;height:375px;display:block;';

      fallbackCanvas = document.createElement('canvas');
      fallbackCanvas.id = 'Neon2dCanvas';
      fallbackCanvas.style.cssText = 'position:absolute;left:0;top:0;width:750px;height:375px;display:none;';
      fallbackCtx = fallbackCanvas.getContext('2d', { alpha: false });

      stageWrap.appendChild(glCanvas);
      stageWrap.appendChild(fallbackCanvas);
      containerEl.appendChild(stageWrap);

      requestedDpr = Math.min(window.devicePixelRatio || 1, 3);
      webglSupported = initWebGL();
      syncRenderResolution();
      if (glCanvas) {
        glCanvas.addEventListener('webglcontextlost', function(e) {
          e.preventDefault();
          webglSupported = false;
          shadersEnabled = false;
          syncRenderResolution();
          syncActiveCanvas();
        });
      }

      syncActiveCanvas();
      ensureStaticCaches();
    },

    setVisible: function(visible) {
      isVisible = !!visible;
      if (stageWrap) {
        stageWrap.style.display = isVisible ? 'block' : 'none';
      }
    },

    isVisible: function() {
      return isVisible;
    },

    setLevel: function(backImageName) {
      var mapped = LEVEL_MAP[backImageName] || 'neonCity';
      if (currentPaletteKey !== mapped) {
        currentPaletteKey = mapped;
        glTainted = false;
        cachesBuiltFor = '';
      }
      return currentPaletteKey;
    },

    setScore: function(leftScore, rightScore) {
      if (
        cachedScoreLeft === leftScore &&
        cachedScoreRight === rightScore &&
        cachedScorePalette === currentPaletteKey &&
        cachedScoreDpr === dpr
      ) {
        return;
      }
      bakeScoreCache(leftScore, rightScore);
    },

    setDpr: function(nextDpr) {
      requestedDpr = Math.max(1, Math.min(nextDpr || 1, 3));
      syncRenderResolution();
    },

    setShadersEnabled: function(enabled) {
      shadersEnabled = webglSupported ? !!enabled : false;
      syncRenderResolution();
      syncActiveCanvas();
      return shadersEnabled;
    },

    isShadersEnabled: function() {
      return shadersEnabled && webglSupported && !glTainted;
    },

    isWebGLSupported: function() {
      return webglSupported;
    },

    resetRoundEffects: function() {
      ballTrail = [];
      hitShockwave.active = false;
      hitShockwave.age = 1.0;
      glHitStrength = 0.0;
    },

    pushBallTrail: function(ballGameX, ballGameY) {
      ballTrail.push({ x: ballGameX * 0.75, y: ballGameY * 0.375 });
      if (ballTrail.length > 12) {
        ballTrail.shift();
      }
    },

    triggerHit: function(ballGameX, ballGameY, onLeft) {
      var p = PALETTES[currentPaletteKey];
      var hx = ballGameX * 0.75;
      var hy = ballGameY * 0.375;
      hitShockwave.x = hx;
      hitShockwave.y = hy;
      hitShockwave.age = 0.0;
      hitShockwave.active = true;
      hitShockwave.color = onLeft ? p.leftSlime.rim : p.rightSlime.rim;
      glHitPos[0] = hx / LOGICAL_W;
      glHitPos[1] = HORIZON_UV_Y + hy / LOGICAL_H;
      glHitStrength = 1.0;
    },

    tickTime: function(dtSec) {
      if (!(dtSec > 0)) return;
      var clampedDt = Math.min(dtSec, 0.1);
      shaderTime += clampedDt;
      if (hitShockwave.active) {
        hitShockwave.age += 6.75 * clampedDt;
        if (hitShockwave.age >= 1.0) hitShockwave.active = false;
      }
      if (glHitStrength > 0) {
        glHitStrength = Math.max(0.0, glHitStrength - 7.25 * clampedDt);
      }
    },

    renderGameFrame: function(frameState) {
      renderInternal({
        showSprites: true,
        showScores: true,
        lx: frameState.lx,
        ly: frameState.ly,
        rx: frameState.rx,
        ry: frameState.ry,
        bx: frameState.bx,
        by: frameState.by,
        brot: frameState.brot || 0
      });
    },

    renderMenuFrame: function(dtSec) {
      if (dtSec > 0) {
        shaderTime += Math.min(dtSec, 0.1);
      }
      renderInternal({
        showSprites: false,
        showScores: false,
        lx: 150,
        ly: 0,
        rx: 600,
        ry: 0,
        bx: 150,
        by: 133.5,
        brot: 0
      });
    }
  };

  global.NeonSkin = NeonSkin;
})(window);
