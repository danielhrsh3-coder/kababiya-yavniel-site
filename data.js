/* data.js - נתוני התפריט ושכבת האחסון.
   שני מצבים:
   1. חי (Supabase) - כשמולאו הערכים ב-config.js. הנתונים נשמרים בענן וכל גולש רואה אותם.
   2. בלי חיבור - מוצג התפריט הקיים, ועריכה אפשרית רק בתצוגה מקדימה מקומית.
   הקוד כתוב בלי ספריות חיצוניות, ישירות מול ה-API של Supabase. */
(function (global) {
  'use strict';

  var CFG = global.KABABIA_CONFIG || {};
  var LIVE = !!(CFG.supabaseUrl && CFG.supabaseKey);
  var BASE = LIVE ? String(CFG.supabaseUrl).replace(/\/+$/, '') : '';
  var BUCKET = 'dish-images';

  /* ---------- localStorage (עוטף, כי לפעמים הוא חסום) ---------- */
  function lsGet(key) {
    try {
      var v = global.localStorage.getItem('kababia.' + key);
      return v ? JSON.parse(v) : null;
    } catch (e) { return null; }
  }
  function lsSet(key, val) {
    try { global.localStorage.setItem('kababia.' + key, JSON.stringify(val)); return true; }
    catch (e) { return false; }
  }
  function lsDel(key) {
    try { global.localStorage.removeItem('kababia.' + key); } catch (e) {}
  }

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  /* ---------- תאריכים (שעון ישראל) ---------- */
  function todayIL() {
    try {
      return new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Jerusalem', year: 'numeric', month: '2-digit', day: '2-digit'
      }).format(new Date());
    } catch (e) {
      return new Date().toISOString().slice(0, 10);
    }
  }
  function addDays(dateStr, n) {
    var d = new Date(dateStr + 'T12:00:00Z');
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  }

  /* ---------- התפריט הקיים (נקודת ההתחלה, והגיבוי אם אין חיבור) ---------- */
  function p(price, label) { return { label: label || '', price: price }; }
  var SIZES_3 = function () { return [p(42, 'פיתה'), p(50, 'בגט'), p(55, 'צלחת')]; };

  var SEED_DISHES = [
    { cat: 'hummus', name: 'חומוס פשוט / עם גרגירי חומוס', prices: [p(35)], placeholder: 'hummus' },
    { cat: 'hummus', name: 'חומוס עם תוספת בשר / פטריות / רצועות עוף', prices: [p(45)], placeholder: 'hummus' },
    { cat: 'hummus', name: 'פלאפל בפיתה', prices: [p(18)], placeholder: 'falafel' },
    { cat: 'hummus', name: 'פלאפל + ציפס + שתייה', prices: [p(25)], placeholder: 'falafel' },
    { cat: 'grill', name: 'המבורגר', note: 'קציצה נוספת +10 ₪', prices: [p(45)], image: 'images/burger.jpg' },
    { cat: 'grill', name: 'עראייס', prices: [p(42)], image: 'images/arayes.jpg' },
    { cat: 'grill', name: 'מנת "הקבביה"', prices: [p(42)], image: 'images/kababiya.jpg' },
    { cat: 'grill', name: 'קבב', prices: SIZES_3(), placeholder: 'kabab' },
    { cat: 'grill', name: 'אנטריקוט', prices: [p(42, 'פיתה'), p(50, 'בגט')], placeholder: 'entrecote' },
    { cat: 'grill', name: 'חזה עוף', prices: SIZES_3(), image: 'images/chicken.jpg' },
    { cat: 'grill', name: 'שניצל', prices: SIZES_3(), image: 'images/schnitzel.jpg' },
    { cat: 'grill', name: 'נקנקיות מרגז', prices: [p(42)], image: 'images/merguez.jpg' },
    { cat: 'sides', name: 'ציפס', prices: [p(12)] },
    { cat: 'sides', name: 'טבעות בצל', prices: [p(15)] },
    { cat: 'sides', name: 'מיקס טבעות בצל וציפס', prices: [p(20)] },
    { cat: 'drinks', name: 'שתייה קלה', prices: [p(7)] },
    { cat: 'drinks', name: 'בירה', prices: [p(10)] }
  ];

  /* SEED_REVIEWS_START */
  var SEED_REVIEWS = [
    {
      "author": "רויטל אברגיל",
      "stars": 5,
      "url": "https://goo.gl/maps/2NhHTBPJBCKXzh657",
      "text": "⭐ המלצה מכל הלב על שיפודיית הקבביה מיבניאל! ⭐\n\nהזמנו אוכל למסע הכומתה של הבן שלנו, ואין לנו מספיק מילים להודות על השירות המדהים! ❤️\n\nהאוכל הגיע בשפע, מסודר בצורה מושלמת, טרי וטעים בטירוף! אבל מעבר לאוכל המצוין, זכינו לפגוש שירות מכל הלב. בעל הבית בעצמו הגיע להביא לנו את האוכל, וגם כשהיו פקקים בדרך, הוא נשאר סבלני, אדיב ונעים לאורך כל הדרך.\n\nבתקופה כל כך מרגשת ומשמעותית עבורנו, היה כיף לפגוש אנשים שעושים את העבודה שלהם באהבה, באכפתיות ובחינוך.\n\nממליצים בחום לכל מי שמחפש אוכל טעים, שפע ושירות יוצא מן הכלל! 🔥❤️\n\nהקבביה מיבניאל – אוכל מעולה ואנשים עם לב ענק!",
      "source": "גוגל"
    },
    {
      "author": "הראל שטרן",
      "stars": 5,
      "url": "https://goo.gl/maps/2LPtPB7tb1V2naEHA",
      "text": "בעלים מקסים ידע לתת יחס לכל אחד מהמשפחה יש בדוכן שלט של עזרה לחיילים רעבים זה כבר נותן לכם רעיון מה הערכים שלו. בין הקבבים הטובים שאכלתי גם צ'יפס מעולה. רק החיסרון היחיד זה שהיה חם לא יזיק צי של מאווררים חחח תודה על האוכל הטוב!",
      "source": "גוגל"
    },
    {
      "author": "מבשר טוב שטרן",
      "stars": 5,
      "url": "https://goo.gl/maps/UUp7Qp7xBYvhAdkf7",
      "text": "האוכל נהדר השירות נעים וחם ומהיר וטעים מאוד גם היינו בדרך לכנרת האהובה וזה ממש עשה לנו את זה ממליצים בחום",
      "source": "גוגל"
    },
    {
      "author": "שלומי קאים",
      "stars": 5,
      "url": "https://goo.gl/maps/auQ7C7YYK9J4rz3R6",
      "text": "טעים נעים ואדיב טעם של עוד",
      "source": "גוגל"
    },
    {
      "author": "Ofer Yafe",
      "stars": 5,
      "url": "https://goo.gl/maps/hUgjT3opmC1U47Zz8",
      "text": "אחלה מקום אחלה שירות והאוכל מצוין",
      "source": "גוגל"
    },
    {
      "author": "מעיין אלבז",
      "stars": 5,
      "url": "https://goo.gl/maps/bsLs9dBgWx2MCDtF6",
      "text": "מקום מדהים!\nעממי אבל אוכל ברמה ממש גבוהה, טעים מאוד!\nיחס מדהים ומפנק.\nממולץ מאוד!",
      "source": "גוגל"
    },
    {
      "author": "Efrat Ganz",
      "stars": 5,
      "url": "https://goo.gl/maps/WPDQ5JPng6eh4zxW9",
      "text": "בוקר טוב הקבביה\nאין עליכם היינו ונהנינו.\nשפע\nטיב וטעם נפלאים .\nאווירה מיוחדת ונעימה מאור פנים ונוף פסטורלי\nתבורכו ותמשיכו להאכיל ולשמח את עם ישראל.",
      "source": "גוגל"
    }
  ];
  /* SEED_REVIEWS_END */

  var DEFAULT_SETTINGS = {
    popup_enabled: false,
    popup_text: '',
    popup_until: null,
    popup_image: '',
    hours: null,            // null = ברירת המחדל שב-hours.js
    hours_overrides: [],    // שינויים זמניים: [{from, to, closed, open, close, note}]
    salads: 'עגבניות · מלפפונים · חמוצים · חסה · סלט חריף · מטבוחה · חומוס · בצל · חריף · כרוב לבן',
    sauces: 'שום · אלף האיים · שזיפים · צ\'ילי מתוק · עמבה · ברביקיו · מיונז · טחינה · קטשופ'
  };

  function normDish(d, i) {
    var prices = Array.isArray(d.prices) ? d.prices : [];
    return {
      id: d.id,
      cat: d.cat || 'grill',
      name: d.name || '',
      note: d.note || '',
      image: d.image || '',
      placeholder: d.placeholder || '',
      prices: prices.map(function (x) { return { label: (x && x.label) || '', price: x ? x.price : '' }; }),
      sort: typeof d.sort === 'number' ? d.sort : (i + 1) * 10,
      visible: d.visible !== false,
      sold_out: !!d.sold_out,
      special_date: d.special_date || null,
      special_until: d.special_until || null
    };
  }

  /* חוות דעת על העסק. בכוונה אין ציטוטים לדוגמה: אם אין חוות דעת, הסקשן לא מוצג */
  function normReview(r, i) {
    var stars = Number(r.stars);
    return {
      id: r.id,
      author: r.author || '',
      text: r.text || '',
      stars: stars >= 1 && stars <= 5 ? Math.round(stars) : 5,
      source: r.source || '',
      url: r.url || '',
      sort: typeof r.sort === 'number' ? r.sort : (i + 1) * 10,
      visible: r.visible !== false,
      from_screenshot: !!r.from_screenshot
    };
  }

  function seedReviews() {
    return SEED_REVIEWS.map(function (r, i) {
      var o = clone(r);
      o.id = 'seed-r' + (i + 1);
      o.sort = (i + 1) * 10;
      o.visible = true;
      return normReview(o, i);
    });
  }

  function seedDishes() {
    return SEED_DISHES.map(function (d, i) {
      var x = normDish(clone(d), i);
      x.id = 'seed-' + (i + 1);
      return x;
    });
  }

  function mergeSettings(row) {
    var out = clone(DEFAULT_SETTINGS);
    if (!row) return out;
    Object.keys(out).forEach(function (k) {
      if (row[k] !== undefined && row[k] !== null) out[k] = row[k];
    });
    if (out.hours && typeof out.hours !== 'object') out.hours = null;
    if (!Array.isArray(out.hours_overrides)) out.hours_overrides = [];
    return out;
  }

  /* 3 המנות המובילות: [{dish_id, rank}] */
  function normTop(rows) {
    return (Array.isArray(rows) ? rows : []).map(function (x) {
      return { dish_id: String(x.dish_id), rank: Number(x.rank) || 0 };
    }).filter(function (x) { return x.rank >= 1 && x.rank <= 3; });
  }

  function newId() {
    return 'd_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  var DISH_FIELDS = ['cat', 'name', 'note', 'image', 'placeholder', 'prices', 'sort', 'visible', 'sold_out', 'special_date', 'special_until'];
  function dishBody(d) {
    var o = {};
    DISH_FIELDS.forEach(function (k) { o[k] = d[k]; });
    if (!o.special_date) { o.special_date = null; o.special_until = null; }
    if (!o.special_until) o.special_until = null;
    return o;
  }

  var REVIEW_FIELDS = ['author', 'text', 'stars', 'source', 'url', 'sort', 'visible', 'from_screenshot'];
  function reviewBody(r) {
    var o = {};
    REVIEW_FIELDS.forEach(function (k) { o[k] = r[k]; });
    return o;
  }

  function isNewId(id) { return !id || /^(seed-|new-)/.test(id); }

  /* ======================================================================
     מצב חי: Supabase דרך REST
     ====================================================================== */
  var session = LIVE ? lsGet('session') : null;
  var refreshing = null;

  function setSession(j) {
    session = {
      access_token: j.access_token,
      refresh_token: j.refresh_token,
      expires_at: Math.floor(Date.now() / 1000) + (j.expires_in || 3600)
    };
    lsSet('session', session);
  }
  function clearSession() { session = null; lsDel('session'); }

  function authErr(msg) { var e = new Error(msg); e.auth = true; return e; }

  function headers(extra) {
    var h = { apikey: CFG.supabaseKey };
    if (session && session.access_token) h.Authorization = 'Bearer ' + session.access_token;
    else if (/^eyJ/.test(CFG.supabaseKey)) h.Authorization = 'Bearer ' + CFG.supabaseKey;
    if (extra) Object.keys(extra).forEach(function (k) { h[k] = extra[k]; });
    return h;
  }

  function refreshToken() {
    if (!session || !session.refresh_token) return Promise.reject(authErr('no session'));
    if (refreshing) return refreshing;
    refreshing = fetch(BASE + '/auth/v1/token?grant_type=refresh_token', {
      method: 'POST',
      headers: { apikey: CFG.supabaseKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: session.refresh_token })
    }).then(function (r) {
      return r.json().then(function (j) {
        if (!r.ok || !j.access_token) { clearSession(); throw authErr('refresh failed'); }
        setSession(j);
      });
    }).then(function (v) { refreshing = null; return v; },
            function (e) { refreshing = null; throw e; });
    return refreshing;
  }

  function ensureFresh() {
    if (session && session.expires_at - Math.floor(Date.now() / 1000) < 60) return refreshToken();
    return Promise.resolve();
  }

  function parse(res) {
    if (res.status === 204) return null;
    return res.text().then(function (t) {
      var data = null;
      try { data = t ? JSON.parse(t) : null; } catch (e) { data = t; }
      if (!res.ok) {
        var err = new Error((data && (data.message || data.msg || data.error)) || ('HTTP ' + res.status));
        err.status = res.status;
        if (res.status === 401 || res.status === 403) err.auth = !!session;
        throw err;
      }
      return data;
    });
  }

  /* בקשה עם ניסיון חוזר אחד אם פג תוקף הכניסה */
  function call(makeRequest) {
    return ensureFresh().then(makeRequest).then(function (res) {
      if (res.status === 401 && session) {
        return refreshToken().then(makeRequest);
      }
      return res;
    }).then(parse);
  }

  function rest(method, path, body, extra) {
    return call(function () {
      var hdr = headers(body !== undefined ? { 'Content-Type': 'application/json' } : null);
      if (extra) Object.keys(extra).forEach(function (k) { hdr[k] = extra[k]; });
      return fetch(BASE + path, {
        method: method,
        headers: hdr,
        body: body !== undefined ? JSON.stringify(body) : undefined
      });
    });
  }

  function liveLoad() {
    return Promise.all([
      rest('GET', '/rest/v1/dishes?select=*&order=sort.asc,created_at.asc'),
      rest('GET', '/rest/v1/site_settings?id=eq.1&select=*'),
      rest('GET', '/rest/v1/reviews?select=*&order=sort.asc,created_at.asc').catch(function (e) {
        if (e && e.auth) throw e;
        return [];
      }),
      rest('POST', '/rest/v1/rpc/top_dishes', {}).catch(function () { return []; })
    ]).then(function (r) {
      var data = {
        dishes: (r[0] || []).map(normDish),
        settings: mergeSettings(r[1] && r[1][0]),
        reviews: (r[2] || []).map(normReview),
        top: normTop(r[3])
      };
      lsSet('cache', data);
      return data;
    });
  }

  function liveSaveDish(d) {
    var isNew = isNewId(d.id);
    var req = isNew
      ? rest('POST', '/rest/v1/dishes', dishBody(d), { Prefer: 'return=representation' })
      : rest('PATCH', '/rest/v1/dishes?id=eq.' + encodeURIComponent(d.id), dishBody(d), { Prefer: 'return=representation' });
    return req.then(function (rows) {
      var row = Array.isArray(rows) ? rows[0] : rows;
      if (!row) throw new Error('השמירה לא אושרה על ידי השרת');
      return normDish(row);
    });
  }

  function liveDeleteDish(id) {
    return rest('DELETE', '/rest/v1/dishes?id=eq.' + encodeURIComponent(id), undefined, { Prefer: 'return=minimal' });
  }

  function liveSaveReview(r) {
    var req = isNewId(r.id)
      ? rest('POST', '/rest/v1/reviews', reviewBody(r), { Prefer: 'return=representation' })
      : rest('PATCH', '/rest/v1/reviews?id=eq.' + encodeURIComponent(r.id), reviewBody(r), { Prefer: 'return=representation' });
    return req.then(function (rows) {
      var row = Array.isArray(rows) ? rows[0] : rows;
      if (!row) throw new Error('השמירה לא אושרה על ידי השרת');
      return normReview(row);
    });
  }

  function liveDeleteReview(id) {
    return rest('DELETE', '/rest/v1/reviews?id=eq.' + encodeURIComponent(id), undefined, { Prefer: 'return=minimal' });
  }

  /* משוב פרטי על האתר: הציבור רק שולח (feedback.js), רק הבעלים קורא כאן */
  function liveLoadFeedback() {
    return rest('GET', '/rest/v1/site_feedback?select=id,stars,comment,seen,created_at&order=created_at.desc&limit=200')
      .then(function (rows) { return Array.isArray(rows) ? rows : []; });
  }
  function liveMarkFeedbackSeen() {
    return rest('PATCH', '/rest/v1/site_feedback?seen=eq.false', { seen: true }, { Prefer: 'return=minimal' });
  }
  function liveDeleteFeedback(id) {
    return rest('DELETE', '/rest/v1/site_feedback?id=eq.' + encodeURIComponent(id), undefined, { Prefer: 'return=minimal' });
  }

  /* דירוג אימוג'י למנה: הציבור רק שולח, רק הבעלים קורא */
  function liveVote(dishId, score, comment, voteId) {
    var body = { dish_id: dishId, score: score, comment: comment || '' };
    if (voteId) body.id = voteId;   // המזהה נוצר במכשיר, כדי שאפשר יהיה לבטל או לשנות את ההצבעה
    return rest('POST', '/rest/v1/dish_votes', body, { Prefer: 'return=minimal' });
  }
  function liveUnvote(voteId) {
    return rest('POST', '/rest/v1/rpc/retract_vote', { p_id: voteId });
  }
  function uuid() {
    var c = global.crypto;
    if (c && c.randomUUID) return c.randomUUID();
    var b = new Uint8Array(16);
    c.getRandomValues(b);
    b[6] = (b[6] & 0x0f) | 0x40; b[8] = (b[8] & 0x3f) | 0x80;
    var h = Array.prototype.map.call(b, function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
    return h.slice(0, 8) + '-' + h.slice(8, 12) + '-' + h.slice(12, 16) + '-' + h.slice(16, 20) + '-' + h.slice(20);
  }
  function liveLoadVotes() {
    return rest('GET', '/rest/v1/dish_votes?select=id,dish_id,score,comment,created_at&order=created_at.desc&limit=10000')
      .then(function (rows) { return Array.isArray(rows) ? rows : []; });
  }
  function liveDeleteVote(id) {
    return rest('DELETE', '/rest/v1/dish_votes?id=eq.' + encodeURIComponent(id), undefined, { Prefer: 'return=minimal' });
  }
  function liveSetSoldOut(id, on) {
    return rest('PATCH', '/rest/v1/dishes?id=eq.' + encodeURIComponent(id), { sold_out: !!on }, { Prefer: 'return=representation' })
      .then(function (rows) {
        var row = Array.isArray(rows) ? rows[0] : rows;
        if (!row) throw new Error('השמירה לא אושרה על ידי השרת');
        return normDish(row);
      });
  }
  /* ספירה יומית של ביקורים ולחיצות: [{day, kind, n}] */
  function liveEventDays(fromDate) {
    return rest('POST', '/rest/v1/rpc/owner_event_days', { p_from: fromDate })
      .then(function (rows) { return Array.isArray(rows) ? rows : []; });
  }
  /* צילום מסך של ביקורת -> פונקציית השרת (Gemini) -> {author, stars, text} */
  function liveReadReview(blob) {
    return blobToDataURL(blob).then(function (dataUrl) {
      return call(function () {
        return fetch(BASE + '/functions/v1/read-review', {
          method: 'POST',
          headers: headers({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({ image: dataUrl, mime: blob.type || 'image/jpeg' })
        });
      });
    }).catch(function (e) {
      var m = String(e && e.message || '');
      var code = /no_key/.test(m) ? 'no_key' : /quota/.test(m) ? 'quota' : /busy/.test(m) ? 'busy' : /bad_key/.test(m) ? 'bad_key'
        : /not_owner/.test(m) ? 'not_owner' : /unreadable/.test(m) ? 'unreadable' : 'network';
      var err = new Error(code); err.code = code; if (e && e.auth) err.auth = true;
      throw err;
    });
  }

  function liveSaveSettings(s) {
    var body = {
      id: 1,
      popup_enabled: !!s.popup_enabled,
      popup_text: s.popup_text || '',
      popup_until: s.popup_until || null,
      popup_image: s.popup_image || '',
      salads: s.salads,
      sauces: s.sauces
    };
    return rest('POST', '/rest/v1/site_settings?on_conflict=id', body,
      { Prefer: 'resolution=merge-duplicates,return=representation' })
      .then(function (rows) { return mergeSettings(Array.isArray(rows) ? rows[0] : rows); });
  }

  function liveSaveHours(h) {
    var body = { id: 1, hours: h.hours === undefined ? null : h.hours, hours_overrides: h.hours_overrides || [] };
    return rest('POST', '/rest/v1/site_settings?on_conflict=id', body,
      { Prefer: 'resolution=merge-duplicates,return=representation' })
      .then(function (rows) { return mergeSettings(Array.isArray(rows) ? rows[0] : rows); });
  }

  function liveUpload(blob) {
    var name = Date.now().toString(36) + Math.random().toString(36).slice(2, 8) + '.jpg';
    return call(function () {
      return fetch(BASE + '/storage/v1/object/' + BUCKET + '/' + name, {
        method: 'POST',
        headers: headers({ 'Content-Type': blob.type || 'image/jpeg', 'Cache-Control': 'max-age=31536000' }),
        body: blob
      });
    }).then(function () {
      return BASE + '/storage/v1/object/public/' + BUCKET + '/' + name;
    });
  }

  function liveLogin(email, password) {
    return fetch(BASE + '/auth/v1/token?grant_type=password', {
      method: 'POST',
      headers: { apikey: CFG.supabaseKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email, password: password })
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok || !j.access_token) {
          var e = new Error('bad credentials');
          e.badCredentials = (r.status === 400 || r.status === 401);
          throw e;
        }
        setSession(j);
      });
    });
  }

  function liveCheckSession() {
    if (!session) return Promise.resolve(false);
    return ensureFresh().then(function () { return true; }, function () { return false; });
  }

  /* ======================================================================
     אחסון מקומי (תצוגה מקדימה): הכול בדפדפן
     ====================================================================== */
  function demoState() {
    var s = lsGet('demo');
    if (!s) s = { dishes: seedDishes(), settings: clone(DEFAULT_SETTINGS), reviews: seedReviews() };
    s.dishes = s.dishes.map(normDish);
    s.settings = mergeSettings(s.settings);
    s.reviews = (s.reviews || []).map(normReview);
    return s;
  }
  function demoPersist(s) {
    if (!lsSet('demo', s)) throw new Error('אין מקום לשמירה בדפדפן (נסה תמונה קטנה יותר)');
  }

  function demoLoad() { var s = demoState(); s.top = demoTop(); return Promise.resolve(s); }

  function demoSaveDish(d) {
    return new Promise(function (resolve) {
      var s = demoState();
      var saved = normDish(clone(d));
      if (!saved.id || /^new-/.test(saved.id)) saved.id = newId();
      var idx = -1;
      s.dishes.forEach(function (x, i) { if (x.id === saved.id) idx = i; });
      if (idx >= 0) s.dishes[idx] = saved; else s.dishes.push(saved);
      demoPersist(s);
      resolve(saved);
    });
  }

  function demoDeleteDish(id) {
    return new Promise(function (resolve) {
      var s = demoState();
      s.dishes = s.dishes.filter(function (x) { return x.id !== id; });
      demoPersist(s);
      resolve();
    });
  }

  function demoSaveReview(r) {
    return new Promise(function (resolve) {
      var s = demoState();
      var saved = normReview(clone(r));
      if (!saved.id || /^new-/.test(saved.id)) saved.id = newId();
      var idx = -1;
      s.reviews.forEach(function (x, i) { if (x.id === saved.id) idx = i; });
      if (idx >= 0) s.reviews[idx] = saved; else s.reviews.push(saved);
      demoPersist(s);
      resolve(saved);
    });
  }

  function demoDeleteReview(id) {
    return new Promise(function (resolve) {
      var s = demoState();
      s.reviews = s.reviews.filter(function (x) { return x.id !== id; });
      demoPersist(s);
      resolve();
    });
  }

  function demoSaveSettings(settings) {
    return new Promise(function (resolve) {
      var s = demoState();
      s.settings = mergeSettings(settings);
      demoPersist(s);
      resolve(s.settings);
    });
  }

  function demoSaveHours(h) {
    return new Promise(function (resolve) {
      var s = demoState();
      s.settings = mergeSettings(Object.assign({}, s.settings, { hours: h.hours, hours_overrides: h.hours_overrides }));
      demoPersist(s);
      resolve(s.settings);
    });
  }

  function demoList(key) { var v = lsGet(key); return Array.isArray(v) ? v : []; }
  function demoVote(dishId, score, comment, voteId) {
    var v = demoList('demo_votes');
    v.unshift({ id: voteId || newId(), dish_id: dishId, score: score, comment: comment || '', created_at: new Date().toISOString() });
    lsSet('demo_votes', v);
    return Promise.resolve(null);
  }
  function demoTop() {
    var by = {};
    demoList('demo_votes').forEach(function (x) {
      if (x.score < 3) return;
      var b = by[x.dish_id] || (by[x.dish_id] = { sum: 0, n: 0 });
      b.sum += x.score; b.n++;
    });
    return Object.keys(by).filter(function (k) { return by[k].n >= 5; })
      .map(function (k) { return { dish_id: k, a: by[k].sum / by[k].n, n: by[k].n }; })
      .sort(function (x, y) { return (y.a - x.a) || (y.n - x.n); })
      .slice(0, 3).map(function (x, i) { return { dish_id: x.dish_id, rank: i + 1 }; });
  }
  function demoEventDays(fromDate) {
    var by = {};
    demoList('demo_events').forEach(function (e) {
      if (e.day < fromDate) return;
      var k = e.day + '|' + e.kind; by[k] = (by[k] || 0) + 1;
    });
    return Promise.resolve(Object.keys(by).map(function (k) { var p = k.split('|'); return { day: p[0], kind: p[1], n: by[k] }; }));
  }

  function blobToDataURL(blob) {
    return new Promise(function (resolve, reject) {
      var fr = new FileReader();
      fr.onload = function () { resolve(fr.result); };
      fr.onerror = function () { reject(new Error('לא הצלחנו לקרוא את התמונה')); };
      fr.readAsDataURL(blob);
    });
  }

  // כניסה מקומית: בודקת מול טביעה (PBKDF2) שמוגדרת ב-config.js של התצוגה המקדימה בלבד.
  // בלי הגדרה כזו אי אפשר להיכנס, ואין שום סיסמה בקוד.
  function demoLogin(user, password) {
    var pa = CFG.previewAuth;
    var subtle = global.crypto && global.crypto.subtle;
    if (!pa || !pa.hash || !pa.salt || !subtle) {
      var n = new Error('not configured'); n.notConfigured = true;
      return Promise.reject(n);
    }
    function bytes(hex) { var a = new Uint8Array(hex.length / 2); for (var i = 0; i < a.length; i++) a[i] = parseInt(hex.substr(i * 2, 2), 16); return a; }
    function hex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
    // סובלני לשפת המקלדת: אותם מקשים בעברית ובאנגלית נחשבים זהים (למשל ג = d), לא רגיש לאותיות גדולות, ו-"." זהה ל-"/".
    var HE = { 'ק': 'e', 'ר': 'r', 'א': 't', 'ט': 'y', 'ו': 'u', 'ן': 'i', 'ם': 'o', 'פ': 'p', 'ש': 'a', 'ד': 's', 'ג': 'd', 'כ': 'f', 'ע': 'g', 'י': 'h', 'ח': 'j', 'ל': 'k', 'ך': 'l', 'ף': ';', 'ז': 'z', 'ס': 'x', 'ב': 'c', 'ה': 'v', 'נ': 'b', 'מ': 'n', 'צ': 'm', 'ת': ',', 'ץ': '.' };
    function canon(v) {
      return String(v).normalize('NFC').replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, '').trim().toLowerCase()
        .replace(/[\u05d0-\u05ea]/g, function (c) { return HE[c] || c; }).replace(/\./g, '/');
    }
    var secret = new TextEncoder().encode(canon(user) + '\u0000' + canon(password));
    return subtle.importKey('raw', secret, 'PBKDF2', false, ['deriveBits']).then(function (k) {
      return subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes(pa.salt), iterations: pa.iter || 250000 }, k, 256);
    }).then(function (bits) {
      if (hex(bits) === String(pa.hash)) { lsSet('demo_auth', true); return; }
      var e = new Error('bad credentials'); e.badCredentials = true; throw e;
    });
  }

  /* ======================================================================
     הממשק האחיד שהאתר משתמש בו
     ====================================================================== */
  var Store = {
    live: LIVE,
    todayIL: todayIL,
    addDays: addDays,
    seedDishes: seedDishes,
    seedReviews: seedReviews,
    defaultSettings: function () { return clone(DEFAULT_SETTINGS); },

    getCache: function () {
      if (!LIVE) return null;
      var c = lsGet('cache');
      if (!c || !Array.isArray(c.dishes)) return null;
      return {
        dishes: c.dishes.map(normDish),
        settings: mergeSettings(c.settings),
        reviews: (c.reviews || []).map(normReview),
        top: normTop(c.top)
      };
    },
    load: function () { return LIVE ? liveLoad() : demoLoad(); },

    saveDish: function (d) { return LIVE ? liveSaveDish(d) : demoSaveDish(d); },
    deleteDish: function (id) { return LIVE ? liveDeleteDish(id) : demoDeleteDish(id); },
    saveReview: function (r) { return LIVE ? liveSaveReview(r) : demoSaveReview(r); },
    deleteReview: function (id) { return LIVE ? liveDeleteReview(id) : demoDeleteReview(id); },
    loadFeedback: function () { return LIVE ? liveLoadFeedback() : Promise.resolve([]); },
    markFeedbackSeen: function () { return LIVE ? liveMarkFeedbackSeen() : Promise.resolve(null); },
    deleteFeedback: function (id) { return LIVE ? liveDeleteFeedback(id) : Promise.resolve(null); },
    vote: function (dishId, score, comment, voteId) { return LIVE ? liveVote(dishId, score, comment, voteId) : demoVote(dishId, score, comment, voteId); },
    newVoteId: function () { return LIVE ? uuid() : newId(); },
    unvote: function (voteId) {
      if (LIVE) return liveUnvote(voteId);
      lsSet('demo_votes', demoList('demo_votes').filter(function (x) { return x.id !== voteId; }));
      return Promise.resolve(null);
    },
    loadVotes: function () { return LIVE ? liveLoadVotes() : Promise.resolve(demoList('demo_votes')); },
    deleteVote: function (id) {
      if (LIVE) return liveDeleteVote(id);
      lsSet('demo_votes', demoList('demo_votes').filter(function (x) { return x.id !== id; }));
      return Promise.resolve(null);
    },
    setSoldOut: function (id, on) {
      if (LIVE) return liveSetSoldOut(id, on);
      var d = demoState().dishes.filter(function (x) { return x.id === id; })[0];
      if (!d) return Promise.reject(new Error('המנה לא נמצאה'));
      d.sold_out = !!on;
      return demoSaveDish(d);
    },
    loadEventDays: function (fromDate) { return LIVE ? liveEventDays(fromDate) : demoEventDays(fromDate); },
    readReview: function (blob) {
      if (LIVE) return liveReadReview(blob);
      var e = new Error('no_key'); e.code = 'no_key'; return Promise.reject(e);
    },
    saveSettings: function (s) { return LIVE ? liveSaveSettings(s) : demoSaveSettings(s); },
    saveHours: function (h) { return LIVE ? liveSaveHours(h) : demoSaveHours(h); },
    uploadImage: function (blob) { return LIVE ? liveUpload(blob) : blobToDataURL(blob); },

    importSeed: function () {
      var have = Store.getCache();
      var list = have.dishes && have.dishes.length ? [] :
        seedDishes().map(function (d, i) { d.sort = (i + 1) * 10; d.id = null; return d; });
      var revs = have.reviews && have.reviews.length ? [] :
        seedReviews().map(function (r) { r.id = null; return r; });
      return list.reduce(function (chain, d) {
        return chain.then(function () { return Store.saveDish(d); });
      }, Promise.resolve()).then(function () {
        return revs.reduce(function (chain, r) {
          return chain.then(function () { return Store.saveReview(r); });
        }, Promise.resolve());
      });
    },

    isLoggedIn: function () {
      return LIVE ? !!(session && session.refresh_token) : !!lsGet('demo_auth');
    },
    checkSession: function () {
      return LIVE ? liveCheckSession() : Promise.resolve(!!lsGet('demo_auth'));
    },
    login: function (email, password) {
      return LIVE ? liveLogin(email, password) : demoLogin(email, password);
    },
    logout: function () {
      if (LIVE) clearSession(); else lsDel('demo_auth');
    }
  };

  global.KababiaStore = Store;
})(window);
