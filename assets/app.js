/* «من بحر» — Phase 1 site engine (v1.8: spelling-forgiving search + optional business logo + order link
   + preview of hidden pages (?preview) + a neat stand-in when a photo can't load
   + v2.5: photographers show their own photos, column «مصدر الصور»
   + v2.6: search finds the business code; a short address mnbahr.com/CODE (see 404.html) that matches nothing says so
   + v2.7: counts page openings, see trackOpen
   + v2.8: two sections, full cards on top and small listings below, column «نوع الصفحة», see isMini
   + v3.3: short joining section with the two choices side by side, matches agreement version 3; the details go by WhatsApp;
   + v3.4: products are delivered or picked up;
   + v3.5: product limit per shoot (SHOOT_FIRST, SHOOT_SUB), unlimited listing: products without a photo show as short rows, long menus get group buttons;
   + v3.6: a square cover photo shows taller on phones;
   + v3.7: «لا» in «رقم الاتصال» = WhatsApp only, no call button;
   + v3.8: the 49 SAR box says that what we shoot is listed, agreement 3.5). Reads businesses from Google Sheets, renders
   the area home page and one business-page template. No build step needed. */
(function () {
  'use strict';
  var C = window.MNB || {};
  var AREA_ID = window.MNB_AREA || 'bahra';
  /* v3.5: how many products a shoot covers. This is the ONLY place to change the numbers: the joining section follows them. */
  var SHOOT_FIRST = 4;  // the first shoot, free for everyone
  var SHOOT_SUB = 4;    // subscribers, every two months
  function nProducts(n) { return n + (n >= 3 && n <= 10 ? ' منتجات' : ' منتج'); }
  var AREA = (C.AREAS || []).filter(function (a) { return a.id === AREA_ID; })[0] || { id: AREA_ID, name: AREA_ID };
  var LOGO = window.MNB_LOGO || '../assets/min-bahr-logo-light.svg';
  var LOGO_PNG = window.MNB_LOGO_PNG || '../assets/min-bahr-logo-on-navy.png';
  var PHOTOS = window.MNB_PHOTOS || 'photos/';
  var app = document.getElementById('app');
  var DATA = { biz: [], products: {}, source: '' };
  var filter = { cat: '', sub: '', q: '' };
  // v1.8 preview: mnbahr.com/bahra/?preview#code shows hidden pages too, so the owner can check a page before publishing.
  // Nothing is counted in preview.
  var PREVIEW = /[?&]preview(=|&|$)/.test(location.search);
  function isLive(b) { var st = v(b, 'الحالة'); return st !== 'مخفي' && st !== ''; }

  /* ---------- the hand-drawn drop from the logo (v1.4) ---------- */
  var DROP_D = 'M44.5 2C43.5 1.83 41.17 1.92 40.25 2C39.33 2.08 39.38 2.21 39 2.5C38.62 2.79 38.79 2.29 38 3.75C37.21 5.21 34.96 9.62 34.25 11.25C33.54 12.88 34.17 12.46 33.75 13.5C33.33 14.54 32.33 16.54 31.75 17.5C31.17 18.46 31.25 17.58 30.25 19.25C29.25 20.92 27.08 25.33 25.75 27.5C24.42 29.67 23.08 30.92 22.25 32.25C21.42 33.58 21.92 33.67 20.75 35.5C19.58 37.33 16.5 41.12 15.25 43.25C14 45.38 13.62 47 13.25 48.25C12.88 49.5 13.29 49.67 13 50.75C12.71 51.83 12.96 52.33 11.5 54.75C10.04 57.17 5.79 62.83 4.25 65.25C2.71 67.67 2.54 68.17 2.25 69.25C1.96 70.33 2.12 71.04 2.5 71.75C2.88 72.46 3.83 73.21 4.5 73.5C5.17 73.79 5.83 73.67 6.5 73.5C7.17 73.33 7.67 73.17 8.5 72.5C9.33 71.83 10.92 70.21 11.5 69.5C12.08 68.79 11.5 69 12 68.25C12.5 67.5 13.96 65.58 14.5 65C15.04 64.42 14.67 64.5 15.25 64.75C15.83 65 17.33 66.33 18 66.5C18.67 66.67 18.75 66.46 19.25 65.75C19.75 65.04 20.29 63.25 21 62.25C21.71 61.25 22.67 60.21 23.5 59.75C24.33 59.29 25.25 59.71 26 59.5C26.75 59.29 27.54 58.67 28 58.5C28.46 58.33 28.42 58.29 28.75 58.5C29.08 58.71 29.5 59.12 30 59.75C30.5 60.38 31.21 61.29 31.75 62.25C32.29 63.21 32.5 64.46 33.25 65.5C34 66.54 35.38 67.75 36.25 68.5C37.12 69.25 37.88 69.04 38.5 70C39.12 70.96 39.75 72.17 40 74.25C40.25 76.33 39.83 80.67 40 82.5C40.17 84.33 40.83 83.75 41 85.25C41.17 86.75 41.12 90.17 41 91.5C40.88 92.83 40.42 92.58 40.25 93.25C40.08 93.92 39.88 94.67 40 95.5C40.12 96.33 40.83 96.92 41 98.25C41.17 99.58 41.33 101.67 41 103.5C40.67 105.33 39.33 108.12 39 109.25C38.67 110.38 38.88 109.88 39 110.25C39.12 110.62 39.29 111.33 39.75 111.5C40.21 111.67 40.92 111.83 41.75 111.25C42.58 110.67 44.04 108.62 44.75 108C45.46 107.38 45.62 107.75 46 107.5C46.38 107.25 46.17 108.71 47 106.5C47.83 104.29 50.17 96.62 51 94.25C51.83 91.88 51.58 92.88 52 92.25C52.42 91.62 52.38 92.62 53.5 90.5C54.62 88.38 57.92 81.62 58.75 79.5C59.58 77.38 58.75 78.29 58.5 77.75C58.25 77.21 57.46 76.75 57.25 76.25C57.04 75.75 57.17 75.21 57.25 74.75C57.33 74.29 57.67 77.75 57.75 73.5C57.83 69.25 57.92 53.75 57.75 49.25C57.58 44.75 56.92 47.33 56.75 46.5C56.58 45.67 56.92 45.08 56.75 44.25C56.58 43.42 55.92 42.33 55.75 41.5C55.58 40.67 56.08 40.75 55.75 39.25C55.42 37.75 54.08 34 53.75 32.5C53.42 31 53.92 31.08 53.75 30.25C53.58 29.42 52.92 28.33 52.75 27.5C52.58 26.67 52.92 26.04 52.75 25.25C52.58 24.46 51.92 23.42 51.75 22.75C51.58 22.08 51.92 21.92 51.75 21.25C51.58 20.58 50.92 19.42 50.75 18.75C50.58 18.08 50.92 17.92 50.75 17.25C50.58 16.58 49.96 15.58 49.75 14.75C49.54 13.92 49.83 13.42 49.5 12.25C49.17 11.08 48.08 8.92 47.75 7.75C47.42 6.58 47.75 6.04 47.5 5.25C47.25 4.46 46.75 3.54 46.25 3C45.75 2.46 45.5 2.17 44.5 2Z ';
  var DROP_L = [["#CFF9FF", "M44.5 2C43.5 1.83 41.17 1.92 40.25 2C39.33 2.08 39.38 2.21 39 2.5C38.62 2.79 38.79 2.29 38 3.75C37.21 5.21 34.96 9.62 34.25 11.25C33.54 12.88 34.17 12.46 33.75 13.5C33.33 14.54 32.33 16.54 31.75 17.5C31.17 18.46 31.25 17.58 30.25 19.25C29.25 20.92 27.08 25.33 25.75 27.5C24.42 29.67 23.08 30.92 22.25 32.25C21.42 33.58 21.92 33.67 20.75 35.5C19.58 37.33 16.5 41.12 15.25 43.25C14 45.38 13.62 47 13.25 48.25C12.88 49.5 13.29 49.67 13 50.75C12.71 51.83 12.96 52.33 11.5 54.75C10.04 57.17 5.79 62.83 4.25 65.25C2.71 67.67 2.54 68.17 2.25 69.25C1.96 70.33 2.12 71.04 2.5 71.75C2.88 72.46 3.83 73.21 4.5 73.5C5.17 73.79 5.83 73.67 6.5 73.5C7.17 73.33 7.67 73.17 8.5 72.5C9.33 71.83 10.92 70.21 11.5 69.5C12.08 68.79 11.5 69 12 68.25C12.5 67.5 13.96 65.58 14.5 65C15.04 64.42 14.67 64.5 15.25 64.75C15.83 65 17.33 66.33 18 66.5C18.67 66.67 18.75 66.46 19.25 65.75C19.75 65.04 20.29 63.25 21 62.25C21.71 61.25 22.67 60.21 23.5 59.75C24.33 59.29 25.25 59.71 26 59.5C26.75 59.29 27.54 58.67 28 58.5C28.46 58.33 28.42 58.29 28.75 58.5C29.08 58.71 29.5 59.12 30 59.75C30.5 60.38 31.21 61.29 31.75 62.25C32.29 63.21 32.5 64.46 33.25 65.5C34 66.54 35.38 67.75 36.25 68.5C37.12 69.25 37.88 69.04 38.5 70C39.12 70.96 39.75 72.17 40 74.25C40.25 76.33 39.83 80.67 40 82.5C40.17 84.33 40.83 83.75 41 85.25C41.17 86.75 41.12 90.17 41 91.5C40.88 92.83 40.42 92.58 40.25 93.25C40.08 93.92 39.88 94.67 40 95.5C40.12 96.33 40.83 96.92 41 98.25C41.17 99.58 41.33 101.67 41 103.5C40.67 105.33 39.33 108.12 39 109.25C38.67 110.38 38.88 109.88 39 110.25C39.12 110.62 39.29 111.33 39.75 111.5C40.21 111.67 40.92 111.83 41.75 111.25C42.58 110.67 44.04 108.62 44.75 108C45.46 107.38 45.62 107.75 46 107.5C46.38 107.25 46.17 108.71 47 106.5C47.83 104.29 50.17 96.62 51 94.25C51.83 91.88 51.58 92.88 52 92.25C52.42 91.62 52.38 92.62 53.5 90.5C54.62 88.38 57.92 81.62 58.75 79.5C59.58 77.38 58.75 78.29 58.5 77.75C58.25 77.21 57.46 76.75 57.25 76.25C57.04 75.75 57.17 75.21 57.25 74.75C57.33 74.29 57.67 77.75 57.75 73.5C57.83 69.25 57.92 53.75 57.75 49.25C57.58 44.75 56.92 47.33 56.75 46.5C56.58 45.67 56.92 45.08 56.75 44.25C56.58 43.42 55.92 42.33 55.75 41.5C55.58 40.67 56.08 40.75 55.75 39.25C55.42 37.75 54.08 34 53.75 32.5C53.42 31 53.92 31.08 53.75 30.25C53.58 29.42 52.92 28.33 52.75 27.5C52.58 26.67 52.92 26.04 52.75 25.25C52.58 24.46 51.92 23.42 51.75 22.75C51.58 22.08 51.92 21.92 51.75 21.25C51.58 20.58 50.92 19.42 50.75 18.75C50.58 18.08 50.92 17.92 50.75 17.25C50.58 16.58 49.96 15.58 49.75 14.75C49.54 13.92 49.83 13.42 49.5 12.25C49.17 11.08 48.08 8.92 47.75 7.75C47.42 6.58 47.75 6.04 47.5 5.25C47.25 4.46 46.75 3.54 46.25 3C45.75 2.46 45.5 2.17 44.5 2Z "], ["#9FF3FF", "M28.75 42.75C28.29 42.71 27.25 43.38 26.25 44.25C25.25 45.12 23.33 47.12 22.75 48C22.17 48.88 22.54 48.92 22.75 49.5C22.96 50.08 23.75 50.96 24 51.5C24.25 52.04 24 52.58 24.25 52.75C24.5 52.92 24.88 52.83 25.5 52.5C26.12 52.17 27.42 52.08 28 50.75C28.58 49.42 28.88 45.83 29 44.5C29.12 43.17 29.21 42.79 28.75 42.75Z  M32 19.75C32.04 19.12 31.79 19.54 31.5 19.75C31.21 19.96 30.83 20.12 30.25 21C29.67 21.88 28.92 23.58 28 25C27.08 26.42 25.42 28.46 24.75 29.5C24.08 30.54 25.12 29.54 24 31.25C22.88 32.96 19.67 37.08 18 39.75C16.33 42.42 14.79 45.62 14 47.25C13.21 48.88 13.46 48.5 13.25 49.5C13.04 50.5 12.96 52.33 12.75 53.25C12.54 54.17 13.46 52.75 12 55C10.54 57.25 5.5 64.46 4 66.75C2.5 69.04 3.25 68.08 3 68.75C2.75 69.42 2.46 70.17 2.5 70.75C2.54 71.33 2.83 71.88 3.25 72.25C3.67 72.62 4.54 72.88 5 73C5.46 73.12 5.5 73.17 6 73C6.5 72.83 7.12 72.71 8 72C8.88 71.29 10.29 69.92 11.25 68.75C12.21 67.58 12.75 66.88 13.75 65C14.75 63.12 16.71 59.04 17.25 57.5C17.79 55.96 17.21 56.33 17 55.75C16.79 55.17 16.12 54.58 16 54C15.88 53.42 16 52.83 16.25 52.25C16.5 51.67 16.33 52.71 17.5 50.5C18.67 48.29 22.17 41.38 23.25 39C24.33 36.62 23.17 38.21 24 36.25C24.83 34.29 27.04 29.38 28.25 27.25C29.46 25.12 30.62 24.75 31.25 23.5C31.88 22.25 31.96 20.38 32 19.75Z  M48 11.5C47.62 10.92 47.38 11.25 47.25 11.75C47.12 12.25 47.12 13.67 47.25 14.5C47.38 15.33 47.96 15.54 48 16.75C48.04 17.96 47.75 20.75 47.5 21.75C47.25 22.75 46.79 22.58 46.5 22.75C46.21 22.92 46.25 22.96 45.75 22.75C45.25 22.54 43.96 21.67 43.5 21.5C43.04 21.33 43.12 21.54 43 21.75C42.88 21.96 42.67 22.42 42.75 22.75C42.83 23.08 43.21 23.5 43.5 23.75C43.79 24 43.83 24.04 44.5 24.25C45.17 24.46 46.83 24.62 47.5 25C48.17 25.38 48.33 25.92 48.5 26.5C48.67 27.08 48.62 28 48.5 28.5C48.38 29 48.04 29.33 47.75 29.5C47.46 29.67 47.21 29.67 46.75 29.5C46.29 29.33 45.46 28.67 45 28.5C44.54 28.33 44.25 28.17 44 28.5C43.75 28.83 43.46 29.83 43.5 30.5C43.54 31.17 43.79 31.92 44.25 32.5C44.71 33.08 45.58 33.71 46.25 34C46.92 34.29 47.79 34.08 48.25 34.25C48.71 34.42 48.88 34.71 49 35C49.12 35.29 49.08 35.75 49 36C48.92 36.25 48.79 36.42 48.5 36.5C48.21 36.58 47.83 36.67 47.25 36.5C46.67 36.33 45.54 35.67 45 35.5C44.46 35.33 44.25 35.42 44 35.5C43.75 35.58 43.58 35.62 43.5 36C43.42 36.38 43.08 37 43.5 37.75C43.92 38.5 45.58 39.5 46 40.5C46.42 41.5 45.83 42.79 46 43.75C46.17 44.71 46.79 45.5 47 46.25C47.21 47 47.12 47.75 47.25 48.25C47.38 48.75 47.42 48.88 47.75 49.25C48.08 49.62 48.92 50.04 49.25 50.5C49.58 50.96 49.75 51.54 49.75 52C49.75 52.46 49.67 52.88 49.25 53.25C48.83 53.62 47.71 53.92 47.25 54.25C46.79 54.58 46.62 53.92 46.5 55.25C46.38 56.58 46.58 60.88 46.5 62.25C46.42 63.62 46.42 63.08 46 63.5C45.58 63.92 44.75 64.71 44 64.75C43.25 64.79 42.29 63.92 41.5 63.75C40.71 63.58 39.75 63.67 39.25 63.75C38.75 63.83 38.62 64 38.5 64.25C38.38 64.5 38.12 64.38 38.5 65.25C38.88 66.12 39.83 68.21 40.75 69.5C41.67 70.79 43.21 71.96 44 73C44.79 74.04 45.25 74.92 45.5 75.75C45.75 76.58 45.71 77.04 45.5 78C45.29 78.96 44.54 80.46 44.25 81.5C43.96 82.54 44.04 83.38 43.75 84.25C43.46 85.12 42.79 86 42.5 86.75C42.21 87.5 42.04 88 42 88.75C41.96 89.5 41.96 90.12 42.25 91.25C42.54 92.38 43.42 94.79 43.75 95.5C44.08 96.21 43.92 95.75 44.25 95.5C44.58 95.25 45.12 94.25 45.75 94C46.38 93.75 47.5 94.08 48 94C48.5 93.92 48.12 94.42 48.75 93.5C49.38 92.58 50.79 90.5 51.75 88.5C52.71 86.5 53.67 83.88 54.5 81.5C55.33 79.12 56.38 76.58 56.75 74.25C57.12 71.92 56.58 69.17 56.75 67.5C56.92 65.83 57.58 66.75 57.75 64.25C57.92 61.75 58.08 55.83 57.75 52.5C57.42 49.17 56.08 46.08 55.75 44.25C55.42 42.42 56.42 44.62 55.75 41.5C55.08 38.38 52.46 28.67 51.75 25.5C51.04 22.33 51.88 24 51.5 22.5C51.12 21 49.83 17.71 49.5 16.5C49.17 15.29 49.75 16.08 49.5 15.25C49.25 14.42 48.38 12.08 48 11.5Z  M48.75 58.25C49.04 58.12 49.42 58.04 49.75 58.25C50.08 58.46 50.54 58.33 50.75 59.5C50.96 60.67 50.79 63.79 51 65.25C51.21 66.71 51.88 67.08 52 68.25C52.12 69.42 51.92 71.33 51.75 72.25C51.58 73.17 51.38 73.29 51 73.75C50.62 74.21 49.92 74.83 49.5 75C49.08 75.17 48.79 75.04 48.5 74.75C48.21 74.46 47.83 74.88 47.75 73.25C47.67 71.62 48.04 67.12 48 65C47.96 62.88 47.5 61.5 47.5 60.5C47.5 59.5 47.79 59.38 48 59C48.21 58.62 48.46 58.38 48.75 58.25Z  M44 2.25C43.25 2 42.25 2.08 41.5 2.25C40.75 2.42 40.04 2.88 39.5 3.25C38.96 3.62 38.83 3.54 38.25 4.5C37.67 5.46 36.42 7.88 36 9C35.58 10.12 35.46 10.96 35.75 11.25C36.04 11.54 37.21 10.79 37.75 10.75C38.29 10.71 38.38 10.46 39 11C39.62 11.54 40.88 13.54 41.5 14C42.12 14.46 42.21 14.12 42.75 13.75C43.29 13.38 44.29 12.46 44.75 11.75C45.21 11.04 45.17 10.12 45.5 9.5C45.83 8.88 46.54 8.67 46.75 8C46.96 7.33 46.88 6.21 46.75 5.5C46.62 4.79 46.46 4.29 46 3.75C45.54 3.21 44.75 2.5 44 2.25Z "], ["#E5FCFF", "M47.5 101.25C47.33 101.17 47.08 101.29 46.75 101.75C46.42 102.21 45.88 103.5 45.5 104C45.12 104.5 45.21 104.62 44.5 104.75C43.79 104.88 41.92 104.62 41.25 104.75C40.58 104.88 40.71 105.12 40.5 105.5C40.29 105.88 40.08 106.33 40 107C39.92 107.67 39.92 108.96 40 109.5C40.08 110.04 40.21 110.12 40.5 110.25C40.79 110.38 41.33 110.38 41.75 110.25C42.17 110.12 42.21 110.25 43 109.5C43.79 108.75 45.71 106.96 46.5 105.75C47.29 104.54 47.58 103 47.75 102.25C47.92 101.5 47.67 101.33 47.5 101.25Z  M57.5 79C57.38 78.67 57.08 78.71 56.75 79C56.42 79.29 55.75 80.21 55.5 80.75C55.25 81.29 55.21 81.83 55.25 82.25C55.29 82.67 55.38 83.46 55.75 83.25C56.12 83.04 57.21 81.71 57.5 81C57.79 80.29 57.62 79.33 57.5 79Z  M40.75 27C40.46 27 40.62 26.46 39.75 27.75C38.88 29.04 36.79 32.83 35.5 34.75C34.21 36.67 32.92 37.62 32 39.25C31.08 40.88 30.33 42.67 30 44.5C29.67 46.33 29.83 48.79 30 50.25C30.17 51.71 30.58 52.25 31 53.25C31.42 54.25 31.92 55.38 32.5 56.25C33.08 57.12 34.04 57.88 34.5 58.5C34.96 59.12 34.88 59.5 35.25 60C35.62 60.5 36.17 61.12 36.75 61.5C37.33 61.88 38.04 62.17 38.75 62.25C39.46 62.33 40.5 62.29 41 62C41.5 61.71 41.62 66 41.75 60.5C41.88 55 41.79 34.46 41.75 29C41.71 23.54 41.67 28.08 41.5 27.75C41.33 27.42 41.04 27 40.75 27Z "]];
  var REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  (function () {
    var s = document.createElement('div');
    s.setAttribute('aria-hidden', 'true');
    s.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    s.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg"><symbol id="mnb-drop" viewBox="0 0 62 114"><path fill="currentColor" fill-rule="evenodd" d="' + DROP_D + '"/></symbol>' +
      '<symbol id="mnb-drop-l" viewBox="0 0 62 114">' + DROP_L.map(function (l) { return '<path fill="' + l[0] + '" fill-rule="evenodd" d="' + l[1] + '"/>'; }).join('') + '</symbol></svg>';
    document.body.insertBefore(s, document.body.firstChild);
  })();

  /* ---------- helpers ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function v(o, k) { return (o && o[k] != null) ? String(o[k]).trim() : ''; }
  function westernDigits(s) { return String(s).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(/[۰-۹]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d); }); }
  function yes(s) { return /^(نعم|yes|y|1|true|✓)$/i.test(String(s).trim()); }
  function waNumber(raw) {
    var d = westernDigits(raw || '').replace(/\D/g, '');
    if (d.indexOf('00') === 0) d = d.slice(2);
    if (d.indexOf('05') === 0 && d.length === 10) d = '966' + d.slice(1);
    else if (d.indexOf('5') === 0 && d.length === 9) d = '966' + d;
    return /^9665\d{8}$/.test(d) ? d : (d.length >= 11 ? d : '');
  }
  function waLink(num, text) { return num ? 'https://wa.me/' + num + (text ? '?text=' + encodeURIComponent(text) : '') : ''; }
  function price(raw) {
    var s = westernDigits(raw || '').trim();
    if (!s) return 'السعر عند الطلب';
    if (/^\d+(\.\d+)?$/.test(s)) return s + ' ر.س';
    if (/\d/.test(s) && s.indexOf('ر.س') < 0) return s + ' ر.س';
    return s;
  }
  function priceNum(raw) { var m = westernDigits(raw || '').match(/\d+(\.\d+)?/); return m ? parseFloat(m[0]) : null; }
  function photo(name, label, tint, sub) {
    name = (name || '').trim();
    if (name) return /^https?:\/\//.test(name) ? name : PHOTOS + encodeURI(name);
    return placeholder(label, tint, sub);
  }
  function placeholder(label, tint, sub) {
    tint = tint || '#DDF7FB';
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400"><rect width="600" height="400" fill="' + tint + '"/>' +
      '<path d="M0 300 C 120 260, 240 340, 360 296 C 450 264, 530 300, 600 282 L600 400 L0 400Z" fill="#FFFFFF" opacity=".45"/>' +
      '<path d="M-10 300 C 120 260, 240 340, 360 296 C 450 264, 530 300, 610 282" fill="none" stroke="#9FF3FF" stroke-width="6" stroke-linecap="round"/>' +
      '<path transform="translate(279 96) scale(.75)" d="' + DROP_D + '" fill="#FFFFFF" fill-rule="evenodd" opacity=".8"/>' +
      '<text x="300" y="250" text-anchor="middle" font-family="IBM Plex Sans Arabic, Tahoma, sans-serif" font-size="26" fill="#0D3B66" direction="rtl">' + esc(label || 'صورة') + '</text>' +
      '<text x="300" y="285" text-anchor="middle" font-family="IBM Plex Sans Arabic, Tahoma, sans-serif" font-size="18" fill="#4F6870" direction="rtl">' + esc(sub || 'صورة مؤقتة حتى جلسة التصوير') + '</text></svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  var TINTS = { 'مأكولات ومشروبات': ['#DCEBCB', '#CFE3BC', '#E7F0DC'], 'مناسبات': ['#E9DDE6', '#E2D2DE', '#F0E7EE'], 'جمال وعناية': ['#E8DCC8', '#DFD0B6', '#EFE6D6'] };
  function tint(cat, i) { var t = TINTS[cat] || ['#DDF7FB', '#CFF9FF', '#E7FBFD']; return t[(i || 0) % t.length]; }

  var I = {
    drop: '<svg class="drop" viewBox="0 0 62 114" aria-hidden="true"><use href="#mnb-drop"/></svg>',
    wa: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 20l1.3-3.9A8.5 8.5 0 1 1 7.9 19.7L3 20z"/></svg>',
    call: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0D3B66" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>',
    pin: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0D3B66" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    back: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#CFF9FF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
    share: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#CFF9FF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7"/><path d="M12 3v12"/><path d="M8 7l4-4 4 4"/></svg>',
    search: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0D3B66" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>'
  };
  var WAVE_EDGE = '<svg class="wave-edge" viewBox="0 0 1200 36" preserveAspectRatio="none" aria-hidden="true"><path d="M0 20 C 220 4, 470 32, 720 18 C 940 6, 1090 24, 1200 14 L1200 36 L0 36 Z" fill="#F2FCFE"/><path d="M-10 20 C 220 4, 470 32, 720 18 C 940 6, 1090 24, 1210 14" fill="none" stroke="#CFF9FF" stroke-width="8" stroke-linecap="round"/><path d="M-10 24 C 220 8, 470 36, 720 22 C 940 10, 1090 28, 1210 18" fill="none" stroke="#9FF3FF" stroke-width="2.5" stroke-linecap="round"/></svg>';
  var UNDERLINE = '<svg class="underline" viewBox="0 0 130 16" aria-hidden="true"><path d="M4 9 C 34 3, 70 14, 126 6" fill="none" stroke="#CFF9FF" stroke-width="8" stroke-linecap="round"/><path d="M5 12 C 36 6, 72 17, 125 9" fill="none" stroke="#9FF3FF" stroke-width="2.5" stroke-linecap="round"/></svg>';
  function logo() { return '<img src="' + esc(LOGO) + '" alt="من بحر" data-png="' + esc(LOGO_PNG) + '" onerror="if(!this.dataset.f){this.dataset.f=1;this.src=this.dataset.png}else{this.outerHTML=\'<span class=wordmark>من بحر</span>\'}">'; }
  function siteWa(text) { return waLink(waNumber(C.SITE_WHATSAPP), text); }
  function toast(msg) { var t = document.getElementById('toast'); if (!t) return; t.textContent = msg; t.classList.add('on'); setTimeout(function () { t.classList.remove('on'); }, 2200); }

  /* ---------- click counter (privacy-friendly) ----------
     Sends only: business code, button type (wa/call/link), product or platform name, area.
     No cookies, no IP stored, no visitor ID. One count per button per browser per day. */
  function track(el) {
    try {
      if (!C.COUNTER_URL) return;
      var code = el.getAttribute('data-c'), type = el.getAttribute('data-track'), item = el.getAttribute('data-i') || '';
      if (!code || el.getAttribute('data-sample') || PREVIEW) return;
      if (localStorage.getItem('mnb-nocount') === '1') return;
      var day = new Date().toISOString().slice(0, 10);
      var k = 'mnb-c|' + day + '|' + code + '|' + type + '|' + item;
      if (localStorage.getItem(k)) return;
      localStorage.setItem(k, '1');
      Object.keys(localStorage).forEach(function (x) { if (x.indexOf('mnb-c|') === 0 && x.indexOf('mnb-c|' + day) !== 0) localStorage.removeItem(x); });
    } catch (e) { /* storage blocked: still count */ }
    send({ c: code, t: type, i: item, a: AREA_ID });
  }
  /* ---------- page openings (v2.7) ----------
     Same rules as the buttons: once per page per browser per day, nothing about the visitor.
     'short' = came by the short address mnbahr.com/CODE (404.html leaves the note), 'view' = any other way.
     Never counted: preview, sample pages, and devices that chose «لا تحسب ضغطاتي» in the report. */
  var opened = {};
  function trackOpen(b) {
    var code = v(b, 'الرمز'), type = 'view';
    try {
      if (sessionStorage.getItem('mnb-short') === code.toLowerCase()) type = 'short';
      sessionStorage.removeItem('mnb-short');
    } catch (e) {}
    if (!C.COUNTER_URL || PREVIEW || !isLive(b) || v(b, 'الحالة') === 'مثال' || opened[code]) return;
    opened[code] = 1;
    try {
      if (localStorage.getItem('mnb-nocount') === '1') return;
      var day = new Date().toISOString().slice(0, 10), k = 'mnb-c|' + day + '|' + code + '|open|';
      if (localStorage.getItem(k)) return;
      localStorage.setItem(k, '1');
      Object.keys(localStorage).forEach(function (x) { if (x.indexOf('mnb-c|') === 0 && x.indexOf('mnb-c|' + day) !== 0) localStorage.removeItem(x); });
    } catch (e) { /* storage blocked: still count */ }
    send({ c: code, t: type, i: '', a: AREA_ID });
  }
  function send(d) {
    var body = JSON.stringify(d);
    try { if (navigator.sendBeacon && navigator.sendBeacon(C.COUNTER_URL, body)) return; } catch (e) {}
    try { fetch(C.COUNTER_URL, { method: 'POST', mode: 'no-cors', keepalive: true, body: body }); } catch (e) {}
  }
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('[data-track]');
    if (el) track(el);
  }, true);

  /* ---------- data ---------- */
  function parseCSV(text) {
    var rows = [], row = [], cell = '', q = false;
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (q) { if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; }
      else if (ch === '"') q = true;
      else if (ch === ',') { row.push(cell); cell = ''; }
      else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
      else cell += ch;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    var head = (rows.shift() || []).map(function (h) { return h.trim(); });
    return rows.filter(function (r) { return r.join('').trim(); }).map(function (r) {
      var o = {}; head.forEach(function (h, j) { o[h] = (r[j] || '').trim(); }); return o;
    });
  }
  function sheetURL(name) { return 'https://docs.google.com/spreadsheets/d/' + C.SHEET_ID + '/gviz/tq?tqx=out:csv&headers=1&sheet=' + encodeURIComponent(name); }
  function load() {
    if (!C.SHEET_ID) return Promise.resolve(setData(window.MNB_SAMPLE || { businesses: [], products: [] }, 'sample'));
    var key = 'mnb-cache-' + AREA_ID;
    return Promise.all([fetch(sheetURL('المشاريع')).then(txt), fetch(sheetURL('المنتجات')).then(txt)])
      .then(function (r) {
        var d = { businesses: parseCSV(r[0]), products: parseCSV(r[1]) };
        try { localStorage.setItem(key, JSON.stringify(d)); } catch (e) {}
        return setData(d, 'sheet');
      })
      .catch(function () {
        var cached = null; try { cached = JSON.parse(localStorage.getItem(key)); } catch (e) {}
        if (cached) return setData(cached, 'cache');
        throw new Error('load');
      });
    function txt(res) { if (!res.ok) throw new Error(res.status); return res.text(); }
  }
  function setData(d, source) {
    DATA.source = source;
    DATA.biz = (d.businesses || []).filter(function (b) {
      return v(b, 'الرمز') && v(b, 'اسم النشاط') && (PREVIEW || isLive(b)) &&
        (!v(b, 'المنطقة') || v(b, 'المنطقة') === AREA.name || v(b, 'المنطقة') === AREA.id);
    }).sort(function (a, b) {
      return (isMini(a) - isMini(b)) || (yes(v(b, 'مميز')) - yes(v(a, 'مميز'))) || ((+v(a, 'الترتيب') || 999) - (+v(b, 'الترتيب') || 999));
    });
    DATA.products = {};
    var mini = {}; DATA.biz.forEach(function (b) { if (isMini(b)) mini[v(b, 'الرمز')] = 1; });
    (d.products || []).forEach(function (p) {
      var k = v(p, 'رمز النشاط'); if (!k || mini[k] || !v(p, 'اسم المنتج')) return;
      var av = v(p, 'التوفر') || v(p, 'متوفر');
      if (/^(لا|غير متوفر)/.test(av)) return;
      (DATA.products[k] = DATA.products[k] || []).push(p);
    });
  }
  /* ---------- small pages (v2.8): optional «نوع الصفحة» column in the sheet ----------
     Empty = the full page (every business today). «أساسية» (or the older word «بسيطة») = only name, logo, cover photo and one contact button,
     in its own section under the full ones. Its products stay in the sheet, hidden, and come back when the cell is emptied. */
  function isMini(b) { return /^(ال)?(صفحة )?(ال)?(أساسي|اساسي|بسيط)[ةه]?$/.test(v(b, 'نوع الصفحة').replace(/[«»"]/g, '').trim()); }
  function findBiz(slug) { return DATA.biz.filter(function (b) { return v(b, 'الرمز').toLowerCase() === slug.toLowerCase(); })[0]; }
  function minPrice(slug) {
    var n = (DATA.products[slug] || []).map(function (p) { return priceNum(v(p, 'السعر')); }).filter(function (x) { return x != null; });
    return n.length ? Math.min.apply(null, n) : null;
  }

  /* ---------- home ---------- */
  function renderHome(scrollTo) {
    document.title = '«من بحر» — أجمل ما في بيوت ' + AREA.name + '، قريب منك';
    var wa = siteWa('مرحبًا، عندي مشروع منزلي في ' + AREA.name + ' وأبغى أنضم لـ«من بحر»');
    var cats = (C.CATEGORIES || []).map(function (c) {
      var n = DATA.biz.filter(function (b) { return v(b, 'القسم') === c.name; }).length;
      return '<button type="button" class="cat-card" data-cat="' + esc(c.name) + '" aria-pressed="' + (filter.cat === c.name) + '"><b>' + esc(c.name) + '</b><span>' + esc(c.examples) + '</span><span>' + (n ? n + ' نشاط' : 'قريبًا') + '</span></button>';
    }).join('');
    var mixed = DATA.biz.some(ownPhotos); // a photographer is listed: the general lines can't say we took every photo
    var small = DATA.biz.some(isMini);       // a small listing shows no prices or date: the general lines can't promise them on every page
    var areaOpts = (C.AREAS || []).map(function (a) { return '<option value="' + esc(a.id) + '"' + (a.id === AREA_ID ? ' selected' : '') + '>' + esc(a.name) + '</option>'; }).join('');
    app.innerHTML =
      '<header class="hero">' +
        (C.SHOW_PILOT_RIBBON ? '<div class="pilot">نبدأ من <b>' + esc(AREA.name) + '</b> أولًا · أعمال جديدة تنضم كل أسبوع</div>' : '') +
        '<div class="wrap"><nav class="nav"><a class="logo" href="#" aria-label="من بحر — الرئيسية">' + logo() + '</a>' +
          '<div class="nav-links"><a href="#cats">الأقسام</a><a href="#how">كيف يعمل</a><a href="#trust">ليش تثق فينا</a><a class="cta" href="#join">أضف نشاطك</a></div></nav>' +
          '<div class="hero-body"><div>' +
            '<span class="eyebrow">' + I.drop + ' دليل الأعمال المنزلية في ' + esc(AREA.name) + '</span>' +
            '<h1>أجمل ما في بيوت ' + esc(AREA.name) + '، <span>قريب منك</span></h1>' +
            '<p class="lead">أكل بيتي ومشروبات، تجهيزات المناسبات، حناء وبخور من جيرانك. صور حقيقية' + (mixed ? '' : ' صوّرناها بأنفسنا') + '، أسعار واضحة، وتواصل مباشر مع صاحب النشاط.</p>' +
            '<form class="search" role="search" id="sform"><label class="sr" for="q">ابحث عن منتج أو خدمة</label>' +
              '<input id="q" type="search" placeholder="ماتشا، حناء، دعوات عرس…" value="' + esc(filter.q) + '" autocomplete="off">' +
              '<label class="sr" for="area">المنطقة</label><select id="area">' + areaOpts + '</select>' +
              '<button class="btn-water" type="submit">' + I.search + ' ابحث</button></form>' +
            '<div class="trust3"><span>' + I.drop + 'تعاملنا مع كل نشاط بأنفسنا</span><span>' + I.drop + 'صور حقيقية، مو من الإنترنت</span><span>' + I.drop + 'تطلب من صاحب النشاط مباشرة</span></div>' +
          '</div>' + heroCollage() + '</div></div>' + '<svg class="hero-drop" viewBox="0 0 62 114" aria-hidden="true"><use href="#mnb-drop-l"/></svg>' + WAVE_EDGE +
      '</header>' +
      '<main>' +
      '<section id="cats"><div class="wrap"><div class="sec-head"><div><h2>وش تدوّر عليه؟</h2>' + UNDERLINE + '</div></div>' +
        '<div class="chips" role="group" aria-label="تصفية حسب القسم"><button type="button" class="chip" data-cat="" aria-pressed="' + (!filter.cat) + '">الكل <small>' + DATA.biz.length + '</small></button>' +
        (C.CATEGORIES || []).map(function (c) { return '<button type="button" class="chip" data-cat="' + esc(c.name) + '" aria-pressed="' + (filter.cat === c.name) + '">' + esc(c.name) + '</button>'; }).join('') + '</div>' +
        '<div class="chips subchips" id="subchips" role="group" aria-label="تصفية حسب النوع"></div>' +
        '<div class="cat-cards">' + cats + '</div></div></section>' +
      '<section id="list" style="padding-top:8px"><div class="wrap"><div class="sec-head"><div><h2>تعرّف على أعمال ' + esc(AREA.name) + '</h2><p>' + (mixed ? 'كل نشاط هنا تعاملنا معه مباشرة. نصوّر أعمالهم بأنفسنا، إلا المصوّرين: صورهم من تصويرهم.' : 'كل نشاط هنا تعاملنا معه مباشرة وصوّرنا أعماله بأنفسنا.') + '</p></div></div><div id="results"></div></div></section>' +
      '<section id="how"><div class="wrap"><div class="sec-head"><div><h2>ثلاث خطوات، وطلبك عندك</h2>' + UNDERLINE + '</div></div><div class="steps">' +
        step(1, 'اختر القسم أو ابحث', 'مأكولات ومشروبات، مناسبات، جمال وعناية… كل الأعمال القريبة منك في ' + AREA.name + '.') +
        step(2, 'شوف الصور والأسعار', small ? 'صور حقيقية، وكل منتج معروض معه سعره.' : 'صور حقيقية للمنتج نفسه، والسعر مكتوب قبل ما تسأل.') +
        step(3, 'اطلب منهم مباشرة', 'تتفق مع صاحب النشاط على الطلب والاستلام والدفع.') + '</div></div></section>' +
      '<section id="trust"><div class="wrap"><div class="trust"><div><h2>ليش تثق في «من بحر»؟<br><span>لأننا نتعامل معهم بأنفسنا.</span></h2>' +
        '<p>«من بحر» مشروع من ' + esc(AREA.name) + '، هدفه يرجّع الحركة لأعمال بيوتنا. ما نضيف أي نشاط قبل ما نتعامل مع صاحبه مباشرة، ' + (mixed ? 'ونعرض شغله الحقيقي' : 'ونصوّر منتجه الحقيقي') + '، وناخذ الأسعار منه.</p><p>كل طلب منك يدعم بيتًا من بيوت ' + esc(AREA.name) + '.</p></div>' +
        '<div class="trust-items"><div><b>تعامل مباشر وتصوير</b><span>صاحب النشاط يوصّل لنا منتجاته أو نستلمها من عنده، ونصوّرها بأنفسنا' + (small ? '.' : '، ونكتب التاريخ في صفحته.') + (mixed ? ' والمصوّرين نعرض صورهم هم، ومكتوب هذا في صفحتهم.' : '') + '</span></div><div><b>أسعار معلنة</b><span>' + (small ? 'كل منتج معروض معه سعره أو «يبدأ من»، بدون مفاجآت.' : 'كل صفحة فيها أسعار أو «يبدأ من»، بدون مفاجآت.') + '</span></div><div><b>تقييمات حقيقية فقط</b><span>ما ننشر رأي إلا من طلب فعلي، ولا نكتب تقييمات من عندنا.</span></div><div><b>تبليغ بضغطة</b><span>صار شي غلط؟ بلّغنا من أي صفحة، ونتابع بأنفسنا.</span></div></div></div></div></section>' +
      '<section id="join"><div class="wrap"><div class="join"><div><span class="badge">لأصحاب الأعمال المنزلية</span><h2>عندك مشروع من البيت؟<br>نصوّره ونسوّي له صفحة.</h2>' +
        '<ul class="deal">' +
          '<li>' + I.drop + '<span><b>التصوير بدون أي مبلغ.</b> تختار لين ' + nProducts(SHOOT_FIRST) + ' تبرزها، توصّلها لنا، وتترك لنا قطعة من اختيارك.</span></li>' +
          '<li>' + I.drop + '<span><b>صفحة كاملة باسمك،</b> وريل جاهز تنشره في حسابك.</span></li>' +
          '<li>' + I.drop + '<span><b>أول شهر مجاني.</b> وبعده تختار:</span></li></ul>' +
        '<div class="plans"><div class="full"><b>صفحة كاملة</b><em>49 ريال في الشهر</em><span>كل اللي نصوّره لك، بصوره وأسعاره</span><span>كل شهرين: ريل، وتصوير لين ' + nProducts(SHOOT_SUB) + '</span><span>نوريك كيف التفاعل على صفحتك</span></div>' +
          '<div><b>صفحة أساسية</b><em>مجانية</em><span>اسمك وشعارك</span><span>صورة الغلاف</span><span>زر التواصل</span></div></div>' +
        '<p class="note">وباقي التفاصيل نرسلها لك على واتساب.</p>' +
        '<div class="pills"><span>صور احترافية</span><span>زبائن من حيّك</span><span>الوجه اختياري</span></div></div>' +
        '<div>' + (wa ? '<a class="btn-wa" href="' + esc(wa) + '" target="_blank" rel="noopener">' + I.wa + ' كلّمنا على واتساب</a>' : '<a class="btn-wa" href="https://instagram.com/' + esc(C.INSTAGRAM) + '" target="_blank" rel="noopener">راسلنا على إنستقرام</a>') +
        '<p class="note">الأماكن محدودة في الدفعة الأولى.</p></div></div></div></section>' +
      '<section><div class="wrap"><div class="sec-head"><h2>أسئلة تتكرر</h2></div><div class="faq">' +
        faq('أدفع لـ«من بحر» ولا لصاحب النشاط؟', 'لصاحب النشاط مباشرة. «من بحر» ما ياخذ منك أي مبلغ.') +
        faq('هل الصور حقيقية؟', mixed ? 'نعم. نصوّر منتجات أصحاب الأنشطة بأنفسنا. وصفحات المصوّرين فيها صور من تصويرهم هم، ومكتوب هذا في صفحتهم.' : 'نعم. صوّرناها بأنفسنا، لمنتجات صاحب النشاط نفسه.') +
        faq('أنا صاحبة نشاط، لازم يظهر وجهي؟', 'لا. نصوّر المنتج واليدين فقط، ونكتب الاسم أو الكنية اللي تختارينها.') +
        faq('هل تجمعون بياناتي؟', 'لا. ما نستخدم كوكيز ولا نعرف مين أنت. نعدّ بس كم مرة انفتحت صفحة كل نشاط (وكم منها من عنوانها القصير)، وكم مرة انضغطت أزرار الطلب والاتصال، عشان نوري صاحب النشاط إن الموقع يجيب له زبائن.') +
      '</div></div></section></main>' + footer();
    renderResults();
    bindHome();
    renderSubchips();
    motion(app);
    if (scrollTo) { var el = document.getElementById(scrollTo); if (el) el.scrollIntoView(); } else window.scrollTo(0, 0);
  }
  function heroCollage() {
    var b = DATA.biz[0], cat = b ? v(b, 'القسم') : '';
    var g = b && !isMini(b) ? v(b, 'صور المعرض').split(/[،,\n]+/).map(function (x) { return x.trim(); }).filter(Boolean) : [];
    var imgs = [photo(b ? v(b, 'صورة الغلاف') : '', 'من بيوت ' + AREA.name, tint(cat, 0)), photo(g[0], 'تفاصيل', tint('مناسبات', 0)), photo(g[1], 'لمسة يد', tint('جمال وعناية', 0))];
    return '<div class="collage" aria-hidden="true">' + imgs.map(function (src) { return '<div><img src="' + esc(src) + '" alt=""></div>'; }).join('') + '</div>';
  }
  function step(n, t, d) { return '<div class="step"><div class="n">' + n + '</div><b>' + esc(t) + '</b><p>' + esc(d) + '</p></div>'; }
  function faq(q, a) { return '<details><summary>' + esc(q) + '</summary><p>' + esc(a) + '</p></details>'; }
  function footer(bizName) {
    var report = siteWa('بلاغ' + (bizName ? ' عن صفحة: ' + bizName : '') + ' — ' + location.href);
    return '<footer><div class="wrap"><div><a class="logo" href="#">' + logo() + '</a><small>«من بحر» · ' + esc(C.ADDRESS || '') + '</small></div>' +
      '<div class="links"><a href="https://instagram.com/' + esc(C.INSTAGRAM) + '" target="_blank" rel="noopener">إنستقرام <span dir="ltr">@' + esc(C.INSTAGRAM) + '</span></a>' +
      (report ? '<a href="' + esc(siteWa('مرحبًا «من بحر»')) + '" target="_blank" rel="noopener">واتساب «من بحر»</a><a href="' + esc(report) + '" target="_blank" rel="noopener">بلّغ عن مشكلة</a>' : '<span>واتساب «من بحر»: قريبًا</span>') +
      '<a href="../about/">من نحن وخصوصيتك</a></div></div></footer>';
  }
  function matches(b) {
    if (filter.cat && v(b, 'القسم') !== filter.cat) return false;
    if (filter.sub && types(b).indexOf(filter.sub) < 0) return false;
    var q = norm(filter.q); if (!q) return true;
    var hay = norm([v(b, 'الرمز'), v(b, 'اسم النشاط'), v(b, 'سطر تعريفي'), v(b, 'القسم'), v(b, 'النوع'), v(b, 'الحي')].concat((DATA.products[v(b, 'الرمز')] || []).map(function (p) { return v(p, 'اسم المنتج') + ' ' + v(p, 'الوصف'); })).join(' '));
    return q.split(' ').every(function (w) { return hay.indexOf(w) >= 0 || (w.length > 3 && w.indexOf('ال') === 0 && hay.indexOf(w.slice(2)) >= 0); });
  }
  // Search forgives small spelling differences (v1.6): أ إ آ ٱ = ا · ة = ه · ى = ي · ؤ = و · ئ = ي · no tashkeel or ـ · Arabic digits = 0-9
  function norm(s) {
    return String(s || '').toLowerCase()
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
      .replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 1632); })
      .replace(/[،؛؟«»]/g, ' ').replace(/[^\w\u0600-\u06FF]+/g, ' ').trim();
  }
  function types(b) { return v(b, 'النوع').split(/[،,+]+/).map(function (x) { return x.trim(); }).filter(Boolean); }

  /* ---------- whose photos? (v2.5): optional «مصدر الصور» column in the sheet ----------
     Empty = photos taken by «من بحر» (every normal business, nothing changes).
     «تصويرهم» = a photographer showing their own work: the page never says we took the photos.
     Any other word also counts as theirs, so a typing mistake can't make a false claim. */
  function ownPhotos(b) { var s = v(b, 'مصدر الصور').replace(/[«»"]/g, '').trim(); return !!s && !/^(لا|من بحر|تصويرنا)$/.test(s); }
  function soon(b) { return ownPhotos(b) ? 'الصورة تُضاف قريبًا' : ''; }

  /* ---------- business logo (v1.7): optional «الشعار» column in the sheet ----------
     A file name from bahra/photos/ or a full https link. Empty = no logo, the page looks as before.
     If the file can't load, the logo quietly hides itself. */
  function bizLogo(b) { var f = v(b, 'الشعار') || v(b, 'شعار') || v(b, 'اللوقو') || v(b, 'لوقو'); return f ? photo(f) : ''; }
  (function () {
    var st = document.createElement('style');
    st.textContent =
      '.card .nrow{display:flex;align-items:center;gap:10px}' +
      '.card .nrow .name{min-width:0}' +
      '.blogo{width:36px;height:36px;border-radius:50%;object-fit:contain;background:#fff;border:1px solid var(--border,#D5EEF2);padding:2px;flex:none}' +
      '.initial.haslogo{border-radius:50%;background:#fff;border:1px solid var(--border,#D5EEF2);position:relative;overflow:hidden;color:var(--deep,#0D3B66)}' +
      '.initial.haslogo img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;padding:3px;background:#fff;border-radius:50%}';
    document.head.appendChild(st);
  })();

  /* ---------- order link (v1.7): optional «رابط الطلب» + «منصة الطلب» columns ----------
     For businesses that take orders on Instagram, Jahez, HungerStation, Mrsool, a store, etc.
     WhatsApp stays the main button when there is a number; the link then shows as a second button. */
  var PLATFORMS = [[/(^|\.)(instagram\.com|instagr\.am)$/, 'انستقرام', 'ig'], [/jahez/, 'جاهز'], [/hungerstation/, 'هنقرستيشن'], [/mrsool/, 'مرسول'],
    [/thechefz/, 'ذا شفز'], [/keeta/, 'كيتا'], [/tiktok/, 'تيك توك'], [/snapchat/, 'سناب شات'], [/(^|\.)(wa\.me|whatsapp\.com)$/, 'واتساب']];
  function orderInfo(b, book) {
    var raw = v(b, 'رابط الطلب').replace(/\s+/g, ''), plat = v(b, 'منصة الطلب'), ig = /انستقرام|إنستقرام|انستغرام|instagram/i.test(plat);
    if (!raw) return null;
    if (/^@/.test(raw)) { raw = 'https://instagram.com/' + raw.slice(1); ig = true; }
    else if (!/^https?:\/\//i.test(raw)) raw = 'https://' + raw;
    var host = ((raw.match(/^https?:\/\/([^\/?#:]+)/i) || [])[1] || '').toLowerCase().replace(/^www\./, '');
    if (host.indexOf('.') < 0) return null;
    PLATFORMS.forEach(function (x) { if (x[0].test(host)) { if (!plat) plat = x[1]; if (x[2]) ig = true; } });
    var verb = book ? 'احجز' : 'اطلب';
    return { url: raw, item: plat || host, where: plat ? 'صفحتهم على ' + plat : 'متجرهم', label: verb + ' من ' + (plat || 'متجرهم'),
      icon: ig ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8" fill="currentColor"/></svg>'
               : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l-1.2 12H6.2L5 8z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></svg>' };
  }
  (function () {
    var st = document.createElement('style');
    st.textContent =
      '.btn-wa.btn-order{background:var(--deep,#0D3B66);color:#fff}' +
      '.btn-wa.btn-order.alt{background:var(--foam,#fff);color:var(--deep,#0D3B66);border:1.5px solid var(--deep,#0D3B66)}' +
      '.actions.alt{padding-top:0}.actions.alt .btn-wa{flex:1}' +
      '@media (hover:hover){.btn-wa.btn-order:hover{box-shadow:0 12px 26px -12px rgba(13,59,102,.6)}}';
    document.head.appendChild(st);
  })();
  function renderSubchips() {
    var box = document.getElementById('subchips'); if (!box) return;
    if (!filter.cat) { box.innerHTML = ''; return; }
    var seen = {}, list = [];
    DATA.biz.forEach(function (b) { if (v(b, 'القسم') === filter.cat) types(b).forEach(function (t) { if (!seen[t]) { seen[t] = 1; list.push(t); } }); });
    if (list.length < 2) { box.innerHTML = ''; return; }
    box.innerHTML = '<button type="button" class="chip small" data-sub="" aria-pressed="' + (!filter.sub) + '">الكل</button>' + list.map(function (t) {
      return '<button type="button" class="chip small" data-sub="' + esc(t) + '" aria-pressed="' + (filter.sub === t) + '">' + esc(t) + '</button>';
    }).join('');
    box.querySelectorAll('[data-sub]').forEach(function (btn) { btn.addEventListener('click', function () { filter.sub = btn.getAttribute('data-sub'); renderSubchips(); renderResults(); }); });
  }
  function renderResults() {
    var box = document.getElementById('results'); if (!box) return;
    var list = DATA.biz.filter(matches);
    if (!DATA.biz.length) { box.innerHTML = '<div class="empty">أول مشاريع ' + esc(AREA.name) + ' تنضم قريبًا. تابعنا على <span dir="ltr">@' + esc(C.INSTAGRAM) + '</span></div>'; return; }
    if (!list.length) { box.innerHTML = '<div class="empty">ما لقينا نتيجة. جرّب كلمة ثانية أو اختر «الكل».</div>'; return; }
    var full = list.filter(function (b) { return !isMini(b); }), mini = list.filter(isMini);
    box.innerHTML = (full.length ? '<div class="grid">' + full.map(card).join('') + '</div>' : '') +
      (mini.length ? '<div class="more' + (full.length ? '' : ' first') + '"><h3>أعمال أكثر من ' + esc(AREA.name) + '</h3><p>تواصل معهم مباشرة، واسألهم عن اللي تبغاه.</p><div class="minis">' + mini.map(miniCard).join('') + '</div></div>' : '');
    motion(box);
  }
  /* one contact button: WhatsApp → order link (Instagram…) → call */
  function contactBtn(b, cls) {
    var sample = v(b, 'الحالة') === 'مثال', num = waNumber(v(b, 'واتساب')), ol = orderInfo(b), callNum = waNumber(v(b, 'رقم الاتصال'));
    var T = ' aria-label="LBL ' + esc(v(b, 'اسم النشاط')) + '" data-c="' + esc(v(b, 'الرمز')) + '"' + (sample ? ' data-sample="1"' : '');
    if (num) return '<a class="' + cls + '" data-track="wa"' + T.replace('LBL', 'واتساب') + ' href="' + esc(waLink(num, C.WA_PREFILL || '')) + '" target="_blank" rel="noopener">' + I.wa + ' واتساب</a>';
    if (ol) return '<a class="' + cls + ' btn-order" data-track="link"' + T.replace('LBL', esc(ol.item)) + ' data-i="' + esc(ol.item) + '" href="' + esc(ol.url) + '" target="_blank" rel="noopener">' + ol.icon + ' ' + esc(ol.item) + '</a>';
    if (callNum) return '<a class="' + cls + ' btn-order" data-track="call"' + T.replace('LBL', 'اتصال') + ' href="tel:+' + esc(callNum) + '">' + I.call.replace('#0D3B66', 'currentColor') + ' اتصال</a>';
    return '';
  }
  function miniCard(b) {
    var slug = v(b, 'الرمز'), sample = v(b, 'الحالة') === 'مثال', lg = bizLogo(b);
    return '<div class="mini"><a class="go" href="#' + esc(slug) + '"><span class="ph"><img loading="lazy" src="' + esc(photo(v(b, 'صورة الغلاف'), 'صورة الغلاف', tint(v(b, 'القسم')), soon(b))) + '" alt="">' +
      (sample ? '<span class="badge sample">مثال</span>' : !isLive(b) ? '<span class="badge sample">مخفي · معاينة</span>' : '') + '</span>' +
      '<span class="mlogo" aria-hidden="true">' + esc(v(b, 'اسم النشاط').replace(/[«»(]/g, '').charAt(0)) + (lg ? '<img loading="lazy" src="' + esc(lg) + '" alt="" onerror="this.remove()">' : '') + '</span>' +
      '<span class="name">' + esc(v(b, 'اسم النشاط')) + '</span></a>' + contactBtn(b, 'btn-wa mbtn') + '</div>';
  }
  // three products on a full card: photo + price, best seller first
  function peek(slug) {
    var p = (DATA.products[slug] || []).filter(function (x) { return v(x, 'الصورة') && priceNum(v(x, 'السعر')) != null; });
    if (p.length < 3) return '';
    p = p.slice().sort(function (a, b) { return yes(v(b, 'الأكثر طلبًا')) - yes(v(a, 'الأكثر طلبًا')); }).slice(0, 3);
    return '<span class="peek">' + p.map(function (x) { return '<span><img loading="lazy" src="' + esc(photo(v(x, 'الصورة'))) + '" alt="' + esc(v(x, 'اسم المنتج')) + '"><b>' + esc(price(v(x, 'السعر'))) + '</b></span>'; }).join('') + '</span>';
  }
  (function () {
    var st = document.createElement('style');
    st.textContent =
      '#results .card .ph{aspect-ratio:1/1;overflow:hidden}#results .card .ph img{position:absolute;inset:0;object-position:50% 62%}' +
      '.peek{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px}.peek>span{display:block;text-align:center}' +
      '.peek img{width:100%;aspect-ratio:1/1;object-fit:cover;border-radius:14px;background:var(--tint)}.peek b{display:block;font-family:var(--hand);font-size:14px;color:var(--deep);margin-top:3px}' +
      '.more{margin-top:40px;padding-top:26px;border-top:1px solid var(--border)}.more.first{margin-top:0;padding-top:0;border-top:0}' +
      '.more h3{margin:0;font-family:var(--hand);font-weight:700;font-size:21px;color:var(--deep);line-height:1.4}.more p{color:var(--muted);font-size:15px}' +
      '.minis{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px;margin-top:14px}' +
      '.mini{background:var(--foam);border:1px solid var(--border);border-radius:18px;overflow:hidden;display:flex;flex-direction:column;padding-bottom:10px}' +
      '.mini .go{color:inherit;text-decoration:none;display:flex;flex-direction:column;align-items:center;flex:1}' +
      '.mini .ph{display:block;width:100%;aspect-ratio:4/3;background:var(--tint);position:relative;overflow:hidden}.mini .ph img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}' +
      '.mini .badge.sample{font-size:12px;padding:2px 9px;top:8px;inset-inline-start:8px}' +
      '.mlogo{width:46px;height:46px;border-radius:50%;overflow:hidden;background:var(--deep);color:var(--shallows);display:flex;align-items:center;justify-content:center;font-family:var(--hand);font-weight:700;font-size:20px;border:2px solid #fff;box-shadow:0 0 0 1px var(--border);margin-top:-24px;position:relative}.mlogo img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#fff}' +
      '.mini .name{font-family:var(--hand);font-weight:700;font-size:16px;color:var(--deep);line-height:1.45;text-align:center;padding:6px 8px 8px;overflow-wrap:anywhere}' +
      '.plans{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px;max-width:460px}.plans>div{background:var(--foam);border:1.5px solid var(--border);border-radius:18px;padding:12px}.plans .full{border-color:var(--deep)}' +
      '.plans b{display:block;font-family:var(--hand);color:var(--deep);font-size:17px;line-height:1.5}.plans em{display:block;font-style:normal;font-weight:700;color:var(--current);font-size:15px;margin-bottom:6px}' +
      '.plans span{display:block;font-size:14px;line-height:1.5;color:var(--body);padding:5px 0;border-top:1px solid var(--border)}' +
      '.deal{list-style:none;margin:12px 0 0;padding:0;display:grid;gap:10px;max-width:600px;color:var(--body)}.deal li{display:flex;gap:10px;align-items:flex-start}.deal b{color:var(--deep)}.deal .drop{margin-top:7px}' +
      '.hero-body>*{min-width:0}.trust{grid-template-columns:repeat(auto-fit,minmax(min(280px,100%),1fr))}' +
      '.item.txt{padding:12px 14px;border-radius:18px;margin-bottom:8px}.item.txt .in{flex-flow:row wrap;justify-content:space-between;align-items:baseline;gap:2px 12px}.item.txt .nm{flex:1 1 90px;min-width:0;overflow-wrap:anywhere}.item.txt .ds{order:3;flex:1 0 100%}.group-title{scroll-margin-top:64px}' +
      '.jump{position:sticky;top:0;z-index:5;display:flex;gap:8px;overflow-x:auto;margin:10px -16px 0;padding:8px 16px;background:var(--bg-jump,#F2FCFE);scrollbar-width:none}.jump::-webkit-scrollbar{display:none}.jump .chip{flex:none}' +
      '.btn-wa.mbtn{min-height:44px;margin:0 10px;font-size:15px;border-radius:13px;padding:0 10px}' +
      '.cover.square img{object-position:50% 100%}@media (max-width:600px){.cover.square{aspect-ratio:6/5}}' +
      '.idcard.small{align-items:center;text-align:center;padding-top:0}.idcard.small .mlogo{width:84px;height:84px;margin-top:-42px}.idcard.small h1{padding:12px 0}';
    document.head.appendChild(st);
  })();
  function card(b) {
    var slug = v(b, 'الرمز'), mp = minPrice(slug), sample = v(b, 'الحالة') === 'مثال';
    return '<a class="card" href="#' + esc(slug) + '"><div class="ph"><img loading="lazy" src="' + esc(photo(v(b, 'صورة الغلاف'), 'صورة الغلاف', tint(v(b, 'القسم')), soon(b))) + '" alt="' + esc(v(b, 'اسم النشاط')) + '">' +
      (sample ? '<span class="badge sample">صفحة مثال</span>' : !isLive(b) ? '<span class="badge sample">مخفي · معاينة</span>' : '') + '</div>' +
      '<div class="body"><span class="cat">' + esc(types(b)[0] || v(b, 'القسم')) + (v(b, 'الحي') ? ' · ' + esc(v(b, 'الحي')) : '') + '</span>' + (bizLogo(b) ? '<span class="nrow"><img class="blogo" loading="lazy" src="' + esc(bizLogo(b)) + '" alt="" onerror="this.remove()"><span class="name">' + esc(v(b, 'اسم النشاط')) + '</span></span>' : '<span class="name">' + esc(v(b, 'اسم النشاط')) + '</span>') + '<span class="line">' + esc(v(b, 'سطر تعريفي')) + '</span>' + peek(slug) +
      '<div class="meta">' + (v(b, 'تاريخ الزيارة') ? '<span class="badge">' + I.drop + ' تعاملنا معهم</span>' : '<span></span>') + (mp != null ? '<span class="from">من ' + mp + ' ر.س</span>' : '') + '</div></div></a>';
  }
  function bindHome() {
    app.querySelectorAll('[data-cat]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        filter.cat = btn.getAttribute('data-cat'); filter.sub = '';
        app.querySelectorAll('[data-cat]').forEach(function (x) { x.setAttribute('aria-pressed', String(x.getAttribute('data-cat') === filter.cat)); });
        renderSubchips(); renderResults();
        if (btn.classList.contains('cat-card')) document.getElementById('list').scrollIntoView({ behavior: 'smooth' });
      });
    });
    var q = document.getElementById('q');
    q.addEventListener('input', function () { filter.q = q.value; renderResults(); });
    document.getElementById('sform').addEventListener('submit', function (e) { e.preventDefault(); filter.q = q.value; renderResults(); document.getElementById('list').scrollIntoView({ behavior: 'smooth' }); });
    document.getElementById('area').addEventListener('change', function (e) { if (e.target.value !== AREA_ID) location.href = '../' + e.target.value + '/'; });
  }

  /* ---------- small page (v2.8): cover, logo, name, one contact button ---------- */
  function renderMini(b) {
    var name = v(b, 'اسم النشاط'), lg = bizLogo(b);
    document.title = name + ' — «من بحر» · ' + AREA.name;
    app.innerHTML = (v(b, 'الحالة') === 'مثال' ? '<div class="banner">صفحة مثال: للتوضيح فقط.</div>' : '') +
      (PREVIEW && !isLive(b) ? '<div class="banner">معاينة: هذي الصفحة مخفية عن الناس. عشان تظهر، اكتب «منشور» في خانة «الحالة» في الشيت.</div>' : '') +
      (PREVIEW && isLive(b) ? '<div class="banner">وضع المعاينة: الفتح والضغطات هنا ما تنحسب في التقرير.</div>' : '') +
      '<div class="biz"><div class="topbar"><div class="row"><a class="icon-btn" href="#" aria-label="رجوع للرئيسية">' + I.back + '</a><a class="logo" href="#">' + logo() + '</a>' +
        '<button class="icon-btn" type="button" id="share" aria-label="مشاركة الصفحة">' + I.share + '</button></div>' + WAVE_EDGE.replace('#F2FCFE', '#DDF7FB') + '</div>' +
      '<div class="cover"><img src="' + esc(photo(v(b, 'صورة الغلاف'), 'صورة الغلاف', tint(v(b, 'القسم'), 0), soon(b))) + '" alt="' + esc(name) + '"></div>' +
      '<div class="idcard small">' + '<span class="mlogo" aria-hidden="true">' + esc(name.replace(/[«»(]/g, '').charAt(0)) + (lg ? '<img src="' + esc(lg) + '" alt="شعار ' + esc(name) + '" onerror="this.remove()">' : '') + '</span>' + '<h1>' + esc(name) + '</h1></div>' +
      '<div class="actions">' + contactBtn(b, 'btn-wa') + '</div>' +
      '<div class="bfoot"><a href="#list">شوف باقي أعمال ' + esc(AREA.name) + '</a>' +
        (siteWa('x') ? '<a href="' + esc(siteWa('بلاغ عن صفحة: ' + name + ' — ' + location.href)) + '" target="_blank" rel="noopener">بلّغ عن مشكلة (واتساب «من بحر»)</a>' : '') + '<a href="../about/">من نحن وخصوصيتك</a></div></div>';
    document.getElementById('share').addEventListener('click', share);
    window.scrollTo(0, 0); motion(app);
  }

  /* ---------- business page (one template for every business) ---------- */
  function renderBiz(b) {
    if (isMini(b)) { renderMini(b); return; }
    var slug = v(b, 'الرمز'), name = v(b, 'اسم النشاط'), cat = v(b, 'القسم');
    var book = v(b, 'نوع الزر') === 'احجز';
    var pre = C.WA_PREFILL || 'مرحبًا، شفت صفحتك على «من بحر»';
    var num = waNumber(v(b, 'واتساب'));
    // empty = calls go to the WhatsApp number; «لا» (v3.7) = this business chose no calls, so no call button at all
    var callNum = /^لا$/.test(v(b, 'رقم الاتصال')) ? '' : waNumber(v(b, 'رقم الاتصال')) || num;
    // a sample page has no owner yet: its WhatsApp goes to «من بحر» itself
    if (!num && v(b, 'الحالة') === 'مثال') num = waNumber(C.SITE_WHATSAPP);
    var wa = waLink(num, pre);
    var items = DATA.products[slug] || [];
    // v3.5: once a page has real product photos, a product without one shows as a short row (name, price, button), never a stand-in picture
    var hasPics = items.some(function (p) { return v(p, 'الصورة'); });
    function plain(p) { return hasPics && !v(p, 'الصورة'); }
    var best = items.filter(function (p) { return yes(v(p, 'الأكثر طلبًا')) && !plain(p); })[0];
    var mp = minPrice(slug);
    var sample = v(b, 'الحالة') === 'مثال';
    var visited = v(b, 'تاريخ الزيارة'), own = ownPhotos(b);
    document.title = name + ' — «من بحر» · ' + AREA.name;

    var groups = [], gmap = {};
    items.forEach(function (p) { var g = v(p, 'المجموعة') || (book ? 'الخدمات والباقات' : 'القائمة'); if (!gmap[g]) { gmap[g] = []; groups.push(g); } gmap[g].push(p); });
    groups.forEach(function (g) { gmap[g] = gmap[g].filter(function (p) { return !plain(p); }).concat(gmap[g].filter(plain)); }); // photos first, sheet order kept
    var jump = items.length > 8 && groups.length > 1;
    var facts = [['أوقات العمل', v(b, 'أوقات العمل')], [book ? 'الحجز المسبق' : 'الطلب المسبق', v(b, 'الطلب المسبق')], ['الاستلام والتوصيل', v(b, 'الاستلام والتوصيل')], ['الدفع', v(b, 'طرق الدفع')]].filter(function (f) { return f[1]; });
    var gallery = v(b, 'صور المعرض').split(/[،,\n]+/).map(function (s) { return s.trim(); }).filter(Boolean);
    if (!gallery.length) gallery = ['', '', '', ''];
    var gLabels = ['لقطة عمل', 'تفاصيل', 'المكان والأدوات', 'التغليف'];
    var T = ' data-c="' + esc(slug) + '"' + (sample ? ' data-sample="1"' : '');
    var ol = orderInfo(b, book);
    // main button: WhatsApp → order link → a big Call button → (nothing yet) faded WhatsApp
    var callMain = !wa && !ol && !!callNum;
    function olBtn(cls) { return '<a class="' + cls + ' btn-order" data-track="link"' + T + ' data-i="' + esc(ol.item) + '" href="' + esc(ol.url) + '" target="_blank" rel="noopener">' + ol.icon + ' ' + esc(ol.label) + '</a>'; }
    function waBtn(cls, label) {
      if (wa) return '<a class="' + cls + '" data-track="wa"' + T + ' href="' + esc(wa) + '" target="_blank" rel="noopener">' + I.wa + ' ' + label + '</a>';
      if (ol) return olBtn(cls);
      if (callMain) return '<a class="' + cls + ' btn-order" data-track="call"' + T + ' href="tel:+' + esc(callNum) + '">' + I.call.replace('#0D3B66', 'currentColor') + ' ' + (book ? 'اتصل للحجز' : 'اتصل للطلب') + '</a>';
      return '<span class="' + cls + '" style="opacity:.55" title="رقم الواتساب يُضاف قريبًا">' + I.wa + ' ' + label + '</span>';
    }
    function orderLink(p) {
      if (num) return '<a class="order" data-track="wa"' + T + ' data-i="' + esc(v(p, 'اسم المنتج')) + '" href="' + esc(waLink(num, pre + ' وأبغى: ' + v(p, 'اسم المنتج'))) + '" target="_blank" rel="noopener">' + (book ? 'احجز' : 'اطلب') + '</a>';
      if (ol) return '<a class="order" data-track="link"' + T + ' data-i="' + esc(ol.item) + '" href="' + esc(ol.url) + '" target="_blank" rel="noopener">' + (book ? 'احجز' : 'اطلب') + '</a>';
      return '';
    }
    var checks = [];
    if (visited) checks.push('تعاملنا مع صاحب النشاط مباشرة' + (own ? '' : ' وصوّرنا أعماله بأنفسنا') + ' · ' + visited);
    if (own) checks.push('الصور من تصوير ' + name + '، وحقوقها لهم، حسب تأكيدهم لنا');
    if (v(b, 'تاريخ تأكيد الأسعار')) checks.push('الأسعار مؤكدة من صاحب النشاط بتاريخ ' + v(b, 'تاريخ تأكيد الأسعار'));
    if (!checks.length) checks.push(sample ? 'هذه صفحة مثال: الصور والأسعار للتوضيح فقط' : 'التصوير قريبًا');

    app.innerHTML = (sample ? '<div class="banner">صفحة مثال: الصور والأسعار للتوضيح، وتُستبدل بعد جلسة التصوير الحقيقية.</div>' : '') +
      (PREVIEW && !isLive(b) ? '<div class="banner">معاينة: هذي الصفحة مخفية عن الناس. عشان تظهر، اكتب «منشور» في خانة «الحالة» في الشيت.</div>' : '') +
      (PREVIEW && isLive(b) ? '<div class="banner">وضع المعاينة: الفتح والضغطات هنا ما تنحسب في التقرير.</div>' : '') +
      '<div class="biz">' +
      '<div class="topbar"><div class="row"><a class="icon-btn" href="#" aria-label="رجوع للرئيسية">' + I.back + '</a><a class="logo" href="#">' + logo() + '</a>' +
        '<button class="icon-btn" type="button" id="share" aria-label="مشاركة الصفحة">' + I.share + '</button></div>' + WAVE_EDGE.replace('#F2FCFE', '#DDF7FB') + '</div>' +
      '<div class="cover"><img src="' + esc(photo(v(b, 'صورة الغلاف'), 'صورة الغلاف', tint(cat, 0), soon(b))) + '" alt="' + esc(name) + '"></div>' +
      '<div class="idcard"><div class="idrow"><div class="initial' + (bizLogo(b) ? ' haslogo' : '') + '">' + esc(name.replace(/[«»(]/g, '').charAt(0)) + (bizLogo(b) ? '<img src="' + esc(bizLogo(b)) + '" alt="شعار ' + esc(name) + '" onerror="this.parentNode.classList.remove(\'haslogo\');this.remove()">' : '') + '</div><div><h1>' + esc(name) + '</h1><p class="sub">' + esc(types(b).length ? types(b).join(' · ') : cat) + ' · ' + esc((v(b, 'الحي') ? v(b, 'الحي') + '، ' : '') + AREA.name) + '</p></div></div>' +
        '<p class="tag">' + esc(v(b, 'سطر تعريفي')) + '</p><div class="badges">' +
        (visited ? '<span class="badge">' + I.drop + ' تعاملنا معهم' + (own ? '' : ' وصوّرنا أعمالهم') + ' · ' + esc(visited) + '</span>' : '') +
        (own ? '<span class="badge outline">الصور من تصويرهم</span>' : '') +
        (items.length ? '<span class="badge outline">أسعار معلنة</span>' : '') +
        (v(b, 'ملاحظة') ? '<span class="badge coral">' + esc(v(b, 'ملاحظة')) + '</span>' : '') + '</div></div>' +
      '<div class="actions">' + waBtn('btn-wa', (book ? 'احجز' : 'اطلب') + ' عبر واتساب') +
        (callNum && !callMain ? '<a class="sq" data-track="call"' + T + ' href="tel:+' + esc(callNum) + '" aria-label="اتصال">' + I.call + '</a>' : '') +
        (v(b, 'رابط الموقع') ? '<a class="sq" href="' + esc(v(b, 'رابط الموقع')) + '" target="_blank" rel="noopener" aria-label="الموقع التقريبي على الخريطة">' + I.pin + '</a>' : '') + '</div>' +
      (wa && ol ? '<div class="actions alt">' + olBtn('btn-wa alt') + '</div>' : '') +
      (facts.length ? '<div class="facts">' + facts.map(function (f) { return '<div><span>' + esc(f[0]) + '</span><b>' + esc(f[1]) + '</b></div>'; }).join('') + '</div>' : '') +
      (best ? '<div class="bsec"><h2>' + (book ? 'الأكثر حجزًا' : 'الأكثر طلبًا') + '</h2>' + UNDERLINE + '<div class="featured"><div class="ph"><img src="' + esc(photo(v(best, 'الصورة'), v(best, 'اسم المنتج'), tint(cat, 1), soon(b))) + '" alt="' + esc(v(best, 'اسم المنتج')) + '"></div>' +
        '<div class="in"><span class="badge coral" style="width:max-content">' + (book ? 'الأكثر حجزًا' : 'الأكثر طلبًا') + '</span><div class="top"><span class="nm">' + esc(v(best, 'اسم المنتج')) + '</span><span class="price">' + esc(price(v(best, 'السعر'))) + '</span></div>' +
        '<span class="note">' + esc(v(best, 'الوصف')) + '</span></div></div></div>' : '') +
      '<div class="bsec"><h2>' + (book ? 'الخدمات والباقات' : 'القائمة') + '</h2>' + UNDERLINE +
        (jump ? '<div class="jump" role="group" aria-label="أقسام القائمة">' + groups.map(function (g, k) { return '<button type="button" class="chip small" data-jump="' + k + '">' + esc(g) + '</button>'; }).join('') + '</div>' : '') +
        (groups.length ? groups.map(function (g, k) {
          return '<span class="group-title"' + (jump ? ' id="g-' + k + '"' : '') + '>' + esc(g) + '</span>' + gmap[g].map(function (p, i) {
            return '<div class="item' + (plain(p) ? ' txt' : '') + '">' + (plain(p) ? '' : '<div class="ph"><img loading="lazy" src="' + esc(photo(v(p, 'الصورة'), v(p, 'اسم المنتج'), tint(cat, i + 1), soon(b))) + '" alt="' + esc(v(p, 'اسم المنتج')) + '"></div>') +
              '<div class="in"><span class="nm">' + esc(v(p, 'اسم المنتج')) + '</span>' + (v(p, 'الوصف') ? '<span class="ds">' + esc(v(p, 'الوصف')) + '</span>' : '') +
              '<div class="pr"><span class="price">' + esc(price(v(p, 'السعر'))) + '</span>' + (v(p, 'الوحدة') ? '<span class="unit">' + esc(v(p, 'الوحدة')) + '</span>' : '') + (/^(موسمي|بالطلب)/.test(v(p, 'التوفر')) ? '<span class="badge coral">' + esc(v(p, 'التوفر')) + '</span>' : '') + (plain(p) && yes(v(p, 'الأكثر طلبًا')) ? '<span class="badge coral">' + (book ? 'الأكثر حجزًا' : 'الأكثر طلبًا') + '</span>' : '') + '</div></div>' + orderLink(p) + '</div>';
          }).join('');
        }).join('') : '<p class="note">القائمة تُضاف قريبًا. ' + (wa ? 'راسلهم على واتساب للأسعار.' : ol ? 'الأسعار في ' + esc(ol.where) + '.' : callNum ? 'اتصل عليهم للأسعار.' : 'تابعنا للتحديث.') + '</p>') + '</div>' +
      '<div class="bsec"><h2>' + (book ? 'كيف أحجز؟' : 'كيف أطلب؟') + '</h2><div class="how">' +
        '<div><span class="n">1</span><span>اضغط «' + (wa || !(ol || callMain) ? (book ? 'احجز' : 'اطلب') + ' عبر واتساب' : ol ? esc(ol.label) : (book ? 'اتصل للحجز' : 'اتصل للطلب')) + '»' + (num || ol ? ' أو زر المنتج اللي تبغاه' : '') + '</span></div>' +
        (!wa && ol
          ? '<div><span class="n">2</span><span>تكمل ' + (book ? 'الحجز' : 'الطلب') + ' في ' + esc(ol.where) + '</span></div>' +
            '<div><span class="n">3</span><span>' + esc(v(b, 'الاستلام والتوصيل') || 'الاستلام أو التوصيل حسب طريقتهم') + '</span></div></div>'
          : '<div><span class="n">2</span><span>' + (book ? 'تتفقون على الموعد والسعر' : 'تتفقون على الكمية والموعد والسعر') + '</span></div>' +
            '<div><span class="n">3</span><span>' + esc(v(b, 'الاستلام والتوصيل') || 'الاستلام أو التوصيل حسب الاتفاق') + '، والدفع لصاحب النشاط مباشرة</span></div></div>') +
        (wa ? '<div class="prefill">رسالة واتساب الجاهزة: «' + esc(pre) + '…»</div>' : '') + '</div>' +
      '<div class="bsec"><h2>من شغلهم</h2>' + UNDERLINE + '<div class="gallery">' + gallery.slice(0, 8).map(function (g, i) { return '<div><img loading="lazy" src="' + esc(photo(g, gLabels[i % 4], tint(cat, i), soon(b))) + '" alt="صورة من شغل ' + esc(name) + '"></div>'; }).join('') + '</div></div>' +
      (v(b, 'قصتنا') ? '<div class="bsec"><h2>عن النشاط</h2><div class="story"><p>' + esc(v(b, 'قصتنا')) + '</p>' + (v(b, 'توقيع القصة') ? '<p class="sign">' + esc(v(b, 'توقيع القصة')) + '</p>' : '') + '</div></div>' : '') +
      '<div class="bsec"><h2>ما تحققنا منه في «من بحر»</h2><div class="checks">' + checks.map(function (c) { return '<div>' + I.drop + '<span>' + esc(c) + '</span></div>'; }).join('') +
        (C.SHOW_LICENSE && v(b, 'الترخيص') ? '<div>' + I.drop + '<span>' + esc(v(b, 'الترخيص')) + '</span></div>' : '') +
        '<p>التقييمات تظهر هنا بعد أول طلبات موثّقة عن طريق «من بحر». ما ننشر آراء غير حقيقية.</p></div></div>' +
      (v(b, 'إنستقرام') ? '<div class="bsec" style="text-align:center"><a href="https://instagram.com/' + esc(v(b, 'إنستقرام').replace(/^@/, '')) + '" target="_blank" rel="noopener">حسابهم في إنستقرام <span dir="ltr">@' + esc(v(b, 'إنستقرام').replace(/^@/, '')) + '</span></a></div>' : '') +
      '<div class="bfoot"><p>صفحة على <b>«من بحر»</b>، نتعامل مع كل نشاط بأنفسنا · <span dir="ltr">@' + esc(C.INSTAGRAM) + '</span></p>' +
        (siteWa('x') ? '<a href="' + esc(siteWa('بلاغ عن صفحة: ' + name + ' — ' + location.href)) + '" target="_blank" rel="noopener">بلّغ عن مشكلة (واتساب «من بحر»)</a>' : '') +
        '<a href="#join">أضف نشاطك</a><a href="../about/">من نحن وخصوصيتك</a></div>' +
      '</div>' +
      '<div class="sticky"><div class="in"><div class="lbl"><span>' + (mp != null ? 'الأسعار تبدأ من' : esc(name)) + '</span><b>' + (mp != null ? mp + ' ر.س' : esc(cat)) + '</b></div>' +
        (callNum && !callMain ? '<a class="call" data-track="call"' + T + ' href="tel:+' + esc(callNum) + '" aria-label="اتصال">' + I.call + '</a>' : '') + waBtn('btn-wa', 'واتساب') + '</div></div>';
    // v3.6: a square cover photo gets a taller frame on phones, so a group of products isn't cut. Tall and wide covers stay as before.
    (function () {
      var box = app.querySelector('.cover'), im = box && box.querySelector('img');
      function fit() { var r = im.naturalWidth / im.naturalHeight; if (r > .9 && r < 1.12) box.classList.add('square'); }
      if (im) { if (im.complete && im.naturalWidth) fit(); else im.addEventListener('load', fit); }
    })();
    app.querySelectorAll('[data-jump]').forEach(function (x) { x.addEventListener('click', function () { document.getElementById('g-' + x.getAttribute('data-jump')).scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' }); }); });
    document.getElementById('share').addEventListener('click', share);
    window.scrollTo(0, 0);
    motion(app);
  }
  function share() {
    var data = { title: document.title, url: location.href };
    try { if (navigator.share) { navigator.share(data).catch(function () {}); return; } } catch (e) {}
    try { navigator.clipboard.writeText(location.href).then(function () { toast('تم نسخ رابط الصفحة'); }, function () { toast(location.href); }); }
    catch (e) { toast(location.href); }
  }

  /* ---------- motion (v1.4): calm, water-like, always skipped for reduced motion ---------- */
  var REVEAL = '.eyebrow,.hero h1,.hero p.lead,.search,.trust3,.collage>div,.sec-head,.chips,.cat-card,.card,.mini,.step,.trust>div,.trust-items>div,.join,.faq details,' +
    '.idcard,.actions,.facts>div,.bsec>h2,.featured,.item,.how>div,.prefill,.gallery>div,.story,.checks,.underline,.empty';
  var io = (!REDUCED && 'IntersectionObserver' in window) ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.08 }) : null;
  function motion(root) {
    if (!io || !root) return;
    var seen = new Map();
    root.querySelectorAll(REVEAL).forEach(function (el) {
      if (el.classList.contains('rv')) return;
      var n = seen.get(el.parentNode) || 0; seen.set(el.parentNode, n + 1);
      el.style.setProperty('--d', Math.min(n, 8) * 70 + 'ms');
      el.classList.add('rv'); io.observe(el);
    });
  }
  function enterView() {
    if (REDUCED) return;
    app.classList.remove('enter'); void app.offsetWidth; app.classList.add('enter');
  }
  // a soft water ripple from the exact spot you press
  document.addEventListener('pointerdown', function (e) {
    if (REDUCED || e.button > 0) return;
    var el = e.target.closest && e.target.closest('.btn-wa,.btn-water,.chip,.cat-card,.order,.sq,.call,.icon-btn,.nav-links .cta');
    if (!el) return;
    var r = el.getBoundingClientRect(), size = Math.max(r.width, r.height) * 2.2;
    var w = document.createElement('span'); w.className = 'ripple';
    w.style.cssText = 'width:' + size + 'px;height:' + size + 'px;left:' + (e.clientX - r.left - size / 2) + 'px;top:' + (e.clientY - r.top - size / 2) + 'px';
    el.appendChild(w); setTimeout(function () { if (w.parentNode) w.parentNode.removeChild(w); }, 750);
  }, { passive: true });

  /* ---------- a photo that can't load (v1.8) ----------
     Wrong file name, file not uploaded yet, or a dead link: show the soft drop picture instead of a broken-image icon.
     In preview the picture also names the missing file, so the owner sees what to fix. Logos keep their own rule (they just hide). */
  document.addEventListener('error', function (e) {
    var im = e.target;
    if (!im || im.tagName !== 'IMG' || im.getAttribute('data-fb') || !app.contains(im)) return;
    if (im.classList.contains('blogo') || im.closest('.initial') || im.closest('.logo')) return;
    var src = im.getAttribute('src') || '';
    if (src.indexOf('data:') === 0) return;
    im.setAttribute('data-fb', '1');
    var file = decodeURIComponent(src.split('/').pop().split('?')[0] || '');
    im.src = PREVIEW ? placeholder('⚠ الصورة ما انفتحت', '#F8E3D9', file) : placeholder(im.alt && im.alt.length < 22 ? im.alt : 'صورة', '#DDF7FB', 'الصورة تُضاف قريبًا');
  }, true);

  /* ---------- router ---------- */
  function route() {
    var h = decodeURIComponent((location.hash || '').slice(1));
    var b = h && findBiz(h);
    if (b) { enterView(); renderBiz(b); trackOpen(b); return; }
    if (h === 'join' && !document.getElementById('join')) { renderHome('join'); return; }
    if (document.getElementById('results') && h) { var el = document.getElementById(h); if (el) { el.scrollIntoView({ behavior: 'smooth' }); return; } }
    enterView();
    renderHome(h && h !== 'top' ? h : null);
    if (h && h !== 'top' && /^[a-z0-9\u0600-\u06FF-]+$/i.test(h) && !document.getElementById(h)) notFound(h);
  }
  // v2.6: a page that doesn't exist (typing mistake, or hidden: same words, so nothing is given away).
  // If the word finds something in the search, show that; otherwise show every business.
  function notFound(word) {
    filter.cat = ''; filter.sub = ''; filter.q = word.replace(/-/g, ' ');
    var hit = DATA.biz.some(matches);
    if (!hit) filter.q = '';
    renderHome('list');
    var box = document.getElementById('results');
    if (box) box.insertAdjacentHTML('beforebegin', '<p class="note" id="nopage" role="status" style="margin:0 0 16px">ما لقينا صفحة باسم «<bdi>' + esc(word) + '</bdi>». ' +
      (hit ? 'يمكن تقصد:' : DATA.biz.length ? 'تأكد من الاسم، أو ابحث فوق.' : '') + '</p>');
    var q = document.getElementById('q');
    if (q) q.addEventListener('input', function () { var n = document.getElementById('nopage'); if (n) n.remove(); });
  }

  app.innerHTML = '<div class="status">جاري التحميل…</div>';
  load().then(function () { route(); window.addEventListener('hashchange', route); })
    .catch(function () {
      app.innerHTML = '<div class="status">تعذّر تحميل المشاريع الآن. حدّث الصفحة بعد شوي، أو تابعنا على <span dir="ltr">@' + esc(C.INSTAGRAM) + '</span></div>';
    });
})();
