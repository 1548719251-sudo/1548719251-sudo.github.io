window.SOURCES={"/app.js":`const { API_BASE_URL, getAuthState, getMe, clearAuth } = require('./utils/api');
const { getThemeSnapshot } = require('./utils/theme');

App({
  globalData: {
    apiBaseUrl: API_BASE_URL,
    token: '',
    accessToken: '',
    refreshToken: '',
    isAdmin: false,
    role: 'student',
    isLoggedIn: false,
    userInfo: null,
    userStatus: 'normal',
    pendingLoginAction: null,
    theme: getThemeSnapshot()
  },

  onLaunch() {
    this.globalData.theme = getThemeSnapshot();
    this.bootstrapAuth();
  },

  bootstrapAuth() {
    const auth = getAuthState();
    this.globalData.token = auth.token;
    this.globalData.accessToken = auth.accessToken;
    this.globalData.refreshToken = auth.refreshToken;
    this.globalData.role = auth.role;
    this.globalData.isAdmin = auth.isAdmin;
    this.globalData.isLoggedIn = auth.isLoggedIn;
    this.globalData.userInfo = auth.userInfo;
    this.globalData.userStatus = auth.userStatus;

    if (!auth.token) return;

    // App 启动时轻量校验本地 token；失败只清理登录态，不影响游客浏览公开内容。
    getMe()
      .then((data) => {
        this.globalData.role = data.role;
        this.globalData.isAdmin = data.isAdmin;
        this.globalData.isLoggedIn = true;
      })
      .catch((err) => {
        console.error('登录态校验失败', err);
        clearAuth();
      });
  }
});
`,"/config/legal.js":`module.exports = {
  operatorName: '',
  registeredAddress: '',
  contact: '',
  privacyVersion: '2026-08-01',
  agreementVersion: '2026-08-01'
};
`,"/config/env.js":`const API_BASE_URLS = {
  develop: 'http://127.0.0.1:3100',
  trial: '',
  release: ''
};

function getEnvVersion() {
  try { return wx.getAccountInfoSync().miniProgram.envVersion || 'develop'; } catch (_) { return 'develop'; }
}

function getApiBaseUrl() {
  const envVersion = getEnvVersion();
  const value = API_BASE_URLS[envVersion] || '';
  if (!value) throw new Error(\`请在 client/config/env.js 配置 \${envVersion} 环境的 HTTPS API 域名\`);
  return value.replace(/\\/$/, '');
}

module.exports = { API_BASE_URLS, getApiBaseUrl, getEnvVersion };
`,"/custom-tab-bar/index.js":`const { getThemeSnapshot } = require('../utils/theme');
Component({data:{selected:0,themeStyle:'',list:[{path:'/pages/home/index',text:'首页',icon:'assets/ui/icons/house.png'},{path:'/pages/wall/index',text:'校园墙',icon:'assets/ui/icons/wall.png'},{path:'/pages/publish/index',text:'发布',icon:'assets/ui/icons/plus.png'},{path:'/pages/market/index',text:'二手',icon:'assets/ui/icons/shopping-bag-open.png'},{path:'/pages/profile/index',text:'我的',icon:'assets/ui/icons/user.png'}]},lifetimes:{attached(){this.setData(getThemeSnapshot());}},methods:{switchTab(event){const index=Number(event.currentTarget.dataset.index);const item=this.data.list[index];if(item)wx.switchTab({url:item.path});}}});
`,"/utils/theme.js":`const KEYS = ['bg', 'bg2', 'surface', 'primary', 'primaryStrong', 'soft', 'text', 'muted', 'line', 'accent'];
const PREF = 'campusThemePreference';
const DEMO = 'campusThemeExperienceMinute';
const VERSION = 'campusThemeDesignVersion';
const FONT = '-apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';
const ASSET = 'assets/daylight/';
const THEME_DEFINITIONS = {
  morning: { label: '晨光', subtitle: '让今天，从一点小美好开始', greeting: '早安，收藏校园的小美好', title1: '晨光正好，', title2: '一起去遇见。', minute: 480, symbol: '☀', hero: ASSET + 'morning.jpg', colors: ['#EDF6F7','#E2F0EE','#F8FCFC','#65A898','#286B64','#DFEFEB','#183D3D','#52706D','#CCDCD9','#BD794F'], glow: '#B8E4D7' },
  noon: { label: '暖昼', subtitle: '把日常，过成喜欢的模样', greeting: '午安，分享今天的小美好', title1: '暖阳落进，', title2: '日常的缝隙。', minute: 840, symbol: '◒', hero: ASSET + 'noon.jpg', colors: ['#FFF3E9','#F7E8DA','#FFFBF5','#C89465','#8D5632','#F4E4D3','#493124','#80614F','#E7D3BF','#B66043'], glow: '#F3CC9B' },
  night: { label: '晚风', subtitle: '校园灯火，也在等你说晚安', greeting: '晚安，为你留一盏校园灯', title1: '把星光，', title2: '装进今晚。', minute: 1260, symbol: '☾', hero: ASSET + 'night.jpg', colors: ['#10172E','#1C2542','#222E4C','#AAA7E6','#D0C9FF','#323B5B','#F3F3FF','#B6C1DA','#3D4966','#E7BA80'], glow: '#675DAD' }
};
const ORDER = ['morning','noon','night'];
let transientMinute = null;
function read(key) { try { return typeof wx !== 'undefined' ? wx.getStorageSync(key) : ''; } catch (_) { return ''; } }
function write(key, value) { try { if (typeof wx !== 'undefined') wx.setStorageSync(key, value); } catch (_) {} }
function normalizeThemePreference(value) { return ORDER.includes(value) ? value : 'auto'; }
function migrate() { if (read(VERSION) !== 3) { write(PREF, 'auto'); write(DEMO, ''); write(VERSION, 3); } }
function getThemePreference() { migrate(); return normalizeThemePreference(read(PREF)); }
function setThemePreference(preference) { migrate(); transientMinute = null; write(DEMO, ''); const value=normalizeThemePreference(preference); write(PREF,value); return value; }
function setThemeMinute(value, commit = true) { migrate(); transientMinute = Math.max(0,Math.min(1439,Number(value)||0)); if (commit) write(DEMO,transientMinute); return transientMinute; }
function getThemeOptions(preference=getThemePreference()) { return [{key:'auto',label:'自动',description:'跟随当地时间'},{key:'morning',label:'晨光',description:'薄荷晨雾 · 08:00'},{key:'noon',label:'暖昼',description:'杏色日光 · 14:00'},{key:'night',label:'晚风',description:'靛蓝星夜 · 21:00'}].map(item=>({...item,selected:item.key===preference && !hasExperience()})); }
function hasExperience() { const n = transientMinute === null ? read(DEMO) : transientMinute; return n !== '' && n !== undefined && n !== null && Number.isFinite(Number(n)); }
function getPhase(minute) { if(minute>=360&&minute<660)return 'morning';if(minute>=660&&minute<1110)return 'noon';return 'night'; }
function rgb(hex) { return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)); }
function blend(a,b,t) { const x=rgb(a),y=rgb(b);return '#'+x.map((n,i)=>Math.round(n+(y[i]-n)*t).toString(16).padStart(2,'0')).join(''); }
function luminance(hex) { const a=rgb(hex).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});return .2126*a[0]+.7152*a[1]+.0722*a[2]; }
function contrast(a,b){const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
function legible(foreground,background,fallback){if(contrast(foreground,background)>=4.5)return foreground;for(let t=.1;t<=1.01;t+=.1){const color=blend(foreground,fallback,Math.min(1,t));if(contrast(color,background)>=4.5)return color;}return fallback;}
function mixForMinute(minute) {
  const m=minute;
  const stops=[{minute:0,key:'night'},{minute:300,key:'night'},{minute:480,key:'morning'},{minute:840,key:'noon'},{minute:1260,key:'night'},{minute:1440,key:'night'}];
  let a=stops[0],b=stops[1];for(let i=0;i<stops.length-1;i++)if(m>=stops[i].minute&&m<=stops[i+1].minute){a=stops[i];b=stops[i+1];break}
  const raw=Math.max(0,Math.min(1,(m-a.minute)/(b.minute-a.minute)));const t=raw*raw*(3-2*raw);const weights={morning:0,noon:0,night:0};weights[a.key]=1-t;weights[b.key]+=t;return {a:a.key,b:b.key,t,weights};
}
function getThemeSnapshot(date) {
  migrate();const now=date||new Date(),actualMinute=now.getHours()*60+now.getMinutes(),preference=getThemePreference();
  const experience=hasExperience();const storedMinute=transientMinute===null?read(DEMO):transientMinute;
  const minute=experience?Number(storedMinute):(preference==='auto'?actualMinute:THEME_DEFINITIONS[preference].minute);
  const mix=mixForMinute(minute),phase=ORDER.reduce((best,key)=>mix.weights[key]>mix.weights[best]?key:best,'morning'),theme=THEME_DEFINITIONS[phase];
  const colors={};KEYS.forEach((key,i)=>colors[key]=blend(THEME_DEFINITIONS[mix.a].colors[i],THEME_DEFINITIONS[mix.b].colors[i],mix.t));
  const dark='#213436',light='#F4F5FF',extremeDark='#020305',extremeLight='#FDFDFF';
  const normal=contrast(dark,colors.surface)>=contrast(light,colors.surface)?dark:light;
  const extreme=contrast(extremeDark,colors.surface)>=contrast(extremeLight,colors.surface)?extremeDark:extremeLight;
  colors.text=legible(normal,colors.surface,extreme);const isDark=luminance(colors.surface)<.18;colors.muted=legible(isDark?'#BBC6DD':'#596D70',colors.surface,colors.text);colors.primaryStrong=legible(colors.primaryStrong,colors.surface,colors.text);
  const glow=blend(THEME_DEFINITIONS[mix.a].glow,THEME_DEFINITIONS[mix.b].glow,mix.t),glass=isDark?'rgba(30,40,67,.76)':'rgba(255,255,255,.68)',glassStrong=isDark?'rgba(35,45,73,.96)':'rgba(255,255,255,.94)',shadow=isDark?'rgba(2,6,24,.24)':'rgba(45,65,70,.09)';
  const heroInk=isDark?'#F7F7FF':'#233F3F';
  const style=[...KEYS.map(key=>\`--theme-\${key.replace(/[A-Z]/g,c=>'-'+c.toLowerCase())}:\${colors[key]}\`),\`--theme-bg-2:\${colors.bg2}\`,\`--theme-bg-mid:\${colors.bg2}\`,\`--theme-bg-lower:\${colors.bg}\`,\`--theme-surface-soft:\${colors.soft}\`,\`--theme-glass:\${glass}\`,\`--theme-glass-strong:\${glassStrong}\`,\`--theme-glow:\${glow}\`,\`--theme-shadow:\${shadow}\`,\`--theme-font:\${FONT}\`,\`--theme-display-font:\${FONT}\`,\`--theme-icon-filter:\${isDark?'brightness(0) invert(.9)':'none'}\`,\`--theme-hero-ink:\${heroInk}\`,\`--phase-morning:\${mix.weights.morning.toFixed(4)}\`,\`--phase-noon:\${mix.weights.noon.toFixed(4)}\`,\`--phase-night:\${mix.weights.night.toFixed(4)}\`].join(';');
  const clock=\`\${String(Math.floor(minute/60)).padStart(2,'0')}:\${String(Math.floor(minute%60)).padStart(2,'0')}\`;
  return {themePhase:phase,themeClass:\`theme-shell theme-\${phase} \${isDark?'theme-ink-light':'theme-ink-dark'}\`,themeStyle:style,themeLabel:theme.label,themeSubtitle:theme.subtitle,themeGreeting:theme.greeting,themeTitle1:theme.title1,themeTitle2:theme.title2,themeHero:theme.hero,themeClock:clock,themeMinute:minute,themeSymbol:theme.symbol,themeProgress:Math.round(minute/1439*100),themePreference:experience?'experience':preference,themeExperience:experience,themeIsAuto:preference==='auto'&&!experience,themeOptions:getThemeOptions(preference),themeScenes:ORDER.map(key=>({key,src:THEME_DEFINITIONS[key].hero,opacity:mix.weights[key]})),themeConfig:{...theme,navigationBackground:colors.bg,navigationFront:isDark?'#ffffff':'#000000',tabColor:colors.muted,tabSelectedColor:colors.primaryStrong,tabBackground:colors.bg,tabBorder:isDark?'white':'black',colors,isDark}};
}
function applyTheme(page) { const snapshot=getThemeSnapshot();if(page&&page.setData)page.setData(snapshot);if(page&&typeof page.getTabBar==='function'&&page.getTabBar()){const routes=['pages/home/index','pages/wall/index','pages/publish/index','pages/market/index','pages/profile/index'];page.getTabBar().setData({...snapshot,selected:routes.indexOf(page.route)});}try{const t=snapshot.themeConfig;wx.setNavigationBarColor({frontColor:t.navigationFront,backgroundColor:t.navigationBackground,animation:{duration:240,timingFunc:'easeInOut'}});wx.setTabBarStyle({color:t.tabColor,selectedColor:t.tabSelectedColor,backgroundColor:t.tabBackground,borderStyle:t.tabBorder});}catch(_){}return snapshot; }
function withTheme(options) {
  const p=options||{},load=p.onLoad,show=p.onShow,hide=p.onHide,unload=p.onUnload;
  p.data=Object.assign({},getThemeSnapshot(),{themeSheetOpen:false},p.data||{});
  p.openThemeExperience=function(){this.setData({themeSheetOpen:true});};
  p.closeThemeExperience=function(){this.setData({themeSheetOpen:false});};
  p.onThemeScrub=function(event){const detail=event.detail||{};setThemeMinute(detail.minute===undefined?detail.value:detail.minute,detail.commit!==false);applyTheme(this);};
  p.onThemeMinuteChanging=function(event){setThemeMinute(event.detail.value,false);applyTheme(this);};
  p.onThemeMinuteChange=function(event){setThemeMinute(event.detail.value,true);applyTheme(this);};
  p.onThemeSelect=function(event){const phase=(event.detail&&event.detail.phase)||(event.currentTarget&&event.currentTarget.dataset.phase)||'morning';setThemePreference(phase);setThemeMinute(THEME_DEFINITIONS[phase].minute,true);applyTheme(this);};
  p.onThemeAuto=function(){setThemePreference('auto');applyTheme(this);};
  p.onGooseTap=function(){const phase=this.data.themePhase;wx.showActionSheet({itemList:[phase==='night'?'晚风里，去校园墙聊聊':'和鹅同学逛校园墙','去发现同学的闲置好物','看看最近的校园活动'],success:res=>{if(res.tapIndex===0)wx.switchTab({url:'/pages/wall/index'});if(res.tapIndex===1)wx.switchTab({url:'/pages/market/index'});if(res.tapIndex===2)wx.navigateTo({url:'/pages/activities/index'});}});};
  p.onLoad=function(...args){applyTheme(this);if(!this.__themeTimer)this.__themeTimer=setInterval(()=>applyTheme(this),30000);return load&&load.apply(this,args);};
  p.onShow=function(...args){applyTheme(this);if(!this.__themeTimer)this.__themeTimer=setInterval(()=>applyTheme(this),30000);return show&&show.apply(this,args);};
  p.onHide=function(...args){clearInterval(this.__themeTimer);this.__themeTimer=null;return hide&&hide.apply(this,args);};
  p.onUnload=function(...args){clearInterval(this.__themeTimer);this.__themeTimer=null;return unload&&unload.apply(this,args);};
  return p;
}
module.exports={THEME_DEFINITIONS,getThemeSnapshot,getThemePreference,setThemePreference,setThemeMinute,getThemeOptions,applyTheme,withTheme,mixForMinute,blend,luminance,contrast};
`,"/utils/api.js":`const { getApiBaseUrl } = require('../config/env');
const API_BASE_URL = getApiBaseUrl();

let refreshPromise = null;
let loginGuideVisible = false;

function getDeviceId() {
  var existing = wx.getStorageSync('deviceId');
  if (existing) return existing;
  var created = 'wx-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 14);
  wx.setStorageSync('deviceId', created);
  return created;
}

function getToken() {
  return wx.getStorageSync('accessToken') || wx.getStorageSync('token') || '';
}

function getRefreshToken() {
  return wx.getStorageSync('refreshToken') || '';
}

function getAuthState() {
  const accessToken = getToken();
  return {
    token: accessToken,
    accessToken,
    refreshToken: getRefreshToken(),
    expiresAt: Number(wx.getStorageSync('authExpiresAt') || 0),
    role: wx.getStorageSync('role') || 'student',
    isAdmin: !!wx.getStorageSync('isAdmin'),
    userInfo: wx.getStorageSync('userInfo') || null,
    userStatus: wx.getStorageSync('userStatus') || 'normal',
    isLoggedIn: !!accessToken
  };
}

function syncAppAuth(data) {
  const app = typeof getApp === 'function' ? getApp() : null;
  if (!app || !app.globalData) return;
  app.globalData.token = data.accessToken || data.token || '';
  app.globalData.accessToken = data.accessToken || data.token || '';
  app.globalData.refreshToken = data.refreshToken || '';
  app.globalData.role = data.role || 'student';
  app.globalData.isAdmin = !!data.isAdmin;
  app.globalData.isLoggedIn = !!(data.accessToken || data.token);
  app.globalData.userInfo = data.userInfo || null;
  app.globalData.userStatus = data.userStatus || 'normal';
}

function setAuthStorage(data) {
  const accessToken = data.accessToken || data.token || getToken();
  const refreshToken = data.refreshToken || getRefreshToken();
  wx.setStorageSync('token', accessToken);
  wx.setStorageSync('accessToken', accessToken);
  wx.setStorageSync('refreshToken', refreshToken);
  wx.setStorageSync('authExpiresAt', Number(data.expiresAt || 0));
  wx.setStorageSync('role', data.role || 'student');
  wx.setStorageSync('isAdmin', !!data.isAdmin);
  wx.setStorageSync('userStatus', data.userStatus || 'normal');
  if (data.userInfo) wx.setStorageSync('userInfo', data.userInfo);
  syncAppAuth({ ...data, accessToken, refreshToken });
}

function clearAuth() {
  ['token', 'accessToken', 'refreshToken', 'authExpiresAt', 'role', 'isAdmin', 'userInfo', 'userStatus'].forEach((key) => wx.removeStorageSync(key));
  syncAppAuth({ accessToken: '', refreshToken: '', role: 'student', isAdmin: false, userInfo: null, userStatus: 'normal' });
}

function currentRoute() {
  const pages = getCurrentPages();
  const page = pages[pages.length - 1];
  if (!page) return '';
  const query = Object.keys(page.options || {}).map((key) => \`\${encodeURIComponent(key)}=\${encodeURIComponent(page.options[key])}\`).join('&');
  return \`/\${page.route}\${query ? \`?\${query}\` : ''}\`;
}

function showLoginGuide(options) {
  if (loginGuideVisible) return;
  loginGuideVisible = true;
  const config = typeof options === 'string' ? { redirectUrl: options } : (options || {});
  wx.showActionSheet({
    alertText: '登录后即可使用该功能',
    itemList: ['手机号登录', '注册账号', '暂不登录'],
    success(result) {
      if (result.tapIndex === 2) return;
      const app = typeof getApp === 'function' ? getApp() : null;
      if (app && app.globalData && typeof config.onSuccess === 'function') {
        app.globalData.pendingLoginAction = config.onSuccess;
      }
      const redirect = config.redirectUrl || currentRoute();
      const mode = result.tapIndex === 1 ? 'register' : 'login';
      wx.navigateTo({ url: \`/pages/login/index?mode=\${mode}&redirect=\${encodeURIComponent(redirect)}\` });
    },
    complete() {
      loginGuideVisible = false;
    }
  });
}

function requireLogin(options) {
  if (getToken()) return true;
  showLoginGuide(options);
  return false;
}

function rawRequest(options, token) {
  return new Promise((resolve, reject) => {
    wx.request({
      url: \`\${API_BASE_URL}\${options.url}\`,
      method: options.method || 'GET',
      data: options.data || {},
      timeout: options.timeout || 12000,
      header: {
        'content-type': 'application/json',
        'x-device-id': getDeviceId(),
        ...(token ? { Authorization: \`Bearer \${token}\` } : {}),
        ...(options.header || {})
      },
      success(res) {
        const body = res.data || {};
        if (res.statusCode >= 200 && res.statusCode < 300 && body.code === 0) return resolve(body.data);
        const error = new Error(body.message || '请求失败');
        error.statusCode = res.statusCode;
        error.body = body;
        reject(error);
      },
      fail(err) { reject(new Error(err.errMsg || '网络异常，请稍后重试')); }
    });
  });
}

function refreshAuth() {
  if (refreshPromise) return refreshPromise;
  const refreshToken = getRefreshToken();
  if (!refreshToken) return Promise.reject(new Error('没有可用的刷新凭证'));
  refreshPromise = rawRequest({ url: '/api/auth/refresh', method: 'POST', data: { refreshToken } }, '')
    .then((data) => { setAuthStorage(data); return data.accessToken || data.token; })
    .finally(() => { refreshPromise = null; });
  return refreshPromise;
}

function request(options) {
  if (options.loadingText) wx.showLoading({ title: options.loadingText, mask: true });
  return rawRequest(options, getToken())
    .catch((err) => {
      if (err.statusCode === 401 && !options.__retried && getRefreshToken() && options.url !== '/api/auth/refresh') {
        return refreshAuth().then((token) => rawRequest({ ...options, __retried: true }, token));
      }
      if (err.statusCode === 401) {
        clearAuth();
        if (!options.skipAuthPrompt) showLoginGuide({ redirectUrl: currentRoute() });
      }
      throw err;
    })
    .finally(() => { if (options.loadingText) wx.hideLoading(); });
}

function wechatLogin(consent) {
  return new Promise((resolve, reject) => {
    wx.login({
      success(loginRes) {
        if (!loginRes.code) return reject(new Error('微信登录 code 为空'));
        rawRequest({ url: '/api/auth/wechat-login', method: 'POST', data: { code: loginRes.code, ...(consent || {}) } }, '')
          .then((data) => { setAuthStorage(data); resolve(data); })
          .catch(reject);
      },
      fail: reject
    });
  });
}

function phoneLogin(data) {
  return rawRequest({ url: '/api/auth/login', method: 'POST', data }, '').then(async (result) => {
    setAuthStorage(result);
    return result;
  });
}

function register(data) {
  return rawRequest({ url: '/api/auth/register', method: 'POST', data }, '').then(async (result) => {
    setAuthStorage(result);
    return result;
  });
}

function bindWechatCurrent() {
  return new Promise((resolve, reject) => wx.login({
    success: (loginResult) => loginResult.code
      ? request({ url: '/api/auth/bind-wechat', method: 'POST', data: { code: loginResult.code }, skipAuthPrompt: true }).then(resolve).catch(reject)
      : reject(new Error('微信登录凭证为空')),
    fail: reject
  }));
}

function sendCode(data) { return rawRequest({ url: '/api/auth/send-code', method: 'POST', data }, ''); }
function forgotPassword(data) { return rawRequest({ url: '/api/auth/forgot-password', method: 'POST', data }, ''); }
function changePassword(data) { return request({ url: '/api/auth/change-password', method: 'POST', data }); }

function logout() {
  const refreshToken = getRefreshToken();
  return request({ url: '/api/auth/logout', method: 'POST', data: { refreshToken }, skipAuthPrompt: true })
    .catch(() => null)
    .finally(clearAuth);
}

function getMe() {
  return request({ url: '/api/users/me', skipAuthPrompt: true }).then((data) => {
    setAuthStorage({ role: data.role, isAdmin: data.isAdmin, userInfo: data, userStatus: data.status || 'normal' });
    return data;
  });
}

function legacyUploadAsset(filePath, purpose) {
  return new Promise((resolve, reject) => {
    wx.uploadFile({
      url: \`\${API_BASE_URL}/api/upload/images\${purpose ? \`?purpose=\${encodeURIComponent(purpose)}\` : ''}\`, filePath, name: 'files', timeout: 30000,
      header: { 'x-device-id': getDeviceId(), ...(getToken() ? { Authorization: \`Bearer \${getToken()}\` } : {}) },
      success(res) {
        let body = {};
        try { body = JSON.parse(res.data || '{}'); } catch (err) { return reject(new Error('上传响应解析失败')); }
        if (res.statusCode >= 200 && res.statusCode < 300 && body.code === 0) return resolve(body.data.assets[0]);
        reject(new Error(body.message || '图片上传失败'));
      },
      fail: reject
    });
  });
}

function detectUploadMime(filePath) {
  const normalized = String(filePath || '').toLowerCase().split('?')[0];
  if (normalized.endsWith('.png')) return 'image/png';
  if (normalized.endsWith('.webp')) return 'image/webp';
  return 'image/jpeg';
}

function getLocalFileInfo(filePath) {
  return new Promise((resolve, reject) => wx.getFileInfo({ filePath, success: resolve, fail: reject }));
}

function readLocalFile(filePath) {
  return new Promise((resolve, reject) => wx.getFileSystemManager().readFile({ filePath, success: (result) => resolve(result.data), fail: reject }));
}

function putDirectUpload(ticket, data) {
  return new Promise((resolve, reject) => wx.request({
    url: ticket.uploadUrl,
    method: 'PUT',
    data,
    timeout: 30000,
    header: ticket.headers,
    success: (response) => response.statusCode >= 200 && response.statusCode < 300
      ? resolve()
      : reject(new Error('对象存储上传失败')),
    fail: reject
  }));
}

async function uploadAsset(filePath, purpose) {
  const info = await getLocalFileInfo(filePath);
  const ticket = await request({
    url: '/api/upload/ticket',
    method: 'POST',
    data: { mimeType: detectUploadMime(filePath), sizeBytes: Number(info.size || 0), purpose: purpose === 'certification' ? 'certification' : 'content' }
  });
  if (!ticket.directUpload) return legacyUploadAsset(filePath, purpose);
  const data = await readLocalFile(filePath);
  await putDirectUpload(ticket, data);
  const confirmed = await request({ url: '/api/upload/confirm', method: 'POST', data: { assetId: ticket.assetId } });
  return { id: confirmed.id, url: confirmed.url, reviewStatus: confirmed.reviewStatus };
}

async function uploadImage(filePath, purpose) {
  const asset = await uploadAsset(filePath, purpose);
  return asset.url;
}

module.exports = {
  API_BASE_URL,
  request,
  login: wechatLogin,
  wechatLogin,
  phoneLogin,
  register,
  bindWechatCurrent,
  sendCode,
  forgotPassword,
  changePassword,
  logout,
  uploadImage,
  uploadAsset,
  getToken,
  getRefreshToken,
  getAuthState,
  setAuthStorage,
  clearAuth,
  requireLogin,
  showLoginGuide,
  getMe
};
`,"/adapters/product.adapter.js":`const { formatTime } = require('./_helpers');
const CONDITION_LABELS = {
  new: '全新',
  like_new: '几乎全新',
  good: '9成新',
  fair: '8成新',
  old: '有使用痕迹',
  unknown: '未填写'
};

const CATEGORY_LABELS = {
  all: '全部',
  digital: '数码',
  book: '书籍',
  books: '书籍',
  life: '日用',
  beauty: '美妆',
  transport: '代步',
  more: '更多'
};

const TRADE_METHOD_LABELS = {
  offline: '自提',
  delivery: '邮寄',
  pickup: '自提 + 邮寄'
};

function getConditionLabel(key) {
  return CONDITION_LABELS[key] || CONDITION_LABELS.unknown;
}

function normalizeProduct(item) {
  const safe = item || {};
  const images = Array.isArray(safe.images) ? safe.images : [];
  const sellerName = safe.sellerName || (safe.seller && safe.seller.nickname ? safe.seller.nickname : \`同学\${safe.sellerId || ''}\`);

  const conditionLabel = safe.conditionLabel || getConditionLabel(safe.conditionKey);
  const categoryLabel = safe.categoryLabel || CATEGORY_LABELS[safe.categoryKey] || safe.category || '数码';
  const tradeMethodLabel = safe.tradeMethodLabel || TRADE_METHOD_LABELS[safe.tradeMethod] || '自提';
  const relatedProducts = Array.isArray(safe.relatedProducts) ? safe.relatedProducts.map((item) => normalizeProduct(item)) : [];
  const sellerStats = safe.sellerStats || {};

  return {
    ...safe,
    images,
    createdAtText: formatTime(safe.createdAt),
    cover: images.length ? images[0] : 'assets/daylight/noon.jpg',
    originalPrice: safe.originalPrice || '',
    conditionLabel,
    condition: conditionLabel,
    categoryLabel,
    category: categoryLabel,
    tradeMethodLabel,
    likeCount: safe.likeCount || 0,
    commentCount: safe.commentCount || 0,
    favoriteCount: safe.favoriteCount || 0,
    viewCount: safe.viewCount || 0,
    liked: !!safe.liked,
    favorited: !!safe.favorited,
    isFavorited: !!safe.favorited,
    tags: Array.isArray(safe.tags) ? safe.tags : [],
    campus: safe.campus || '',
    tradeMethod: safe.tradeMethod || 'offline',
    negotiable: !!safe.negotiable,
    sellerName,
    sellerAvatar: safe.sellerAvatar || (safe.seller && (safe.seller.avatarUrl || safe.seller.avatar)) || '',
    sellerInitial: sellerName ? String(sellerName).slice(0, 1) : '同',
    sellerVerified: !!(safe.sellerVerified || (safe.seller && safe.seller.verified)),
    sellerStats: {
      productCount: sellerStats.productCount || 0,
      completedOrderCount: sellerStats.completedOrderCount || 0,
      replyRate: sellerStats.replyRate || ''
    },
    location: safe.location || safe.campus || '校园内',
    distance: safe.distance || '',
    guaranteeTags: Array.isArray(safe.guaranteeTags) ? safe.guaranteeTags : [],
    specList: safe.specList || [
      { key: '分类', value: categoryLabel },
      { key: '成色', value: conditionLabel },
      { key: '交易方式', value: tradeMethodLabel },
      { key: '取货地点', value: safe.location || safe.campus || '校园内' }
    ],
    relatedProducts
  };
}

function normalizeProductList(list) {
  return (list || []).map(normalizeProduct);
}

module.exports = {
  CONDITION_LABELS,
  CATEGORY_LABELS,
  TRADE_METHOD_LABELS,
  getConditionLabel,
  normalizeProduct,
  normalizeProductList
};
`,"/adapters/home.adapter.js":`const { normalizeProduct } = require('./product.adapter');
const { normalizeWallPost } = require('./wall.adapter');

const AVATAR_GRADIENTS = [
  'linear-gradient(135deg, #7B61FF, #FF7EC7)',
  'linear-gradient(135deg, #7DD3FC, #A78BFA)',
  'linear-gradient(135deg, #6EE7B7, #7B61FF)',
  'linear-gradient(135deg, #FFB347, #FF7EC7)'
];

function pickImages(item) {
  return Array.isArray(item.images) ? item.images : [];
}

function countOrFallback(value, fallback) {
  return typeof value === 'number' ? value : fallback;
}

function normalizeHomePost(item, index) {
  const safe = item || {};
  const isProduct = safe.sourceType === 'product';
  const normalized = isProduct ? normalizeProduct(safe) : normalizeWallPost(safe);
  const title = normalized.title || normalized.typeLabel || '校园动态';
  const description = normalized.description || normalized.content || title;
  const rawId = normalized.rawId || (typeof normalized.id === 'string' ? Number(String(normalized.id).split('-')[1]) : normalized.id);

  return {
    ...normalized,
    rawId,
    cardType: isProduct ? 'product' : 'wall',
    avatarText: isProduct ? '物' : (normalized.authorName || title || '同').slice(0, 1),
    avatarStyle: AVATAR_GRADIENTS[index % AVATAR_GRADIENTS.length],
    nickname: isProduct ? (normalized.sellerName || '学长学姐') : (normalized.authorName || '小同学'),
    timeText: normalized.createdAt || '',
    contentText: description,
    displayTitle: title,
    images: pickImages(normalized),
    locationText: normalized.locationText || '',
    likeCount: countOrFallback(normalized.likeCount, 0),
    commentCount: countOrFallback(normalized.commentCount, 0),
    favoriteCount: countOrFallback(normalized.favoriteCount, 0),
    liked: !!normalized.liked,
    favorited: !!normalized.favorited,
    collected: !!(normalized.favorited || normalized.collected)
  };
}

function normalizeHomeFeed(list) {
  const safeList = (list || []).map((item) => ({
    ...item,
    rawId: item.rawId || (typeof item.id === 'string' ? Number(String(item.id).split('-')[1]) : item.id)
  }));

  const posts = safeList
    .filter((item) => item.sourceType !== 'product')
    .map(normalizeHomePost);

  return {
    feedList: safeList,
    productFeeds: safeList.filter((item) => item.sourceType === 'product').slice(0, 4).map(normalizeProduct),
    wallFeeds: posts.slice(0, 8),
    displayPosts: posts
  };
}

module.exports = {
  normalizeHomeFeed,
  normalizeHomePost
};
`,"/adapters/userAdapter.js":`/**
 * User Adapter
 *
 * Transforms raw API user / auth data into the unified UI shape used by
 * the profile page, settings, admin panel, and avatar components.
 *
 * New canonical API:
 *   adaptUser(raw)  -> UI user object
 *
 * Legacy aliases (kept for backward-compat):
 *   normalizeProfileUser  -> enriched adaptUser
 */

const { normalizeUser } = require('./user.adapter');

// ---------------------------------------------------------------------------
// Core adapter
// ---------------------------------------------------------------------------

/**
 * Transform a raw API user object into the canonical UI shape.
 *
 * @param {object} raw  - Raw user object returned by the backend or cache
 * @returns {object}      UI-ready user object
 */
function adaptUser(raw) {
  const safe = raw || {};
  const nickname = safe.nickname || '小同学';

  return {
    id: safe.id || 0,
    openid: safe.openid || '',
    avatar: safe.avatarUrl || safe.avatar || '',
    avatarText: nickname.slice(0, 1),
    nickname: nickname,
    school: safe.school || '',
    college: safe.college || '',
    grade: safe.grade || '',
    verified: !!safe.verified,
    postCount: safe.postCount || 0,
    productCount: safe.productCount || 0,
    followCount: safe.followCount || safe.followingCount || 0,
    fansCount: safe.fansCount || 0,
    likeCount: safe.likeCount || 0,

    // Pass-through
    role: safe.role || 'student',
    isAdmin: !!safe.isAdmin,
    raw: safe
  };
}

// ---------------------------------------------------------------------------
// Legacy alias (backward-compat)
// ---------------------------------------------------------------------------

/**
 * Profile-page-ready user object.  Delegates to the old user.adapter pipeline
 * first (which handles role/isAdmin resolution), then layers the new fields.
 */
function normalizeProfileUser(user, authState) {
  const base = normalizeUser(user, authState);
  return adaptUser({ ...user, ...base });
}

// ---------------------------------------------------------------------------
// Exports
// ---------------------------------------------------------------------------

module.exports = {
  // New canonical API
  adaptUser: adaptUser,

  // Legacy aliases
  normalizeUser: normalizeUser,
  normalizeProfileUser: normalizeProfileUser
};
`,"/adapters/user.adapter.js":`function normalizeUser(user, authState) {
  const safe = user || {};
  const role = safe.role || (authState && authState.role) || 'student';
  const isAdmin = role === 'admin' || !!(authState && authState.isAdmin);
  const nickname = safe.nickname || (isAdmin ? '管理员账号' : '校园同学');

  return {
    ...safe,
    role,
    isAdmin,
    nickname,
    avatarText: nickname.slice(0, 1),
    roleLabel: isAdmin ? '管理员' : '学生'
  };
}

module.exports = {
  normalizeUser
};
`,"/adapters/_helpers.js":`/**
 * Shared adapter helpers
 */

/**
 * Convert an ISO date string (or Date / timestamp) to relative time text.
 *   "刚刚"  |  "X分钟前"  |  "X小时前"  |  "昨天"  |  "X天前"  |  "YYYY-MM-DD"
 *
 * @param {string|number|Date} dateStr
 * @returns {string}
 */
function formatTime(dateStr) {
  if (!dateStr) return '刚刚';

  var date;
  if (dateStr instanceof Date) {
    date = dateStr;
  } else if (typeof dateStr === 'number') {
    date = new Date(dateStr);
  } else {
    const raw = String(dateStr);
    date = new Date(raw);
    if (isNaN(date.getTime()) && /^\\d{4}-\\d{2}-\\d{2} /.test(raw)) date = new Date(raw.replace(/-/g, '/'));
  }

  if (isNaN(date.getTime())) return '时间未知';

  var now = Date.now();
  var diff = now - date.getTime();

  if (diff < 0) return '刚刚';

  var seconds = Math.floor(diff / 1000);
  var minutes = Math.floor(seconds / 60);
  var hours = Math.floor(minutes / 60);
  var days = Math.floor(hours / 24);

  if (seconds < 60) return '刚刚';
  if (minutes < 60) return minutes + '分钟前';
  if (hours < 24) return hours + '小时前';
  if (days === 1) return '昨天';
  if (days < 7) return days + '天前';

  var y = date.getFullYear();
  var m = ('0' + (date.getMonth() + 1)).slice(-2);
  var d = ('0' + date.getDate()).slice(-2);
  return y + '-' + m + '-' + d;
}

module.exports = {
  formatTime: formatTime
};
`,"/adapters/dashboard.adapter.js":`const { normalizeProfileUser } = require('./userAdapter');

function normalizeDashboard(raw, authState) {
  const safe = raw || {};
  const stats = safe.stats || {};
  const user = normalizeProfileUser(safe.user || {}, authState || {});
  const orders = stats.orders || {};

  return {
    user: Object.assign({}, user, {
      postCount: stats.postCount || user.postCount || 0,
      productCount: stats.productCount || user.productCount || 0,
      fansCount: stats.fansCount || user.fansCount || 0,
      followCount: stats.followCount || user.followCount || 0,
      likeCount: stats.likeCount || user.likeCount || 0
    }),
    stats: {
      postCount: stats.postCount || 0,
      productCount: stats.productCount || 0,
      likeCount: stats.likeCount || 0,
      followCount: stats.followCount || 0,
      commentReplyCount: stats.commentReplyCount || 0,
      favoriteCount: stats.favoriteCount || 0,
      mentionCount: stats.mentionCount || 0,
      draftCount: stats.draftCount || 0,
      unreadMessageCount: stats.unreadMessageCount || 0,
      activityCount: stats.activityCount || 0,
      merchantApplicationCount: stats.merchantApplicationCount || 0,
      pendingReviewCount: stats.pendingReviewCount || 0,
      orders: {
        created: orders.created || 0,
        confirmed: orders.confirmed || 0,
        completed: orders.completed || 0,
        canceled: orders.canceled || 0
      }
    }
  };
}

module.exports = {
  normalizeDashboard
};
`,"/adapters/postAdapter.js":`/**
 * Post Adapter
 *
 * Transforms raw API wall-post data into the unified UI format used by
 * every page that renders posts (home feed, wall tab, post detail, search).
 *
 * New canonical API:
 *   adaptPost(raw)        -> UI post object
 *   adaptPostList(list)   -> UI post array
 *
 * Legacy aliases (kept for backward-compat with existing page code):
 *   normalizePost         -> adaptPost
 *   normalizePostList     -> adaptPostList
 */

const { formatTime } = require('./_helpers');
const { normalizeWallPost, normalizeWallPostList, getWallTypeLabel } = require('./wall.adapter');

// ---------------------------------------------------------------------------
// Core adapter
// ---------------------------------------------------------------------------

/**
 * Transform a single raw API post into the canonical UI shape.
 *
 * @param {object} raw  - Raw post object returned by the backend
 * @returns {object}      UI-ready post object
 */
function adaptPost(raw) {
  const safe = raw || {};
  const images = Array.isArray(safe.images) ? safe.images : [];
  const nickname =
    (safe.author && safe.author.nickname) ||
    safe.authorName ||
    safe.nickname ||
    '匿名用户';

  return {
    // Identifiers
    id: safe.id,
    userId: safe.authorId || safe.userId || 0,

    // Author
    avatar: (safe.author && safe.author.avatarUrl) || safe.avatarUrl || safe.avatar || '',
    nickname: nickname,
    avatarText: nickname.slice(0, 1),

    // Content
    content: safe.content || '',
    images: images,
    topic: safe.typeLabel || getWallTypeLabel(safe.type) || '',
    location: safe.location || safe.locationText || '',

    // Counters
    likeCount: (safe._count && safe._count.likes) || safe.likeCount || 0,
    commentCount: (safe._count && safe._count.comments) || safe.commentCount || 0,
    favoriteCount: typeof safe.favoriteCount === 'number' ? safe.favoriteCount : 0,

    // Flags
    isLiked: !!(safe.isLiked || safe.liked),
    isFavorited: !!(safe.isFavorited || safe.favorited || safe.collected),

    // Time
    createdAtText: safe.createdAtText || formatTime(safe.createdAt),

    // Pass-through: keep any extra fields the old code may rely on
    type: safe.type,
    typeLabel: safe.typeLabel || getWallTypeLabel(safe.type),
    authorName: nickname,
    raw: safe
  };
}

/**
 * Transform an array of raw posts.
 *
 * @param {Array} list
 * @returns {Array}
 */
function adaptPostList(list) {
  return (list || []).map(adaptPost);
}

// ---------------------------------------------------------------------------
// Legacy aliases (backward-compat with existing page JS)
// ---------------------------------------------------------------------------

function normalizePost(item) {
  // Delegate to wall.adapter first (old pipeline), then overlay new fields
  const base = normalizeWallPost(item);
  return adaptPost({ ...item, ...base });
}

function normalizePostList(list) {
  return (list || []).map(normalizePost);
}

// ---------------------------------------------------------------------------
// Exports
// ---------------------------------------------------------------------------

module.exports = {
  // New canonical API
  adaptPost: adaptPost,
  adaptPostList: adaptPostList,
  formatTime: formatTime,

  // Legacy aliases
  normalizePost: normalizePost,
  normalizePostList: normalizePostList,

  // Re-exports from wall.adapter for convenience
  normalizeWallPost: normalizeWallPost,
  normalizeWallPostList: normalizeWallPostList,
  getWallTypeLabel: getWallTypeLabel
};
`,"/adapters/wall.adapter.js":`const { formatTime } = require('./_helpers');
const WALL_TYPE_LABELS = {
  notice: '校园动态',
  confession: '表白墙',
  help: '求助',
  carpool: '拼车',
  food: '美食',
  study: '学习',
  snapshot: '随手拍',
  lost_found: '失物招领',
  complaint: '每日吐槽',
  activity: '活动宣传',
  other: '其他',
  chat: '树洞'
};

function getWallTypeLabel(type) {
  return WALL_TYPE_LABELS[type] || WALL_TYPE_LABELS.notice;
}

function normalizeWallPost(item) {
  const safe = item || {};
  const images = Array.isArray(safe.images) ? safe.images : [];
  const authorName = safe.authorName || (safe.author && safe.author.nickname) || (safe.type === 'lost_found' ? '匿名同学' : '校园小助手');

  return {
    ...safe,
    images,
    avatar: safe.avatar || safe.avatarUrl || (safe.author && safe.author.avatarUrl) || '',
    typeLabel: safe.typeLabel || getWallTypeLabel(safe.type),
    likeCount: safe.likeCount || 0,
    commentCount: safe.commentCount || 0,
    favoriteCount: safe.favoriteCount || 0,
    liked: !!safe.liked,
    favorited: !!safe.favorited,
    authorName,
    avatarText: authorName.slice(0, 1),
    college: safe.college || (safe.author && safe.author.college) || '',
    school: safe.school || (safe.author && safe.author.school) || '',
    location: safe.location || safe.locationText || '校园内',
    createdAtText: safe.createdAtText || formatTime(safe.createdAt)
  };
}

function normalizeWallPostList(list) {
  return (list || []).map(normalizeWallPost);
}

module.exports = {
  WALL_TYPE_LABELS,
  getWallTypeLabel,
  normalizeWallPost,
  normalizeWallPostList
};
`,"/adapters/messageAdapter.js":`/**
 * Message Adapter
 *
 * Transforms raw API message / notification data into the unified UI shape
 * used by the message centre, notification badge, and message detail pages.
 *
 * New canonical API:
 *   adaptMessage(raw)       -> UI message object
 *   adaptMessageList(list)  -> UI message array
 *
 * Legacy aliases (kept for backward-compat):
 *   normalizeMessage      -> adaptMessage
 *   normalizeMessageList  -> adaptMessageList
 */

const { formatTime } = require('./_helpers');

// ---------------------------------------------------------------------------
// Core adapter
// ---------------------------------------------------------------------------

/**
 * Transform a single raw message into the canonical UI shape.
 *
 * @param {object} raw  - Raw message object from the backend
 * @returns {object}      UI-ready message object
 */
function adaptMessage(raw) {
  const safe = raw || {};
  const title = safe.title || '系统通知';
  const avatar =
    safe.avatar ||
    (safe.fromUser && safe.fromUser.avatarUrl) ||
    safe.avatarUrl ||
    '';

  return {
    id: safe.id || 0,
    type: safe.type || 'system',
    title: title,
    content: safe.content || safe.message || safe.summary || '',
    avatar: avatar,
    avatarText: title.slice(0, 1),
    unread: !!safe.unread,
    createdAtText: safe.createdAtText || formatTime(safe.createdAt),
    targetId: safe.targetId || safe.postId || safe.productId || 0,

    // Pass-through
    raw: safe
  };
}

/**
 * Transform an array of raw messages.
 *
 * @param {Array} list
 * @returns {Array}
 */
function adaptMessageList(list) {
  return (list || []).map(adaptMessage);
}

// ---------------------------------------------------------------------------
// Legacy aliases (backward-compat)
// ---------------------------------------------------------------------------

var normalizeMessage = adaptMessage;
var normalizeMessageList = adaptMessageList;

// ---------------------------------------------------------------------------
// Exports
// ---------------------------------------------------------------------------

module.exports = {
  // New canonical API
  adaptMessage: adaptMessage,
  adaptMessageList: adaptMessageList,
  formatTime: formatTime,

  // Legacy aliases (same functions, different name)
  normalizeMessage: normalizeMessage,
  normalizeMessageList: normalizeMessageList
};
`,"/adapters/comment.adapter.js":`const { formatTime } = require('./_helpers');
function normalizeComment(item) {
  const safe = item || {};
  const authorName = safe.authorName || (safe.author && safe.author.nickname) || \`同学\${safe.authorId || ''}\`;

  return {
    ...safe,
    authorName,
    createdAtText: safe.createdAtText || formatTime(safe.createdAt),
    avatarText: authorName.slice(0, 1),
    replyToAuthorName: safe.replyToAuthorName || '',
    likeCount: safe.likeCount || 0,
    liked: !!safe.liked,
    replies: (safe.replies || []).map((reply) => ({
      ...reply,
      createdAtText: reply.createdAtText || formatTime(reply.createdAt),
      authorName: reply.authorName || (reply.author && reply.author.nickname) || \`同学\${reply.authorId || ''}\`,
      avatarText: (reply.authorName || (reply.author && reply.author.nickname) || \`同学\${reply.authorId || ''}\`).slice(0, 1),
      replyToAuthorName: reply.replyToAuthorName || '',
      likeCount: reply.likeCount || 0,
      liked: !!reply.liked,
      replies: []
    }))
  };
}

function patchCommentLike(comment, result) {
  if (Number(comment.id) === Number(result.commentId)) {
    return {
      ...comment,
      liked: result.liked,
      likeCount: result.likeCount
    };
  }

  return {
    ...comment,
    replies: (comment.replies || []).map((reply) => {
      if (Number(reply.id) !== Number(result.commentId)) return reply;
      return {
        ...reply,
      createdAtText: reply.createdAtText || formatTime(reply.createdAt),
        liked: result.liked,
        likeCount: result.likeCount
      };
    })
  };
}

function appendComment(comments, comment, replyTarget) {
  const normalized = normalizeComment(comment);

  if (!replyTarget) {
    return comments.concat(normalized);
  }

  return comments.map((item) => {
    if (Number(item.id) !== Number(replyTarget.parentId)) return item;
    return {
      ...item,
      replies: (item.replies || []).concat(normalized)
    };
  });
}

module.exports = {
  normalizeComment,
  patchCommentLike,
  appendComment
};
`,"/services/search.service.js":`const { request } = require('../utils/api');

function searchAll(params) {
  const query = Object.keys(params || {})
    .filter((key) => params[key] !== undefined && params[key] !== null && params[key] !== '')
    .map((key) => \`\${encodeURIComponent(key)}=\${encodeURIComponent(params[key])}\`)
    .join('&');

  return request({ url: \`/api/search?\${query}\` });
}

module.exports = {
  searchAll
};
`,"/services/user.service.js":`/**
 * 用户相关服务
 */
const { request, requireLogin } = require('../utils/api');

function asLegacyResponse(promise) {
  return promise.then(function (data) {
    return { data: data };
  });
}

/**
 * 获取用户统计数据
 */
function getUserStats() {
  if (!requireLogin()) return Promise.reject(new Error('请先登录'));
  return asLegacyResponse(request({ url: '/api/users/me/stats' }));
}

function getMe() {
  if (!requireLogin()) return Promise.reject(new Error('请先登录'));
  return request({ url: '/api/users/me' });
}

function getMyDashboard() {
  if (!requireLogin()) return Promise.reject(new Error('请先登录'));
  return request({ url: '/api/users/me/dashboard' });
}

/**
 * 获取我的帖子
 */
function getMyPosts(params = {}) {
  if (!requireLogin()) return Promise.reject(new Error('请先登录'));
  return asLegacyResponse(request({
    url: '/api/users/me/posts',
    data: params
  }));
}

/**
 * 获取我的商品
 */
function getMyProducts(params = {}) {
  if (!requireLogin()) return Promise.reject(new Error('请先登录'));
  return asLegacyResponse(request({
    url: '/api/users/me/products',
    data: params
  }));
}

/**
 * 获取我的收藏（点赞）
 */
function getMyLikes(params = {}) {
  if (!requireLogin()) return Promise.reject(new Error('请先登录'));
  return asLegacyResponse(request({
    url: '/api/users/me/likes',
    data: params
  }));
}

/**
 * 获取我的投稿（待审核）
 */
function getMySubmissions(params = {}) {
  if (!requireLogin()) return Promise.reject(new Error('请先登录'));
  return asLegacyResponse(request({
    url: '/api/users/me/submissions',
    data: params
  }));
}

/**
 * 获取我的浏览记录
 */
function getMyHistory(params = {}) {
  if (!requireLogin()) return Promise.reject(new Error('请先登录'));
  return asLegacyResponse(request({
    url: '/api/users/me/history',
    data: params
  }));
}

/**
 * 记录浏览历史
 */
function recordHistory(targetType, targetId) {
  if (!requireLogin()) return Promise.reject(new Error('请先登录'));
  return asLegacyResponse(request({
    url: '/api/users/me/history',
    method: 'POST',
    data: { targetType, targetId }
  }));
}

function updateMyProfile(data) {
  if (!requireLogin()) return Promise.reject(new Error('请先登录'));
  return request({ url: '/api/users/me/profile', method: 'PUT', data });
}

function updateMyContact(data) {
  if (!requireLogin()) return Promise.reject(new Error('请先登录'));
  return request({ url: '/api/users/me/contact', method: 'PUT', data });
}

function getUserProfile(id) {
  return request({ url: \`/api/users/\${id}\` });
}

function toggleFollowUser(id) {
  if (!requireLogin()) return Promise.reject(new Error('请先登录'));
  return request({ url: \`/api/users/\${id}/follow\`, method: 'POST' });
}

function getMyFollows() {
  if (!requireLogin()) return Promise.reject(new Error('请先登录'));
  return request({ url: '/api/users/me/follows' });
}

function getUserFollowers(id, params = {}) {
  return request({
    url: \`/api/users/\${id}/followers\`,
    data: params
  });
}

function getUserFollowing(id, params = {}) {
  return request({
    url: \`/api/users/\${id}/following\`,
    data: params
  });
}

module.exports = {
  getMe,
  getMyDashboard,
  getUserStats,
  getMyPosts,
  getMyProducts,
  getMyLikes,
  getMySubmissions,
  getMyHistory,
  recordHistory,
  updateMyProfile,
  updateMyContact,
  getUserProfile,
  toggleFollowUser,
  getMyFollows,
  getUserFollowers,
  getUserFollowing
};
`,"/services/merchant.service.js":`const { request, requireLogin } = require('../utils/api');

function listMerchants(params) { return request({ url: '/api/merchants', data: params || {}, skipAuthPrompt: true }); }
function getMerchant(id) { return request({ url: \`/api/merchants/\${id}\`, skipAuthPrompt: true }); }
function listMyMerchants() { return request({ url: '/api/merchants/mine' }); }
function createMerchant(data) { if (!requireLogin()) return Promise.reject(new Error('请先登录')); return request({ url: '/api/merchants', method: 'POST', data }); }
function updateMerchant(id, data) { return request({ url: \`/api/merchants/\${id}\`, method: 'PUT', data }); }

module.exports = { listMerchants, getMerchant, listMyMerchants, createMerchant, updateMerchant };
`,"/services/userDashboard.service.js":`const { request, requireLogin } = require('../utils/api');

function getMyDashboard() {
  if (!requireLogin()) return Promise.reject(new Error('请先登录'));
  return request({ url: '/api/users/me/dashboard' });
}

module.exports = {
  getMyDashboard
};
`,"/services/product.service.js":`const { request } = require('../utils/api');

function buildQuery(params) {
  return Object.keys(params)
    .filter((key) => params[key] !== undefined && params[key] !== null && params[key] !== '')
    .map((key) => \`\${encodeURIComponent(key)}=\${encodeURIComponent(params[key])}\`)
    .join('&');
}

function listProducts(params) {
  return request({ url: \`/api/products?\${buildQuery(params || {})}\` });
}

function getProductDetail(id) {
  return request({ url: \`/api/products/\${id}\` });
}

function recordProductView(id, visitorKey) {
  return request({
    url: \`/api/products/\${id}/view\`,
    method: 'POST',
    data: { visitorKey: visitorKey || '' }
  });
}

function toggleProductLike(id) {
  return request({
    url: \`/api/products/\${id}/like\`,
    method: 'POST'
  });
}

function toggleProductFavorite(id) {
  return request({
    url: \`/api/products/\${id}/favorite\`,
    method: 'POST'
  });
}

function getProductContact(id) {
  return request({ url: \`/api/products/\${id}/contact\` });
}

function listProductRecommendations(id) {
  return request({ url: \`/api/products/\${id}/recommendations\` });
}

function updateProduct(id, data) {
  return request({
    url: \`/api/products/\${id}\`,
    method: 'PUT',
    data
  });
}

function offShelfProduct(id) {
  return request({
    url: \`/api/products/\${id}/off-shelf\`,
    method: 'POST'
  });
}

function onShelfProduct(id) {
  return request({
    url: \`/api/products/\${id}/on-shelf\`,
    method: 'POST'
  });
}

function relistProduct(id) {
  return request({
    url: \`/api/products/\${id}/relist\`,
    method: 'POST'
  });
}

function deleteProduct(id) {
  return request({
    url: \`/api/products/\${id}\`,
    method: 'DELETE'
  });
}

function reportProduct(id, data) {
  return request({
    url: \`/api/products/\${id}/report\`,
    method: 'POST',
    data: data || { reason: '商品信息不实' }
  });
}

function listProductComments(id) {
  return request({ url: \`/api/products/\${id}/comments\` });
}

function createProductComment(id, data) {
  return request({
    url: \`/api/products/\${id}/comments\`,
    method: 'POST',
    data
  });
}

function toggleProductCommentLike(id) {
  return request({
    url: \`/api/product-comments/\${id}/like\`,
    method: 'POST'
  });
}

function createProduct(data) {
  return request({
    url: '/api/products',
    method: 'POST',
    data
  });
}

module.exports = {
  listProducts,
  getProductDetail,
  recordProductView,
  toggleProductLike,
  toggleProductFavorite,
  getProductContact,
  listProductRecommendations,
  updateProduct,
  offShelfProduct,
  onShelfProduct,
  relistProduct,
  deleteProduct,
  reportProduct,
  listProductComments,
  createProductComment,
  toggleProductCommentLike,
  createProduct
};
`,"/services/feed.service.js":`const { listWallPosts } = require('./wall.service');
const { listProducts } = require('./product.service');
// Use full public records so authors, counters and item details stay consistent.
function getFeed() {
  return Promise.all([
    listWallPosts({ channel: 'recommend', sort: 'hot', page: 1, pageSize: 8 }),
    listProducts({ sort: 'latest', page: 1, pageSize: 6 })
  ]).then(([posts, products]) => [
    ...(posts || []).map(item => ({ ...item, rawId: item.id, sourceType: 'wall' })),
    ...((products && products.items) || []).map(item => ({ ...item, rawId: item.id, sourceType: 'product' }))
  ]);
}
module.exports = { getFeed };
`,"/services/activity.service.js":"const { request, requireLogin } = require('../utils/api');\n\nfunction listActivities(params) { return request({ url: '/api/activities', data: params || {}, skipAuthPrompt: true }); }\nfunction getActivity(id) { return request({ url: `/api/activities/${id}`, skipAuthPrompt: true }); }\nfunction listMyActivities() { return request({ url: '/api/activities/mine' }); }\nfunction createActivity(data) { if (!requireLogin()) return Promise.reject(new Error('请先登录')); return request({ url: '/api/activities', method: 'POST', data }); }\nfunction updateActivity(id, data) { return request({ url: `/api/activities/${id}`, method: 'PUT', data }); }\nfunction registerActivity(id) { return request({ url: `/api/activities/${id}/register`, method: 'POST' }); }\nfunction cancelActivity(id) { return request({ url: `/api/activities/${id}/cancel`, method: 'POST' }); }\nfunction toggleActivityFavorite(id) { return request({ url: `/api/activities/${id}/favorite`, method: 'POST' }); }\n\nmodule.exports = { listActivities, getActivity, listMyActivities, createActivity, updateActivity, registerActivity, cancelActivity, toggleActivityFavorite };\n","/services/upload.service.js":`const { uploadAsset, uploadImage } = require('../utils/api');

function uploadImages(files) {
  return Promise.all((files || []).map((item) => uploadImage(item.tempFilePath)));
}

function uploadFiles(files) {
  return uploadImages(files);
}

function uploadAssets(files, purpose) {
  return Promise.all((files || []).map((item) => uploadAsset(item.tempFilePath, purpose)));
}

module.exports = {
  uploadImages,
  uploadFiles,
  uploadAssets
};
`,"/services/module.service.js":`const { request } = require('../utils/api');

function listModules(area) {
  return request({ url: \`/api/modules?area=\${encodeURIComponent(area)}\` });
}

module.exports = {
  listModules
};
`,"/services/ad.service.js":`const { request } = require('../utils/api');

function listAds(area) {
  return request({ url: \`/api/ads?area=\${encodeURIComponent(area || 'home')}\` });
}

function listAdvertisements(area) {
  return listAds(area);
}

function recordAdImpression(id) {
  if (!id) return Promise.resolve();
  return request({ url: \`/api/ads/\${id}/impression\`, method: 'POST' }).catch(() => null);
}

function recordAdExposure(id) {
  return recordAdImpression(id);
}

function recordAdClick(id) {
  if (!id) return Promise.resolve();
  return request({ url: \`/api/ads/\${id}/click\`, method: 'POST' }).catch(() => null);
}

module.exports = {
  listAds,
  listAdvertisements,
  recordAdImpression,
  recordAdExposure,
  recordAdClick
};
`,"/services/wall.service.js":`const { request } = require('../utils/api');

function buildQuery(params) {
  return Object.keys(params)
    .filter((key) => params[key] !== undefined && params[key] !== null && params[key] !== '')
    .map((key) => \`\${encodeURIComponent(key)}=\${encodeURIComponent(params[key])}\`)
    .join('&');
}

function listWallPosts(params) {
  return request({ url: \`/api/wall/posts?\${buildQuery(params || {})}\` }).then(function (data) {
    if (data && Array.isArray(data.items)) {
      data.items._meta = {
        total: data.total,
        page: data.page,
        pageSize: data.pageSize,
        channel: data.channel,
        sort: data.sort
      };
      return data.items;
    }
    return data;
  });
}

function getWallPostDetail(id) {
  return request({ url: \`/api/wall/posts/\${id}\` });
}

function toggleWallPostLike(id) {
  return request({
    url: \`/api/wall/posts/\${id}/like\`,
    method: 'POST'
  });
}

function toggleWallPostFavorite(id) {
  return request({
    url: \`/api/wall/posts/\${id}/favorite\`,
    method: 'POST'
  });
}

function listWallComments(id) {
  return request({ url: \`/api/wall/posts/\${id}/comments\` });
}

function createWallComment(id, data) {
  return request({
    url: \`/api/wall/posts/\${id}/comments\`,
    method: 'POST',
    data
  });
}

function toggleWallCommentLike(id) {
  return request({
    url: \`/api/wall/comments/\${id}/like\`,
    method: 'POST'
  });
}

function createWallPost(data) {
  return request({
    url: '/api/wall/posts',
    method: 'POST',
    data
  });
}

function updateWallPost(id, data) {
  return request({
    url: \`/api/wall/posts/\${id}\`,
    method: 'PUT',
    data: data || {}
  });
}

function deleteWallPost(id) {
  return request({
    url: \`/api/wall/posts/\${id}\`,
    method: 'DELETE'
  });
}

function reportWallPost(id, data) {
  return request({
    url: \`/api/wall/posts/\${id}/report\`,
    method: 'POST',
    data: data || { reason: '内容不适' }
  });
}

module.exports = {
  listWallPosts,
  getWallPostDetail,
  toggleWallPostLike,
  toggleWallPostFavorite,
  listWallComments,
  createWallComment,
  toggleWallCommentLike,
  createWallPost,
  updateWallPost,
  deleteWallPost,
  reportWallPost
};
`,"/services/auth.service.js":`const {
  clearAuth,
  getAuthState,
  getMe,
  login,
  phoneLogin,
  register,
  sendCode,
  forgotPassword,
  changePassword,
  logout,
  request,
  requireLogin
} = require('../utils/api');

function certifyCampus(data) {
  return request({
    url: '/api/certifications',
    method: 'POST',
    data: data || {}
  });
}

function getMyCertification() { return request({ url: '/api/certifications/me' }); }

module.exports = {
  certifyCampus,
  getMyCertification,
  clearAuth,
  getAuthState,
  getMe,
  login,
  phoneLogin,
  register,
  sendCode,
  forgotPassword,
  changePassword,
  logout,
  requireLogin
};
`,"/services/messageService.js":`/**
 * Message Service
 *
 * Provides message / notification fetching via the /api/messages endpoint.
 *
 * Canonical API:
 *   fetchMessages(type)  - fetches messages, optionally filtered by type
 *   getUnreadCount()     - returns total unread count from categories
 *   listMessages(params) - legacy function, calls the real endpoint
 */

const { request, getToken } = require('../utils/api');

// ---------------------------------------------------------------------------
// Canonical API
// ---------------------------------------------------------------------------

/**
 * Fetch messages of a given type from the backend.
 *
 * @param {string} type - 'system' | 'like' | 'comment' | 'mention' | '' (all)
 * @returns {Promise<Array>} message items
 */
function fetchMessages(type) {
  var params = {};
  if (type) params.type = type;
  return listMessages(params).then(function (data) {
    return (data && data.items) || data || [];
  });
}

/**
 * Get the total unread message count (for the TabBar badge).
 *
 * @returns {Promise<number>} total unread count from all categories
 */
function getUnreadCount() {
  if (!getToken()) return Promise.resolve(0);
  return request({ url: '/api/messages/unread-count', skipAuthPrompt: true }).then(function (data) {
    return data && typeof data.count === 'number' ? data.count : 0;
  }).catch(function () {
    return listMessages({}).then(function (data) {
    var categories = (data && data.categories) || [];
    var total = 0;
    categories.forEach(function (cat) {
      total += (cat.badge || cat.count || 0);
    });
    return total;
  }).catch(function () {
    return 0;
  });
  });
}

// ---------------------------------------------------------------------------
// Core function (calls the real endpoint)
// ---------------------------------------------------------------------------

/**
 * Fetch messages via the API.
 *
 * @param {object} params - query string params
 */
function listMessages(params) {
  var query = Object.keys(params || {})
    .filter(function (key) {
      return params[key] !== undefined && params[key] !== null && params[key] !== '';
    })
    .map(function (key) {
      return encodeURIComponent(key) + '=' + encodeURIComponent(params[key]);
    })
    .join('&');

  return request({ url: '/api/messages' + (query ? '?' + query : '') });
}

function markMessageRead(id) {
  return request({
    url: '/api/messages/' + id + '/read',
    method: 'POST'
  });
}

function markAllMessagesRead() {
  return request({
    url: '/api/messages/read-all',
    method: 'PUT'
  });
}

function sendMessage(data) {
  return request({
    url: '/api/messages',
    method: 'POST',
    data: data || {}
  });
}

function toQuery(params) {
  var query = Object.keys(params || {}).filter(function (key) { return params[key] !== undefined && params[key] !== ''; })
    .map(function (key) { return encodeURIComponent(key) + '=' + encodeURIComponent(params[key]); }).join('&');
  return query ? '?' + query : '';
}

function listConversations(params) {
  return request({ url: '/api/messages/conversations' + toQuery(params) });
}

function listConversationMessages(id, params) {
  return request({ url: '/api/messages/conversations/' + id + toQuery(params) });
}

function sendConversationMessage(id, content) {
  return request({ url: '/api/messages/conversations/' + id, method: 'POST', data: { content: content } });
}

function blockUser(userId) {
  return request({ url: '/api/messages/blocks', method: 'POST', data: { userId: userId } });
}

function unblockUser(userId) {
  return request({ url: '/api/messages/blocks', method: 'DELETE', data: { userId: userId } });
}

function reportUser(userId, detail) {
  return request({ url: '/api/reports', method: 'POST', data: { targetType: 'user', targetId: userId, reason: '私信骚扰', detail: detail || '通过站内私信举报' } });
}

// ---------------------------------------------------------------------------
// Exports
// ---------------------------------------------------------------------------

module.exports = {
  // Canonical API
  fetchMessages: fetchMessages,
  getUnreadCount: getUnreadCount,

  // Core / Legacy
  listMessages: listMessages,
  markMessageRead: markMessageRead,
  markAllMessagesRead: markAllMessagesRead,
  sendMessage: sendMessage,
  listConversations: listConversations,
  listConversationMessages: listConversationMessages,
  sendConversationMessage: sendConversationMessage,
  blockUser: blockUser,
  unblockUser: unblockUser,
  reportUser: reportUser
};
`,"/services/order.service.js":`const { request } = require('../utils/api');

function createOrder(productId, note) {
  const payload = typeof productId === 'object'
    ? productId
    : { productId, note: note || '' };
  return request({
    url: '/api/orders',
    method: 'POST',
    data: Object.assign({}, payload, { idempotencyKey: payload.idempotencyKey || \`\${Date.now()}-\${Math.random().toString(36).slice(2)}-campus\` })
  });
}

function listMyOrders(params) {
  const query = Object.keys(params || {})
    .filter((key) => params[key] !== undefined && params[key] !== null && params[key] !== '')
    .map((key) => \`\${encodeURIComponent(key)}=\${encodeURIComponent(params[key])}\`)
    .join('&');
  return request({ url: \`/api/orders/mine\${query ? '?' + query : ''}\` }).then((data) => data && data.items ? data.items : data);
}

function listOrders(params) {
  const query = Object.keys(params || {})
    .filter((key) => params[key] !== undefined && params[key] !== null && params[key] !== '')
    .map((key) => \`\${encodeURIComponent(key)}=\${encodeURIComponent(params[key])}\`)
    .join('&');
  return request({ url: \`/api/orders\${query ? '?' + query : ''}\` }).then((data) => data && data.items ? data.items : data);
}

function getOrderDetail(id) {
  return request({ url: \`/api/orders/\${id}\` });
}

function updateOrderStatus(id, status) {
  if (status === 'CONFIRMED') return sellerConfirmOrder(id);
  if (status === 'COMPLETED') return completeOrder(id);
  if (status === 'CANCELED') return cancelOrder(id, '用户取消订单');
  return Promise.reject(new Error('不支持的订单状态'));
}

function cancelOrder(id, reason) {
  return request({
    url: \`/api/orders/\${id}/cancel\`,
    method: 'POST',
    data: { reason: reason || '用户取消订单' }
  });
}

function sellerConfirmOrder(id) {
  return request({
    url: \`/api/orders/\${id}/seller-confirm\`,
    method: 'POST'
  });
}

function completeOrder(id) { return request({ url: \`/api/orders/\${id}/complete\`, method: 'POST' }); }
function confirmOrder(id) { return completeOrder(id); }

module.exports = {
  createOrder,
  listMyOrders,
  listOrders,
  getOrderDetail,
  updateOrderStatus,
  cancelOrder,
  confirmOrder,
  sellerConfirmOrder,
  completeOrder
};
`,"/services/draft.service.js":`const { request } = require('../utils/api');

function listDrafts(type) {
  const query = type ? \`?type=\${encodeURIComponent(type)}\` : '';
  return request({ url: \`/api/drafts\${query}\` });
}

function saveDraft(data) {
  return request({
    url: '/api/drafts',
    method: 'POST',
    data: data || {}
  });
}

function getDraftDetail(id) {
  return request({ url: \`/api/drafts/\${id}\` });
}

function updateDraft(id, data) {
  return request({
    url: \`/api/drafts/\${id}\`,
    method: 'PUT',
    data: data || {}
  });
}

function deleteDraft(id) {
  return request({
    url: \`/api/drafts/\${id}\`,
    method: 'DELETE'
  });
}

module.exports = {
  listDrafts,
  saveDraft,
  getDraftDetail,
  updateDraft,
  deleteDraft
};
`,"/services/api.js":`module.exports = require('../utils/api');
`,"/components/ui-navbar/index.js":`Component({
  options: {
    multipleSlots: true
  },
  properties: {
    title: {
      type: String,
      value: ''
    },
    showBack: {
      type: Boolean,
      value: true
    },
    bgColor: {
      type: String,
      value: 'transparent'
    },
    titleAlign: {
      type: String,
      value: 'center'
    }
  },
  data: {
    statusBarHeight: 20,
    navHeight: 88
  },
  lifetimes: {
    attached() {
      try {
        const sysInfo = wx.getSystemInfoSync();
        this.setData({
          statusBarHeight: sysInfo.statusBarHeight || 20
        });
      } catch (e) {
        this.setData({ statusBarHeight: 20 });
      }
    }
  },
  methods: {
    onBack() {
      this.triggerEvent('back');
      const pages = getCurrentPages();
      if (pages.length > 1) {
        wx.navigateBack();
      }
    }
  }
});
`,"/components/theme-experience/index.js":`Component({
 properties:{show:{type:Boolean,value:false},minute:{type:Number,value:480},phase:{type:String,value:'morning'},clock:{type:String,value:'08:00'},label:{type:String,value:'晨光'},isAuto:{type:Boolean,value:false}},
 data:{offset:0,dragging:false},
 methods:{
  close(){this.triggerEvent('close');},stop(){},
  scrub(event){this.triggerEvent('scrub',{minute:Number(event.detail.value),commit:false});},
  commit(event){this.triggerEvent('scrub',{minute:Number(event.detail.value),commit:true});},
  select(event){this.triggerEvent('select',{phase:event.currentTarget.dataset.phase});},
  auto(){this.triggerEvent('auto');},
  touchStart(event){this._startY=event.touches[0].clientY;this._startAt=Date.now();this.setData({dragging:true});},
  touchMove(event){const offset=Math.max(0,event.touches[0].clientY-this._startY);this.setData({offset});},
  touchEnd(){const velocity=this.data.offset/Math.max(1,Date.now()-this._startAt);if(this.data.offset>90||velocity>.7){this.setData({offset:600,dragging:false});setTimeout(()=>{this.triggerEvent('close');this.setData({offset:0});},230);}else this.setData({offset:0,dragging:false});}
 }
});
`,"/components/profile-card/index.js":`Component({
  properties: {
    user: {
      type: Object,
      value: {}
    }
  },
  methods: {
    onTap() {
      this.triggerEvent('tap', this.properties.user);
    },
    onVerify() {
      this.triggerEvent('verify', this.properties.user);
    },
    onStatTap(e) {
      var stat = e.currentTarget.dataset.stat;
      this.triggerEvent('stattap', { stat: stat });
    }
  }
});
`,"/components/post-card/index.js":`Component({
  properties: {
    post: {
      type: Object,
      value: {}
    }
  },
  data: {
    likeAnimating: false,
    favoriteAnimating: false
  },
  methods: {
    onTap() {
      this.triggerEvent('open', this.properties.post);
      this.triggerEvent('tap', this.properties.post);
    },
    onLike() {
      if (this.data.likeAnimating) return;
      this.setData({ likeAnimating: true });
      setTimeout(() => this.setData({ likeAnimating: false }), 400);
      this.triggerEvent('like', this.properties.post);
    },
    onComment() {
      this.triggerEvent('comment', this.properties.post);
    },
    onFavorite() {
      if (this.data.favoriteAnimating) return;
      this.setData({ favoriteAnimating: true });
      setTimeout(() => this.setData({ favoriteAnimating: false }), 400);
      this.triggerEvent('favorite', this.properties.post);
    },
    onPreviewImage(event) {
      const { current, urls } = event.currentTarget.dataset;
      this.triggerEvent('preview', { current, urls });
    }
  }
});
`,"/components/empty-state/index.js":`Component({
  properties: {
    title: {
      type: String,
      value: '暂无内容'
    },
    desc: {
      type: String,
      value: '这里暂时还没有内容哦~'
    },
    description: {
      type: String,
      value: '',
      observer(val) {
        if (val && !this.data.desc) {
          this.setData({ desc: val });
        }
      }
    },
    buttonText: {
      type: String,
      value: ''
    },
    showImage: {
      type: Boolean,
      value: true
    },
    imageUrl: {
      type: String,
      value: ''
    }
  },
  methods: {
    onAction() {
      this.triggerEvent('action');
    }
  }
});
`,"/components/product-card/index.js":`Component({
  properties: {
    product: {
      type: Object,
      value: {}
    }
  },
  data: {
    favoriteAnimating: false
  },
  methods: {
    onTap() {
      this.triggerEvent('open', this.properties.product);
      this.triggerEvent('tap', this.properties.product);
    },
    onFavorite() {
      if (this.data.favoriteAnimating) return;
      this.setData({ favoriteAnimating: true });
      setTimeout(() => this.setData({ favoriteAnimating: false }), 400);
      this.triggerEvent('favorite', this.properties.product);
    }
  }
});
`,"/components/ui-search/index.js":`Component({
  data: {
    focused: false
  },
  properties: {
    placeholder: {
      type: String,
      value: '搜索校园墙内容...'
    },
    value: {
      type: String,
      value: ''
    },
    showButton: {
      type: Boolean,
      value: false
    }
  },
  methods: {
    onInput(event) {
      this.triggerEvent('input', { value: event.detail.value });
    },
    onFocus(event) {
      this.setData({ focused: true });
      this.triggerEvent('focus', event.detail);
    },
    onBlur(event) {
      this.setData({ focused: false });
      this.triggerEvent('blur', event.detail);
    },
    onConfirm(event) {
      this.triggerEvent('search', { value: event.detail.value });
    },
    onSearch() {
      this.triggerEvent('search', { value: this.properties.value });
    }
  }
});
`,"/components/ui-category-grid/index.js":`Component({
  data: {
    displayItems: []
  },
  properties: {
    items: {
      type: Array,
      value: [],
      observer(value) {
        const assets = {
          wall: 'assets/daylight/goose.png',
          market: 'assets/daylight/goose.png',
          activity: 'assets/daylight/goose.png',
          nearby: 'assets/daylight/goose.png'
        };
        const fallbacks = Object.keys(assets).map((key) => assets[key]);
        const displayItems = (Array.isArray(value) ? value : []).map((item, index) => ({
          ...item,
          image: item.image || assets[item.key] || fallbacks[index % fallbacks.length]
        }));
        this.setData({ displayItems });
      }
    }
  },
  methods: {
    onSelect(event) {
      const item = event.currentTarget.dataset.item;
      this.triggerEvent('select', item);
    }
  }
});
`,"/components/message-item/index.js":`Component({
  properties: {
    message: {
      type: Object,
      value: {}
    }
  },
  methods: {
    onTap() {
      this.triggerEvent('tap', this.properties.message);
    }
  }
});
`,"/components/floating-publish/index.js":`Component({
  properties: {
    show: {
      type: Boolean,
      value: true
    }
  },
  data: {
    safeAreaBottom: 0
  },
  lifetimes: {
    attached() {
      try {
        const sysInfo = wx.getSystemInfoSync();
        const safeAreaBottom = sysInfo.screenHeight - sysInfo.safeArea.bottom;
        this.setData({ safeAreaBottom: safeAreaBottom || 0 });
      } catch (e) {
        this.setData({ safeAreaBottom: 0 });
      }
    }
  },
  methods: {
    onTap() {
      this.triggerEvent('tap');
    }
  }
});
`,"/components/success-modal/index.js":`Component({
  properties: {
    show: {
      type: Boolean,
      value: false
    },
    title: {
      type: String,
      value: '发布成功！'
    },
    description: {
      type: String,
      value: '校园鹅已经帮你记录好啦'
    },
    buttonText1: {
      type: String,
      value: '去看看'
    },
    buttonText2: {
      type: String,
      value: '我知道了'
    }
  },
  methods: {
    onAction1() {
      this.triggerEvent('action1');
    },
    onAction2() {
      this.triggerEvent('action2');
    },
    onClose() {
      this.triggerEvent('close');
    },
    preventBubble() {
      // Prevent tap propagation
    }
  }
});
`,"/components/ui-banner/index.js":`Component({
  options: {
    multipleSlots: true
  },
  properties: {
    title: {
      type: String,
      value: ''
    },
    subtitle: {
      type: String,
      value: ''
    },
    buttonText: {
      type: String,
      value: ''
    },
    gradient: {
      type: String,
      value: 'brand'
    },
    imageUrl: {
      type: String,
      value: ''
    },
    mascotUrl: {
      type: String,
      value: 'assets/daylight/goose.png'
    }
  },
  methods: {
    onTap() {
      this.triggerEvent('click');
    },
    onAction() {
      this.triggerEvent('click', { action: 'button' });
    }
  }
});
`,"/pages/wall-review/index.js":`const { getAuthState } = require('../../services/auth.service');
const { normalizeWallPostList, getWallTypeLabel } = require('../../adapters/wall.adapter');
const { approveWallPost, listWallReviews, rejectWallPost } = require('../../services/wall.service');

const { withTheme } = require('../../utils/theme');

Page(withTheme({
  data: {
    posts: [],
    page: 1,
    pageSize: 20,
    total: 0,
    loading: false,
    error: '',
    loadMore: false,
    rejectReasons: {},
    processingIds: {},
    statusBarHeight: 0
  },

  onLoad() {
    const sysInfo = wx.getSystemInfoSync();
    this.setData({ statusBarHeight: sysInfo.statusBarHeight || 20 });
  },

  onShow() {
    const auth = getAuthState();
    if (!auth.isLoggedIn) {
      wx.navigateTo({ url: \`/pages/login/index?redirect=\${encodeURIComponent('/pages/wall-review/index')}\` });
      return;
    }
    if (!auth.isAdmin) {
      wx.showToast({ title: '无管理员权限', icon: 'none' });
      setTimeout(() => wx.navigateBack(), 600);
      return;
    }
    this.refreshReviews();
  },

  goBack() {
    const pages = getCurrentPages();
    if (pages.length > 1) {
      wx.navigateBack();
      return;
    }
    wx.navigateTo({ url: '/pages/admin/index' });
  },

  refreshReviews() {
    this.setData({ page: 1, posts: [], total: 0, error: '' });
    this.loadReviews();
  },

  loadReviews() {
    if (this.data.loading) return;

    this.setData({ loading: true, error: '' });
    listWallReviews({
      status: 'PENDING',
      page: this.data.page,
      pageSize: this.data.pageSize
    })
      .then((data) => {
        const items = (data && data.items) || [];
        const normalized = normalizeWallPostList(items);
        this.setData({
          posts: this.data.posts.concat(normalized),
          total: (data && data.total) || 0,
          page: this.data.page + 1,
          loadMore: items.length >= this.data.pageSize
        });
      })
      .catch((err) => {
        console.error('加载审核队列失败', err);
        this.setData({ error: err.message || '加载失败' });
        wx.showToast({ title: err.message || '加载失败', icon: 'none' });
      })
      .finally(() => {
        this.setData({ loading: false });
      });
  },

  loadMoreReviews() {
    if (this.data.loadMore && !this.data.loading) {
      this.loadReviews();
    }
  },

  onRejectReasonInput(event) {
    const id = event.currentTarget.dataset.id;
    this.setData({
      [\`rejectReasons.\${id}\`]: event.detail.value
    });
  },

  approvePost(event) {
    const id = event.currentTarget.dataset.id;
    if (!id || this.data.processingIds[id]) return;

    this.setData({ [\`processingIds.\${id}\`]: true });
    approveWallPost(id)
      .then(() => {
        wx.showToast({ title: '已通过', icon: 'success' });
        this.setData({
          posts: this.data.posts.filter((item) => Number(item.id) !== Number(id))
        });
      })
      .catch((err) => {
        console.error('审核通过失败', err);
        wx.showToast({ title: err.message || '操作失败', icon: 'none' });
      })
      .finally(() => {
        this.setData({ [\`processingIds.\${id}\`]: false });
      });
  },

  rejectPost(event) {
    const id = event.currentTarget.dataset.id;
    if (!id || this.data.processingIds[id]) return;

    this.setData({ [\`processingIds.\${id}\`]: true });
    rejectWallPost(id, {
      rejectReason: this.data.rejectReasons[id] || '内容未通过审核'
    })
      .then(() => {
        wx.showToast({ title: '已拒绝', icon: 'success' });
        this.setData({
          posts: this.data.posts.filter((item) => Number(item.id) !== Number(id))
        });
      })
      .catch((err) => {
        console.error('审核拒绝失败', err);
        wx.showToast({ title: err.message || '操作失败', icon: 'none' });
      })
      .finally(() => {
        this.setData({ [\`processingIds.\${id}\`]: false });
      });
  },

  previewImage(event) {
    wx.previewImage({
      current: event.currentTarget.dataset.current,
      urls: event.currentTarget.dataset.urls
    });
  },

  retryLoad() {
    this.refreshReviews();
  },

  getTypeLabel(type) {
    return getWallTypeLabel(type);
  }
}));
`,"/pages/settings/index.js":`const { withTheme, applyTheme, getThemeOptions, setThemePreference } = require('../../utils/theme');
const { getMe, updateMyProfile } = require('../../services/user.service');
const { uploadImages } = require('../../services/upload.service');
const { getAuthState, setAuthStorage } = require('../../utils/api');

const GRADES = ['请选择年级', '大一', '大二', '大三', '大四', '大五', '研一', '研二', '研三', '博士', '其他'];
const PREFERENCES = ['校园生活', '学习互助', '二手好物', '运动健身', '摄影记录', '美食探店', '社团活动', '志愿公益'];

Page(withTheme({
  data: {
    loading: true,
    saving: false,
    uploading: false,
    avatarUrl: '',
    nickname: '',
    school: '',
    grade: '',
    gradeIndex: 0,
    gradeOptions: GRADES,
    preferenceOptions: PREFERENCES.map((label) => ({ label, selected: false })),
    themeOptions: getThemeOptions()
  },

  onLoad() { this.syncThemeOptions(); this.loadProfile(); },
  onShow() { this.syncThemeOptions(); },

  syncThemeOptions() {
    const snapshot = applyTheme(this);
    this.setData({ themeOptions: getThemeOptions(snapshot.themePreference) });
  },

  selectTheme(event) {
    const preference = setThemePreference(event.currentTarget.dataset.theme);
    this.syncThemeOptions();
    const app = getApp();
    if (app && app.globalData) app.globalData.theme = applyTheme(this);
    wx.showToast({ title: preference === 'auto' ? '已恢复自动主题' : '主题已切换', icon: 'success' });
  },

  loadProfile() {
    this.setData({ loading: true });
    getMe()
      .then((user) => {
        const selected = Array.isArray(user.preferences) ? user.preferences : [];
        const gradeIndex = Math.max(0, GRADES.indexOf(user.grade || ''));
        this.setData({
          avatarUrl: user.avatarUrl || '',
          nickname: user.nickname || '',
          school: user.school || '',
          grade: user.grade || '',
          gradeIndex,
          preferenceOptions: PREFERENCES.map((label) => ({ label, selected: selected.includes(label) }))
        });
      })
      .catch((error) => wx.showToast({ title: error.message || '资料加载失败', icon: 'none' }))
      .finally(() => this.setData({ loading: false }));
  },

  chooseAvatar() {
    if (this.data.uploading) return;
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      success: (result) => {
        const file = (result.tempFiles || [])[0];
        if (!file) return;
        this.setData({ uploading: true });
        wx.showLoading({ title: '正在上传', mask: true });
        uploadImages([file])
          .then((urls) => this.setData({ avatarUrl: urls[0] || '' }))
          .catch((error) => wx.showToast({ title: error.message || '头像上传失败', icon: 'none' }))
          .finally(() => {
            wx.hideLoading();
            this.setData({ uploading: false });
          });
      }
    });
  },

  onNicknameInput(event) { this.setData({ nickname: event.detail.value }); },

  onGradeChange(event) {
    const gradeIndex = Number(event.detail.value || 0);
    this.setData({ gradeIndex, grade: gradeIndex > 0 ? GRADES[gradeIndex] : '' });
  },

  togglePreference(event) {
    const label = event.currentTarget.dataset.label;
    const options = this.data.preferenceOptions.map((item) => ({ ...item }));
    const target = options.find((item) => item.label === label);
    if (!target) return;
    if (!target.selected && options.filter((item) => item.selected).length >= 6) {
      wx.showToast({ title: '最多选择 6 个喜好', icon: 'none' });
      return;
    }
    target.selected = !target.selected;
    this.setData({ preferenceOptions: options });
  },

  saveProfile() {
    const nickname = this.data.nickname.trim();
    if (!nickname) return wx.showToast({ title: '请填写昵称', icon: 'none' });
    if (nickname.length > 30) return wx.showToast({ title: '昵称不能超过 30 个字', icon: 'none' });
    if (this.data.saving || this.data.uploading) return;
    const preferences = this.data.preferenceOptions.filter((item) => item.selected).map((item) => item.label);
    this.setData({ saving: true });
    updateMyProfile({ avatarUrl: this.data.avatarUrl, nickname, grade: this.data.grade, preferences })
      .then((saved) => {
        const auth = getAuthState();
        setAuthStorage({ ...auth, userInfo: { ...(auth.userInfo || {}), ...saved } });
        wx.showToast({ title: '资料已保存', icon: 'success' });
        setTimeout(() => wx.navigateBack(), 450);
      })
      .catch((error) => wx.showToast({ title: error.message || '保存失败', icon: 'none' }))
      .finally(() => this.setData({ saving: false }));
  },

  onAccountSecurity() { wx.navigateTo({ url: '/pages/account-security/index' }); },
  onAgreement() { wx.navigateTo({ url: '/pages/user-agreement/index' }); },
  onPrivacy() { wx.navigateTo({ url: '/pages/privacy-policy/index' }); }
}));
`,"/pages/home/index.js":`const { getFeed } = require('../../services/feed.service');
const { requireLogin } = require('../../services/auth.service');
const { normalizeHomeFeed } = require('../../adapters/home.adapter');
const { normalizePostList } = require('../../adapters/postAdapter');
const { listAds, recordAdClick, recordAdImpression } = require('../../services/ad.service');
const { getUnreadCount } = require('../../services/messageService');

const { withTheme } = require('../../utils/theme');

Page(withTheme({
  data: {
    pageReady: false,
    loading: true,
    loadingMore: false,
    noMore: false,
    error: '',
    statusBarHeight: 0,
    unreadCount: 0,
    noticeText: '欢迎来到校园圈，一起分享校园里的小美好',
    homeAds: [],
    fallbackAds: [
      {
        id: '',
        title: '迎新季 遇见新同学',
        subtitle: '分享校园生活 发现更多精彩',
        imageUrl: 'assets/daylight/noon.jpg',
        targetType: 'wall'
      }
    ],
    quickEntries: [
      { key: 'wall', icon: 'assets/ui/icons/wall.png', name: '校园墙', desc: '分享校园生活', image: 'assets/daylight/goose.png', target: 'wall' },
      { key: 'market', icon: 'assets/ui/icons/shopping-bag-open.png', name: '二手市场', desc: '买卖闲置物品', image: 'assets/daylight/goose.png', target: 'market' },
      { key: 'activity', icon: 'assets/ui/icons/bell.png', name: '校园活动', desc: '发现共同热爱', image: 'assets/daylight/goose.png', target: 'activity', hot: true },
      { key: 'nearby', icon: 'assets/ui/icons/map-pin.png', name: '周边推荐', desc: '校园周边好店', image: 'assets/daylight/goose.png', target: 'nearby' }
    ],
    activeTab: 'recommend',
    tabs: [
      { key: 'recommend', name: '推荐' },
      { key: 'follow', name: '关注' },
      { key: 'latest', name: '最新' },
      { key: 'nearby', name: '附近' }
    ],
    posts: [],
    displayPosts: [],
    feedList: [],
    productFeeds: [],
    wallFeeds: [],
    hotTopics: ['#期末搭子', '#表白墙', '#失物招领', '#二手教材', '#社团招新', '#饭搭子'],
    page: 1,
    pageSize: 10,
    userInfo: null
  },

  onLoad() {
    const sysInfo = wx.getSystemInfoSync();
    this.setData({ statusBarHeight: sysInfo.statusBarHeight || 20 });
    this.loadFeed();
    this.loadAds();
  },

  onShow() {
    this.setData({ pageReady: true });
    this.loadUnreadCount();
    if (this.data.posts.length) this.loadFeed({ silent: true });
    clearInterval(this._feedSyncTimer);
    this._feedSyncTimer = setInterval(() => this.loadFeed({ silent: true }), 30000);
  },

  onHide() { clearInterval(this._feedSyncTimer); },
  onUnload() { clearInterval(this._feedSyncTimer); },

  onPullDownRefresh() {
    this.setData({ page: 1, noMore: false });
    this.loadFeed();
  },

  onReachBottom() {
    if (!this.data.loadingMore && !this.data.noMore) {
      this.loadMore();
    }
  },

  loadFeed(options = {}) {
    const silent = !!options.silent;
    if (!silent) this.setData({ loading: true, error: '', noMore: false });
    return getFeed()
      .then((list) => {
        const normalized = normalizeHomeFeed(list);
        const posts = normalizePostList(normalized.wallFeeds || normalized.displayPosts || []);
        const signature = JSON.stringify(normalized);
        if (silent && signature === this._feedSignature) return;
        this._feedSignature = signature;
        this.setData({
          ...normalized,
          posts,
          ...(silent ? {} : { loading: false }),
          page: 1,
          noMore: posts.length < this.data.pageSize
        });
      })
      .catch((err) => {
        if (silent) return;
        console.error('加载首页信息流失败', err);
        this.setData({ loading: false, error: err.message || '加载失败，下拉刷新重试' });
      })
      .finally(() => {
        wx.stopPullDownRefresh();
      });
  },

  loadAds() {
    listAds('home')
      .then((ads) => {
        const homeAds = Array.isArray(ads) && ads.length ? ads : this.data.fallbackAds;
        this.setData({ homeAds });
        if (homeAds[0] && homeAds[0].id) recordAdImpression(homeAds[0].id);
      })
      .catch(() => {
        this.setData({ homeAds: this.data.fallbackAds });
      });
  },

  loadUnreadCount() {
    getUnreadCount()
      .then((count) => {
        this.setData({ unreadCount: Number(count) || 0 });
      })
      .catch(() => {
        this.setData({ unreadCount: 0 });
      });
  },

  onAdChange(e) {
    const ad = this.data.homeAds[e.detail.current];
    if (ad && ad.id) recordAdImpression(ad.id);
  },

  openAd(e) {
    const ad = this.data.homeAds[e.currentTarget.dataset.index] || {};
    if (ad.id) recordAdClick(ad.id);
    if (ad.targetType === 'product' && ad.targetId) {
      wx.navigateTo({ url: \`/pages/product-detail/index?id=\${ad.targetId}\` });
      return;
    }
    if (ad.targetType === 'wall' && ad.targetId) {
      wx.navigateTo({ url: \`/pages/wall-detail/index?id=\${ad.targetId}\` });
      return;
    }
    if (ad.targetType === 'market') {
      wx.switchTab({ url: '/pages/market/index' });
      return;
    }
    wx.switchTab({ url: '/pages/wall/index' });
  },

  loadMore() {
    if (this.data.noMore || this.data.loadingMore) return;
    this.setData({ loadingMore: true });
    // Current API does not support pagination, mark as no more
    this.setData({ loadingMore: false, noMore: true });
  },

  switchTab(e) {
    const key = e.currentTarget.dataset.key;
    if (key === this.data.activeTab) return;
    this.setData({ activeTab: key, page: 1, noMore: false });
    this.loadFeed();
  },

  goToSearch() {
    wx.navigateTo({ url: '/pages/search/index' });
  },

  searchTopic(event) {
    const keyword = String(event.currentTarget.dataset.keyword || '').replace(/^#/, '');
    wx.navigateTo({ url: \`/pages/search/index?keyword=\${encodeURIComponent(keyword)}\` });
  },

  tapQuickEntry(event) {
    const target = String(event.currentTarget.dataset.target || '');
    const keyword = String(event.currentTarget.dataset.keyword || '');
    if (target === 'activity') return wx.navigateTo({ url: '/pages/activities/index' });
    if (target === 'nearby') return this.goToMerchants();
    if (target === 'wall') {
      this.goToWall();
      return;
    }
    if (target === 'market') {
      this.goToMarket();
      return;
    }
    if (!keyword) {
      this.goToWall();
      return;
    }
    wx.navigateTo({ url: \`/pages/search/index?keyword=\${encodeURIComponent(keyword)}&type=wall\` });
  },

  goToPublish() {
    if (!requireLogin('/pages/publish/index')) return;
    wx.switchTab({ url: '/pages/publish/index' });
  },

  goToMessages() {
    if (!requireLogin('/pages/messages/index')) return;
    wx.navigateTo({ url: '/pages/messages/index' });
  },

  goToWallDetail(e) {
    const id = e.currentTarget.dataset.id;
    if (!id) return;
    wx.navigateTo({ url: \`/pages/wall-detail/index?id=\${id}\` });
  },

  goToWall() {
    wx.switchTab({ url: '/pages/wall/index' });
  },

  goToMerchants() { wx.navigateTo({ url: '/pages/merchant-list/index' }); },

  goToMarket() {
    wx.switchTab({ url: '/pages/market/index' });
  },

  openProductSearch(event) {
    const id = event.currentTarget.dataset.id;
    if (id) {
      wx.navigateTo({ url: \`/pages/product-detail/index?id=\${id}\` });
      return;
    }
    const keyword = event.currentTarget.dataset.keyword || '';
    wx.setStorageSync('pendingMarketKeyword', keyword);
    wx.switchTab({ url: '/pages/market/index' });
  },

  openProductDetail(event) {
    const id = event.currentTarget.dataset.id;
    if (id) {
      wx.navigateTo({ url: \`/pages/product-detail/index?id=\${id}\` });
    }
  },

  goProfile() {
    wx.switchTab({ url: '/pages/profile/index' });
  },

  async onLikePost(e) {
    const { id, index } = e.detail || e.currentTarget.dataset;
    if (!id) return;
    try {
      const post = this.data.posts[index];
      if (!post) return;

      let result;
      if (post.sourceType === 'product') {
        const { toggleProductLike } = require('../../services/product.service');
        result = await toggleProductLike(id);
      } else {
        const { toggleWallPostLike } = require('../../services/wall.service');
        result = await toggleWallPostLike(id);
      }

      const liked = result.liked !== undefined ? result.liked : !post.isLiked;
      const likeCount = result.likeCount !== undefined ? result.likeCount : (liked ? post.likeCount + 1 : post.likeCount - 1);
      this.setData({
        [\`posts[\${index}].isLiked\`]: liked,
        [\`posts[\${index}].likeCount\`]: likeCount
      });
    } catch (err) {
      console.error('点赞失败', err);
    }
  },

  onFavoritePost(e) {
    const { id, index } = e.detail || e.currentTarget.dataset;
    if (!id) return;
    if (!requireLogin('/pages/home/index')) return;
    const post = this.data.posts[index];
    if (!post) return;

    const servicePromise = post.cardType === 'product' || post.sourceType === 'product'
      ? require('../../services/product.service').toggleProductFavorite(id)
      : require('../../services/wall.service').toggleWallPostFavorite(id);

    servicePromise
      .then((result) => {
        const favorited = result.favorited !== undefined ? result.favorited : !post.isFavorited;
        this.setData({
          [\`posts[\${index}].isFavorited\`]: favorited,
          [\`posts[\${index}].favoriteCount\`]: result.favoriteCount || post.favoriteCount || 0
        });
        wx.showToast({ title: favorited ? '已收藏' : '已取消收藏', icon: 'success' });
      })
      .catch((err) => {
        wx.showToast({ title: err.message || '收藏失败', icon: 'none' });
      });
  },

  onPostOpen(e) {
    const post = e.detail || {};
    const id = post.id || post.rawId;
    if (id) {
      wx.navigateTo({ url: \`/pages/wall-detail/index?id=\${id}\` });
    }
  }
}));
`,"/pages/wall/index.js":`const { getAuthState, requireLogin } = require('../../services/auth.service');
const { normalizeWallPostList, getWallTypeLabel } = require('../../adapters/wall.adapter');
const { normalizePostList } = require('../../adapters/postAdapter');
const { listModules } = require('../../services/module.service');
const { listWallPosts, toggleWallPostFavorite, toggleWallPostLike } = require('../../services/wall.service');

let searchTimer = null;

const REFERENCE_CHANNELS = [
  { key: 'recommend', name: '推荐' },
  { key: 'latest', name: '最新' },
  { key: 'help', name: '求助' },
  { key: 'carpool', name: '拼车' },
  { key: 'confession', name: '表白' },
  { key: 'food', name: '美食' },
  { key: 'study', name: '学习' }
];

const { withTheme } = require('../../utils/theme');

Page(withTheme({
  data: {
    pageReady: false,
    statusBarHeight: 0,
    posts: [],
    isAdmin: false,
    isLoggedIn: false,
    refreshing: false,
    loading: false,
    loadingMore: false,
    error: '',
    noMore: false,
    page: 1,
    pageSize: 20,
    total: 0,
    channels: REFERENCE_CHANNELS,
    activeChannel: 'recommend',
    keyword: '',
    hotTopics: [
      { name: '#期末搭子', count: '1283 讨论', color: 'purple' },
      { name: '#表白墙', count: '952 讨论', color: 'pink' },
      { name: '#失物招领', count: '736 讨论', color: 'green' },
      { name: '#饭搭子', count: '614 讨论', color: 'orange' }
    ]
  },

  onLoad() {
    const sysInfo = wx.getSystemInfoSync();
    this.setData({ statusBarHeight: sysInfo.statusBarHeight || 20 });
  },

  onShow() {
    const auth = getAuthState();
    this.setData({
      isAdmin: auth.isAdmin,
      isLoggedIn: auth.isLoggedIn,
      pageReady: true
    });
    this.loadChannels();
    this.loadPosts();
    clearInterval(this._wallSyncTimer);
    this._wallSyncTimer = setInterval(() => this.loadPosts({ silent: true }), 30000);
  },

  onHide() { clearInterval(this._wallSyncTimer); clearTimeout(searchTimer); },
  onUnload() { clearInterval(this._wallSyncTimer); clearTimeout(searchTimer); },

  onPullDownRefresh() {
    this.setData({ noMore: false });
    this.loadPosts().finally(() => {
      wx.stopPullDownRefresh();
    });
  },

  onReachBottom() {
    if (!this.data.loadingMore && !this.data.noMore) {
      this.loadMore();
    }
  },

  loadChannels() {
    listModules('wall_channel')
      .then((channels) => {
        const remoteMap = (channels || []).reduce((map, item) => {
          map[item.key] = item;
          return map;
        }, {});
        // 频道视觉顺序以参考图为准；后端返回的关键词/启用配置仍可透传给后续逻辑使用。
        this.setData({
          channels: (channels || []).filter((item) => item.enabled !== false)
        });
      })
      .catch((err) => {
        console.error('加载校园墙频道失败', err);
      });
  },

  getSortByChannel(channel) {
    return channel === 'recommend' ? 'hot' : 'latest';
  },

  loadPosts(options = {}) {
    const append = !!options.append;
    const silent = !!options.silent;
    if (silent && this._wallInFlight) return Promise.resolve();
    const requestId = this._wallRequestId = (this._wallRequestId || 0) + 1;
    this._wallInFlight = true;
    const page = append ? this.data.page + 1 : 1;
    const pageSize = this.data.pageSize;
    const requestPageSize = silent ? Math.min(50, Math.max(pageSize, this.data.posts.length)) : pageSize;
    if (!silent) this.setData(append ? { loadingMore: true, error: '' } : { loading: true, error: '', page: 1 });
    return listWallPosts({
      channel: this.data.activeChannel,
      keyword: this.data.keyword,
      sort: this.getSortByChannel(this.data.activeChannel),
      page,
      pageSize: requestPageSize
    })
      .then((list) => {
        if (requestId !== this._wallRequestId) return;
        const meta = list && list._meta ? list._meta : {};
        const normalized = normalizeWallPostList(list);
        const nextPosts = normalizePostList(normalized);
        const posts = append ? this.data.posts.concat(nextPosts) : nextPosts;
        const total = typeof meta.total === 'number' ? meta.total : posts.length;
        const signature = JSON.stringify(posts.map((item) => [item.id, item.status, item.updatedAt, item.imageUrl, item.images]));
        if (silent && signature === this._wallSignature) return;
        this._wallSignature = signature;
        this.setData({
          posts,
          page: silent ? Math.max(1, Math.ceil(posts.length / pageSize)) : page,
          total,
          noMore: posts.length >= total || nextPosts.length < requestPageSize
        });
      })
      .catch((err) => {
        if (requestId !== this._wallRequestId || silent) return;
        console.error('加载校园墙失败', err);
        this.setData({ error: err.message || '校园墙加载失败' });
      })
      .finally(() => {
        if (requestId !== this._wallRequestId) return;
        this._wallInFlight = false;
        if (!silent) this.setData(append ? { loadingMore: false } : { loading: false });
      });
  },

  loadMore() {
    if (this.data.loading || this.data.loadingMore || this.data.noMore) return;
    this.loadPosts({ append: true });
  },

  switchChannel(event) {
    const channel = event.currentTarget.dataset.key || 'recommend';
    if (channel === this.data.activeChannel) return;
    this.setData({ activeChannel: channel, page: 1, total: 0, noMore: false });
    this.loadPosts();
  },

  tapTopic(event) {
    const keyword = String(event.currentTarget.dataset.keyword || '').replace(/^#/, '');
    this.setData({ keyword, page: 1, total: 0, noMore: false });
    this.loadPosts();
  },

  onKeywordInput(event) {
    const keyword = event.detail.value || '';
    this.setData({ keyword });

    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      this.loadPosts();
    }, 280);
  },

  searchWall() {
    clearTimeout(searchTimer);
    this.setData({ page: 1, total: 0, noMore: false });
    this.loadPosts();
  },

  clearKeyword() {
    this.setData({ keyword: '', page: 1, total: 0, noMore: false });
    this.loadPosts();
  },

  previewImage(event) {
    const detail = event.detail || {};
    const current = detail.current || event.currentTarget.dataset.current;
    const urls = detail.urls || event.currentTarget.dataset.urls || [];
    wx.previewImage({
      current,
      urls
    });
  },

  openPostDetail(event) {
    const id = event.currentTarget.dataset.id;
    if (!id) return;
    wx.navigateTo({ url: \`/pages/wall-detail/index?id=\${id}\` });
  },

  onPostOpen(e) {
    const post = e.detail || {};
    const id = post.id || post.rawId;
    if (id) {
      wx.navigateTo({ url: \`/pages/wall-detail/index?id=\${id}\` });
    }
  },

  onPostComment(e) {
    this.onPostOpen(e);
  },

  async onLikePost(e) {
    const detail = e.detail || e.currentTarget.dataset || {};
    const id = detail.id || detail.rawId;
    const index = typeof detail.index === 'number'
      ? detail.index
      : this.data.posts.findIndex((item) => Number(item.id) === Number(id) || Number(item.rawId) === Number(id));
    if (!id) return;
    try {
      const result = await toggleWallPostLike(id);
      if (index >= 0) {
        const current = this.data.posts[index];
        const liked = result.liked !== undefined ? result.liked : !current.isLiked;
        const likeCount = result.likeCount !== undefined ? result.likeCount : Math.max(0, current.likeCount + (liked ? 1 : -1));
        this.setData({
          [\`posts[\${index}].isLiked\`]: liked,
          [\`posts[\${index}].likeCount\`]: likeCount
        });
      }
    } catch (err) {
      console.error('点赞失败', err);
    }
  },

  onFavoritePost(e) {
    const post = e.detail || {};
    const id = post.id || post.rawId;
    const index = this.data.posts.findIndex((item) => Number(item.id) === Number(id));
    if (!id) return;
    if (!requireLogin('/pages/wall/index')) return;

    toggleWallPostFavorite(id)
      .then((result) => {
        if (index >= 0) {
          this.setData({
            [\`posts[\${index}].isFavorited\`]: result.favorited,
            [\`posts[\${index}].favoriteCount\`]: result.favoriteCount || 0
          });
        }
        wx.showToast({ title: result.favorited ? '已收藏' : '已取消收藏', icon: 'success' });
      })
      .catch((err) => {
        wx.showToast({ title: err.message || '收藏失败', icon: 'none' });
      });
  },

  goPublishWall(event) {
    if (!requireLogin('/pages/publish/index?type=wall')) return;
    const type = event && event.currentTarget ? event.currentTarget.dataset.type : '';
    wx.navigateTo({ url: type ? \`/pages/publish/index?type=wall&wallType=\${type}\` : '/pages/publish/index?type=wall' });
  },

  goReviewWall() {
    if (!requireLogin('/pages/wall-review/index')) return;
    wx.navigateTo({ url: '/pages/wall-review/index' });
  },

  goProfile() {
    wx.switchTab({ url: '/pages/profile/index' });
  },

  goSearch() {
    this.searchWall();
  },

  onShareAppMessage(event) {
    const id = event && event.target && event.target.dataset.id;
    const post = this.data.posts.find(item => Number(item.id) === Number(id));
    return { title: post ? post.content.slice(0, 40) : '来校园圈，发现身边的新鲜事', path: id ? '/pages/wall-detail/index?id=' + id : '/pages/wall/index', imageUrl: post && post.images[0] };
  },

  goMessages() {
    if (!requireLogin('/pages/messages/index')) return;
    wx.navigateTo({ url: '/pages/messages/index' });
  },

  getTypeLabel(type) {
    return getWallTypeLabel(type);
  }
}));
`,"/pages/messages/index.js":`const { requireLogin } = require('../../services/auth.service');
const { listMessages, listConversations, markMessageRead } = require('../../services/messageService');
const { normalizeMessageList } = require('../../adapters/messageAdapter');

const { withTheme } = require('../../utils/theme');

Page(withTheme({
  data: {
    pageReady: false,
    categories: [
      { key: 'like', name: '赞和收藏', icon: 'assets/ui/icons/heart.png', color: '#FFB347', count: 0 },
      { key: 'comment', name: '评论', icon: 'assets/ui/icons/chat-circle.png', color: '#7DD3FC', count: 0 },
      { key: 'mention', name: '@我的', icon: 'assets/ui/icons/envelope-simple.png', color: '#FF7EC7', count: 0 },
      { key: 'system', name: '系统通知', icon: 'assets/ui/icons/bell.png', color: '#A78BFA', count: 0 }
    ],
    viewMode: 'conversations',
    activeType: 'all',
    conversations: [],
    messages: [],
    loading: false,
    error: ''
  },

  onShow() {
    this.setData({ pageReady: true });
    if (!requireLogin('/pages/messages/index')) return;
    this.loadCurrentView();
  },

  loadCurrentView() {
    if (this.data.viewMode === 'conversations') return this.loadConversations();
    return this.loadMessages();
  },

  switchView(event) {
    var mode = event.currentTarget.dataset.mode;
    if (!mode || mode === this.data.viewMode) return;
    this.setData({ viewMode: mode, error: '' });
    this.loadCurrentView();
  },

  loadConversations() {
    this.setData({ loading: true, error: '' });
    return listConversations({ page: 1, pageSize: 50 })
      .then((data) => this.setData({ conversations: (data && data.items) || [] }))
      .catch((err) => this.setData({ error: err.message || '会话加载失败' }))
      .finally(() => this.setData({ loading: false }));
  },

  openConversation(event) {
    var item = event.currentTarget.dataset.item;
    if (!item) return;
    wx.navigateTo({ url: '/pages/chat/index?conversationId=' + item.id + '&targetUserId=' + item.peer.id + '&peerName=' + encodeURIComponent(item.peer.nickname || '同学') });
  },

  loadMessages() {
    this.setData({ loading: true, error: '' });
    listMessages(this.data.activeType === 'all' ? {} : { type: this.data.activeType })
      .then((data) => {
        var cats = this.data.categories;
        if (data && data.categories) {
          cats = cats.map(function (cat) {
            var match = data.categories.find(function (c) { return c.key === cat.key; });
            return match ? Object.assign({}, cat, { count: match.badge || match.count || 0 }) : cat;
          });
        }
        this.setData({
          categories: cats,
          messages: normalizeMessageList((data && data.items) || [])
        });
      })
      .catch((err) => {
        console.error('加载消息失败', err);
        this.setData({ error: err.message || '消息加载失败' });
      })
      .finally(() => {
        this.setData({ loading: false });
      });
  },

  switchType(event) {
    var key = event.currentTarget.dataset.key || 'all';
    if (key === this.data.activeType) return;
    this.setData({ activeType: key, messages: [] });
    this.loadMessages();
  },

  openMessage(event) {
    var item = event.detail || event.currentTarget.dataset.item;
    if (!item || !item.targetId) return;
    if (item.id && String(item.id).indexOf('-') < 0) {
      markMessageRead(item.id).catch(function () {});
    }
    if (item.type === 'comment' && String(item.id).indexOf('product') >= 0) {
      wx.navigateTo({ url: '/pages/product-detail/index?id=' + item.targetId });
      return;
    }
    if (item.type === 'comment') {
      wx.navigateTo({ url: '/pages/wall-detail/index?id=' + item.targetId });
    }
  },

  goToSearch() {
    wx.navigateTo({ url: '/pages/search/index' });
  }
}));
`,"/pages/my-posts/index.js":`const { getAuthState } = require('../../utils/api');
const { getMyPosts } = require('../../services/user.service');
const { adaptPostList } = require('../../adapters/postAdapter');

const { withTheme } = require('../../utils/theme');

Page(withTheme({
  data: {
    loading: true,
    posts: []
  },

  onShow() {
    this.loadPosts();
  },

  loadPosts() {
    this.setData({ loading: true });
    getMyPosts({ page: 1, pageSize: 50 })
      .then((res) => {
        const me = getAuthState().userInfo || {};
        var posts = adaptPostList((res.data.items || []).map(item => ({ ...item, author: item.isAnonymous ? { nickname: '匿名同学' } : (item.author || me) }))); 
        this.setData({ posts: posts, loading: false });
      })
      .catch((err) => {
        console.error('加载帖子失败', err);
        this.setData({ loading: false });
        wx.showToast({ title: '加载失败', icon: 'none' });
      });
  },

  onPostOpen(event) {
    var id = event.detail.id;
    wx.navigateTo({ url: '/pages/wall-detail/index?id=' + id });
  },

  goPublish() {
    wx.navigateTo({ url: '/pages/publish/index?type=wall' });
  }
}));
`,"/pages/product-detail/index.js":`const { requireLogin } = require('../../services/auth.service');
const { normalizeComment, patchCommentLike, appendComment } = require('../../adapters/comment.adapter');
const { normalizeProduct, getConditionLabel } = require('../../adapters/product.adapter');
const {
  createProductComment,
  getProductDetail,
  listProductComments,
  recordProductView,
  toggleProductFavorite,
  toggleProductCommentLike,
  toggleProductLike
} = require('../../services/product.service');
const { createOrder } = require('../../services/order.service');

const { withTheme } = require('../../utils/theme');

Page(withTheme({
  data: {
    id: '',
    product: {},
    comments: [],
    commentText: '',
    replyTarget: null,
    loading: true,
    error: '',
    commentLoading: false,
    submittingComment: false,
    currentSwiperIndex: 0,
    favorited: false,
    descriptionExpanded: false,
    showInputBar: false,
    inputFocused: false,
    statusBarHeight: 0
  },

  onLoad(options) {
    const sysInfo = wx.getSystemInfoSync();
    this.setData({
      id: options.id || '',
      statusBarHeight: sysInfo.statusBarHeight || 20
    });
    this.loadDetail();
  },

  goBack() {
    const pages = getCurrentPages();
    if (pages.length > 1) {
      wx.navigateBack();
      return;
    }
    wx.switchTab({ url: '/pages/market/index' });
  },

  loadDetail() {
    if (!this.data.id) {
      this.setData({ loading: false, error: '缺少商品ID' });
      return;
    }

    this.setData({ loading: true, error: '' });
    getProductDetail(this.data.id)
      .then((product) => {
        const normalized = product ? normalizeProduct(product) : {};
        this.setData({
          product: normalized,
          favorited: !!normalized.favorited
        });
        this.recordView();
        return this.loadComments();
      })
      .catch((err) => {
        console.error('加载商品详情失败', err);
        this.setData({ error: err.message || '商品不存在' });
        wx.showToast({ title: err.message || '商品不存在', icon: 'none' });
      })
      .finally(() => {
        this.setData({ loading: false });
      });
  },

  recordView() {
    if (!this.data.id) return;
    var visitorKey = wx.getStorageSync('visitorKey');
    if (!visitorKey) {
      visitorKey = 'visitor-' + Date.now() + '-' + Math.random().toString(16).slice(2);
      wx.setStorageSync('visitorKey', visitorKey);
    }
    recordProductView(this.data.id, visitorKey)
      .then((result) => {
        this.setData({
          product: {
            ...this.data.product,
            viewCount: result.viewCount
          }
        });
      })
      .catch((err) => {
        console.warn('记录商品浏览失败', err);
      });
  },

  onSwiperChange(event) {
    this.setData({ currentSwiperIndex: event.detail.current });
  },

  previewImage(event) {
    wx.previewImage({
      current: event.currentTarget.dataset.current,
      urls: this.data.product.images || []
    });
  },

  goToDetail(event) {
    const id = event.currentTarget.dataset.id;
    if (!id || Number(id) === Number(this.data.id)) return;
    wx.redirectTo({ url: '/pages/product-detail/index?id=' + id });
  },

  loadComments() {
    if (!this.data.id) return Promise.resolve();

    this.setData({ commentLoading: true });
    return listProductComments(this.data.id)
      .then((comments) => {
        this.setData({
          comments: (comments || []).map((item) => normalizeComment(item))
        });
      })
      .catch((err) => {
        console.error('加载商品评论失败', err);
        wx.showToast({ title: '评论加载失败', icon: 'none' });
      })
      .finally(() => {
        this.setData({ commentLoading: false });
      });
  },

  toggleProductLike() {
    if (!requireLogin({ action: 'like', redirectUrl: \`/pages/product-detail/index?id=\${this.data.id}\`, onSuccess: () => this.toggleProductLike() })) return;

    toggleProductLike(this.data.id)
      .then((result) => {
        this.setData({
          product: {
            ...this.data.product,
            liked: result.liked,
            likeCount: result.likeCount
          }
        });
      })
      .catch((err) => {
        console.error('商品点赞失败', err);
        wx.showToast({ title: err.message || '操作失败', icon: 'none' });
      });
  },

  toggleFavorite() {
    if (!requireLogin({ action: 'favorite', redirectUrl: \`/pages/product-detail/index?id=\${this.data.id}\`, onSuccess: () => this.toggleFavorite() })) return;

    toggleProductFavorite(this.data.id)
      .then((result) => {
        this.setData({
          favorited: result.favorited,
          product: {
            ...this.data.product,
            favorited: result.favorited,
            favoriteCount: result.favoriteCount
          }
        });
        wx.showToast({ title: result.favorited ? '已收藏' : '已取消收藏', icon: 'success' });
      })
      .catch((err) => {
        wx.showToast({ title: err.message || '收藏失败', icon: 'none' });
      });
  },

  contactSeller() {
    if (!requireLogin({ action: 'contact_seller', redirectUrl: \`/pages/product-detail/index?id=\${this.data.id}\`, onSuccess: () => this.contactSeller() })) return;
    const sellerId = this.data.product.sellerId || (this.data.product.seller && this.data.product.seller.id);
    if (!sellerId) return wx.showToast({ title: '卖家信息暂不可用', icon: 'none' });
    wx.navigateTo({
      url: '/pages/chat/index?targetUserId=' + sellerId + '&peerName=' + encodeURIComponent(this.data.product.sellerName || '卖家同学') + '&productId=' + this.data.id + '&productTitle=' + encodeURIComponent(this.data.product.title || '二手商品')
    });
  },

  toggleDescription() {
    this.setData({ descriptionExpanded: !this.data.descriptionExpanded });
  },

  goSellerProfile() {
    if (this.data.product.sellerId) {
      wx.navigateTo({ url: '/pages/profile/index?userId=' + this.data.product.sellerId });
      return;
    }
    wx.switchTab({ url: '/pages/profile/index' });
  },

  buyNow() {
    if (!requireLogin({ action: 'buy', redirectUrl: \`/pages/product-detail/index?id=\${this.data.id}\`, onSuccess: () => this.buyNow() })) return;
    wx.showModal({
      title: '确认想要',
      content: '将生成一条轻量交易记录，后续可在“我的交易”中查看。',
      confirmText: '确认想要',
      success: (res) => {
        if (!res.confirm) return;
        createOrder({
          productId: Number(this.data.id),
          note: '小程序详情页发起购买'
        })
          .then(() => {
            wx.showToast({ title: '已创建订单', icon: 'success' });
          })
          .catch((err) => {
            wx.showToast({ title: err.message || '创建订单失败', icon: 'none' });
          });
      }
    });
  },

  onCommentInput(event) {
    this.setData({ commentText: event.detail.value });
  },

  setReplyTarget(event) {
    const id = Number(event.currentTarget.dataset.id);
    const parentId = Number(event.currentTarget.dataset.parentId || id);
    const authorName = event.currentTarget.dataset.authorName || '同学';
    if (!id) return;
    this.setData({
      replyTarget: { id, parentId, authorName },
      showInputBar: true,
      inputFocused: true
    });
  },

  clearReplyTarget() {
    this.setData({ replyTarget: null });
  },

  focusInput() {
    this.setData({ showInputBar: true, inputFocused: true });
  },

  blurInput() {
    this.setData({ inputFocused: false });
    if (!this.data.commentText.trim()) {
      this.setData({ showInputBar: false });
    }
  },

  submitComment() {
    if (!requireLogin({ action: 'comment', redirectUrl: \`/pages/product-detail/index?id=\${this.data.id}\`, onSuccess: () => this.submitComment() })) return;

    const content = this.data.commentText.trim();
    if (!content) {
      wx.showToast({ title: '请输入评论内容', icon: 'none' });
      return;
    }

    const replyTarget = this.data.replyTarget;
    this.setData({ submittingComment: true });
    createProductComment(this.data.id, {
      content,
      ...(replyTarget ? { parentId: replyTarget.parentId, replyToId: replyTarget.id } : {})
    })
      .then((comment) => {
        this.setData({
          comments: appendComment(this.data.comments, comment, replyTarget),
          commentText: '',
          replyTarget: null,
          product: {
            ...this.data.product,
            commentCount: (this.data.product.commentCount || 0) + 1
          }
        });
        wx.showToast({ title: '评论成功', icon: 'success' });
      })
      .catch((err) => {
        console.error('发布商品评论失败', err);
        wx.showToast({ title: err.message || '评论失败', icon: 'none' });
      })
      .finally(() => {
        this.setData({ submittingComment: false });
      });
  },

  toggleCommentLike(event) {
    if (!requireLogin({ action: 'comment_like', redirectUrl: \`/pages/product-detail/index?id=\${this.data.id}\`, onSuccess: () => this.toggleCommentLike(event) })) return;

    const id = event.currentTarget.dataset.id;
    if (!id) return;

    toggleProductCommentLike(id)
      .then((result) => {
        this.setData({
          comments: this.data.comments.map((item) => patchCommentLike(item, result))
        });
      })
      .catch((err) => {
        console.error('商品评论点赞失败', err);
        wx.showToast({ title: err.message || '操作失败', icon: 'none' });
      });
  },

  retryLoad() {
    this.loadDetail();
  },

  getConditionLabel(key) {
    return getConditionLabel(key);
  }
}));
`,"/pages/wall-detail/index.js":`const { toggleFollowUser, getUserProfile } = require('../../services/user.service');
const { getToken, getAuthState } = require('../../utils/api');
const { requireLogin } = require('../../services/auth.service');
const { normalizeComment, patchCommentLike, appendComment } = require('../../adapters/comment.adapter');
const { normalizeWallPost, getWallTypeLabel } = require('../../adapters/wall.adapter');
const {
  createWallComment,
  getWallPostDetail,
  listWallComments,
  toggleWallPostFavorite,
  toggleWallCommentLike,
  toggleWallPostLike
} = require('../../services/wall.service');

const { withTheme } = require('../../utils/theme');

Page(withTheme({
  data: {
    id: '',
    post: {},
    comments: [],
    commentText: '',
    replyTarget: null,
    loading: true,
    error: '',
    commentLoading: false,
    submittingComment: false,
    showInputBar: true,
    inputFocused: false,
    following: false,
    relatedTopics: [],
    statusBarHeight: 0
  },

  onLoad(options) {
    const sysInfo = wx.getSystemInfoSync();
    this.setData({
      id: options.id || '',
      statusBarHeight: sysInfo.statusBarHeight || 20
    });
    this.loadDetail();
  },

  goBack() {
    const pages = getCurrentPages();
    if (pages.length > 1) {
      wx.navigateBack();
      return;
    }
    wx.switchTab({ url: '/pages/wall/index' });
  },

  loadDetail() {
    if (!this.data.id) {
      this.setData({ loading: false, error: '缺少帖子ID' });
      return;
    }

    this.setData({ loading: true, error: '' });
    getWallPostDetail(this.data.id)
      .then((post) => {
        const normalizedPost = post ? normalizeWallPost(post) : {};
        const images = normalizedPost.images || [];
        this.setData({
          post: normalizedPost,
          isOwn: Number(normalizedPost.authorId) === Number((getAuthState().userInfo || {}).id),
          relatedTopics: [
            {
              id: 'campus-today',
              title: '# 记录一下今天的校园',
              meta: '记录校园日常',
              image: images[0] || 'assets/design-reference/wall/scene1.png'
            },
            {
              id: 'sunset',
              title: '# 校园最美晚霞',
              meta: '分享身边的风景',
              image: images[1] || 'assets/design-reference/wall/scene6.png'
            }
          ]
        });
        if (getToken() && normalizedPost.authorId) getUserProfile(normalizedPost.authorId).then(profile => this.setData({ following: !!profile.followed })).catch(() => {});
        return this.loadComments();
      })
      .catch((err) => {
        console.error('加载动态详情失败', err);
        this.setData({ error: err.message || '内容不存在' });
        wx.showToast({ title: err.message || '内容不存在', icon: 'none' });
      })
      .finally(() => {
        this.setData({ loading: false });
      });
  },

  previewImage(event) {
    wx.previewImage({
      current: event.currentTarget.dataset.current,
      urls: this.data.post.images || []
    });
  },

  loadComments() {
    if (!this.data.id) return Promise.resolve();

    this.setData({ commentLoading: true });
    return listWallComments(this.data.id)
      .then((comments) => {
        this.setData({
          comments: (comments || []).map((item) => normalizeComment(item))
        });
      })
      .catch((err) => {
        console.error('加载评论失败', err);
        wx.showToast({ title: '评论加载失败', icon: 'none' });
      })
      .finally(() => {
        this.setData({ commentLoading: false });
      });
  },

  togglePostLike() {
    if (!requireLogin({ action: 'like', redirectUrl: \`/pages/wall-detail/index?id=\${this.data.id}\`, onSuccess: () => this.togglePostLike() })) return;

    toggleWallPostLike(this.data.id)
      .then((result) => {
        this.setData({
          post: {
            ...this.data.post,
            liked: result.liked,
            likeCount: result.likeCount
          }
        });
      })
      .catch((err) => {
        console.error('动态点赞失败', err);
        wx.showToast({ title: err.message || '操作失败', icon: 'none' });
      });
  },

  toggleFavorite() {
    if (!requireLogin({ action: 'favorite', redirectUrl: \`/pages/wall-detail/index?id=\${this.data.id}\`, onSuccess: () => this.toggleFavorite() })) return;

    toggleWallPostFavorite(this.data.id)
      .then((result) => {
        this.setData({
          post: {
            ...this.data.post,
            favorited: result.favorited,
            favoriteCount: result.favoriteCount
          }
        });
        wx.showToast({ title: result.favorited ? '已收藏' : '已取消收藏', icon: 'success' });
      })
      .catch((err) => {
        wx.showToast({ title: err.message || '收藏失败', icon: 'none' });
      });
  },

  focusInput() {
    this.setData({ showInputBar: true, inputFocused: true });
  },

  blurInput() {
    this.setData({ inputFocused: false });
  },

  onCommentInput(event) {
    this.setData({ commentText: event.detail.value });
  },

  setReplyTarget(event) {
    const id = Number(event.currentTarget.dataset.id);
    const parentId = Number(event.currentTarget.dataset.parentId || id);
    const authorName = event.currentTarget.dataset.authorName || '同学';
    if (!id) return;
    this.setData({
      replyTarget: { id, parentId, authorName },
      showInputBar: true,
      inputFocused: true
    });
  },

  clearReplyTarget() {
    this.setData({ replyTarget: null });
  },

  toggleFollow() {
    if (!requireLogin('/pages/wall-detail/index?id=' + this.data.id)) return;
    const authorId = this.data.post.authorId || (this.data.post.author && this.data.post.author.id);
    if (!authorId || this._followingBusy) return;
    this._followingBusy = true;
    toggleFollowUser(authorId).then(result => {
      this.setData({ following: !!result.followed });
      wx.showToast({ title: result.followed ? '已关注' : '已取消关注', icon: 'success' });
    }).catch(err => wx.showToast({ title: err.message || '操作失败', icon: 'none' })).finally(() => { this._followingBusy = false; });
  },

  onShareAppMessage() {
    return { title: (this.data.post.content || '校园圈里的新鲜事').slice(0, 40), path: '/pages/wall-detail/index?id=' + this.data.id, imageUrl: (this.data.post.images || [])[0] };
  },

  sharePost() {
    wx.showShareMenu({ menus: ['shareAppMessage'] });
    wx.showToast({ title: '点击右上角菜单，分享给同学', icon: 'none' });
  },

  submitComment() {
    if (!requireLogin({ action: 'comment', redirectUrl: \`/pages/wall-detail/index?id=\${this.data.id}\`, onSuccess: () => this.submitComment() })) return;

    const content = this.data.commentText.trim();
    if (!content) {
      wx.showToast({ title: '请输入评论内容', icon: 'none' });
      return;
    }

    const replyTarget = this.data.replyTarget;
    this.setData({ submittingComment: true });
    createWallComment(this.data.id, {
      content,
      ...(replyTarget ? { parentId: replyTarget.parentId, replyToId: replyTarget.id } : {})
    })
      .then((comment) => {
        this.setData({
          comments: appendComment(this.data.comments, comment, replyTarget),
          commentText: '',
          replyTarget: null,
          showInputBar: false,
          post: {
            ...this.data.post,
            commentCount: (this.data.post.commentCount || 0) + 1
          }
        });
        wx.showToast({ title: '评论成功', icon: 'success' });
      })
      .catch((err) => {
        console.error('发布评论失败', err);
        wx.showToast({ title: err.message || '评论失败', icon: 'none' });
      })
      .finally(() => {
        this.setData({ submittingComment: false });
      });
  },

  toggleCommentLike(event) {
    if (!requireLogin({ action: 'comment_like', redirectUrl: \`/pages/wall-detail/index?id=\${this.data.id}\`, onSuccess: () => this.toggleCommentLike(event) })) return;

    const id = event.currentTarget.dataset.id;
    if (!id) return;

    toggleWallCommentLike(id)
      .then((result) => {
        this.setData({
          comments: this.data.comments.map((item) => patchCommentLike(item, result))
        });
      })
      .catch((err) => {
        console.error('评论点赞失败', err);
        wx.showToast({ title: err.message || '操作失败', icon: 'none' });
      });
  },

  retryLoad() {
    this.loadDetail();
  },

  getTypeLabel(type) {
    return getWallTypeLabel(type);
  }
}));
`,"/pages/chat/index.js":`const { getAuthState } = require('../../utils/api');
const { blockUser, listConversationMessages, reportUser, sendConversationMessage, sendMessage } = require('../../services/messageService');
const { withTheme } = require('../../utils/theme');

Page(withTheme({
  data: {
    conversationId: '', targetUserId: '', peerName: '同学', productId: '', productTitle: '',
    currentUserId: 0, messages: [], inputText: '', loading: false, sending: false, error: '', scrollIntoView: ''
  },

  onLoad(options) {
    const auth = getAuthState();
    this.setData({
      conversationId: options.conversationId || '',
      targetUserId: options.targetUserId || '',
      peerName: decodeURIComponent(options.peerName || '同学'),
      productId: options.productId || '',
      productTitle: decodeURIComponent(options.productTitle || ''),
      currentUserId: Number(auth.userInfo && auth.userInfo.id || 0)
    });
    if (options.conversationId) this.loadMessages();
  },

  loadMessages() {
    if (!this.data.conversationId) return;
    this.setData({ loading: true, error: '' });
    listConversationMessages(this.data.conversationId, { page: 1, pageSize: 50 })
      .then((data) => {
        const items = (data && data.items) || [];
        this.setData({ messages: items, scrollIntoView: items.length ? 'message-' + items[items.length - 1].id : '' });
      })
      .catch((error) => this.setData({ error: error.message || '消息加载失败' }))
      .finally(() => this.setData({ loading: false }));
  },

  onInput(event) { this.setData({ inputText: event.detail.value }); },

  send() {
    const content = this.data.inputText.trim();
    if (!content || this.data.sending) return;
    this.setData({ sending: true });
    const task = this.data.conversationId
      ? sendConversationMessage(this.data.conversationId, content)
      : sendMessage({ targetUserId: Number(this.data.targetUserId), content, targetType: this.data.productId ? 'product' : 'message', targetId: this.data.productId ? Number(this.data.productId) : undefined });
    task.then((message) => {
      const messages = this.data.messages.concat([message]);
      this.setData({ conversationId: String(message.conversationId), messages, inputText: '', scrollIntoView: 'message-' + message.id });
      wx.showToast({ title: '消息已提交审核', icon: 'none' });
    }).catch((error) => wx.showToast({ title: error.message || '发送失败', icon: 'none' }))
      .finally(() => this.setData({ sending: false }));
  },

  goBack() { wx.navigateBack({ fail: () => wx.navigateTo({ url: '/pages/messages/index' }) }); },

  openActions() {
    wx.showActionSheet({ itemList: ['举报该用户', '拉黑该用户'], success: (result) => {
      if (result.tapIndex === 0) return this.reportPeer();
      if (result.tapIndex === 1) return this.blockPeer();
    } });
  },

  reportPeer() {
    reportUser(Number(this.data.targetUserId), this.data.productTitle ? '商品沟通：' + this.data.productTitle : '站内私信举报')
      .then(() => wx.showToast({ title: '举报已提交', icon: 'success' }))
      .catch((error) => wx.showToast({ title: error.message || '举报失败', icon: 'none' }));
  },

  blockPeer() {
    wx.showModal({ title: '确认拉黑', content: '拉黑后双方都不能继续发送私信。', success: (result) => {
      if (!result.confirm) return;
      blockUser(Number(this.data.targetUserId)).then(() => {
        wx.showToast({ title: '已拉黑', icon: 'success' });
        setTimeout(() => wx.navigateBack(), 500);
      }).catch((error) => wx.showToast({ title: error.message || '操作失败', icon: 'none' }));
    } });
  }
}));
`,"/pages/privacy-policy/index.js":`const { withTheme } = require('../../utils/theme');
const legal = require('../../config/legal');
Page(withTheme({ data: { legal } }));
`,"/pages/drafts/index.js":`const { requireLogin } = require('../../services/auth.service');
const { deleteDraft, listDrafts } = require('../../services/draft.service');

function formatTime(value) {
  if (!value) return '';
  var date = new Date(value);
  if (isNaN(date.getTime())) return '';
  var month = date.getMonth() + 1;
  var day = date.getDate();
  var hour = String(date.getHours()).padStart(2, '0');
  var minute = String(date.getMinutes()).padStart(2, '0');
  return month + '-' + day + ' ' + hour + ':' + minute;
}

function normalizeDraft(item) {
  var safe = item || {};
  var payload = safe.payload || {};
  return {
    id: safe.id,
    type: safe.type || 'wall',
    typeText: safe.type === 'product' ? '二手商品' : '校园墙',
    title: safe.title || (safe.type === 'product' ? '闲置草稿' : '校园墙草稿'),
    summary: payload.content || payload.description || payload.title || '还没有填写正文',
    updatedAtText: formatTime(safe.updatedAt || safe.createdAt)
  };
}

const { withTheme } = require('../../utils/theme');

Page(withTheme({
  data: {
    type: '',
    drafts: [],
    loading: true,
    error: ''
  },

  onLoad(options) {
    if (!requireLogin('/pages/drafts/index')) return;
    this.setData({ type: (options && options.type) || '' });
  },

  onShow() {
    if (!requireLogin('/pages/drafts/index')) return;
    this.loadDrafts();
  },

  loadDrafts() {
    this.setData({ loading: true, error: '' });
    listDrafts(this.data.type)
      .then((items) => {
        this.setData({ drafts: (items || []).map(normalizeDraft) });
      })
      .catch((err) => {
        this.setData({ error: err.message || '草稿加载失败' });
      })
      .finally(() => {
        this.setData({ loading: false });
      });
  },

  openDraft(event) {
    var id = event.currentTarget.dataset.id;
    if (!id) return;
    wx.navigateTo({ url: '/pages/publish/index?draftId=' + id });
  },

  removeDraft(event) {
    var id = event.currentTarget.dataset.id;
    if (!id) return;
    var self = this;
    wx.showModal({
      title: '删除草稿',
      content: '确定删除这条草稿吗？',
      success(res) {
        if (!res.confirm) return;
        deleteDraft(id)
          .then(function () {
            wx.showToast({ title: '已删除', icon: 'success' });
            self.loadDrafts();
          })
          .catch(function (err) {
            wx.showToast({ title: err.message || '删除失败', icon: 'none' });
          });
      }
    });
  },

  goPublish() {
    wx.switchTab({ url: '/pages/publish/index' });
  }
}));
`,"/pages/admin/index.js":`const { getAuthState } = require('../../services/auth.service');
const { listWallReviews } = require('../../services/wall.service');

const { withTheme } = require('../../utils/theme');

Page(withTheme({
  data: {
    pendingCount: 0,
    loading: false,
    error: '',
    statusBarHeight: 0
  },

  onLoad() {
    const sysInfo = wx.getSystemInfoSync();
    this.setData({ statusBarHeight: sysInfo.statusBarHeight || 20 });
  },

  onShow() {
    const auth = getAuthState();
    if (!auth.isLoggedIn) {
      wx.navigateTo({ url: \`/pages/login/index?redirect=\${encodeURIComponent('/pages/admin/index')}\` });
      return;
    }

    if (!auth.isAdmin) {
      wx.showToast({ title: '无管理员权限', icon: 'none' });
      setTimeout(() => wx.navigateBack(), 600);
      return;
    }

    this.refreshOverview();
  },

  goBack() {
    const pages = getCurrentPages();
    if (pages.length > 1) {
      wx.navigateBack();
      return;
    }
    wx.switchTab({ url: '/pages/profile/index' });
  },

  refreshOverview() {
    if (this.data.loading) return;

    this.setData({ loading: true, error: '' });
    listWallReviews({ status: 'PENDING', page: 1, pageSize: 1 })
      .then((data) => {
        this.setData({ pendingCount: (data && data.total) || 0 });
      })
      .catch((err) => {
        console.error('加载管理员概览失败', err);
        this.setData({ error: err.message || '加载失败' });
        wx.showToast({ title: err.message || '加载失败', icon: 'none' });
      })
      .finally(() => {
        this.setData({ loading: false });
      });
  },

  goReview() {
    wx.navigateTo({ url: '/pages/wall-review/index' });
  },

  retryLoad() {
    this.refreshOverview();
  }
}));
`,"/pages/merchant-list/index.js":`const { listMerchants } = require('../../services/merchant.service');
const { withTheme } = require('../../utils/theme');
Page(withTheme({
  data: { items: [], loading: true, error: '' },
  onLoad() { this.loadData(); },
  onShow() {
    if (this.data.items.length) this.loadData({ silent: true });
    clearInterval(this._merchantSyncTimer);
    this._merchantSyncTimer = setInterval(() => this.loadData({ silent: true }), 30000);
  },
  onHide() { clearInterval(this._merchantSyncTimer); },
  onUnload() { clearInterval(this._merchantSyncTimer); },
  onPullDownRefresh() { this.loadData().finally(() => wx.stopPullDownRefresh()); },
  loadData(options = {}) {
    const silent = !!options.silent;
    if (!silent) this.setData({ loading: true, error: '' });
    return listMerchants({ pageSize: 30 }).then((data) => {
      const items = data.items || [];
      const signature = JSON.stringify(items.map((item) => [item.id, item.status, item.updatedAt, item.logoUrl, item.imageUrls]));
      if (silent && signature === this._merchantSignature) return;
      this._merchantSignature = signature;
      this.setData({ items });
    }).catch((error) => {
      if (!silent) this.setData({ error: error.message || '商家加载失败' });
    }).finally(() => {
      if (!silent) this.setData({ loading: false });
    });
  },
  goApply() { wx.navigateTo({ url: '/pages/merchant-apply/index' }); }
}));
`,"/pages/account-security/index.js":`const { getAuthState, getMe, logout, requireLogin } = require('../../services/auth.service');
const { request } = require('../../utils/api');
const { withTheme } = require('../../utils/theme');
Page(withTheme({
  data: { phoneMasked: '', status: 'normal', loading: true },
  onShow() { if (!requireLogin('/pages/account-security/index')) return; getMe().then((user) => this.setData({ phoneMasked: user.phoneMasked || '', status: user.status || 'normal', loading: false })).catch(() => this.setData({ loading: false })); },
  goChangePassword() { wx.navigateTo({ url: '/pages/change-password/index' }); },
  goAgreement() { wx.navigateTo({ url: '/pages/user-agreement/index' }); },
  goPrivacy() { wx.navigateTo({ url: '/pages/privacy-policy/index' }); },
  doLogout() { logout().finally(() => wx.reLaunch({ url: '/pages/login/index' })); },
  cancelAccount() { wx.showModal({ title: '申请注销账号', content: '注销后将无法登录，现有登录凭证立即失效。是否继续？', confirmColor: '#E5484D', success: (result) => { if (!result.confirm) return; request({ url: '/api/users/cancel-account', method: 'POST', loadingText: '正在注销' }).then(() => { logout(); wx.reLaunch({ url: '/pages/home/index' }); }).catch((err) => wx.showToast({ title: err.message || '注销失败', icon: 'none' })); } }); }
}));
`,"/pages/wall-publish/index.js":`const { requireLogin } = require('../../services/auth.service');
const { createWallPost } = require('../../services/wall.service');
const { uploadAssets } = require('../../services/upload.service');

const { withTheme } = require('../../utils/theme');

Page(withTheme({
  data: {
    type: 'notice',
    typeIndex: 0,
    typeLabel: '校园动态',
    typeOptions: [
      { key: 'notice', name: '校园动态', icon: '📢', color: '#7b61ff' },
      { key: 'confession', name: '表白墙', icon: '💕', color: '#ff7ec7' },
      { key: 'help', name: '求助', icon: '🙋', color: '#ffb347' },
      { key: 'lost_found', name: '失物招领', icon: '🔍', color: '#6ee7b7' }
    ],
    content: '',
    contentLength: 0,
    maxLength: 1000,
    images: [],
    maxImageCount: 3,
    submitting: false,
    showSuccess: false
  },

  onLoad(options) {
    requireLogin('/pages/wall-publish/index');
    if (options && options.type) {
      this.setTypeByKey(options.type);
    }
  },

  goBack() {
    const pages = getCurrentPages();
    if (pages.length > 1) {
      wx.navigateBack();
      return;
    }
    wx.switchTab({ url: '/pages/wall/index' });
  },

  selectType(event) {
    this.setTypeByKey(event.currentTarget.dataset.type);
  },

  onTypeChange(event) {
    const index = Number(event.detail.value || 0);
    const selected = this.data.typeOptions[index] || this.data.typeOptions[0];
    this.setData({
      typeIndex: index,
      type: selected.key,
      typeLabel: selected.name
    });
  },

  setTypeByKey(type) {
    const index = this.data.typeOptions.findIndex((item) => item.key === type);
    const safeIndex = index >= 0 ? index : 0;
    const selected = this.data.typeOptions[safeIndex];
    this.setData({
      typeIndex: safeIndex,
      type: selected.key,
      typeLabel: selected.name
    });
  },

  onContentInput(event) {
    const val = event.detail.value;
    this.setData({
      content: val,
      contentLength: val.length
    });
  },

  chooseImages() {
    const remain = this.data.maxImageCount - this.data.images.length;
    if (remain <= 0) return;

    wx.chooseMedia({
      count: remain,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      sizeType: ['compressed'],
      success: (res) => {
        this.setData({ images: this.data.images.concat(res.tempFiles || []) });
      }
    });
  },

  previewImage(event) {
    wx.previewImage({
      current: event.currentTarget.dataset.url,
      urls: this.data.images.map((item) => item.tempFilePath)
    });
  },

  deleteImage(event) {
    const index = event.currentTarget.dataset.index;
    const nextImages = this.data.images.slice();
    nextImages.splice(index, 1);
    this.setData({ images: nextImages });
  },

  submitPost() {
    if (!requireLogin('/pages/wall-publish/index')) return;
    if (this.data.submitting) return;

    const content = this.data.content.trim();
    if (!content) {
      wx.showToast({ title: '请填写动态内容', icon: 'none' });
      return;
    }

    this.setData({ submitting: true });
    uploadAssets(this.data.images)
      .then((assets) => createWallPost({
        type: this.data.type,
        content,
        assetIds: assets.map((item) => item.id)
      }))
      .then(() => {
        this.setData({ showSuccess: true });
        setTimeout(() => {
          this.setData({ showSuccess: false });
          wx.navigateBack();
        }, 1600);
      })
      .catch((err) => {
        console.error('发布校园墙动态失败', err);
        wx.showToast({ title: err.message || '发布失败', icon: 'none' });
      })
      .finally(() => {
        this.setData({ submitting: false });
      });
  }
}));
`,"/pages/my-submissions/index.js":`const { getMySubmissions } = require('../../services/user.service');
const { updateWallPost } = require('../../services/wall.service');
const { updateProduct } = require('../../services/product.service');
const { updateActivity } = require('../../services/activity.service');
const { updateMerchant } = require('../../services/merchant.service');
const { formatTime } = require('../../adapters/_helpers');

const TYPE_COLORS = {
  post: '#7FA98A',
  product: '#E0A15C',
  activity: '#8E82C8',
  merchant: '#C98F6E'
};
const TYPE_LABELS = { post: '校园墙', product: '二手商品', activity: '校园活动', merchant: '商家入驻' };

const { withTheme } = require('../../utils/theme');

Page(withTheme({
  data: {
    loading: true,
    submissions: []
  },

  onShow() {
    this.loadSubmissions();
    clearInterval(this._statusSyncTimer);
    this._statusSyncTimer = setInterval(() => this.loadSubmissions({ silent: true }), 30000);
  },

  onHide() { clearInterval(this._statusSyncTimer); },
  onUnload() { clearInterval(this._statusSyncTimer); },

  onPullDownRefresh() {
    this.loadSubmissions({ silent: true }).finally(() => wx.stopPullDownRefresh());
  },

  loadSubmissions(options = {}) {
    if (!options.silent) this.setData({ loading: true });
    return getMySubmissions({ page: 1, pageSize: 50 })
      .then((res) => {
        var items = (res.data.items || []).map((item) => ({
          ...item,
          content: item.summary || '',
          typeLabel: TYPE_LABELS[item.contentType] || '投稿',
          timeText: formatTime(item.createdAt),
          typeColor: TYPE_COLORS[item.contentType] || '#7FA98A'
        }));
        var signature = JSON.stringify(items.map((item) => [item.contentType, item.id, item.status, item.reviewedAt, item.rejectReason, item.imageUrls]));
        if (options.silent && signature === this._submissionSignature) return;
        this._submissionSignature = signature;
        this.setData({ submissions: items, loading: false });
      })
      .catch((err) => {
        if (options.silent) return;
        console.error('加载投稿失败', err);
        this.setData({ loading: false });
        wx.showToast({ title: '加载失败', icon: 'none' });
      });
  },

  goPublish() {
    wx.navigateTo({ url: '/pages/publish/index?type=wall' });
  },

  resubmit(event) {
    const item = this.data.submissions.find((entry) => entry.id === Number(event.currentTarget.dataset.id) && entry.contentType === event.currentTarget.dataset.type);
    if (!item) return;
    wx.showModal({
      title: \`修改\${item.typeLabel}\`,
      content: item.content || '',
      editable: true,
      placeholderText: '补充或修改内容后重新提交审核',
      confirmText: '重新提交',
      success: (result) => {
        if (!result.confirm) return;
        const value = String(result.content || '').trim();
        if (value.length < 5) return wx.showToast({ title: '内容至少 5 个字', icon: 'none' });
        const tasks = {
          post: () => updateWallPost(item.id, { content: value }),
          product: () => updateProduct(item.id, { description: value }),
          activity: () => updateActivity(item.id, { description: value }),
          merchant: () => updateMerchant(item.id, { description: value })
        };
        wx.showLoading({ title: '重新提交中' });
        tasks[item.contentType]().then(() => {
          wx.showToast({ title: '已重新提交', icon: 'success' });
          this.loadSubmissions();
        }).catch((error) => wx.showToast({ title: error.message || '提交失败', icon: 'none' })).finally(() => wx.hideLoading());
      }
    });
  }
}));
`,"/pages/search/index.js":`const { searchAll } = require('../../services/search.service');
const { requireLogin } = require('../../services/auth.service');
const { normalizeWallPost } = require('../../adapters/wall.adapter');
const { normalizeProduct } = require('../../adapters/product.adapter');
const { toggleWallPostFavorite, toggleWallPostLike } = require('../../services/wall.service');
const { toggleProductFavorite } = require('../../services/product.service');

const { withTheme } = require('../../utils/theme');

Page(withTheme({
  data: {
    keyword: '',
    type: 'all',
    results: [],
    wallResults: [],
    productResults: [],
    loading: false,
    searched: false,
    error: '',
    history: [],
    hotTopics: ['键盘', '八卦', '失物招领', '二手教材', '表白墙', '社团招新'],
    statusBarHeight: 0
  },

  onLoad(options) {
    const sysInfo = wx.getSystemInfoSync();
    const keyword = decodeURIComponent(options.keyword || '');
    const type = ['all', 'product', 'wall'].includes(options.type) ? options.type : this.data.type;
    this.setData({
      type,
      statusBarHeight: sysInfo.statusBarHeight || 20,
      history: wx.getStorageSync('searchHistory') || []
    });
    if (keyword) {
      this.setData({ keyword });
      this.doSearch();
    }
  },

  goBack() {
    const pages = getCurrentPages();
    if (pages.length > 1) {
      wx.navigateBack();
      return;
    }
    wx.switchTab({ url: '/pages/home/index' });
  },

  onKeywordInput(event) {
    this.setData({ keyword: event.detail.value });
  },

  clearKeyword() {
    this._searchRequestId = (this._searchRequestId || 0) + 1;
    this.setData({ keyword: '', loading: false, searched: false, results: [], wallResults: [], productResults: [] });
  },

  submitSearch() {
    this.doSearch();
  },

  tapTopic(event) {
    const keyword = event.currentTarget.dataset.keyword;
    this.setData({ keyword, type: 'all' });
    this.doSearch();
  },

  tapHistory(event) {
    const keyword = event.currentTarget.dataset.keyword;
    this.setData({ keyword });
    this.doSearch();
  },

  clearHistory() {
    wx.removeStorageSync('searchHistory');
    this.setData({ history: [] });
  },

  switchType(event) {
    const type = event.currentTarget.dataset.type;
    this.setData({ type });
    if (this.data.keyword.trim()) this.doSearch();
  },

  doSearch() {
    const requestId = this._searchRequestId = (this._searchRequestId || 0) + 1;
    const keyword = this.data.keyword.trim().replace(/^#/, '');
    if (!keyword) {
      this.setData({ searched: false, results: [], wallResults: [], productResults: [] });
      wx.showToast({ title: '请输入搜索关键词', icon: 'none' });
      return;
    }

    const history = [keyword]
      .concat((this.data.history || []).filter((item) => item !== keyword))
      .slice(0, 8);
    wx.setStorageSync('searchHistory', history);
    this.setData({ loading: true, searched: true, error: '', history });

    searchAll({
      keyword,
      type: this.data.type,
      page: 1,
      pageSize: 30
    })
      .then((data) => {
        if (requestId !== this._searchRequestId) return;
        const items = (data && data.items) || [];
        const wallItems = items
          .filter((i) => i.sourceType === 'wall')
          .map((i) => normalizeWallPost({ ...i, id: i.rawId }));
        const productItems = items
          .filter((i) => i.sourceType === 'product')
          .map((i) => normalizeProduct({ ...i, id: i.rawId }));

        this.setData({
          results: items,
          wallResults: wallItems,
          productResults: productItems
        });
      })
      .catch((err) => {
        if (requestId !== this._searchRequestId) return;
        console.error('综合搜索失败', err);
        this.setData({ error: err.message || '搜索失败', results: [], wallResults: [], productResults: [] });
        wx.showToast({ title: err.message || '搜索失败', icon: 'none' });
      })
      .finally(() => {
        if (requestId === this._searchRequestId) this.setData({ loading: false });
      });
  },

  openResult(event) {
    const { id, type } = event.currentTarget.dataset;
    if (type === 'wall') {
      wx.navigateTo({ url: \`/pages/wall-detail/index?id=\${id}\` });
      return;
    }
    wx.navigateTo({ url: \`/pages/product-detail/index?id=\${id}\` });
  },

  openWallDetail(event) {
    const id = event.currentTarget.dataset.id;
    wx.navigateTo({ url: \`/pages/wall-detail/index?id=\${id}\` });
  },

  openProductDetail(event) {
    const id = event.currentTarget.dataset.id;
    wx.navigateTo({ url: \`/pages/product-detail/index?id=\${id}\` });
  },

  onLikeWall(event) {
    if (!requireLogin('/pages/search/index')) return;
    const post = event.detail || {};
    const id = post.id || post.rawId;
    if (!id) return;
    toggleWallPostLike(id)
      .then((result) => {
        this.patchWallResult(id, {
          liked: result.liked,
          isLiked: result.liked,
          likeCount: result.likeCount
        });
      })
      .catch((err) => wx.showToast({ title: err.message || '点赞失败', icon: 'none' }));
  },

  onFavoriteWall(event) {
    if (!requireLogin('/pages/search/index')) return;
    const post = event.detail || {};
    const id = post.id || post.rawId;
    if (!id) return;
    toggleWallPostFavorite(id)
      .then((result) => {
        this.patchWallResult(id, {
          favorited: result.favorited,
          isFavorited: result.favorited,
          favoriteCount: result.favoriteCount
        });
        wx.showToast({ title: result.favorited ? '已收藏' : '已取消收藏', icon: 'success' });
      })
      .catch((err) => wx.showToast({ title: err.message || '收藏失败', icon: 'none' }));
  },

  onFavoriteProduct(event) {
    if (!requireLogin('/pages/search/index')) return;
    const product = event.detail || {};
    const id = product.id || product.rawId;
    if (!id) return;
    toggleProductFavorite(id)
      .then((result) => {
        const productResults = this.data.productResults.map((item) => {
          if (Number(item.id) !== Number(result.productId)) return item;
          return {
            ...item,
            favorited: result.favorited,
            isFavorited: result.favorited,
            favoriteCount: result.favoriteCount
          };
        });
        this.setData({ productResults });
        wx.showToast({ title: result.favorited ? '已收藏' : '已取消收藏', icon: 'success' });
      })
      .catch((err) => wx.showToast({ title: err.message || '收藏失败', icon: 'none' }));
  },

  patchWallResult(id, patch) {
    const wallResults = this.data.wallResults.map((item) => {
      if (Number(item.id) !== Number(id)) return item;
      return { ...item, ...patch };
    });
    this.setData({ wallResults });
  }
}));
`,"/pages/activity-detail/index.js":`const { getActivity, registerActivity, cancelActivity, toggleActivityFavorite } = require('../../services/activity.service');
const { withTheme } = require('../../utils/theme');

Page(withTheme({
  data: {
    id: 0,
    item: null,
    loading: true,
    error: '',
    registering: false,
    favoriting: false
  },

  onLoad(options) {
    this.setData({ id: Number(options.id || 0) });
    this.loadData();
  },

  loadData() {
    this.setData({ loading: true, error: '' });
    return getActivity(this.data.id)
      .then((item) => this.setData({ item: { ...item, categoryLabel: ({ culture: '文体', practice: '实践', academic: '学术', charity: '公益', club: '社团', sport: '运动', other: '其他' })[item.category] || '校园活动' } }))
      .catch((error) => this.setData({ error: error.message || '加载失败' }))
      .finally(() => this.setData({ loading: false }));
  },

  toggleRegister() {
    if (this.data.registering || !this.data.item) return;
    this.setData({ registering: true });
    const fn = this.data.item.registered ? cancelActivity : registerActivity;
    fn(this.data.id)
      .then(() => this.loadData())
      .catch((error) => wx.showToast({ title: error.message || '操作失败', icon: 'none' }))
      .finally(() => this.setData({ registering: false }));
  },

  toggleFavorite() {
    if (this.data.favoriting || !this.data.item) return;
    this.setData({ favoriting: true });
    toggleActivityFavorite(this.data.id)
      .then(() => this.loadData())
      .catch((error) => wx.showToast({ title: error.message || '操作失败', icon: 'none' }))
      .finally(() => this.setData({ favoriting: false }));
  }
}));
`,"/pages/register/index.js":`const { register, sendCode } = require('../../services/auth.service');
const { withTheme } = require('../../utils/theme');

Page(withTheme({
  data: { phone: '', code: '', password: '', confirmPassword: '', showPassword: false, acceptedUserAgreement: false, acceptedPrivacyPolicy: false, sending: false, submitting: false, countdown: 0, redirect: '' },
  onLoad(options) { this.setData({ redirect: decodeURIComponent(options.redirect || '') }); },
  onUnload() { if (this.timer) clearInterval(this.timer); },
  onInput(event) { this.setData({ [event.currentTarget.dataset.field]: event.detail.value }); },
  togglePassword() { this.setData({ showPassword: !this.data.showPassword }); },
  toggleCheck(event) { const field = event.currentTarget.dataset.field; this.setData({ [field]: !this.data[field] }); },
  goAgreement() { wx.navigateTo({ url: '/pages/user-agreement/index' }); },
  goPrivacy() { wx.navigateTo({ url: '/pages/privacy-policy/index' }); },
  goLogin() { wx.navigateBack({ fail: () => wx.redirectTo({ url: '/pages/login/index' }) }); },
  startCountdown(seconds) {
    this.setData({ countdown: seconds });
    this.timer = setInterval(() => {
      const next = this.data.countdown - 1;
      this.setData({ countdown: Math.max(0, next) });
      if (next <= 0) { clearInterval(this.timer); this.timer = null; }
    }, 1000);
  },
  requestCode() {
    if (this.data.sending || this.data.countdown) return;
    if (!/^1[3-9]\\d{9}$/.test(this.data.phone)) return wx.showToast({ title: '请输入正确的手机号', icon: 'none' });
    this.setData({ sending: true });
    sendCode({ phone: this.data.phone, purpose: 'register' })
      .then((data) => { this.startCountdown(data.retryAfter || 60); if (data.testMode) wx.showModal({ title: '开发测试验证码', content: data.testCode, showCancel: false }); else wx.showToast({ title: '验证码已发送', icon: 'success' }); })
      .catch((err) => wx.showToast({ title: err.message || '发送失败', icon: 'none' }))
      .finally(() => this.setData({ sending: false }));
  },
  submit() {
    if (this.data.submitting) return;
    const data = { phone: this.data.phone, code: this.data.code, password: this.data.password, confirmPassword: this.data.confirmPassword, acceptedUserAgreement: this.data.acceptedUserAgreement, acceptedPrivacyPolicy: this.data.acceptedPrivacyPolicy };
    if (!data.acceptedUserAgreement || !data.acceptedPrivacyPolicy) return wx.showToast({ title: '请勾选用户协议和隐私政策', icon: 'none' });
    this.setData({ submitting: true });
    register(data)
      .then(() => { wx.showToast({ title: '注册成功', icon: 'success' }); const app = getApp(); const pending = app.globalData.pendingLoginAction; app.globalData.pendingLoginAction = null; wx.navigateBack({ delta: 2, complete: () => { if (typeof pending === 'function') setTimeout(pending, 120); } }); })
      .catch((err) => wx.showToast({ title: err.message || '注册失败', icon: 'none' }))
      .finally(() => this.setData({ submitting: false }));
  }
}));
`,"/pages/publish/index.js":`const { requireLogin } = require('../../services/auth.service');
const { listModules } = require('../../services/module.service');
const { createProduct } = require('../../services/product.service');
const { createWallPost } = require('../../services/wall.service');
const { uploadAssets } = require('../../services/upload.service');
const { getDraftDetail, saveDraft } = require('../../services/draft.service');

const { withTheme } = require('../../utils/theme');

Page(withTheme({
  data: {
    pageReady: false,
    statusBarHeight: 20,

    // Type switcher
    publishMode: 'center', // 'center' or 'form'
    publishType: 'wall', // 'wall' or 'product'

    // Wall fields
    wallType: 'notice',
    wallTypeOptions: [
      { key: 'notice', name: '校园墙', icon: '墙' },
      { key: 'confession', name: '表白', icon: '心' },
      { key: 'help', name: '求助', icon: '帮' },
      { key: 'carpool', name: '拼车', icon: '车' },
      { key: 'food', name: '美食', icon: '食' },
      { key: 'study', name: '学习', icon: '学' },
      { key: 'snapshot', name: '随手拍', icon: '拍' },
      { key: 'lost_found', name: '失物招领', icon: '寻' },
      { key: 'activity', name: '活动', icon: '活' }
    ],
    wallContent: '',
    wallImages: [],
    wallLocation: '',
    wallTopics: '',
    wallAnonymous: false,
    wallVisibility: 'public',
    visibilityOptions: [
      { key: 'public', name: '公开可见' },
      { key: 'school', name: '仅本校可见' }
    ],

    // Product fields
    productTitle: '',
    productDesc: '',
    productImages: [],
    productCategory: '',
    productCondition: 'good',
    productPrice: '',
    productOriginalPrice: '',
    productLocation: '',
    productCampus: '',
    productContact: '',
    productTradeMethod: 'offline',
    productTags: [],
    categories: [],
    conditionOptions: [
      { key: 'new', name: '全新' },
      { key: 'like_new', name: '几乎全新' },
      { key: 'good', name: '9成新' },
      { key: 'fair', name: '8成新' },
      { key: 'old', name: '有使用痕迹' }
    ],
    tradeMethodOptions: [
      { key: 'offline', name: '自提' },
      { key: 'delivery', name: '邮寄' },
      { key: 'pickup', name: '自提+邮寄' }
    ],
    productTagOptions: [
      { key: 'free_shipping', name: '包邮', selected: false },
      { key: 'bargain', name: '可小刀', selected: false },
      { key: 'inspect', name: '支持验货', selected: false },
      { key: 'face_trade', name: '当面交易', selected: false }
    ],

    // Common
    maxImageCount: 3,
    submitting: false,
    showSuccess: false,
    successTitle: '发布成功！',
    successDesc: '你的内容已经提交啦'
  },

  onLoad: function (options) {
    try {
      var sysInfo = wx.getSystemInfoSync();
      this.setData({ statusBarHeight: sysInfo.statusBarHeight || 20 });
    } catch (e) {
      // fallback
    }

    // Pre-select type from query
    if (options && (options.type === 'product' || options.type === 'wall')) {
      this.setData({
        publishType: options.type,
        publishMode: 'form'
      });
    }
    if (options && options.wallType) {
      this.setData({ wallType: options.wallType });
    }
    if (options && options.draftId) {
      this.loadDraft(options.draftId);
    }

    this.loadCategories();

    var self = this;
    setTimeout(function () {
      self.setData({ pageReady: true });
    }, 60);
  },

  loadDraft: function (draftId) {
    var self = this;
    getDraftDetail(draftId)
      .then(function (draft) {
        var payload = draft.payload || {};
        if (draft.type === 'product') {
          self.setData({
            publishMode: 'form',
            publishType: 'product',
            productTitle: payload.title || '',
            productDesc: payload.description || '',
            productCategory: payload.categoryKey || self.data.productCategory,
            productCondition: payload.conditionKey || 'good',
            productPrice: payload.price || '',
            productOriginalPrice: payload.originalPrice || '',
            productTradeMethod: payload.tradeMethod || 'offline',
            productLocation: payload.location || '',
            productCampus: payload.campus || '',
            productContact: payload.contactWechat || '',
            productTags: payload.tags || [],
            productTagOptions: self.data.productTagOptions.map(function (item) {
              return Object.assign({}, item, { selected: (payload.tags || []).indexOf(item.key) >= 0 });
            })
          });
          return;
        }
        self.setData({
          publishMode: 'form',
          publishType: 'wall',
          wallType: payload.wallType || 'notice',
          wallContent: payload.content || '',
          wallLocation: payload.location || '',
          wallTopics: payload.topic || '',
          wallAnonymous: !!payload.anonymous,
          wallVisibility: payload.visibility || 'public'
        });
      })
      .catch(function (err) {
        wx.showToast({ title: err.message || '草稿加载失败', icon: 'none' });
      });
  },

  /* ---------- Load Categories ---------- */

  loadCategories: function () {
    var self = this;
    listModules('market_category')
      .then(function (modules) {
        var categories = (modules || []).filter(function (item) {
          return item.key !== 'all';
        });
        self.setData({
          categories: categories,
          productCategory: self.data.productCategory || (categories.length ? categories[0].key : '')
        });
      })
      .catch(function (err) {
        console.error('加载商品分类失败', err);
      });
  },

  /* ---------- Type Switcher ---------- */

  switchPublishType: function (event) {
    var type = event.currentTarget.dataset.type || 'wall';
    if (type === this.data.publishType) return;
    this.setData({ publishType: type });
  },

  openPublishForm: function (event) {
    var type = event.currentTarget.dataset.type || 'wall';
    if (!requireLogin('/pages/publish/index')) return;
    if (type === 'activity') {
      wx.navigateTo({ url: '/pages/activities/index?publish=1' });
      return;
    }
    var wallType = event.currentTarget.dataset.wallType || this.data.wallType;
    this.setData({
      publishMode: 'form',
      publishType: type,
      wallType: wallType
    });
  },

  backToCenter: function () {
    this.setData({ publishMode: 'center' });
  },

  /* ---------- Wall Form Inputs ---------- */

  selectWallType: function (event) {
    this.setData({ wallType: event.currentTarget.dataset.key || 'notice' });
  },

  onWallContentInput: function (event) {
    this.setData({ wallContent: event.detail.value });
  },

  onWallLocationInput: function (event) {
    this.setData({ wallLocation: event.detail.value });
  },

  onWallTopicInput: function (event) {
    this.setData({ wallTopics: event.detail.value });
  },

  toggleAnonymous: function () {
    this.setData({ wallAnonymous: !this.data.wallAnonymous });
  },

  selectVisibility: function (event) {
    this.setData({ wallVisibility: event.currentTarget.dataset.key || 'public' });
  },

  /* ---------- Product Form Inputs ---------- */

  onProductTitleInput: function (event) {
    this.setData({ productTitle: event.detail.value });
  },

  onProductDescInput: function (event) {
    this.setData({ productDesc: event.detail.value });
  },

  selectCategory: function (event) {
    this.setData({ productCategory: event.currentTarget.dataset.key || '' });
  },

  openCategorySheet: function () {
    var self = this;
    var categories = this.data.categories || [];
    if (!categories.length) {
      wx.showToast({ title: '分类加载中', icon: 'none' });
      return;
    }
    wx.showActionSheet({
      itemList: categories.map(function (item) { return item.name; }),
      success: function (res) {
        var picked = categories[res.tapIndex];
        if (picked) self.setData({ productCategory: picked.key });
      }
    });
  },

  selectCondition: function (event) {
    this.setData({ productCondition: event.currentTarget.dataset.key || 'good' });
  },

  openConditionSheet: function () {
    var self = this;
    var options = this.data.conditionOptions || [];
    wx.showActionSheet({
      itemList: options.map(function (item) { return item.name; }),
      success: function (res) {
        var picked = options[res.tapIndex];
        if (picked) self.setData({ productCondition: picked.key });
      }
    });
  },

  onProductPriceInput: function (event) {
    this.setData({ productPrice: event.detail.value });
  },

  onProductOriginalPriceInput: function (event) {
    this.setData({ productOriginalPrice: event.detail.value });
  },

  onProductLocationInput: function (event) {
    this.setData({ productLocation: event.detail.value });
  },

  onProductCampusInput: function (event) {
    this.setData({ productCampus: event.detail.value });
  },

  onProductContactInput: function (event) {
    this.setData({ productContact: event.detail.value });
  },

  selectTradeMethod: function (event) {
    this.setData({ productTradeMethod: event.currentTarget.dataset.key || 'offline' });
  },

  openTradeMethodSheet: function () {
    var self = this;
    var options = this.data.tradeMethodOptions || [];
    wx.showActionSheet({
      itemList: options.map(function (item) { return item.name; }),
      success: function (res) {
        var picked = options[res.tapIndex];
        if (picked) self.setData({ productTradeMethod: picked.key });
      }
    });
  },

  toggleProductTag: function (event) {
    var key = event.currentTarget.dataset.key;
    if (!key) return;
    var tags = this.data.productTags.slice();
    var index = tags.indexOf(key);
    var options = this.data.productTagOptions.map(function (item) {
      if (item.key !== key) return item;
      return { ...item, selected: index < 0 };
    });
    if (index >= 0) {
      tags.splice(index, 1);
    } else {
      tags.push(key);
    }
    this.setData({ productTags: tags, productTagOptions: options });
  },

  /* ---------- Image Handling (Wall) ---------- */

  chooseWallImages: function () {
    var self = this;
    var remain = this.data.maxImageCount - this.data.wallImages.length;
    if (remain <= 0) return;

    wx.chooseMedia({
      count: remain,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      sizeType: ['compressed'],
      success: function (res) {
        self.setData({
          wallImages: self.data.wallImages.concat(res.tempFiles || [])
        });
      }
    });
  },

  previewWallImage: function (event) {
    wx.previewImage({
      current: event.detail.url || event.currentTarget.dataset.url,
      urls: this.data.wallImages.map(function (item) { return item.tempFilePath; })
    });
  },

  removeWallImage: function (event) {
    var idx = Number(event.detail && event.detail.index !== undefined ? event.detail.index : event.currentTarget.dataset.index);
    var next = this.data.wallImages.slice();
    next.splice(idx, 1);
    this.setData({ wallImages: next });
  },

  /* ---------- Image Handling (Product) ---------- */

  chooseProductImages: function () {
    var self = this;
    var remain = this.data.maxImageCount - this.data.productImages.length;
    if (remain <= 0) return;

    wx.chooseMedia({
      count: remain,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      sizeType: ['compressed'],
      success: function (res) {
        self.setData({
          productImages: self.data.productImages.concat(res.tempFiles || [])
        });
      }
    });
  },

  previewProductImage: function (event) {
    wx.previewImage({
      current: event.detail.url || event.currentTarget.dataset.url,
      urls: this.data.productImages.map(function (item) { return item.tempFilePath; })
    });
  },

  removeProductImage: function (event) {
    var idx = Number(event.detail && event.detail.index !== undefined ? event.detail.index : event.currentTarget.dataset.index);
    var next = this.data.productImages.slice();
    next.splice(idx, 1);
    this.setData({ productImages: next });
  },

  /* ---------- Validation ---------- */

  validateWallForm: function () {
    var content = this.data.wallContent.trim();
    if (!content) return '请填写校园墙内容';
    if (content.length < 2) return '内容至少 2 个字符';
    return '';
  },

  validateProductForm: function () {
    var title = this.data.productTitle.trim();
    var desc = this.data.productDesc.trim();
    var priceNum = Number(this.data.productPrice);

    if (title.length < 2) return '商品标题至少 2 个字符';
    if (!this.data.productPrice || isNaN(priceNum) || priceNum <= 0) return '请输入有效价格';
    if (desc.length < 5) return '商品详情至少 5 个字符';
    if (priceNum > 999999.99 || !/^\\d+(\\.\\d{1,2})?$/.test(this.data.productPrice)) return '价格最多保留两位小数';
    if (!this.data.productCategory) return '请选择商品分类';
    if (!this.data.productImages.length) return '请至少上传一张商品图片';
    return '';
  },

  /* ---------- Submit ---------- */

  submitPublish: function () {
    if (this.data.submitting) return;
    if (this.data.publishType === 'wall') {
      this.submitWallPost();
    } else {
      this.submitProduct();
    }
  },

  submitWallPost: function () {
    if (!requireLogin('/pages/publish/index')) return;
    if (this.data.submitting) return;

    var error = this.validateWallForm();
    if (error) {
      wx.showToast({ title: error, icon: 'none' });
      return;
    }

    var self = this;
    this.setData({ submitting: true });

    uploadAssets(this.data.wallImages)
      .then(function (assets) {
        return createWallPost({
          type: self.data.wallType,
          title: self.data.wallTopics ? self.data.wallTopics.trim() : '',
          content: self.data.wallContent.trim(),
          location: self.data.wallLocation,
          topic: self.data.wallTopics,
          isAnonymous: self.data.wallAnonymous,
          visibility: self.data.wallVisibility,
          assetIds: assets.map(function (item) { return item.id; })
        });
      })
      .then(function () {
        self.clearForm();
        self.setData({
          showSuccess: true,
          successTitle: '已提交审核！',
          successDesc: '管理员通过后会展示到校园墙'
        });
      })
      .catch(function (err) {
        console.error('发布校园墙失败', err);
        wx.showToast({ title: err.message || '发布失败', icon: 'none' });
      })
      .finally(function () {
        self.setData({ submitting: false });
      });
  },

  submitProduct: function () {
    if (!requireLogin('/pages/publish/index')) return;
    if (this.data.submitting) return;

    var error = this.validateProductForm();
    if (error) {
      wx.showToast({ title: error, icon: 'none' });
      return;
    }

    var self = this;
    this.setData({ submitting: true });

    uploadAssets(this.data.productImages)
      .then(function (assets) {
        return createProduct({
          title: self.data.productTitle.trim(),
          price: Number(self.data.productPrice),
          originalPrice: self.data.productOriginalPrice ? Number(self.data.productOriginalPrice) : undefined,
          description: self.data.productDesc.trim(),
          categoryKey: self.data.productCategory,
          conditionKey: self.data.productCondition,
          tradeMethod: self.data.productTradeMethod,
          location: self.data.productLocation,
          campus: self.data.productCampus,
          tags: self.data.productTags,
          contactWechat: self.data.productContact,
          assetIds: assets.map(function (item) { return item.id; })
        });
      })
      .then(function () {
        self.clearForm();
        self.setData({
          showSuccess: true,
          successTitle: '已提交审核！',
          successDesc: '管理员通过后会展示到二手市场'
        });
      })
      .catch(function (err) {
        console.error('发布商品失败', err);
        wx.showToast({ title: err.message || '发布失败', icon: 'none' });
      })
      .finally(function () {
        self.setData({ submitting: false });
      });
  },

  /* ---------- Form Reset ---------- */

  clearForm: function () {
    this.setData({
      wallContent: '',
      wallImages: [],
      wallLocation: '',
      wallTopics: '',
      wallAnonymous: false,
      wallVisibility: 'public',
      productTitle: '',
      productDesc: '',
      productImages: [],
      productPrice: '',
      productOriginalPrice: '',
      productLocation: '',
      productCampus: '',
      productContact: '',
      productTradeMethod: 'offline',
      productTags: [],
      productTagOptions: this.data.productTagOptions.map(function (item) {
        return { ...item, selected: false };
      })
    });
  },

  saveCurrentDraft: function () {
    if (!requireLogin('/pages/publish/index')) return;
    var type = this.data.publishType;
    var payload = type === 'wall'
      ? {
          wallType: this.data.wallType,
          content: this.data.wallContent,
          location: this.data.wallLocation,
          topic: this.data.wallTopics,
          anonymous: this.data.wallAnonymous,
          visibility: this.data.wallVisibility
        }
      : {
          title: this.data.productTitle,
          description: this.data.productDesc,
          categoryKey: this.data.productCategory,
          conditionKey: this.data.productCondition,
          price: this.data.productPrice,
          originalPrice: this.data.productOriginalPrice,
          tradeMethod: this.data.productTradeMethod,
          location: this.data.productLocation,
          campus: this.data.productCampus,
          tags: this.data.productTags,
          contactWechat: this.data.productContact
        };

    saveDraft({
      type: type,
      title: type === 'wall' ? (this.data.wallTopics || '校园墙草稿') : (this.data.productTitle || '闲置草稿'),
      payload: payload
    })
      .then(function () {
        wx.showToast({ title: '已存草稿', icon: 'success' });
      })
      .catch(function (err) {
        wx.showToast({ title: err.message || '保存失败', icon: 'none' });
      });
  },

  goDrafts: function () {
    if (!requireLogin('/pages/publish/index')) return;
    wx.navigateTo({
      url: '/pages/drafts/index?type=' + this.data.publishType
    });
  },

  /* ---------- Success Modal ---------- */

  onSuccessAction1: function () {
    this.setData({ showSuccess: false });
    if (this.data.publishType === 'wall') {
      wx.switchTab({ url: '/pages/wall/index' });
    } else {
      wx.switchTab({ url: '/pages/market/index' });
    }
  },

  onSuccessAction2: function () {
    this.setData({ showSuccess: false });
  },

  onSuccessClose: function () {
    this.setData({ showSuccess: false });
  },

  /* ---------- Navigation ---------- */

  goBack: function () {
    if (this.data.publishMode === 'form') {
      this.backToCenter();
      return;
    }
    wx.navigateBack();
  }
}));
`,"/pages/profile/index.js":`const { getAuthState, getMe, clearAuth, logout: logoutAccount } = require('../../services/auth.service');
const { normalizeProfileUser } = require('../../adapters/userAdapter');
const { getUserStats, getMyFollows } = require('../../services/user.service');
const { getMyDashboard } = require('../../services/userDashboard.service');
const { normalizeDashboard } = require('../../adapters/dashboard.adapter');
const { withTheme } = require('../../utils/theme');

const ACTIONS = [
  { key: 'publish', name: '我的发布', desc: '帖子与商品', image: 'assets/daylight/goose.png' },
  { key: 'submissions', name: '审核进度', desc: '查看处理状态', image: 'assets/daylight/goose.png', badgeKey: 'pendingReviewCount' },
  { key: 'favorites', name: '我的收藏', desc: '收藏的内容', image: 'assets/daylight/goose.png' },
  { key: 'products', name: '我的交易', desc: '商品与订单', image: 'assets/daylight/goose.png' },
  { key: 'messages', name: '我的消息', desc: '消息与通知', image: 'assets/daylight/goose.png', badgeKey: 'unreadMessageCount' },
  { key: 'history', name: '浏览记录', desc: '看过的内容', image: 'assets/daylight/goose.png' },
  { key: 'drafts', name: '草稿箱', desc: '未发布内容', image: 'assets/daylight/goose.png', badgeKey: 'draftCount' },
  { key: 'security', name: '账号安全', desc: '安全与设置', image: 'assets/daylight/goose.png' }
];

function actionItems(stats) {
  return ACTIONS.map((item) => ({ ...item, badge: item.badgeKey ? Number(stats[item.badgeKey] || 0) : 0 }));
}

Page(withTheme({
  data: {
    pageReady: false,
    loading: false,
    loadError: '',
    isLoggedIn: false,
    user: normalizeProfileUser({}, { isLoggedIn: false }),
    stats: normalizeDashboard({}, {}).stats,
    actionItems: actionItems({}),
    services: [
      { key: 'activities', name: '活动报名', desc: '发现校园活动', image: 'assets/daylight/goose.png' },
      { key: 'merchant', name: '商家入驻', desc: '申请加入校园市场', image: 'assets/daylight/goose.png' }
    ]
  },

  onShow() {
    this.setData({ pageReady: true });
    this.syncAuth();
    clearInterval(this._dashboardSyncTimer);
    this._dashboardSyncTimer = setInterval(() => this.refreshDashboardSilently(), 30000);
  },

  onHide() { clearInterval(this._dashboardSyncTimer); },
  onUnload() { clearInterval(this._dashboardSyncTimer); },

  refreshDashboardSilently() {
    if (!this.data.isLoggedIn) return;
    getMyDashboard().then((dashboardRes) => {
      const dashboard = normalizeDashboard(dashboardRes, getAuthState());
      const signature = JSON.stringify([dashboard.stats, dashboard.user]);
      if (signature === this._dashboardSignature) return;
      this._dashboardSignature = signature;
      this.setData({ stats: dashboard.stats, actionItems: actionItems(dashboard.stats) });
    }).catch(() => {});
  },

  syncAuth() {
    const auth = getAuthState();
    this.setData({ isLoggedIn: auth.isLoggedIn, loadError: '' });
    if (!auth.isLoggedIn) {
      const stats = normalizeDashboard({}, auth).stats;
      this.setData({ user: normalizeProfileUser({}, auth), stats, actionItems: actionItems(stats), loading: false });
      return;
    }

    this.setData({ loading: true });
    Promise.all([getMe(), getMyDashboard()])
      .then(([me, dashboardRes]) => {
        const dashboard = normalizeDashboard(dashboardRes, auth);
        this._dashboardSignature = JSON.stringify([dashboard.stats, dashboard.user]);
        this.setData({ user: { ...normalizeProfileUser(me, auth), ...dashboard.user }, stats: dashboard.stats, actionItems: actionItems(dashboard.stats), isLoggedIn: true });
      })
      .catch((error) => {
        console.error('加载个人中心失败', error);
        return getUserStats().then((result) => {
          const raw = result && result.data ? result.data : (result || {});
          const stats = { ...this.data.stats, postCount: raw.postCount || 0, productCount: raw.productCount || 0, likeCount: raw.receivedLikeCount || raw.likeCount || 0, followCount: raw.followCount || 0 };
          this.setData({ stats, actionItems: actionItems(stats), loadError: '部分数据暂时未能加载' });
        }).catch(() => {
          clearAuth();
          this.setData({ isLoggedIn: false, loadError: '登录状态已失效，请重新登录' });
        });
      })
      .finally(() => this.setData({ loading: false }));
  },

  goLogin() { wx.navigateTo({ url: '/pages/login/index' }); },
  goRegister() { wx.navigateTo({ url: '/pages/register/index' }); },
  retryLoad() { this.syncAuth(); },
  editProfile() { if (!this.data.isLoggedIn) return this.goLogin(); wx.navigateTo({ url: '/pages/settings/index' }); },
  goMessages() { if (!this.data.isLoggedIn) return this.goLogin(); wx.navigateTo({ url: '/pages/messages/index' }); },

  onStatTap(event) {
    if (!this.data.isLoggedIn) return this.goLogin();
    const routes = { posts: '/pages/my-posts/index', products: '/pages/my-products/index', likes: '/pages/my-likes-received/index' };
    const url = routes[event.currentTarget.dataset.key];
    if (url) wx.navigateTo({ url });
    else getMyFollows().then(list => wx.showModal({ title: '我关注的同学', content: list.length ? list.map(item => item.nickname || '校园同学').join('、') : '还没有关注同学，去校园墙发现同频的朋友吧。', showCancel: false })).catch(err => wx.showToast({ title: err.message || '关注列表加载失败', icon: 'none' }));
  },

  onActionTap(event) {
    if (!this.data.isLoggedIn) return this.goLogin();
    const key = event.currentTarget.dataset.key;
    if (key === 'publish') return wx.switchTab({ url: '/pages/publish/index' });
    const routes = {
      submissions: '/pages/my-submissions/index', favorites: '/pages/my-favorites/index', products: '/pages/my-products/index',
      messages: '/pages/messages/index', history: '/pages/my-history/index', drafts: '/pages/drafts/index', security: '/pages/account-security/index'
    };
    if (routes[key]) wx.navigateTo({ url: routes[key] });
  },

  onServiceTap(event) {
    const key = event.currentTarget.dataset.key;
    if (key === 'activities') return wx.navigateTo({ url: '/pages/activities/index' });
    if (!this.data.isLoggedIn) return this.goLogin();
    wx.navigateTo({ url: '/pages/merchant-apply/index' });
  },

  verifyStudent() { wx.navigateTo({ url: '/pages/login/index?mode=certification' }); },
  logout() {
    logoutAccount().finally(() => {
      this.setData({ isLoggedIn: false });
      wx.showToast({ title: '已退出登录', icon: 'success' });
      this.syncAuth();
    });
  }
}));
`,"/pages/merchant-apply/index.js":`const { listMyMerchants, createMerchant, updateMerchant } = require('../../services/merchant.service');
const { uploadAssets } = require('../../services/upload.service');
const { withTheme } = require('../../utils/theme');

Page(withTheme({
  data: {
    applications: [], editing: null, submitting: false, loading: true,
    category: 'food', logoFiles: [], coverFiles: [],
    categories: [{ key: 'food', name: '美食' }, { key: 'drink', name: '饮品' }, { key: 'study', name: '学习' }, { key: 'life', name: '生活' }, { key: 'entertainment', name: '娱乐' }]
  },
  onLoad() { this.loadMine(); },
  loadMine() { this.setData({ loading: true }); return listMyMerchants().then((data) => this.setData({ applications: data.items || [] })).catch(() => this.setData({ applications: [] })).finally(() => this.setData({ loading: false })); },
  selectCategory(event) { this.setData({ category: this.data.categories[event.detail.value].key }); },
  edit(event) { const item = this.data.applications.find((entry) => entry.id === Number(event.currentTarget.dataset.id)); this.setData({ editing: item || null, category: item ? item.category : 'food', logoFiles: [], coverFiles: [] }); },
  cancelEdit() { this.setData({ editing: null, logoFiles: [], coverFiles: [] }); },
  chooseLogo() { wx.chooseMedia({ count: 1, mediaType: ['image'], sourceType: ['album', 'camera'], sizeType: ['compressed'], success: (result) => this.setData({ logoFiles: (result.tempFiles || []).slice(0, 1) }) }); },
  chooseCovers() {
    const remain = 4 - this.data.coverFiles.length;
    if (remain <= 0) return;
    wx.chooseMedia({ count: remain, mediaType: ['image'], sourceType: ['album', 'camera'], sizeType: ['compressed'], success: (result) => this.setData({ coverFiles: this.data.coverFiles.concat(result.tempFiles || []).slice(0, 4) }) });
  },
  removeLogo() { this.setData({ logoFiles: [] }); },
  removeCover(event) { const files = this.data.coverFiles.slice(); files.splice(Number(event.currentTarget.dataset.index), 1); this.setData({ coverFiles: files }); },
  submit(event) {
    if (this.data.submitting) return;
    const value = event.detail.value;
    if (!value.shopName || !value.contactName || !value.phone || !value.address || !value.description) return wx.showToast({ title: '请完整填写必填项', icon: 'none' });
    this.setData({ submitting: true });
    Promise.all([uploadAssets(this.data.logoFiles), uploadAssets(this.data.coverFiles)])
      .then(([logos, covers]) => {
        const assets = logos.concat(covers);
        const payload = {
          ...value,
          category: this.data.category
        };
        if (assets.length || !this.data.editing) payload.assetIds = assets.map((item) => item.id);
        return this.data.editing ? updateMerchant(this.data.editing.id, payload) : createMerchant(payload);
      })
      .then(() => { wx.showToast({ title: '已提交审核', icon: 'success' }); this.setData({ editing: null, logoFiles: [], coverFiles: [] }); this.loadMine(); })
      .catch((error) => wx.showToast({ title: error.message || '提交失败', icon: 'none' }))
      .finally(() => this.setData({ submitting: false }));
  }
}));
`,"/pages/my-products/index.js":`const { normalizeProductList } = require('../../adapters/product.adapter');
const { listMyOrders } = require('../../services/order.service');
const { getMyProducts } = require('../../services/user.service');

function normalizeOrder(order) {
  const safe = order || {};
  const product = safe.product || {};
  const images = Array.isArray(product.images) ? product.images : [];
  return {
    id: safe.id,
    status: safe.status || 'CREATED',
    statusText: safe.status === 'COMPLETED' ? '已完成' : safe.status === 'CANCELED' ? '已取消' : safe.status === 'CONFIRMED' ? '已确认' : '进行中',
    productId: product.id || safe.productId,
    title: product.title || '二手商品',
    price: product.price || 0,
    cover: images[0] || 'assets/design-reference/products/storage.png',
    sellerName: safe.seller && safe.seller.nickname ? safe.seller.nickname : '卖家',
    buyerName: safe.buyer && safe.buyer.nickname ? safe.buyer.nickname : '买家'
  };
}

const { withTheme } = require('../../utils/theme');

Page(withTheme({
  data: {
    loading: true,
    activeTab: 'published',
    tabs: [
      { key: 'published', name: '我发布的' },
      { key: 'bought', name: '我买到的' },
      { key: 'sold', name: '我卖出的' }
    ],
    products: [],
    orders: []
  },

  onShow() {
    this.loadData();
  },

  switchTab(event) {
    const key = event.currentTarget.dataset.key || 'published';
    if (key === this.data.activeTab) return;
    this.setData({ activeTab: key });
    this.loadData();
  },

  loadData() {
    this.setData({ loading: true });
    if (this.data.activeTab === 'published') {
      getMyProducts({ page: 1, pageSize: 50 })
        .then((res) => {
          const payload = (res && res.data) || res || {};
          const items = payload.items || [];
          this.setData({ products: normalizeProductList(items), orders: [], loading: false });
        })
        .catch((err) => {
          console.error('加载我的商品失败', err);
          this.setData({ loading: false });
          wx.showToast({ title: err.message || '加载失败', icon: 'none' });
        });
      return;
    }

    listMyOrders({ role: this.data.activeTab === 'bought' ? 'buyer' : 'seller' })
      .then((orders) => {
        this.setData({
          products: [],
          orders: (orders || []).map(normalizeOrder),
          loading: false
        });
      })
      .catch((err) => {
        console.error('加载订单失败', err);
        this.setData({ loading: false });
        wx.showToast({ title: err.message || '加载失败', icon: 'none' });
      });
  },

  onProductTap(event) {
    const id = event.currentTarget.dataset.id;
    if (id) wx.navigateTo({ url: '/pages/product-detail/index?id=' + id });
  },

  goPublish() {
    wx.navigateTo({ url: '/pages/publish/index?type=product' });
  }
}));
`,"/pages/forgot-password/index.js":`const { sendCode, forgotPassword } = require('../../services/auth.service');
const { withTheme } = require('../../utils/theme');
Page(withTheme({
  data: { phone: '', code: '', password: '', confirmPassword: '', countdown: 0, sending: false, submitting: false, showPassword: false },
  onUnload() { if (this.timer) clearInterval(this.timer); },
  onInput(event) { this.setData({ [event.currentTarget.dataset.field]: event.detail.value }); },
  togglePassword() { this.setData({ showPassword: !this.data.showPassword }); },
  requestCode() { if (this.data.countdown || this.data.sending) return; if (!/^1[3-9]\\d{9}$/.test(this.data.phone)) return wx.showToast({ title: '请输入正确手机号', icon: 'none' }); this.setData({ sending: true }); sendCode({ phone: this.data.phone, purpose: 'forgot_password' }).then((data) => { this.setData({ countdown: data.retryAfter || 60 }); this.timer = setInterval(() => { const next = this.data.countdown - 1; this.setData({ countdown: Math.max(0, next) }); if (next <= 0) clearInterval(this.timer); }, 1000); if (data.testMode) wx.showModal({ title: '开发测试验证码', content: data.testCode, showCancel: false }); }).catch((err) => wx.showToast({ title: err.message || '发送失败', icon: 'none' })).finally(() => this.setData({ sending: false })); },
  submit() { if (this.data.submitting) return; this.setData({ submitting: true }); forgotPassword({ phone: this.data.phone, code: this.data.code, password: this.data.password, confirmPassword: this.data.confirmPassword }).then(() => wx.showModal({ title: '密码已重置', content: '旧登录凭证已失效，请使用新密码重新登录。', showCancel: false, success: () => wx.redirectTo({ url: '/pages/login/index' }) })).catch((err) => wx.showToast({ title: err.message || '重置失败', icon: 'none' })).finally(() => this.setData({ submitting: false })); }
}));
`,"/pages/my-favorites/index.js":`const { getMyLikes } = require('../../services/user.service');
const { formatTime } = require('../../adapters/_helpers');

const { withTheme } = require('../../utils/theme');

Page(withTheme({
  data: {
    loading: true,
    favorites: []
  },

  onShow() {
    this.loadFavorites();
  },

  loadFavorites() {
    this.setData({ loading: true });
    getMyLikes({ page: 1, pageSize: 50 })
      .then((res) => {
        var favorites = (res.data.items || []).map((item) => ({
          ...item,
          timeText: formatTime(item.createdAt),
          images: item.images || []
        }));
        this.setData({ favorites: favorites, loading: false });
      })
      .catch((err) => {
        console.error('加载收藏失败', err);
        this.setData({ loading: false });
        wx.showToast({ title: '加载失败', icon: 'none' });
      });
  },

  onItemTap(event) {
    var id = event.currentTarget.dataset.id;
    var type = event.currentTarget.dataset.type;
    var url = type === 'wall'
      ? '/pages/wall-detail/index?id=' + id
      : '/pages/product-detail/index?id=' + id;
    wx.navigateTo({ url: url });
  },

  goHome() {
    wx.switchTab({ url: '/pages/home/index' });
  }
}));
`,"/pages/activities/index.js":`const { listActivities, createActivity } = require('../../services/activity.service');
const { uploadAssets } = require('../../services/upload.service');
const { getAuthState } = require('../../utils/api');
const { withTheme } = require('../../utils/theme');

const CATEGORY_LABELS = {
  culture: '文体',
  practice: '实践',
  academic: '学术',
  charity: '公益',
  other: '其他',
  club: '社团'
};

function normalizeActivity(item) {
  const source = item || {};
  return Object.assign({}, source, {
    categoryLabel: CATEGORY_LABELS[source.category] || source.category || '校园活动',
    participantCount: source.participantCount || 0
  });
}

Page(withTheme({
  data: {
    items: [], loading: true, error: '', showPublish: false, submitting: false,
    category: 'practice', selectedCategoryName: '实践', coverFiles: [],
    categories: [{ key: 'culture', name: '文体' }, { key: 'practice', name: '实践' }, { key: 'academic', name: '学术' }, { key: 'charity', name: '公益' }, { key: 'other', name: '其他' }],
    startDate: '', startTime: '15:00'
  },
  onLoad(options) {
    const tomorrow = new Date(Date.now() + 86400000);
    this.setData({ startDate: tomorrow.toISOString().slice(0, 10) });
    this.loadData();
    if (options && options.publish === '1') setTimeout(() => this.openPublish(), 100);
  },
  onShow() {
    if (this.data.items.length) this.loadData({ silent: true });
    clearInterval(this._activitySyncTimer);
    this._activitySyncTimer = setInterval(() => this.loadData({ silent: true }), 30000);
  },
  onHide() { clearInterval(this._activitySyncTimer); },
  onUnload() { clearInterval(this._activitySyncTimer); },
  onPullDownRefresh() { this.loadData().finally(() => wx.stopPullDownRefresh()); },
  loadData(options = {}) {
    const silent = !!options.silent;
    if (!silent) this.setData({ loading: true, error: '' });
    return listActivities({ pageSize: 30 }).then((data) => {
      const items = (data.items || []).map(normalizeActivity);
      const signature = JSON.stringify(items.map((item) => [item.id, item.status, item.updatedAt, item.coverUrl, item.imageUrls]));
      if (silent && signature === this._activitySignature) return;
      this._activitySignature = signature;
      this.setData({ items });
    }).catch((error) => {
      if (!silent) this.setData({ error: error.message || '活动加载失败' });
    }).finally(() => {
      if (!silent) this.setData({ loading: false });
    });
  },
  openPublish() { if (!getAuthState().isLoggedIn) return wx.navigateTo({ url: '/pages/login/index' }); this.setData({ showPublish: true }); },
  closePublish() { this.setData({ showPublish: false }); },
  selectCategory(event) {
    const picked = this.data.categories[event.detail.value] || this.data.categories[0];
    if (!picked) return;
    this.setData({ category: picked.key, selectedCategoryName: picked.name });
  },
  onDate(event) { this.setData({ startDate: event.detail.value }); },
  onTime(event) { this.setData({ startTime: event.detail.value }); },
  openDetail(event) { wx.navigateTo({ url: \`/pages/activity-detail/index?id=\${event.currentTarget.dataset.id}\` }); },
  chooseCover() {
    wx.chooseMedia({ count: 1, mediaType: ['image'], sourceType: ['album', 'camera'], sizeType: ['compressed'], success: (result) => this.setData({ coverFiles: (result.tempFiles || []).slice(0, 1) }) });
  },
  removeCover() { this.setData({ coverFiles: [] }); },
  submit(event) {
    if (this.data.submitting) return;
    const value = event.detail.value;
    if (!value.title || !value.location || !value.description) return wx.showToast({ title: '请完整填写活动信息', icon: 'none' });
    this.setData({ submitting: true });
    uploadAssets(this.data.coverFiles)
      .then((assets) => createActivity({ title: value.title, category: this.data.category, points: Number(value.points || 0), capacity: value.capacity ? Number(value.capacity) : null, startAt: new Date(\`\${this.data.startDate}T\${this.data.startTime}:00+08:00\`).toISOString(), location: value.location, description: value.description, process: value.process || '', assetIds: assets.map((item) => item.id) }))
      .then(() => { this.setData({ showPublish: false, coverFiles: [] }); wx.showToast({ title: '已提交审核', icon: 'success' }); this.loadData(); })
      .catch((error) => wx.showToast({ title: error.message || '提交失败', icon: 'none' }))
      .finally(() => this.setData({ submitting: false }));
  }
}));
`,"/pages/market/index.js":`const { requireLogin } = require('../../services/auth.service');
const { normalizeProductList, getConditionLabel } = require('../../adapters/product.adapter');
const { listModules } = require('../../services/module.service');
const { listProducts, toggleProductFavorite } = require('../../services/product.service');

/**
 * Split a flat product array into two columns for waterfall layout.
 * Even-index items go to the left column, odd-index items to the right.
 */
function splitColumns(products) {
  var left = [];
  var right = [];
  for (var i = 0; i < products.length; i++) {
    if (i % 2 === 0) {
      left.push(products[i]);
    } else {
      right.push(products[i]);
    }
  }
  return { left: left, right: right };
}

var searchTimer = null;

const { withTheme } = require('../../utils/theme');

Page(withTheme({
  data: {
    pageReady: false,
    statusBarHeight: 20,

    // Search
    keyword: '',

    // Pagination
    page: 1,
    pageSize: 20,
    hasMore: true,
    loading: false,
    loadingMore: false,
    error: '',

    // Products & columns
    products: [],
    leftColumn: [],
    rightColumn: [],

    // Categories (loaded from API)
    categories: [
      { key: 'all', name: '全部', color: 'green' },
      { key: 'digital', name: '数码', color: 'blue' },
      { key: 'book', name: '书籍', color: 'green' },
      { key: 'life', name: '日用', color: 'orange' },
      { key: 'beauty', name: '美妆', color: 'pink' },
      { key: 'transport', name: '代步', color: 'purple' }
    ],
    activeCategory: 'all',

    // Filter tabs
    filters: [
      { key: 'latest', name: '最新' },
      { key: 'price', name: '价格' },
      { key: 'comprehensive', name: '综合' }
    ],
    activeFilter: 'latest',
    priceSort: 'price_asc',

    // Advanced filter drawer
    showFilterPanel: false,
    minPrice: '',
    maxPrice: '',
    selectedCondition: 'all',
    selectedTradeMethod: 'all',
    onlyWithImages: false,
    conditionOptions: [
      { key: 'all', name: '全部成色' },
      { key: 'new', name: '全新' },
      { key: 'like_new', name: '几乎全新' },
      { key: 'good', name: '9成新' },
      { key: 'fair', name: '8成新' },
      { key: 'old', name: '有使用痕迹' }
    ],
    tradeMethodOptions: [
      { key: 'all', name: '全部方式' },
      { key: 'offline', name: '自提' },
      { key: 'delivery', name: '邮寄' },
      { key: 'pickup', name: '自提 + 邮寄' }
    ]
  },

  onLoad: function () {
    try {
      var sysInfo = wx.getSystemInfoSync();
      this.setData({ statusBarHeight: sysInfo.statusBarHeight || 20 });
    } catch (e) {
      // fallback
    }
    setTimeout(function () {
      this.setData({ pageReady: true });
    }.bind(this), 60);
  },

  onShow: function () {
    this.loadModules();
    clearInterval(this._marketSyncTimer);
    this._marketSyncTimer = setInterval(function () { this.loadProducts({ silent: true }); }.bind(this), 30000);
    var pendingKeyword = wx.getStorageSync('pendingMarketKeyword');
    if (pendingKeyword) {
      wx.removeStorageSync('pendingMarketKeyword');
      this.setData({ keyword: pendingKeyword });
      this.refreshProducts();
      return;
    }
    // Only refresh if products are empty (first show)
    if (!this.data.products.length) {
      this.refreshProducts();
    } else {
      this.loadProducts({ silent: true });
    }
  },

  onHide: function () { clearInterval(this._marketSyncTimer); clearTimeout(searchTimer); },
  onUnload: function () { clearInterval(this._marketSyncTimer); clearTimeout(searchTimer); },

  onPullDownRefresh: function () {
    var self = this;
    this.refreshProducts();
    setTimeout(function () {
      wx.stopPullDownRefresh();
    }, 600);
  },

  onReachBottom: function () {
    this.loadMore();
  },

  /* ---------- Modules / Categories ---------- */

  loadModules: function () {
    var self = this;
    listModules('market_category')
      .then(function (modules) {
        if (modules && modules.length) {
          // Add default icons if API doesn't provide them
          var colorMap = {
            all: 'green', digital: 'blue', book: 'green',
            life: 'orange', beauty: 'pink', transport: 'purple', more: 'purple'
          };
          var preferred = ['all', 'digital', 'book', 'life', 'beauty', 'transport'];
          var moduleMap = {};
          modules.forEach(function (m) { moduleMap[m.key] = m; });
          var enriched = preferred.map(function (key) {
            var m = moduleMap[key] || {};
            return {
              key: key,
              name: m.name || ({ all: '全部', digital: '数码', book: '书籍', life: '日用', beauty: '美妆', transport: '代步' }[key]),
              color: m.color || colorMap[key] || 'green'
            };
          });
          self.setData({ categories: modules.filter(function (m) { return m.enabled !== false; }).map(function (m) { return { ...m, color: colorMap[m.key] || 'green' }; }) });
        }
      })
      .catch(function (err) {
        console.error('加载商品分类失败', err);
      });
  },

  /* ---------- Navigation ---------- */

  onKeywordInput: function (event) {
    this.setData({ keyword: event.detail.value });
    clearTimeout(searchTimer);
    searchTimer = setTimeout(function () {
      this.refreshProducts();
    }.bind(this), 320);
  },

  searchProducts: function () {
    clearTimeout(searchTimer);
    this.refreshProducts();
  },

  clearKeyword: function () {
    this.setData({ keyword: '' });
    this.refreshProducts();
  },

  goToDetail: function (event) {
    var id = event.currentTarget.dataset.id;
    if (!id) return;
    wx.navigateTo({ url: '/pages/product-detail/index?id=' + id });
  },

  goToMerchants: function () { wx.navigateTo({ url: '/pages/merchant-list/index' }); },

  goToSearch: function () {
    wx.navigateTo({ url: '/pages/search/index' });
  },

  goToPublish: function () {
    if (!requireLogin('/pages/publish/index')) return;
    wx.navigateTo({ url: '/pages/publish/index?type=product' });
  },

  goMyDeals: function () {
    if (!requireLogin('/pages/my-products/index')) return;
    wx.navigateTo({ url: '/pages/my-products/index' });
  },

  /* ---------- Category ---------- */

  onCategorySelect: function (event) {
    var detail = event.detail || {};
    var datasetItem = event.currentTarget && event.currentTarget.dataset
      ? event.currentTarget.dataset.item
      : null;
    var key = detail.key || (datasetItem && datasetItem.key) || 'all';
    if (key === 'more') {
      this.openFilterPanel();
      return;
    }
    if (key === this.data.activeCategory) return;
    this.setData({ activeCategory: key });
    this.refreshProducts();
  },

  /* ---------- Filter Tabs ---------- */

  switchFilter: function (event) {
    var key = event.currentTarget.dataset.key || 'latest';
    if (key === 'price') {
      this.setData({
        activeFilter: 'price',
        priceSort: this.data.activeFilter === 'price' && this.data.priceSort === 'price_asc' ? 'price_desc' : 'price_asc'
      });
      this.refreshProducts();
      return;
    }
    if (key === this.data.activeFilter) return;
    this.setData({ activeFilter: key });
    this.refreshProducts();
  },

  /* ---------- Advanced Filter Drawer ---------- */

  openFilterPanel: function () {
    this.setData({ showFilterPanel: true });
  },

  closeFilterPanel: function () {
    this.setData({ showFilterPanel: false });
  },

  onMinPriceInput: function (event) {
    this.setData({ minPrice: event.detail.value });
  },

  onMaxPriceInput: function (event) {
    this.setData({ maxPrice: event.detail.value });
  },

  selectCondition: function (event) {
    this.setData({ selectedCondition: event.currentTarget.dataset.key || 'all' });
  },

  selectTradeMethod: function (event) {
    this.setData({ selectedTradeMethod: event.currentTarget.dataset.key || 'all' });
  },

  toggleOnlyWithImages: function () {
    this.setData({ onlyWithImages: !this.data.onlyWithImages });
  },

  resetFilters: function () {
    this.setData({
      minPrice: '',
      maxPrice: '',
      selectedCondition: 'all',
      selectedTradeMethod: 'all',
      onlyWithImages: false
    });
    this.refreshProducts();
  },

  applyFilters: function () {
    const min = this.data.minPrice, max = this.data.maxPrice;
    if ((min !== '' && (!Number.isFinite(Number(min)) || Number(min) < 0)) || (max !== '' && (!Number.isFinite(Number(max)) || Number(max) < 0)) || (min !== '' && max !== '' && Number(min) > Number(max))) {
      return wx.showToast({ title: '请填写有效的价格区间', icon: 'none' });
    }
    this.setData({ showFilterPanel: false });
    this.refreshProducts();
  },

  /* ---------- Products CRUD ---------- */

  refreshProducts: function () {
    this.setData({
      page: 1,
      hasMore: true,
      error: ''
    });
    this.loadProducts({ replace: true });
  },

  loadProducts: function (options) {
    options = options || {};
    var self = this;
    var silent = !!options.silent;
    var replace = !!options.replace;
    if (silent && this._productInFlight) return;
    if (!silent && !replace && (this.data.loading || this.data.loadingMore || !this.data.hasMore)) return;
    const requestId = this._productRequestId = (this._productRequestId || 0) + 1;
    this._productInFlight = true;

    var isFirstPage = silent || replace || this.data.page === 1;
    var requestPage = silent || replace ? 1 : this.data.page;
    var requestPageSize = silent ? Math.min(50, Math.max(this.data.pageSize, this.data.products.length)) : this.data.pageSize;
    if (!silent) this.setData({ loading: isFirstPage, loadingMore: !isFirstPage, error: '' });

    listProducts({
      keyword: this.data.keyword,
      category: this.data.activeCategory,
      sort: this.data.activeFilter === 'nearby' ? 'nearby' : (this.data.activeFilter === 'price' ? this.data.priceSort : this.data.activeFilter),
      page: requestPage,
      pageSize: requestPageSize,
      minPrice: this.data.minPrice,
      maxPrice: this.data.maxPrice,
      condition: this.data.selectedCondition !== 'all' ? this.data.selectedCondition : '',
      tradeMethod: this.data.selectedTradeMethod !== 'all' ? this.data.selectedTradeMethod : '',
      onlyWithImages: this.data.onlyWithImages ? 'true' : ''
    })
      .then(function (result) {
        if (requestId !== self._productRequestId) return;
        var list = (result && result.items) || [];
        var normalized = normalizeProductList(list);
        var products = silent || replace ? normalized : self.data.products.concat(normalized);
        var signature = JSON.stringify(products.map(function (item) { return [item.id, item.status, item.updatedAt, item.imageUrl, item.images]; }));
        if (silent && signature === self._marketSignature) return;
        self._marketSignature = signature;
        var columns = splitColumns(products);

        var total = result && typeof result.total === 'number' ? result.total : products.length;
        self.setData({
          products: products,
          leftColumn: columns.left,
          rightColumn: columns.right,
          page: silent || replace ? Math.floor(products.length / self.data.pageSize) + 1 : self.data.page + 1,
          hasMore: products.length < total
        });
      })
      .catch(function (err) {
        if (requestId !== self._productRequestId || silent) return;
        console.error('加载二手商品失败', err);
        if (isFirstPage) {
          self.setData({ error: '加载失败，请下拉刷新重试' });
        } else {
          wx.showToast({ title: '加载更多失败', icon: 'none' });
        }
      })
      .finally(function () {
        if (requestId !== self._productRequestId) return;
        self._productInFlight = false;
        if (!silent) self.setData({ loading: false, loadingMore: false });
      });
  },

  loadMore: function () {
    this.loadProducts();
  },

  /* ---------- Favorite / Like ---------- */

  onFavorite: function (event) {
    var detail = event.detail || {};
    var id = detail.id;
    if (!id) return;
    if (!requireLogin('/pages/market/index')) return;

    var self = this;
    toggleProductFavorite(id)
      .then(function (result) {
        var products = self.data.products.map(function (item) {
          if (Number(item.id) !== Number(result.productId)) return item;
          return {
            ...item,
            favorited: result.favorited,
            isFavorited: result.favorited,
            favoriteCount: result.favoriteCount
          };
        });
        var columns = splitColumns(products);
        self.setData({
          products: products,
          leftColumn: columns.left,
          rightColumn: columns.right
        });
      })
      .catch(function (err) {
        console.error('商品收藏失败', err);
        wx.showToast({ title: err.message || '收藏失败', icon: 'none' });
      });
  },

  /* ---------- Helpers ---------- */

  getConditionLabel: function (key) {
    return getConditionLabel(key);
  }
}));
`,"/pages/my-likes-received/index.js":`const { getMyPosts, getMyProducts } = require('../../services/user.service');

const { withTheme } = require('../../utils/theme');

Page(withTheme({
  data: {
    loading: true,
    likesReceived: []
  },

  onShow() {
    this.loadLikesReceived();
  },

  loadLikesReceived() {
    this.setData({ loading: true });
    // 获取我的帖子和商品，显示获赞数
    Promise.all([
      getMyPosts({ page: 1, pageSize: 20 }),
      getMyProducts({ page: 1, pageSize: 20 })
    ]).then(([postsRes, productsRes]) => {
      var posts = (postsRes.data.items || []).map(function(item) {
        return {
          id: 'wall-' + item.id,
          rawId: item.id,
          sourceType: 'wall',
          title: item.typeLabel || '校园动态',
          description: item.content,
          images: item.images || [],
          likeCount: item.likeCount || 0,
          commentCount: item.commentCount || 0,
          createdAt: item.createdAt
        };
      });
      var products = (productsRes.data.items || []).map(function(item) {
        return {
          id: 'product-' + item.id,
          rawId: item.id,
          sourceType: 'product',
          title: item.title,
          description: item.description,
          images: item.images || [],
          price: item.price,
          likeCount: item.likeCount || 0,
          commentCount: item.commentCount || 0,
          createdAt: item.createdAt
        };
      });
      var all = posts.concat(products).sort(function(a, b) {
        return b.likeCount - a.likeCount;
      });
      this.setData({ likesReceived: all, loading: false });
    }).catch(function(err) {
      console.error('加载获赞数据失败', err);
      this.setData({ loading: false });
    }.bind(this));
  },

  onItemTap(event) {
    var id = event.currentTarget.dataset.id;
    var type = event.currentTarget.dataset.type;
    var url = type === 'wall'
      ? '/pages/wall-detail/index?id=' + id
      : '/pages/product-detail/index?id=' + id;
    wx.navigateTo({ url: url });
  },

  goPublish() {
    wx.navigateTo({ url: '/pages/publish/index?type=wall' });
  }
}));
`,"/pages/my-history/index.js":`const { getMyHistory } = require('../../services/user.service');
const { formatTime } = require('../../adapters/_helpers');

const { withTheme } = require('../../utils/theme');

Page(withTheme({
  data: {
    loading: true,
    history: []
  },

  onShow() {
    this.loadHistory();
  },

  loadHistory() {
    this.setData({ loading: true });
    getMyHistory({ page: 1, pageSize: 50 })
      .then((res) => {
        var history = (res.data.items || []).map((item) => ({
          ...item,
          timeText: formatTime(item.browsedAt),
          images: item.images || []
        }));
        this.setData({ history: history, loading: false });
      })
      .catch((err) => {
        console.error('加载浏览记录失败', err);
        this.setData({ loading: false });
        wx.showToast({ title: '加载失败', icon: 'none' });
      });
  },

  onItemTap(event) {
    var id = event.currentTarget.dataset.id;
    var type = event.currentTarget.dataset.type;
    var url = type === 'wall'
      ? '/pages/wall-detail/index?id=' + id
      : '/pages/product-detail/index?id=' + id;
    wx.navigateTo({ url: url });
  },

  goHome() {
    wx.switchTab({ url: '/pages/home/index' });
  }
}));
`,"/pages/change-password/index.js":`const { changePassword, clearAuth, requireLogin } = require('../../services/auth.service');
const { withTheme } = require('../../utils/theme');
Page(withTheme({
  data: { oldPassword: '', password: '', confirmPassword: '', showPassword: false, submitting: false },
  onLoad() { requireLogin('/pages/change-password/index'); },
  onInput(event) { this.setData({ [event.currentTarget.dataset.field]: event.detail.value }); },
  togglePassword() { this.setData({ showPassword: !this.data.showPassword }); },
  submit() { if (this.data.submitting) return; this.setData({ submitting: true }); changePassword({ oldPassword: this.data.oldPassword, password: this.data.password, confirmPassword: this.data.confirmPassword }).then(() => { clearAuth(); wx.showModal({ title: '密码修改成功', content: '为保障账号安全，请重新登录。', showCancel: false, success: () => wx.reLaunch({ url: '/pages/login/index' }) }); }).catch((err) => wx.showToast({ title: err.message || '修改失败', icon: 'none' })).finally(() => this.setData({ submitting: false })); }
}));
`,"/pages/login/index.js":`const { phoneLogin, login: wechatLogin, certifyCampus } = require('../../services/auth.service');
const { withTheme } = require('../../utils/theme');
const { uploadAsset } = require('../../utils/api');

Page(withTheme({
  data: {
    mode: 'login',
    redirect: '',
    phone: '',
    password: '',
    showPassword: false,
    acceptedUserAgreement: false,
    acceptedPrivacyPolicy: false,
    loading: false,
    certSubmitting: false,
    certForm: { realName: '', credential: '', school: '', college: '', major: '', grade: '', assetIds: [] },
    certUploading: false
  },

  onLoad(options) {
    const mode = options.mode || 'login';
    if (mode === 'register') {
      wx.redirectTo({ url: \`/pages/register/index?redirect=\${encodeURIComponent(options.redirect || '')}\` });
      return;
    }
    this.setData({ mode, redirect: decodeURIComponent(options.redirect || '') });
  },

  onInput(event) { this.setData({ [event.currentTarget.dataset.field]: event.detail.value }); },
  onCertInput(event) { this.setData({ [\`certForm.\${event.currentTarget.dataset.field}\`]: event.detail.value }); },
  togglePassword() { this.setData({ showPassword: !this.data.showPassword }); },
  toggleCheck(event) {
    const field = event.currentTarget.dataset.field;
    this.setData({ [field]: !this.data[field] });
  },
  ensureConsent() {
    if (this.data.acceptedUserAgreement && this.data.acceptedPrivacyPolicy) return true;
    wx.showToast({ title: '请先勾选用户协议和隐私政策', icon: 'none' });
    return false;
  },

  completeLogin() {
    const app = getApp();
    const pending = app.globalData.pendingLoginAction;
    app.globalData.pendingLoginAction = null;
    const pages = getCurrentPages();
    if (pages.length > 1) {
      wx.navigateBack({ complete: () => { if (typeof pending === 'function') setTimeout(pending, 120); } });
      return;
    }
    wx.switchTab({ url: '/pages/home/index' });
  },

  submitPhoneLogin() {
    if (this.data.loading) return;
    if (!this.ensureConsent()) return;
    if (!/^1[3-9]\\d{9}$/.test(this.data.phone)) return wx.showToast({ title: '请输入正确的手机号', icon: 'none' });
    if (!this.data.password) return wx.showToast({ title: '请输入密码', icon: 'none' });
    this.setData({ loading: true });
    phoneLogin({ phone: this.data.phone, password: this.data.password, acceptedUserAgreement: true, acceptedPrivacyPolicy: true })
      .then(() => { wx.showToast({ title: '登录成功', icon: 'success' }); this.completeLogin(); })
      .catch((err) => wx.showToast({ title: err.message || '登录失败', icon: 'none' }))
      .finally(() => this.setData({ loading: false }));
  },

  handleWechatLogin() {
    if (this.data.loading) return;
    if (!this.ensureConsent()) return;
    this.setData({ loading: true });
    wechatLogin({ acceptedUserAgreement: true, acceptedPrivacyPolicy: true })
      .then(() => { wx.showToast({ title: '登录成功', icon: 'success' }); this.completeLogin(); })
      .catch((err) => wx.showToast({ title: err.message || '微信登录失败', icon: 'none' }))
      .finally(() => this.setData({ loading: false }));
  },

  goRegister() { wx.navigateTo({ url: \`/pages/register/index?redirect=\${encodeURIComponent(this.data.redirect)}\` }); },
  goForgot() { wx.navigateTo({ url: '/pages/forgot-password/index' }); },
  goAgreement() { wx.navigateTo({ url: '/pages/user-agreement/index' }); },
  goPrivacy() { wx.navigateTo({ url: '/pages/privacy-policy/index' }); },
  goBack() { wx.navigateBack({ fail: () => wx.switchTab({ url: '/pages/home/index' }) }); },

  submitCertification() {
    const { realName, credential, school, college, major, grade, assetIds } = this.data.certForm;
    if (!realName.trim() || !credential.trim() || !school.trim()) return wx.showToast({ title: '请填写姓名、学号和学校', icon: 'none' });
    if (!assetIds.length) return wx.showToast({ title: '请上传校园证明材料', icon: 'none' });
    this.setData({ certSubmitting: true });
    certifyCampus({ realName: realName.trim(), studentNo: credential.trim(), school: school.trim(), college: college.trim(), major: major.trim(), grade: grade.trim(), assetIds })
      .then(() => { wx.showToast({ title: '已提交审核', icon: 'success' }); setTimeout(() => wx.switchTab({ url: '/pages/profile/index' }), 500); })
      .catch((err) => wx.showToast({ title: err.message || '认证失败', icon: 'none' }))
      .finally(() => this.setData({ certSubmitting: false }));
  },

  chooseCertificationEvidence() {
    if (this.data.certUploading) return;
    wx.chooseMedia({ count: 1, mediaType: ['image'], sourceType: ['album', 'camera'], sizeType: ['compressed'], success: (result) => {
      const file = result.tempFiles && result.tempFiles[0];
      if (!file) return;
      this.setData({ certUploading: true });
      uploadAsset(file.tempFilePath, 'certification')
        .then((asset) => this.setData({ 'certForm.assetIds': [asset.id] }))
        .catch((err) => wx.showToast({ title: err.message || '上传失败', icon: 'none' }))
        .finally(() => this.setData({ certUploading: false }));
    } });
  }
}));
`,"/pages/user-agreement/index.js":`const { withTheme } = require('../../utils/theme');
const legal = require('../../config/legal');
Page(withTheme({ data: { legal } }));
`},window.FILES={"/app.json":`{
  "pages": [
    "pages/home/index",
    "pages/wall/index",
    "pages/market/index",
    "pages/product-detail/index",
    "pages/publish/index",
    "pages/search/index",
    "pages/wall-detail/index",
    "pages/wall-publish/index",
    "pages/login/index",
    "pages/register/index",
    "pages/forgot-password/index",
    "pages/change-password/index",
    "pages/account-security/index",
    "pages/user-agreement/index",
    "pages/privacy-policy/index",
    "pages/messages/index",
    "pages/chat/index",
    "pages/profile/index",
    "pages/activities/index",
    "pages/activity-detail/index",
    "pages/admin/index",
    "pages/wall-review/index",
    "pages/merchant-list/index",
    "pages/merchant-apply/index",
    "pages/my-submissions/index",
    "pages/my-posts/index",
    "pages/my-products/index",
    "pages/my-favorites/index",
    "pages/my-history/index",
    "pages/my-likes-received/index",
    "pages/drafts/index",
    "pages/settings/index"
  ],
  "window": {
    "navigationBarTitleText": "校园综合服务平台",
    "navigationBarBackgroundColor": "#7B61FF",
    "navigationBarTextStyle": "white",
    "backgroundColor": "#F7F7FF"
  },
  "tabBar": {
    "color": "#7a8499",
    "selectedColor": "#1F7CFF",
    "backgroundColor": "#ffffff",
    "borderStyle": "black",
    "list": [
      {
        "pagePath": "pages/home/index",
        "text": "首页",
        "iconPath": "assets/ui/tabbar/home-normal.png",
        "selectedIconPath": "assets/ui/tabbar/home-selected.png"
      },
      {
        "pagePath": "pages/wall/index",
        "text": "校园墙",
        "iconPath": "assets/ui/tabbar/wall-normal.png",
        "selectedIconPath": "assets/ui/tabbar/wall-selected.png"
      },
      {
        "pagePath": "pages/publish/index",
        "text": "发布",
        "iconPath": "assets/ui/tabbar/publish-normal.png",
        "selectedIconPath": "assets/ui/tabbar/publish-selected.png"
      },
      {
        "pagePath": "pages/market/index",
        "text": "二手",
        "iconPath": "assets/ui/tabbar/market-normal.png",
        "selectedIconPath": "assets/ui/tabbar/market-selected.png"
      },
      {
        "pagePath": "pages/profile/index",
        "text": "我的",
        "iconPath": "assets/ui/tabbar/profile-normal.png",
        "selectedIconPath": "assets/ui/tabbar/profile-selected.png"
      }
    ],
    "custom": true
  },
  "usingComponents": {
    "ui-navbar": "/components/ui-navbar/index",
    "ui-search": "/components/ui-search/index",
    "ui-banner": "/components/ui-banner/index",
    "ui-category-grid": "/components/ui-category-grid/index",
    "post-card": "/components/post-card/index",
    "product-card": "/components/product-card/index",
    "floating-publish": "/components/floating-publish/index",
    "empty-state": "/components/empty-state/index",
    "success-modal": "/components/success-modal/index",
    "message-item": "/components/message-item/index",
    "profile-card": "/components/profile-card/index",
    "theme-experience": "/components/theme-experience/index"
  },
  "style": "v2",
  "sitemapLocation": "sitemap.json"
}
`,"/app.wxss":`page {
  --theme-bg: #eaf8ef;
  --theme-bg-2: #f8fbf3;
  --theme-bg-mid: #f1faef;
  --theme-bg-lower: #fbfdf9;
  --theme-surface: #ffffff;
  --theme-surface-soft: #fdfefc;
  --theme-primary: #77b995;
  --theme-primary-strong: #4f9f7b;
  --theme-soft: #e1f4e8;
  --theme-text: #20332a;
  --theme-muted: #718177;
  --theme-line: #cfe4d8;
  --theme-accent: #f2b04a;
  --theme-shadow: rgba(79, 159, 123, 0.18);
  --theme-font: "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
  --theme-display-font: "PingFang SC", "Hiragino Sans GB", sans-serif;
  min-height: 100vh;
  background: var(--theme-bg);
  color: var(--theme-text);
  font-family: var(--theme-font, -apple-system, BlinkMacSystemFont, "Helvetica Neue", Helvetica, "PingFang SC", Arial, sans-serif);
  box-sizing: border-box;
  -webkit-font-smoothing: antialiased;
}

view,
text,
input,
textarea,
image,
scroll-view,
swiper,
button {
  box-sizing: border-box;
}

image {
  display: block;
  transform: translate3d(0, 0, 0);
  transition: filter 0.9s ease, opacity 0.9s ease;
}

button {
  padding: 0;
  margin: 0;
  border: 0;
  background: transparent;
  transform: translate3d(0, 0, 0);
}

button::after {
  border: 0;
}

input,
textarea {
  outline: 0;
  border: 0;
}

.page,
.ui-page {
  min-height: 100vh;
  padding: 24rpx;
  background-color: var(--theme-bg);
  transition: background-color 0.8s ease, color 0.8s ease;
}




.ui-card,
.card,
.glass-card,
.form-card,
.settings-row,
input,
textarea,
.tag,
.chip {
  border-color: var(--theme-line);
  color: var(--theme-text);
  background-color: var(--theme-surface);
  transition: border-color .8s ease, background-color .8s ease, color .8s ease, box-shadow .8s ease;
}

.ui-primary-button,
.primary-button,
.submit-button {
  min-height: 88rpx;
  border-radius: 24rpx;
  color: #fff;
  background: linear-gradient(135deg, var(--theme-primary), var(--theme-primary-strong));
  box-shadow: 0 12rpx 28rpx var(--theme-shadow);
  font-weight: 900;
  transition: background-color .8s ease, box-shadow .8s ease, transform .18s ease;
}

.ui-primary-button:active,
.primary-button:active,
.submit-button:active { transform: scale(.98); }

.ui-primary-button[disabled],
.primary-button[disabled],
.submit-button[disabled] {
  opacity: .68;
  box-shadow: none;
  transform: none;
}








.goose-time-node {
  display: inline-flex;
  align-items: center;
  max-width: 330rpx;
  min-height: 64rpx;
  padding: 6rpx 16rpx 6rpx 7rpx;
  border: 1rpx solid rgba(255, 255, 255, 0.58);
  border-radius: 999rpx;
  color: var(--theme-text);
  background: rgba(255, 255, 255, 0.66);
  box-shadow: 0 12rpx 30rpx var(--theme-shadow);
  backdrop-filter: blur(18rpx);
  transition: color 0.9s ease, background 0.9s ease, box-shadow 0.9s ease;
}

.goose-time-avatar {
  flex: none;
  width: 50rpx;
  height: 50rpx;
  margin-right: 10rpx;
  border: 2rpx solid rgba(255, 255, 255, 0.85);
  border-radius: 50%;
}

.goose-time-copy {
  display: flex;
  min-width: 0;
  flex-direction: column;
}

.goose-time-label {
  overflow: hidden;
  color: var(--theme-text);
  font-size: 20rpx;
  font-weight: 900;
  line-height: 1.2;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.goose-time-clock {
  margin-top: 2rpx;
  color: var(--theme-muted);
  font-size: 17rpx;
  font-weight: 700;
}





































.goose-time-node--compact {
  max-width: 245rpx;
  min-height: 56rpx;
  padding-right: 12rpx;
}

.goose-time-node--compact .goose-time-avatar {
  width: 44rpx;
  height: 44rpx;
}

.ui-safe-bottom {
  padding-bottom: calc(120rpx + env(safe-area-inset-bottom));
}

/* ===== Unified account forms ===== */
.auth-page {
  min-height: 100vh;
  padding: 0 28rpx calc(44rpx + env(safe-area-inset-bottom));
  color: var(--theme-text);
  background: linear-gradient(180deg, var(--theme-bg), var(--theme-bg-mid) 50%, var(--theme-bg-lower));
}

.auth-hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 34rpx 20rpx 28rpx;
  text-align: center;
}

.auth-goose {
  width: 164rpx;
  height: 146rpx;
}

.auth-title {
  margin-top: 8rpx;
  font-size: 38rpx;
  font-weight: 900;
}

.auth-subtitle {
  margin-top: 10rpx;
  color: var(--theme-muted);
  font-size: 25rpx;
  line-height: 1.55;
}

.auth-card {
  padding: 30rpx;
  border: 1rpx solid var(--theme-line);
  border-radius: 34rpx;
  background: var(--theme-surface);
  box-shadow: 0 20rpx 54rpx var(--theme-shadow);
}

.auth-field + .auth-field {
  margin-top: 24rpx;
}

.auth-label {
  display: block;
  margin-bottom: 10rpx;
  font-size: 25rpx;
  font-weight: 800;
}

.auth-field input,
.auth-password {
  width: 100%;
  min-height: 86rpx;
  padding: 0 24rpx;
  border: 1rpx solid var(--theme-line);
  border-radius: 24rpx;
  background: var(--theme-surface-soft);
  font-size: 28rpx;
}

.auth-password {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.auth-password input {
  flex: 1;
  min-width: 0;
  padding: 0;
  border: 0;
  background: transparent;
}

.auth-password text,
.auth-between text,
.auth-legal text {
  color: var(--theme-primary-strong);
  font-weight: 700;
}

.auth-code-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 210rpx;
  gap: 14rpx;
}

.auth-code-btn {
  min-height: 86rpx;
  border: 1rpx solid var(--theme-line);
  border-radius: 24rpx;
  color: var(--theme-primary-strong);
  background: var(--theme-soft);
  font-size: 25rpx;
  font-weight: 800;
}

.auth-primary,
.auth-secondary {
  width: 100%;
  min-height: 92rpx;
  margin-top: 30rpx;
  border-radius: 999rpx;
  font-size: 29rpx;
  font-weight: 900;
}

.auth-primary {
  color: #fff;
  background: linear-gradient(135deg, var(--theme-primary), var(--theme-primary-strong));
  box-shadow: 0 16rpx 34rpx var(--theme-shadow);
}

.auth-secondary {
  margin-top: 18rpx;
  color: var(--theme-primary-strong);
  border: 1rpx solid var(--theme-line);
  background: var(--theme-surface-soft);
}

.auth-between {
  display: flex;
  justify-content: space-between;
  margin-top: 24rpx;
  font-size: 25rpx;
}

.auth-divider {
  margin: 26rpx 0 4rpx;
  color: var(--theme-muted);
  text-align: center;
  font-size: 24rpx;
}

.auth-legal,
.auth-check-row,
.auth-skip {
  margin-top: 24rpx;
  color: var(--theme-muted);
  font-size: 23rpx;
  line-height: 1.65;
}

.auth-check-row {
  display: flex;
  align-items: flex-start;
  gap: 10rpx;
}

.auth-check {
  flex: none;
  width: 32rpx;
  height: 32rpx;
  border: 2rpx solid var(--theme-line);
  border-radius: 9rpx;
  text-align: center;
  line-height: 30rpx;
}

.auth-check.checked {
  color: #fff;
  border-color: var(--theme-primary);
  background: var(--theme-primary);
}

.auth-skip {
  text-align: center;
  font-weight: 700;
}

.legal-card {
  margin-top: 24rpx;
  padding: 32rpx;
  border: 1rpx solid var(--theme-line);
  border-radius: 30rpx;
  background: var(--theme-surface);
}

.legal-card text {
  display: block;
  margin-top: 18rpx;
  color: var(--theme-muted);
  font-size: 26rpx;
  line-height: 1.8;
}

.card,
.ui-card,
.perf-card,
.glass-card {
  border: 1rpx solid rgba(255, 255, 255, 0.78);
  border-radius: 32rpx;
  background: rgba(255, 255, 255, 0.88);
  box-shadow: 0 14rpx 42rpx var(--theme-shadow);
  transform: translate3d(0, 0, 0);
  transition: opacity 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;
}

.ui-card-soft {
  border: 1rpx solid var(--theme-line);
  border-radius: 28rpx;
  background: var(--theme-surface-soft);
  box-shadow: 0 10rpx 36rpx var(--theme-shadow);
  transform: translate3d(0, 0, 0);
}

.ui-title {
  color: var(--theme-text);
  font-size: 42rpx;
  line-height: 1.2;
  font-weight: 900;
}

.ui-section-title {
  color: var(--theme-text);
  font-size: 32rpx;
  line-height: 1.25;
  font-weight: 900;
}

.ui-body {
  color: var(--theme-text);
  font-size: 28rpx;
  line-height: 1.65;
}

.muted,
.ui-muted {
  color: var(--theme-muted);
}

.ui-weak {
  color: var(--theme-muted);
}

.brand-gradient,
.ui-brand-gradient {
  background: linear-gradient(135deg, var(--theme-primary) 0%, var(--theme-primary-strong) 72%, var(--theme-accent) 140%);
}

.ui-market-gradient {
  background: linear-gradient(135deg, var(--theme-primary-strong) 0%, var(--theme-primary) 58%, var(--theme-accent) 120%);
}

.brand-chip,
.ui-chip,
.ui-tag {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 48rpx;
  padding: 0 22rpx;
  border: 1rpx solid var(--theme-line);
  border-radius: 999rpx;
  color: var(--theme-primary-strong);
  background: var(--theme-soft);
  font-size: 23rpx;
  font-weight: 800;
  transition: color 0.9s ease, border-color 0.9s ease, background 0.9s ease;
}

.ui-tag.pink {
  color: #ff4fa6;
  background: rgba(255, 126, 199, 0.13);
}

.ui-tag.orange {
  color: #e97810;
  background: rgba(255, 179, 71, 0.16);
}

.ui-tag.green {
  color: #10a077;
  background: rgba(110, 231, 183, 0.18);
}

.ui-button-primary {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 88rpx;
  border-radius: 28rpx;
  color: #ffffff;
  background: linear-gradient(135deg, var(--theme-primary) 0%, var(--theme-primary-strong) 100%);
  box-shadow: 0 18rpx 42rpx var(--theme-shadow);
  font-size: 29rpx;
  font-weight: 900;
}

.ui-button-secondary {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 82rpx;
  border: 1rpx solid var(--theme-line);
  border-radius: 28rpx;
  color: var(--theme-primary-strong);
  background: var(--theme-soft);
  font-size: 27rpx;
  font-weight: 800;
}

.ui-search-box {
  display: flex;
  align-items: center;
  min-height: 78rpx;
  padding: 0 24rpx;
  border: 1rpx solid var(--theme-line);
  border-radius: 28rpx;
  background: var(--theme-surface-soft);
  box-shadow: 0 12rpx 34rpx var(--theme-shadow);
}

.ui-search-input {
  flex: 1;
  min-width: 0;
  height: 78rpx;
  color: var(--theme-text);
  background: transparent;
  font-size: 26rpx;
}

.ui-input,
.ui-textarea {
  width: 100%;
  border: 1rpx solid var(--theme-line);
  border-radius: 24rpx;
  color: var(--theme-text);
  background: var(--theme-bg-2);
  font-size: 28rpx;
  transition: color 0.9s ease, border-color 0.9s ease, background 0.9s ease;
}

.ui-input {
  height: 82rpx;
  padding: 0 24rpx;
}

.ui-textarea {
  min-height: 220rpx;
  padding: 22rpx 24rpx;
  line-height: 1.65;
}

.ui-empty {
  display: flex;
  align-items: center;
  flex-direction: column;
  justify-content: center;
  min-height: 320rpx;
  padding: 40rpx 28rpx;
  text-align: center;
}

.ui-empty-title {
  color: #1e1e2e;
  font-size: 31rpx;
  font-weight: 900;
}

.ui-empty-desc {
  margin-top: 12rpx;
  color: #888888;
  font-size: 25rpx;
  line-height: 1.5;
}

.ui-skeleton-card {
  min-height: 180rpx;
  border-radius: 32rpx;
}

.tap-scale {
  transition: transform 0.24s cubic-bezier(0.25, 1, 0.5, 1), opacity 0.24s cubic-bezier(0.25, 1, 0.5, 1), box-shadow 0.24s cubic-bezier(0.25, 1, 0.5, 1);
}

.tap-scale:active {
  opacity: 0.88;
  transform: translate3d(0, 2rpx, 0) scale(0.985);
}

.tap-hover {
  opacity: 0.82;
  transform: translate3d(0, 2rpx, 0) scale(0.96);
}

.interactive-card {
  transition: opacity 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;
}

.fade-rise {
  animation: fadeRise 0.28s cubic-bezier(0.25, 1, 0.5, 1) both;
}

.fade-rise-soft {
  animation: fadeRiseSoft 0.24s cubic-bezier(0.25, 1, 0.5, 1) both;
}

.stagger-item {
  animation: slideUpFadeIn 0.28s cubic-bezier(0.25, 1, 0.5, 1) both;
}

.skeleton-breath {
  overflow: hidden;
  background: linear-gradient(90deg, #eef2f7 0%, #ffffff 46%, #eef2f7 100%);
  background-size: 240% 100%;
  animation: skeletonBreath 1.45s ease-in-out infinite;
}

.skeleton-line {
  display: block;
  height: 24rpx;
  border-radius: 999rpx;
}

.like-pop:active {
  animation: heartBounce 0.32s cubic-bezier(0.25, 1, 0.5, 1) both;
}

.favorite-pop:active {
  animation: starBounce 0.32s cubic-bezier(0.25, 1, 0.5, 1) both;
}

.float-banner {
  animation: floatBanner 3.6s ease-in-out infinite;
}

.publish-breath {
  animation: publishBreath 2.2s ease-in-out infinite;
}

.success-pop {
  animation: successPop 0.32s cubic-bezier(0.25, 1, 0.5, 1) both;
}

@keyframes fadeRise {
  from {
    opacity: 0;
    transform: translate3d(0, 18rpx, 0);
  }
  to {
    opacity: 1;
    transform: translate3d(0, 0, 0);
  }
}

@keyframes fadeRiseSoft {
  from {
    opacity: 0;
    transform: translate3d(0, 10rpx, 0);
  }
  to {
    opacity: 1;
    transform: translate3d(0, 0, 0);
  }
}

@keyframes slideUpFadeIn {
  from {
    opacity: 0;
    transform: translate3d(0, 22rpx, 0);
  }
  to {
    opacity: 1;
    transform: translate3d(0, 0, 0);
  }
}

@keyframes skeletonBreath {
  0% {
    background-position: 120% 0;
  }
  50% {
    background-position: 0 0;
  }
  100% {
    background-position: -120% 0;
  }
}

@keyframes heartBounce {
  0% {
    transform: translate3d(0, 0, 0) scale(1);
  }
  48% {
    transform: translate3d(0, -2rpx, 0) scale(1.18);
  }
  100% {
    transform: translate3d(0, 0, 0) scale(1);
  }
}

@keyframes starBounce {
  0% {
    transform: translate3d(0, 0, 0) rotate(0) scale(1);
  }
  48% {
    transform: translate3d(0, -2rpx, 0) rotate(8deg) scale(1.16);
  }
  100% {
    transform: translate3d(0, 0, 0) rotate(0) scale(1);
  }
}

@keyframes floatBanner {
  0%,
  100% {
    transform: translate3d(0, 0, 0);
  }
  50% {
    transform: translate3d(0, -8rpx, 0);
  }
}

@keyframes publishBreath {
  0%,
  100% {
    transform: translate3d(-50%, 0, 0) scale(1);
    box-shadow: 0 18rpx 42rpx rgba(123, 97, 255, 0.24);
  }
  50% {
    transform: translate3d(-50%, -4rpx, 0) scale(1.035);
    box-shadow: 0 24rpx 58rpx rgba(123, 97, 255, 0.32);
  }
}

@keyframes successPop {
  from {
    opacity: 0;
    transform: translate3d(0, 18rpx, 0) scale(0.94);
  }
  to {
    opacity: 1;
    transform: translate3d(0, 0, 0) scale(1);
  }
}

/* Audit polish 2026-12-06 */
/* Campus daylight v3 · Apple HIG material hierarchy, local system type, direct manipulation. */
.theme-shell{position:relative;isolation:isolate;min-height:100vh;color:var(--theme-text);background:linear-gradient(155deg,var(--theme-bg) 0%,var(--theme-bg-2) 56%,var(--theme-bg) 100%)!important;font-family:var(--theme-font);line-height:1.5;animation:none!important;transform:none!important;opacity:1!important;transition:color .35s ease,background-color .5s ease}
.theme-shell::before{content:'';display:block;position:fixed;pointer-events:none;top:-100rpx;left:-220rpx;right:-80rpx;height:850rpx;z-index:-1;background:radial-gradient(ellipse at 72% 15%,var(--theme-glow),transparent 68%);opacity:.58;filter:blur(30rpx)}
.theme-shell::after{content:'';display:block;position:fixed;pointer-events:none;top:100rpx;left:-30%;width:160%;height:380rpx;z-index:-1;background:linear-gradient(117deg,transparent 30%,rgba(255,255,255,.18) 47%,transparent 59%);opacity:var(--phase-morning);transform:rotate(-8deg)}
.theme-shell button,.theme-shell input,.theme-shell textarea{font-family:inherit}.theme-shell button::after{border:0}.theme-shell button{font-weight:500;transition:transform .18s cubic-bezier(.22,.8,.2,1),background-color .25s,color .25s,opacity .18s}.theme-shell button:active,.theme-shell .tap-scale:active{transform:scale(.975);opacity:.86}.theme-shell button[disabled]{opacity:.48}.theme-shell input,.theme-shell textarea{color:var(--theme-text)!important;caret-color:var(--theme-primary-strong);font-size:26rpx}.theme-shell .fade-rise,.theme-shell .fade-rise-soft,.theme-shell .stagger-item,.theme-shell .float-banner{opacity:1;animation:none;transform:none}
.theme-shell .card,.theme-shell .ui-card,.theme-shell .form-card,.theme-shell .auth-card,.theme-shell .settings-list,.theme-shell .settings-section,.theme-shell .detail-card,.theme-shell .comments-card,.theme-shell .price-card,.theme-shell .desc-card,.theme-shell .param-card,.theme-shell .seller-card,.theme-shell .related-card,.theme-shell .action-card,.theme-shell .stats-strip,.theme-shell .service-band,.theme-shell .guest-panel,.theme-shell .identity-block,.theme-shell .publish-form-card,.theme-shell .draft-card,.theme-shell .order-card,.theme-shell .submission-card,.theme-shell .activity-card,.theme-shell .merchant-card,.theme-shell .history-card,.theme-shell .profile-avatar-card{color:var(--theme-text)!important;background:var(--theme-surface)!important;border:1rpx solid var(--theme-line)!important;border-radius:30rpx!important;box-shadow:0 8rpx 34rpx var(--theme-shadow)!important}
.theme-shell .glass-card,.theme-shell .glass-lite{background:var(--theme-glass)!important;border:1rpx solid var(--theme-line);box-shadow:0 5rpx 22rpx var(--theme-shadow);backdrop-filter:blur(24rpx) saturate(1.15)}
.theme-shell [class$="-title"],.theme-shell .ui-title,.theme-shell .author-name,.theme-shell .comment-author,.theme-shell .seller-name,.theme-shell .identity-name{color:var(--theme-text);font-weight:650;letter-spacing:-.6rpx}.theme-shell [class$="-subtitle"],.theme-shell [class$="-desc"],.theme-shell [class$="-meta"],.theme-shell [class$="-hint"],.theme-shell .seller-sub,.theme-shell .author-school,.theme-shell .author-time,.theme-shell .param-key,.theme-shell .comment-meta{color:var(--theme-muted)}
.theme-shell .home-title,.theme-shell .wall-title,.theme-shell .market-title,.theme-shell .profile-title{font-size:50rpx;font-weight:700;letter-spacing:-1.6rpx;line-height:1.22}.theme-shell .home-subtitle{font-size:20rpx;color:var(--theme-muted);margin-top:1rpx}.theme-shell .home-page{overflow:visible}.theme-shell .home-title-row{padding:18rpx 0 26rpx}.theme-shell .home-brand-goose{width:82rpx;height:82rpx;border:0;background:transparent;padding:0;box-shadow:none;transition:transform .24s}.theme-shell .home-brand-goose:active{transform:rotate(-9deg) scale(1.08)}
.theme-toggle{display:flex;align-items:center;justify-content:center;flex:none;gap:10rpx;padding:10rpx 16rpx;min-height:82rpx;border-radius:28rpx;background:var(--theme-glass);backdrop-filter:blur(24rpx) saturate(1.25);border:1rpx solid rgba(255,255,255,.38);box-shadow:0 4rpx 18rpx var(--theme-shadow);color:var(--theme-primary-strong);line-height:1.2}.theme-toggle>view{display:flex;flex-direction:column;gap:5rpx;align-items:flex-start}.theme-toggle-symbol{font-size:33rpx;font-weight:400}.theme-toggle .theme-live-label{font-size:22rpx;font-weight:600}.theme-toggle .theme-live-clock{font-size:17rpx;opacity:.75;font-variant-numeric:tabular-nums}.theme-toggle-chevron{font-size:21rpx;opacity:.55}.profile-theme-toggle{margin-left:auto;margin-right:18rpx;min-height:72rpx;padding:10rpx 18rpx;font-size:21rpx}.publish-theme-toggle{padding:10rpx 14rpx;font-size:20rpx;min-height:72rpx;margin-left:auto}.publish-heading>view{min-width:0;flex:1}
.theme-shell .home-search,.theme-shell .wall-search,.theme-shell .market-search{display:flex;align-items:center;min-width:0;min-height:88rpx;height:88rpx;border:1rpx solid var(--theme-line);border-radius:26rpx;background:var(--theme-glass)!important;backdrop-filter:blur(24rpx);box-shadow:0 3rpx 18rpx var(--theme-shadow);color:var(--theme-text)}.theme-shell .home-search-row,.theme-shell .search-row,.theme-shell .market-search-row{gap:14rpx;margin-bottom:24rpx}.theme-shell .home-search-row{margin-bottom:26rpx}.theme-shell .search-placeholder{font-size:23rpx;color:var(--theme-muted)}.theme-shell .message-bubble,.theme-shell .message-btn,.theme-shell .message-button,.theme-shell .my-deal-btn{display:flex;align-items:center;justify-content:center;min-height:88rpx;height:88rpx;border:1rpx solid var(--theme-line);border-radius:26rpx;background:var(--theme-glass)!important;backdrop-filter:blur(24rpx);box-shadow:0 3rpx 18rpx var(--theme-shadow);color:var(--theme-primary-strong)}.theme-shell .message-btn{width:88rpx}.theme-shell .message-btn image,.theme-shell .scan-btn image{width:32rpx;height:32rpx;filter:var(--theme-icon-filter);opacity:.72}.theme-shell .scan-btn{display:flex;align-items:center;justify-content:center;width:80rpx;height:80rpx}.theme-shell .message-bubble image,.theme-shell .message-button image,.theme-shell .search-symbol-img{filter:var(--theme-icon-filter)}.theme-shell .search-icon{color:var(--theme-muted)}.theme-shell .wall-search-input,.theme-shell .search-input{height:80rpx;font-size:24rpx;min-width:0;background:transparent!important}.theme-shell .message-dot{display:none}
.theme-shell .hero-swiper{height:390rpx;border-radius:34rpx;box-shadow:0 16rpx 45rpx var(--theme-shadow);border:1rpx solid rgba(255,255,255,.35)}.theme-shell .hero-card{border-radius:34rpx;isolation:isolate;overflow:hidden}.hero-scene-layer{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.theme-shell .hero-img{filter:none;transition:opacity .18s ease}.theme-shell .hero-theme-copy{background:linear-gradient(90deg,rgba(248,252,250,.12),transparent);width:61%;padding:30rpx 26rpx;z-index:3}.theme-shell .hero-theme-kicker{font-size:13rpx;font-weight:650;letter-spacing:2.7rpx;margin:0 0 18rpx;color:var(--theme-hero-ink);opacity:.68}.theme-shell .hero-theme-title{font-size:39rpx;font-weight:650;line-height:1.35;color:var(--theme-hero-ink);letter-spacing:-1.5rpx;transition:color .25s}.theme-shell .hero-button{display:flex;align-items:center;justify-content:center;border:1rpx solid rgba(255,255,255,.5);background:var(--theme-glass);color:var(--theme-text);backdrop-filter:blur(20rpx);border-radius:30rpx;min-height:72rpx;font-size:20rpx;padding:12rpx 22rpx;margin-top:24rpx;box-shadow:0 4rpx 18rpx var(--theme-shadow)}.hero-light{position:absolute;inset:0;pointer-events:none;z-index:2;background:radial-gradient(ellipse at 40% 0%,rgba(255,252,220,.4),transparent 70%);opacity:var(--phase-morning);mix-blend-mode:screen;animation:morning-breathe 16s ease-in-out infinite alternate}.theme-night .hero-light{background:radial-gradient(ellipse at 90% 20%,rgba(176,161,255,.2),transparent 70%);opacity:var(--phase-night)}@keyframes morning-breathe{from{opacity:.16}to{opacity:.46}}
.daylight-console{position:relative;padding:22rpx 24rpx 12rpx;margin-top:20rpx;background:var(--theme-glass);border:1rpx solid rgba(255,255,255,.35);border-radius:30rpx;box-shadow:0 6rpx 24rpx var(--theme-shadow);backdrop-filter:blur(28rpx) saturate(1.2)}.daylight-console-top{display:flex;align-items:center;justify-content:space-between}.daylight-console-top>view{display:flex;gap:12rpx;align-items:baseline}.daylight-console-label{font-size:24rpx;font-weight:600;color:var(--theme-text)}.daylight-console-hint{font-size:18rpx;color:var(--theme-muted)}.daylight-console-clock{font-size:26rpx;font-weight:550;letter-spacing:-.7rpx;font-variant-numeric:tabular-nums}.home-daylight-slider{display:block;margin:6rpx 0 -8rpx;min-height:52rpx}.daylight-console-presets{display:flex;align-items:center;gap:8rpx}.daylight-console-presets button{display:flex;align-items:center;justify-content:center;gap:8rpx;flex:1;min-height:64rpx;border-radius:20rpx;font-size:21rpx;color:var(--theme-muted);background:transparent}.daylight-console-presets button text:first-child{font-size:25rpx}.daylight-console-presets button.selected{color:var(--theme-primary-strong);background:var(--theme-glass-strong);box-shadow:0 3rpx 12rpx var(--theme-shadow);font-weight:600}.daylight-console-presets .console-auto{font-size:18rpx;flex:.95}.theme-shell .quick-strip{padding:28rpx 0 22rpx;gap:8rpx}.theme-shell .quick-icon-wrap{position:relative;width:104rpx;height:104rpx;border-radius:30rpx;background:var(--theme-glass)!important;border:1rpx solid rgba(255,255,255,.35);box-shadow:0 5rpx 18rpx var(--theme-shadow)}.theme-shell .quick-icon-image{width:90rpx;height:94rpx;transform:translateX(-8rpx)}.quick-entry-symbol{position:absolute;right:5rpx;bottom:7rpx;width:30rpx;height:30rpx;padding:4rpx;background:var(--theme-surface);border-radius:10rpx;filter:var(--theme-icon-filter)}.theme-shell .quick-name{font-size:24rpx;font-weight:550}.theme-shell .quick-desc{font-size:17rpx;color:var(--theme-muted)}.theme-shell .notice-bar{background:var(--theme-glass);border:1rpx solid var(--theme-line);border-radius:24rpx;margin:0 0 36rpx;box-shadow:none;backdrop-filter:blur(20rpx)}.theme-shell .notice-bar image{filter:var(--theme-icon-filter)}.theme-shell .notice-text{color:var(--theme-muted);font-size:20rpx}.theme-shell .section-title{font-size:34rpx;font-weight:650;letter-spacing:-.8rpx;line-height:1.35}.theme-shell .section-subtitle{font-size:21rpx;color:var(--theme-muted);line-height:1.5}.theme-shell .section-more{color:var(--theme-primary-strong);font-size:22rpx}.theme-shell .hot-card,.theme-shell .goods-card{border:1rpx solid var(--theme-line);border-radius:28rpx;background:var(--theme-surface);box-shadow:0 6rpx 24rpx var(--theme-shadow)}.theme-shell .hot-body{padding:22rpx}.theme-shell .hot-topic{color:var(--theme-primary-strong);font-size:18rpx}.theme-shell .hot-title{font-weight:550;font-size:25rpx;line-height:1.55}.theme-shell .hot-meta{font-size:19rpx;color:var(--theme-muted)}.theme-shell .goods-title{color:var(--theme-text);font-size:25rpx;font-weight:550}.theme-shell .goods-price{color:var(--theme-accent);font-size:32rpx}.theme-shell .goods-seller{color:var(--theme-muted);font-size:19rpx}.theme-shell .goods-condition{background:var(--theme-soft);color:var(--theme-primary-strong)}.theme-shell .merchant-banner{background:var(--theme-glass);border:1rpx solid var(--theme-line);border-radius:28rpx;box-shadow:0 6rpx 24rpx var(--theme-shadow)}.theme-shell .merchant-title{font-size:30rpx;font-weight:600;color:var(--theme-text)}.theme-shell .merchant-label,.theme-shell .merchant-btn{color:var(--theme-primary-strong)}.theme-shell .merchant-desc{color:var(--theme-muted)}.theme-shell .merchant-btn{background:var(--theme-surface);border:1rpx solid var(--theme-line)}
.theme-shell.wall-page,.theme-shell.market-page{padding:0 32rpx 20rpx}.theme-shell .wall-title-row,.theme-shell .market-nav{display:flex;align-items:center;justify-content:space-between;padding:22rpx 0 26rpx;min-height:116rpx;margin:0}.theme-shell .title-underline,.theme-shell .title-splash{display:none}.theme-shell .channel-scroll,.theme-shell .category-tabs{background:transparent;border:0;box-shadow:none;margin:0 0 18rpx}.theme-shell .channel-list,.theme-shell .category-inner{display:flex;gap:10rpx;padding:0}.theme-shell .channel-item,.theme-shell .category-tab{display:flex;align-items:center;justify-content:center;min-height:80rpx;font-size:24rpx;padding:0 22rpx;color:var(--theme-muted);border-radius:22rpx;background:transparent;font-weight:500;white-space:nowrap}.theme-shell .channel-item.channel-active,.theme-shell .category-tab.active{color:var(--theme-primary-strong)!important;background:var(--theme-glass-strong)!important;box-shadow:0 4rpx 16rpx var(--theme-shadow)!important;border:1rpx solid var(--theme-line)!important;font-weight:600}.theme-shell .channel-item.channel-active text,.theme-shell .category-tab.active text{color:var(--theme-primary-strong)!important}.theme-shell .channel-more{display:none}.theme-shell .wall-banner{position:relative;height:220rpx;min-height:0;overflow:hidden;border-radius:30rpx;margin:0 0 26rpx;box-shadow:0 8rpx 28rpx var(--theme-shadow)}.theme-shell .banner-img{width:100%;height:100%}.wall-banner-copy{position:absolute;left:26rpx;top:32rpx;display:flex;flex-direction:column;color:var(--theme-hero-ink);gap:4rpx}.wall-banner-copy text{font-size:28rpx;font-weight:600;letter-spacing:-.8rpx}.wall-banner-copy .wall-banner-caption{font-size:17rpx;letter-spacing:0;font-weight:500;margin-top:12rpx;opacity:.7}.theme-shell .sort-row{padding:0 0 22rpx;gap:12rpx}.theme-shell .sort-pill{display:flex;align-items:center;justify-content:center;min-height:80rpx;background:var(--theme-glass)!important;border:1rpx solid var(--theme-line);border-radius:22rpx;font-size:22rpx;box-shadow:none;color:var(--theme-muted)}.theme-shell .sort-pill.active{background:var(--theme-glass-strong)!important;color:var(--theme-primary-strong)!important}.theme-shell .sort-pill.active text{color:var(--theme-primary-strong)!important}.theme-shell .product-grid{gap:20rpx}.theme-shell .product-column{gap:20rpx;min-width:0}.theme-shell .merchant-ad{height:170rpx;min-height:0;overflow:hidden;margin:0 0 26rpx;border:1rpx solid var(--theme-line);border-radius:28rpx;background:var(--theme-soft)!important;box-shadow:0 6rpx 22rpx var(--theme-shadow)}.theme-shell .merchant-ad-title{font-size:25rpx;font-weight:600;color:var(--theme-text)}.theme-shell .merchant-ad-desc{font-size:18rpx;color:var(--theme-muted)}.theme-shell .merchant-ad-btn{font-size:17rpx;background:var(--theme-primary-strong);color:var(--theme-bg);box-shadow:none}.theme-shell .merchant-ad-img{opacity:.8}.theme-shell .filter-mask{position:fixed;z-index:99;backdrop-filter:blur(5px);background:rgba(10,18,38,.25)}.theme-shell .filter-drawer{position:fixed;z-index:100;max-height:80vh;overflow:auto;background:var(--theme-glass-strong);color:var(--theme-text);border:1rpx solid var(--theme-line);border-radius:40rpx 40rpx 0 0;box-shadow:0 -22rpx 60rpx var(--theme-shadow);backdrop-filter:blur(30rpx);padding-bottom:calc(32rpx + env(safe-area-inset-bottom))}.theme-shell .filter-option{min-height:80rpx;background:var(--theme-soft);color:var(--theme-muted)}.theme-shell .filter-option.active{color:var(--theme-primary-strong);border-color:var(--theme-primary-strong)}
.theme-shell.profile-page{padding:14rpx 32rpx 0}.theme-shell .profile-header{min-height:108rpx;gap:0}.theme-shell .companion-card{height:260rpx;border-radius:32rpx;box-shadow:0 12rpx 30rpx var(--theme-shadow);margin-top:10rpx}.theme-shell .companion-copy{left:26rpx;right:auto;top:44rpx;width:54%;padding:0;background:transparent}.theme-shell .companion-title{font-size:29rpx;font-weight:600;line-height:1.4;color:var(--theme-hero-ink)}.theme-shell .companion-desc{font-size:19rpx;line-height:1.6;color:var(--theme-hero-ink);opacity:.72;margin-top:12rpx}.theme-shell .companion-time{display:none}.theme-shell .identity-block{padding:24rpx 20rpx;margin-top:24rpx;gap:14rpx}.theme-shell .identity-avatar{box-shadow:none;border:0;background:var(--theme-soft);padding:6rpx}.theme-shell .identity-school{font-size:18rpx;line-height:1.5;color:var(--theme-muted)}.theme-shell .identity-name{font-size:29rpx}.theme-shell .verified-tag{background:var(--theme-soft);color:var(--theme-primary-strong);font-size:17rpx}.theme-shell .edit-button{border:1rpx solid var(--theme-line);background:var(--theme-glass);color:var(--theme-primary-strong);border-radius:20rpx;font-size:20rpx;min-height:72rpx;line-height:68rpx}.theme-shell .stats-strip{margin-top:20rpx;padding:22rpx 0}.theme-shell .stats-strip text:first-child{font-size:36rpx;font-weight:550;letter-spacing:-.8rpx}.theme-shell .stats-strip text:last-child{font-size:20rpx;color:var(--theme-muted);margin-top:8rpx}.theme-shell .stats-strip button+button::before{background:var(--theme-line)}.theme-shell .action-grid{gap:18rpx;margin-top:22rpx}.theme-shell .action-card{height:166rpx}.theme-shell .action-copy{padding:24rpx 18rpx;width:100%;color:var(--theme-text)}.theme-shell .action-name{font-size:25rpx;font-weight:600;letter-spacing:-.4rpx}.theme-shell .action-desc{font-size:18rpx;color:var(--theme-muted)}.theme-shell .action-goose{width:110rpx;height:130rpx;right:0;bottom:-6rpx;opacity:.88;object-fit:contain}.theme-shell .action-arrow{display:none}.theme-shell .service-band{grid-template-columns:1fr;margin-top:22rpx}.theme-shell .service-band button{min-height:120rpx;padding:18rpx 24rpx}.theme-shell .service-band button+button{border-left:0;border-top:1rpx solid var(--theme-line)}.theme-shell .service-band button>view text:first-child{font-size:25rpx;font-weight:600;color:var(--theme-text)}.theme-shell .service-band button>view text:last-child{font-size:19rpx;color:var(--theme-muted)}.theme-shell .service-status{position:static;font-size:19rpx;background:var(--theme-soft);color:var(--theme-primary-strong)}.theme-shell .guest-panel{flex-wrap:wrap;gap:16rpx;padding:26rpx;margin-top:24rpx}.theme-shell .guest-copy{flex:1;min-width:0}.theme-shell .guest-copy text:first-child{font-size:26rpx;line-height:1.5}.theme-shell .guest-copy text:last-child{font-size:20rpx;line-height:1.6}.theme-shell .guest-actions{display:flex;gap:14rpx;width:100%}.theme-shell .guest-actions button{flex:1;min-height:84rpx;line-height:80rpx;border-radius:22rpx;font-size:25rpx;background:var(--theme-primary-strong);color:var(--theme-bg)}.theme-shell .guest-actions button.secondary{background:var(--theme-soft);color:var(--theme-primary-strong);border:1rpx solid var(--theme-line)}
.theme-shell .publish-heading{margin-bottom:26rpx;gap:14rpx}.theme-shell .publish-heading-title{font-size:40rpx;font-weight:650;letter-spacing:-1.2rpx}.theme-shell .publish-heading-desc{font-size:20rpx;line-height:1.5;color:var(--theme-muted)}.theme-shell .publish-welcome{background:var(--theme-glass);border:1rpx solid var(--theme-line);border-radius:30rpx;padding:26rpx 20rpx;box-shadow:0 6rpx 24rpx var(--theme-shadow)}.theme-shell .publish-welcome image{width:150rpx;height:150rpx}.theme-shell .publish-welcome text:first-child{font-size:29rpx;font-weight:600}.theme-shell .publish-welcome text:last-child{font-size:21rpx;color:var(--theme-muted)}.theme-shell .publish-option,.theme-shell .publish-drafts{background:var(--theme-surface);border:1rpx solid var(--theme-line);border-radius:28rpx;box-shadow:0 6rpx 24rpx var(--theme-shadow)}.theme-shell .option-icon{background:var(--theme-soft);border-radius:24rpx}.theme-shell .option-icon image{filter:var(--theme-icon-filter);opacity:.7}.theme-shell .publish-option>view:nth-child(2)>text:first-child{font-size:28rpx;font-weight:600}.theme-shell .publish-option>view:nth-child(2)>text:last-child{font-size:20rpx;color:var(--theme-muted)}.theme-shell .option-arrow{color:var(--theme-primary-strong)}.theme-shell .publish-chip{background:var(--theme-soft);border:1rpx solid var(--theme-line);color:var(--theme-muted);min-height:80rpx}.theme-shell .publish-chip.selected{background:var(--theme-glass-strong);border-color:var(--theme-primary-strong);color:var(--theme-primary-strong);box-shadow:0 3rpx 12rpx var(--theme-shadow)}.theme-shell .publish-input,.theme-shell .publish-textarea{background:var(--theme-bg);border-color:var(--theme-line);font-size:26rpx}.theme-shell .publish-submit,.theme-shell .auth-primary,.theme-shell .ui-primary-button,.theme-shell .primary-button,.theme-shell .submit-button,.theme-shell .send-btn{background:var(--theme-primary-strong)!important;color:var(--theme-bg)!important;box-shadow:none!important;border-radius:22rpx}.theme-shell .publish-footer{position:sticky;z-index:30;background:var(--theme-glass-strong);backdrop-filter:blur(24rpx);margin-left:-12rpx;margin-right:-12rpx;padding:18rpx 12rpx calc(18rpx + env(safe-area-inset-bottom));border-top:1rpx solid var(--theme-line);border-radius:26rpx 26rpx 0 0}.theme-shell .publish-draft-button{background:var(--theme-soft);color:var(--theme-primary-strong);border-color:var(--theme-line)}.theme-shell .publish-check{color:var(--theme-muted);font-size:20rpx}.theme-shell .publish-check text:first-child{color:var(--theme-text)}
.theme-shell .auth-hero{padding-top:36rpx}.theme-shell .auth-goose{height:170rpx;width:160rpx}.theme-shell .auth-title{font-size:40rpx;font-weight:650;line-height:1.35;letter-spacing:-1.4rpx}.theme-shell .auth-subtitle{font-size:23rpx;color:var(--theme-muted);line-height:1.7}.theme-shell .auth-field input{min-height:92rpx;font-size:26rpx;background:transparent}.theme-shell .auth-primary,.theme-shell .auth-secondary{min-height:92rpx;line-height:88rpx;font-size:26rpx;border-radius:24rpx}.theme-shell .auth-secondary{background:var(--theme-soft);color:var(--theme-primary-strong);border:1rpx solid var(--theme-line)}.theme-shell .auth-check-row{min-height:78rpx;font-size:22rpx;color:var(--theme-muted);line-height:1.6}.theme-shell .auth-check{position:relative;background:var(--theme-bg);border-color:var(--theme-line);flex:none}.theme-shell .auth-check.checked{background:var(--theme-primary-strong);color:var(--theme-bg);border-color:var(--theme-primary-strong)}.theme-shell .auth-check::before{content:'';position:absolute;inset:-18rpx}.theme-shell .auth-between text,.theme-shell .auth-password>text{display:flex;align-items:center;min-height:80rpx;color:var(--theme-primary-strong)}.theme-shell .auth-skip{font-size:23rpx;color:var(--theme-muted);padding:24rpx 0}.theme-shell .empty-title{font-size:30rpx;color:var(--theme-text)}.theme-shell .empty-desc{font-size:23rpx;color:var(--theme-muted);line-height:1.65}.theme-shell .no-more{font-size:19rpx;color:var(--theme-muted);letter-spacing:1rpx;padding:30rpx 0}.theme-shell .settings-item{background:var(--theme-surface);border-color:var(--theme-line);color:var(--theme-text)}.theme-shell .settings-item input{background:transparent}.theme-shell .theme-option{background:var(--theme-soft);border-color:var(--theme-line)}.theme-shell .theme-option.selected{background:var(--theme-glass-strong);border-color:var(--theme-primary-strong)}
.theme-shell .detail-nav{position:sticky;top:0;z-index:70;background:var(--theme-glass);backdrop-filter:blur(28rpx);color:var(--theme-text);box-shadow:none}.theme-shell .nav-title{font-size:29rpx;font-weight:600;color:var(--theme-text)}.theme-shell .nav-round,.theme-shell .nav-back,.theme-shell .nav-capsule,.theme-shell .capsule-menu{color:var(--theme-text);background:var(--theme-glass);border:1rpx solid var(--theme-line);box-shadow:none}.theme-shell .hero-counter{background:var(--theme-glass);color:var(--theme-text);backdrop-filter:blur(20rpx)}.theme-shell .detail-content,.theme-shell .desc-text{color:var(--theme-text);font-size:27rpx;line-height:1.8}.theme-shell .product-title{color:var(--theme-text);font-weight:650}.theme-shell .price,.theme-shell .product-price{color:var(--theme-accent)}.theme-shell .green-pill,.theme-shell .blue-pill,.theme-shell .condition-pill,.theme-shell .seller-tags text,.theme-shell .location-card{background:var(--theme-soft);color:var(--theme-primary-strong);border-color:var(--theme-line)}.theme-shell .bottom-bar,.theme-shell .detail-bottom-bar{position:fixed;z-index:80;bottom:0;background:var(--theme-glass-strong);color:var(--theme-text);border-top:1rpx solid var(--theme-line);backdrop-filter:blur(30rpx);box-shadow:0 -12rpx 45rpx var(--theme-shadow);padding-bottom:calc(20rpx + env(safe-area-inset-bottom))}.theme-shell .bottom-bar .bar-icon-btn,.theme-shell .bottom-action{color:var(--theme-text)}.theme-shell .chat-btn{background:var(--theme-soft);color:var(--theme-primary-strong);border:1rpx solid var(--theme-line);box-shadow:none}.theme-shell .buy-btn{background:var(--theme-primary-strong);color:var(--theme-bg);box-shadow:none}.theme-shell .comment-input{background:var(--theme-soft);border-color:var(--theme-line);color:var(--theme-text);min-width:0}.theme-shell .bottom-spacer{height:190rpx}.theme-shell .ui-safe-bottom{height:42rpx}.theme-shell.home-page .ui-safe-bottom,.theme-shell.wall-page .ui-safe-bottom,.theme-shell.market-page .ui-safe-bottom,.theme-shell.publish-page .ui-safe-bottom,.theme-shell .profile-safe-bottom{height:180rpx}.theme-shell .theme-sheet-open{overflow:hidden}
.theme-ink-light .post-content,.theme-ink-light .author-name,.theme-ink-light .author-school,.theme-ink-light .comment-content,.theme-ink-light .comment-author,.theme-ink-light .seller-name,.theme-ink-light .section-title-row,.theme-ink-light .param-value{color:var(--theme-text)}.theme-ink-light .post-actions image,.theme-ink-light .post-save-btn image,.theme-ink-light .post-more image,.theme-ink-light .post-meta image,.theme-ink-light .product-fav-btn image{filter:brightness(0) invert(.85)}
@media(prefers-reduced-motion:reduce){.theme-shell::after,.hero-light{animation:none}.theme-shell button{transition:opacity .15s}.theme-shell button:active{transform:none}.hero-scene-layer{transition:opacity .15s}}@media(prefers-reduced-transparency:reduce){.theme-shell .glass-card,.theme-toggle,.daylight-console,.theme-shell .home-search,.theme-shell .wall-search,.theme-shell .market-search,.theme-shell .bottom-bar,.theme-shell .detail-bottom-bar{background:var(--theme-surface)!important;backdrop-filter:none}}@media(prefers-contrast:more){.theme-shell .glass-card,.theme-toggle,.daylight-console{background:var(--theme-surface);border-color:var(--theme-muted)}}

.theme-shell .quick-entry-symbol{background:transparent!important;padding:3rpx}.theme-shell .scan-btn{background:var(--theme-soft)!important;border-radius:20rpx;margin-right:10rpx}.theme-shell image{transition:opacity .22s}.theme-shell .hero-scene-layer{transition:opacity .18s}.theme-ink-light .hero-theme-copy{background:linear-gradient(90deg,rgba(13,22,48,.4),rgba(13,22,48,.03) 80%,transparent)}
`,"/polish.wxss":`/* Campus daylight v3 · Apple HIG material hierarchy, local system type, direct manipulation. */
.theme-shell{position:relative;isolation:isolate;min-height:100vh;color:var(--theme-text);background:linear-gradient(155deg,var(--theme-bg) 0%,var(--theme-bg-2) 56%,var(--theme-bg) 100%)!important;font-family:var(--theme-font);line-height:1.5;animation:none!important;transform:none!important;opacity:1!important;transition:color .35s ease,background-color .5s ease}
.theme-shell::before{content:'';display:block;position:fixed;pointer-events:none;top:-100rpx;left:-220rpx;right:-80rpx;height:850rpx;z-index:-1;background:radial-gradient(ellipse at 72% 15%,var(--theme-glow),transparent 68%);opacity:.58;filter:blur(30rpx)}
.theme-shell::after{content:'';display:block;position:fixed;pointer-events:none;top:100rpx;left:-30%;width:160%;height:380rpx;z-index:-1;background:linear-gradient(117deg,transparent 30%,rgba(255,255,255,.18) 47%,transparent 59%);opacity:var(--phase-morning);transform:rotate(-8deg)}
.theme-shell button,.theme-shell input,.theme-shell textarea{font-family:inherit}.theme-shell button::after{border:0}.theme-shell button{font-weight:500;transition:transform .18s cubic-bezier(.22,.8,.2,1),background-color .25s,color .25s,opacity .18s}.theme-shell button:active,.theme-shell .tap-scale:active{transform:scale(.975);opacity:.86}.theme-shell button[disabled]{opacity:.48}.theme-shell input,.theme-shell textarea{color:var(--theme-text)!important;caret-color:var(--theme-primary-strong);font-size:26rpx}.theme-shell .fade-rise,.theme-shell .fade-rise-soft,.theme-shell .stagger-item,.theme-shell .float-banner{opacity:1;animation:none;transform:none}
.theme-shell .card,.theme-shell .ui-card,.theme-shell .form-card,.theme-shell .auth-card,.theme-shell .settings-list,.theme-shell .settings-section,.theme-shell .detail-card,.theme-shell .comments-card,.theme-shell .price-card,.theme-shell .desc-card,.theme-shell .param-card,.theme-shell .seller-card,.theme-shell .related-card,.theme-shell .action-card,.theme-shell .stats-strip,.theme-shell .service-band,.theme-shell .guest-panel,.theme-shell .identity-block,.theme-shell .publish-form-card,.theme-shell .draft-card,.theme-shell .order-card,.theme-shell .submission-card,.theme-shell .activity-card,.theme-shell .merchant-card,.theme-shell .history-card,.theme-shell .profile-avatar-card{color:var(--theme-text)!important;background:var(--theme-surface)!important;border:1rpx solid var(--theme-line)!important;border-radius:30rpx!important;box-shadow:0 8rpx 34rpx var(--theme-shadow)!important}
.theme-shell .glass-card,.theme-shell .glass-lite{background:var(--theme-glass)!important;border:1rpx solid var(--theme-line);box-shadow:0 5rpx 22rpx var(--theme-shadow);backdrop-filter:blur(24rpx) saturate(1.15)}
.theme-shell [class$="-title"],.theme-shell .ui-title,.theme-shell .author-name,.theme-shell .comment-author,.theme-shell .seller-name,.theme-shell .identity-name{color:var(--theme-text);font-weight:650;letter-spacing:-.6rpx}.theme-shell [class$="-subtitle"],.theme-shell [class$="-desc"],.theme-shell [class$="-meta"],.theme-shell [class$="-hint"],.theme-shell .seller-sub,.theme-shell .author-school,.theme-shell .author-time,.theme-shell .param-key,.theme-shell .comment-meta{color:var(--theme-muted)}
.theme-shell .home-title,.theme-shell .wall-title,.theme-shell .market-title,.theme-shell .profile-title{font-size:50rpx;font-weight:700;letter-spacing:-1.6rpx;line-height:1.22}.theme-shell .home-subtitle{font-size:20rpx;color:var(--theme-muted);margin-top:1rpx}.theme-shell .home-page{overflow:visible}.theme-shell .home-title-row{padding:18rpx 0 26rpx}.theme-shell .home-brand-goose{width:82rpx;height:82rpx;border:0;background:transparent;padding:0;box-shadow:none;transition:transform .24s}.theme-shell .home-brand-goose:active{transform:rotate(-9deg) scale(1.08)}
.theme-toggle{display:flex;align-items:center;justify-content:center;flex:none;gap:10rpx;padding:10rpx 16rpx;min-height:82rpx;border-radius:28rpx;background:var(--theme-glass);backdrop-filter:blur(24rpx) saturate(1.25);border:1rpx solid rgba(255,255,255,.38);box-shadow:0 4rpx 18rpx var(--theme-shadow);color:var(--theme-primary-strong);line-height:1.2}.theme-toggle>view{display:flex;flex-direction:column;gap:5rpx;align-items:flex-start}.theme-toggle-symbol{font-size:33rpx;font-weight:400}.theme-toggle .theme-live-label{font-size:22rpx;font-weight:600}.theme-toggle .theme-live-clock{font-size:17rpx;opacity:.75;font-variant-numeric:tabular-nums}.theme-toggle-chevron{font-size:21rpx;opacity:.55}.profile-theme-toggle{margin-left:auto;margin-right:18rpx;min-height:72rpx;padding:10rpx 18rpx;font-size:21rpx}.publish-theme-toggle{padding:10rpx 14rpx;font-size:20rpx;min-height:72rpx;margin-left:auto}.publish-heading>view{min-width:0;flex:1}
.theme-shell .home-search,.theme-shell .wall-search,.theme-shell .market-search{display:flex;align-items:center;min-width:0;min-height:88rpx;height:88rpx;border:1rpx solid var(--theme-line);border-radius:26rpx;background:var(--theme-glass)!important;backdrop-filter:blur(24rpx);box-shadow:0 3rpx 18rpx var(--theme-shadow);color:var(--theme-text)}.theme-shell .home-search-row,.theme-shell .search-row,.theme-shell .market-search-row{gap:14rpx;margin-bottom:24rpx}.theme-shell .home-search-row{margin-bottom:26rpx}.theme-shell .search-placeholder{font-size:23rpx;color:var(--theme-muted)}.theme-shell .message-bubble,.theme-shell .message-btn,.theme-shell .message-button,.theme-shell .my-deal-btn{display:flex;align-items:center;justify-content:center;min-height:88rpx;height:88rpx;border:1rpx solid var(--theme-line);border-radius:26rpx;background:var(--theme-glass)!important;backdrop-filter:blur(24rpx);box-shadow:0 3rpx 18rpx var(--theme-shadow);color:var(--theme-primary-strong)}.theme-shell .message-btn{width:88rpx}.theme-shell .message-btn image,.theme-shell .scan-btn image{width:32rpx;height:32rpx;filter:var(--theme-icon-filter);opacity:.72}.theme-shell .scan-btn{display:flex;align-items:center;justify-content:center;width:80rpx;height:80rpx}.theme-shell .message-bubble image,.theme-shell .message-button image,.theme-shell .search-symbol-img{filter:var(--theme-icon-filter)}.theme-shell .search-icon{color:var(--theme-muted)}.theme-shell .wall-search-input,.theme-shell .search-input{height:80rpx;font-size:24rpx;min-width:0;background:transparent!important}.theme-shell .message-dot{display:none}
.theme-shell .hero-swiper{height:390rpx;border-radius:34rpx;box-shadow:0 16rpx 45rpx var(--theme-shadow);border:1rpx solid rgba(255,255,255,.35)}.theme-shell .hero-card{border-radius:34rpx;isolation:isolate;overflow:hidden}.hero-scene-layer{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.theme-shell .hero-img{filter:none;transition:opacity .18s ease}.theme-shell .hero-theme-copy{background:linear-gradient(90deg,rgba(248,252,250,.12),transparent);width:61%;padding:30rpx 26rpx;z-index:3}.theme-shell .hero-theme-kicker{font-size:13rpx;font-weight:650;letter-spacing:2.7rpx;margin:0 0 18rpx;color:var(--theme-hero-ink);opacity:.68}.theme-shell .hero-theme-title{font-size:39rpx;font-weight:650;line-height:1.35;color:var(--theme-hero-ink);letter-spacing:-1.5rpx;transition:color .25s}.theme-shell .hero-button{display:flex;align-items:center;justify-content:center;border:1rpx solid rgba(255,255,255,.5);background:var(--theme-glass);color:var(--theme-text);backdrop-filter:blur(20rpx);border-radius:30rpx;min-height:72rpx;font-size:20rpx;padding:12rpx 22rpx;margin-top:24rpx;box-shadow:0 4rpx 18rpx var(--theme-shadow)}.hero-light{position:absolute;inset:0;pointer-events:none;z-index:2;background:radial-gradient(ellipse at 40% 0%,rgba(255,252,220,.4),transparent 70%);opacity:var(--phase-morning);mix-blend-mode:screen;animation:morning-breathe 16s ease-in-out infinite alternate}.theme-night .hero-light{background:radial-gradient(ellipse at 90% 20%,rgba(176,161,255,.2),transparent 70%);opacity:var(--phase-night)}@keyframes morning-breathe{from{opacity:.16}to{opacity:.46}}
.daylight-console{position:relative;padding:22rpx 24rpx 12rpx;margin-top:20rpx;background:var(--theme-glass);border:1rpx solid rgba(255,255,255,.35);border-radius:30rpx;box-shadow:0 6rpx 24rpx var(--theme-shadow);backdrop-filter:blur(28rpx) saturate(1.2)}.daylight-console-top{display:flex;align-items:center;justify-content:space-between}.daylight-console-top>view{display:flex;gap:12rpx;align-items:baseline}.daylight-console-label{font-size:24rpx;font-weight:600;color:var(--theme-text)}.daylight-console-hint{font-size:18rpx;color:var(--theme-muted)}.daylight-console-clock{font-size:26rpx;font-weight:550;letter-spacing:-.7rpx;font-variant-numeric:tabular-nums}.home-daylight-slider{display:block;margin:6rpx 0 -8rpx;min-height:52rpx}.daylight-console-presets{display:flex;align-items:center;gap:8rpx}.daylight-console-presets button{display:flex;align-items:center;justify-content:center;gap:8rpx;flex:1;min-height:64rpx;border-radius:20rpx;font-size:21rpx;color:var(--theme-muted);background:transparent}.daylight-console-presets button text:first-child{font-size:25rpx}.daylight-console-presets button.selected{color:var(--theme-primary-strong);background:var(--theme-glass-strong);box-shadow:0 3rpx 12rpx var(--theme-shadow);font-weight:600}.daylight-console-presets .console-auto{font-size:18rpx;flex:.95}.theme-shell .quick-strip{padding:28rpx 0 22rpx;gap:8rpx}.theme-shell .quick-icon-wrap{position:relative;width:104rpx;height:104rpx;border-radius:30rpx;background:var(--theme-glass)!important;border:1rpx solid rgba(255,255,255,.35);box-shadow:0 5rpx 18rpx var(--theme-shadow)}.theme-shell .quick-icon-image{width:90rpx;height:94rpx;transform:translateX(-8rpx)}.quick-entry-symbol{position:absolute;right:5rpx;bottom:7rpx;width:30rpx;height:30rpx;padding:4rpx;background:var(--theme-surface);border-radius:10rpx;filter:var(--theme-icon-filter)}.theme-shell .quick-name{font-size:24rpx;font-weight:550}.theme-shell .quick-desc{font-size:17rpx;color:var(--theme-muted)}.theme-shell .notice-bar{background:var(--theme-glass);border:1rpx solid var(--theme-line);border-radius:24rpx;margin:0 0 36rpx;box-shadow:none;backdrop-filter:blur(20rpx)}.theme-shell .notice-bar image{filter:var(--theme-icon-filter)}.theme-shell .notice-text{color:var(--theme-muted);font-size:20rpx}.theme-shell .section-title{font-size:34rpx;font-weight:650;letter-spacing:-.8rpx;line-height:1.35}.theme-shell .section-subtitle{font-size:21rpx;color:var(--theme-muted);line-height:1.5}.theme-shell .section-more{color:var(--theme-primary-strong);font-size:22rpx}.theme-shell .hot-card,.theme-shell .goods-card{border:1rpx solid var(--theme-line);border-radius:28rpx;background:var(--theme-surface);box-shadow:0 6rpx 24rpx var(--theme-shadow)}.theme-shell .hot-body{padding:22rpx}.theme-shell .hot-topic{color:var(--theme-primary-strong);font-size:18rpx}.theme-shell .hot-title{font-weight:550;font-size:25rpx;line-height:1.55}.theme-shell .hot-meta{font-size:19rpx;color:var(--theme-muted)}.theme-shell .goods-title{color:var(--theme-text);font-size:25rpx;font-weight:550}.theme-shell .goods-price{color:var(--theme-accent);font-size:32rpx}.theme-shell .goods-seller{color:var(--theme-muted);font-size:19rpx}.theme-shell .goods-condition{background:var(--theme-soft);color:var(--theme-primary-strong)}.theme-shell .merchant-banner{background:var(--theme-glass);border:1rpx solid var(--theme-line);border-radius:28rpx;box-shadow:0 6rpx 24rpx var(--theme-shadow)}.theme-shell .merchant-title{font-size:30rpx;font-weight:600;color:var(--theme-text)}.theme-shell .merchant-label,.theme-shell .merchant-btn{color:var(--theme-primary-strong)}.theme-shell .merchant-desc{color:var(--theme-muted)}.theme-shell .merchant-btn{background:var(--theme-surface);border:1rpx solid var(--theme-line)}
.theme-shell.wall-page,.theme-shell.market-page{padding:0 32rpx 20rpx}.theme-shell .wall-title-row,.theme-shell .market-nav{display:flex;align-items:center;justify-content:space-between;padding:22rpx 0 26rpx;min-height:116rpx;margin:0}.theme-shell .title-underline,.theme-shell .title-splash{display:none}.theme-shell .channel-scroll,.theme-shell .category-tabs{background:transparent;border:0;box-shadow:none;margin:0 0 18rpx}.theme-shell .channel-list,.theme-shell .category-inner{display:flex;gap:10rpx;padding:0}.theme-shell .channel-item,.theme-shell .category-tab{display:flex;align-items:center;justify-content:center;min-height:80rpx;font-size:24rpx;padding:0 22rpx;color:var(--theme-muted);border-radius:22rpx;background:transparent;font-weight:500;white-space:nowrap}.theme-shell .channel-item.channel-active,.theme-shell .category-tab.active{color:var(--theme-primary-strong)!important;background:var(--theme-glass-strong)!important;box-shadow:0 4rpx 16rpx var(--theme-shadow)!important;border:1rpx solid var(--theme-line)!important;font-weight:600}.theme-shell .channel-item.channel-active text,.theme-shell .category-tab.active text{color:var(--theme-primary-strong)!important}.theme-shell .channel-more{display:none}.theme-shell .wall-banner{position:relative;height:220rpx;min-height:0;overflow:hidden;border-radius:30rpx;margin:0 0 26rpx;box-shadow:0 8rpx 28rpx var(--theme-shadow)}.theme-shell .banner-img{width:100%;height:100%}.wall-banner-copy{position:absolute;left:26rpx;top:32rpx;display:flex;flex-direction:column;color:var(--theme-hero-ink);gap:4rpx}.wall-banner-copy text{font-size:28rpx;font-weight:600;letter-spacing:-.8rpx}.wall-banner-copy .wall-banner-caption{font-size:17rpx;letter-spacing:0;font-weight:500;margin-top:12rpx;opacity:.7}.theme-shell .sort-row{padding:0 0 22rpx;gap:12rpx}.theme-shell .sort-pill{display:flex;align-items:center;justify-content:center;min-height:80rpx;background:var(--theme-glass)!important;border:1rpx solid var(--theme-line);border-radius:22rpx;font-size:22rpx;box-shadow:none;color:var(--theme-muted)}.theme-shell .sort-pill.active{background:var(--theme-glass-strong)!important;color:var(--theme-primary-strong)!important}.theme-shell .sort-pill.active text{color:var(--theme-primary-strong)!important}.theme-shell .product-grid{gap:20rpx}.theme-shell .product-column{gap:20rpx;min-width:0}.theme-shell .merchant-ad{height:170rpx;min-height:0;overflow:hidden;margin:0 0 26rpx;border:1rpx solid var(--theme-line);border-radius:28rpx;background:var(--theme-soft)!important;box-shadow:0 6rpx 22rpx var(--theme-shadow)}.theme-shell .merchant-ad-title{font-size:25rpx;font-weight:600;color:var(--theme-text)}.theme-shell .merchant-ad-desc{font-size:18rpx;color:var(--theme-muted)}.theme-shell .merchant-ad-btn{font-size:17rpx;background:var(--theme-primary-strong);color:var(--theme-bg);box-shadow:none}.theme-shell .merchant-ad-img{opacity:.8}.theme-shell .filter-mask{position:fixed;z-index:99;backdrop-filter:blur(5px);background:rgba(10,18,38,.25)}.theme-shell .filter-drawer{position:fixed;z-index:100;max-height:80vh;overflow:auto;background:var(--theme-glass-strong);color:var(--theme-text);border:1rpx solid var(--theme-line);border-radius:40rpx 40rpx 0 0;box-shadow:0 -22rpx 60rpx var(--theme-shadow);backdrop-filter:blur(30rpx);padding-bottom:calc(32rpx + env(safe-area-inset-bottom))}.theme-shell .filter-option{min-height:80rpx;background:var(--theme-soft);color:var(--theme-muted)}.theme-shell .filter-option.active{color:var(--theme-primary-strong);border-color:var(--theme-primary-strong)}
.theme-shell.profile-page{padding:14rpx 32rpx 0}.theme-shell .profile-header{min-height:108rpx;gap:0}.theme-shell .companion-card{height:260rpx;border-radius:32rpx;box-shadow:0 12rpx 30rpx var(--theme-shadow);margin-top:10rpx}.theme-shell .companion-copy{left:26rpx;right:auto;top:44rpx;width:54%;padding:0;background:transparent}.theme-shell .companion-title{font-size:29rpx;font-weight:600;line-height:1.4;color:var(--theme-hero-ink)}.theme-shell .companion-desc{font-size:19rpx;line-height:1.6;color:var(--theme-hero-ink);opacity:.72;margin-top:12rpx}.theme-shell .companion-time{display:none}.theme-shell .identity-block{padding:24rpx 20rpx;margin-top:24rpx;gap:14rpx}.theme-shell .identity-avatar{box-shadow:none;border:0;background:var(--theme-soft);padding:6rpx}.theme-shell .identity-school{font-size:18rpx;line-height:1.5;color:var(--theme-muted)}.theme-shell .identity-name{font-size:29rpx}.theme-shell .verified-tag{background:var(--theme-soft);color:var(--theme-primary-strong);font-size:17rpx}.theme-shell .edit-button{border:1rpx solid var(--theme-line);background:var(--theme-glass);color:var(--theme-primary-strong);border-radius:20rpx;font-size:20rpx;min-height:72rpx;line-height:68rpx}.theme-shell .stats-strip{margin-top:20rpx;padding:22rpx 0}.theme-shell .stats-strip text:first-child{font-size:36rpx;font-weight:550;letter-spacing:-.8rpx}.theme-shell .stats-strip text:last-child{font-size:20rpx;color:var(--theme-muted);margin-top:8rpx}.theme-shell .stats-strip button+button::before{background:var(--theme-line)}.theme-shell .action-grid{gap:18rpx;margin-top:22rpx}.theme-shell .action-card{height:166rpx}.theme-shell .action-copy{padding:24rpx 18rpx;width:100%;color:var(--theme-text)}.theme-shell .action-name{font-size:25rpx;font-weight:600;letter-spacing:-.4rpx}.theme-shell .action-desc{font-size:18rpx;color:var(--theme-muted)}.theme-shell .action-goose{width:110rpx;height:130rpx;right:0;bottom:-6rpx;opacity:.88;object-fit:contain}.theme-shell .action-arrow{display:none}.theme-shell .service-band{grid-template-columns:1fr;margin-top:22rpx}.theme-shell .service-band button{min-height:120rpx;padding:18rpx 24rpx}.theme-shell .service-band button+button{border-left:0;border-top:1rpx solid var(--theme-line)}.theme-shell .service-band button>view text:first-child{font-size:25rpx;font-weight:600;color:var(--theme-text)}.theme-shell .service-band button>view text:last-child{font-size:19rpx;color:var(--theme-muted)}.theme-shell .service-status{position:static;font-size:19rpx;background:var(--theme-soft);color:var(--theme-primary-strong)}.theme-shell .guest-panel{flex-wrap:wrap;gap:16rpx;padding:26rpx;margin-top:24rpx}.theme-shell .guest-copy{flex:1;min-width:0}.theme-shell .guest-copy text:first-child{font-size:26rpx;line-height:1.5}.theme-shell .guest-copy text:last-child{font-size:20rpx;line-height:1.6}.theme-shell .guest-actions{display:flex;gap:14rpx;width:100%}.theme-shell .guest-actions button{flex:1;min-height:84rpx;line-height:80rpx;border-radius:22rpx;font-size:25rpx;background:var(--theme-primary-strong);color:var(--theme-bg)}.theme-shell .guest-actions button.secondary{background:var(--theme-soft);color:var(--theme-primary-strong);border:1rpx solid var(--theme-line)}
.theme-shell .publish-heading{margin-bottom:26rpx;gap:14rpx}.theme-shell .publish-heading-title{font-size:40rpx;font-weight:650;letter-spacing:-1.2rpx}.theme-shell .publish-heading-desc{font-size:20rpx;line-height:1.5;color:var(--theme-muted)}.theme-shell .publish-welcome{background:var(--theme-glass);border:1rpx solid var(--theme-line);border-radius:30rpx;padding:26rpx 20rpx;box-shadow:0 6rpx 24rpx var(--theme-shadow)}.theme-shell .publish-welcome image{width:150rpx;height:150rpx}.theme-shell .publish-welcome text:first-child{font-size:29rpx;font-weight:600}.theme-shell .publish-welcome text:last-child{font-size:21rpx;color:var(--theme-muted)}.theme-shell .publish-option,.theme-shell .publish-drafts{background:var(--theme-surface);border:1rpx solid var(--theme-line);border-radius:28rpx;box-shadow:0 6rpx 24rpx var(--theme-shadow)}.theme-shell .option-icon{background:var(--theme-soft);border-radius:24rpx}.theme-shell .option-icon image{filter:var(--theme-icon-filter);opacity:.7}.theme-shell .publish-option>view:nth-child(2)>text:first-child{font-size:28rpx;font-weight:600}.theme-shell .publish-option>view:nth-child(2)>text:last-child{font-size:20rpx;color:var(--theme-muted)}.theme-shell .option-arrow{color:var(--theme-primary-strong)}.theme-shell .publish-chip{background:var(--theme-soft);border:1rpx solid var(--theme-line);color:var(--theme-muted);min-height:80rpx}.theme-shell .publish-chip.selected{background:var(--theme-glass-strong);border-color:var(--theme-primary-strong);color:var(--theme-primary-strong);box-shadow:0 3rpx 12rpx var(--theme-shadow)}.theme-shell .publish-input,.theme-shell .publish-textarea{background:var(--theme-bg);border-color:var(--theme-line);font-size:26rpx}.theme-shell .publish-submit,.theme-shell .auth-primary,.theme-shell .ui-primary-button,.theme-shell .primary-button,.theme-shell .submit-button,.theme-shell .send-btn{background:var(--theme-primary-strong)!important;color:var(--theme-bg)!important;box-shadow:none!important;border-radius:22rpx}.theme-shell .publish-footer{position:sticky;z-index:30;background:var(--theme-glass-strong);backdrop-filter:blur(24rpx);margin-left:-12rpx;margin-right:-12rpx;padding:18rpx 12rpx calc(18rpx + env(safe-area-inset-bottom));border-top:1rpx solid var(--theme-line);border-radius:26rpx 26rpx 0 0}.theme-shell .publish-draft-button{background:var(--theme-soft);color:var(--theme-primary-strong);border-color:var(--theme-line)}.theme-shell .publish-check{color:var(--theme-muted);font-size:20rpx}.theme-shell .publish-check text:first-child{color:var(--theme-text)}
.theme-shell .auth-hero{padding-top:36rpx}.theme-shell .auth-goose{height:170rpx;width:160rpx}.theme-shell .auth-title{font-size:40rpx;font-weight:650;line-height:1.35;letter-spacing:-1.4rpx}.theme-shell .auth-subtitle{font-size:23rpx;color:var(--theme-muted);line-height:1.7}.theme-shell .auth-field input{min-height:92rpx;font-size:26rpx;background:transparent}.theme-shell .auth-primary,.theme-shell .auth-secondary{min-height:92rpx;line-height:88rpx;font-size:26rpx;border-radius:24rpx}.theme-shell .auth-secondary{background:var(--theme-soft);color:var(--theme-primary-strong);border:1rpx solid var(--theme-line)}.theme-shell .auth-check-row{min-height:78rpx;font-size:22rpx;color:var(--theme-muted);line-height:1.6}.theme-shell .auth-check{position:relative;background:var(--theme-bg);border-color:var(--theme-line);flex:none}.theme-shell .auth-check.checked{background:var(--theme-primary-strong);color:var(--theme-bg);border-color:var(--theme-primary-strong)}.theme-shell .auth-check::before{content:'';position:absolute;inset:-18rpx}.theme-shell .auth-between text,.theme-shell .auth-password>text{display:flex;align-items:center;min-height:80rpx;color:var(--theme-primary-strong)}.theme-shell .auth-skip{font-size:23rpx;color:var(--theme-muted);padding:24rpx 0}.theme-shell .empty-title{font-size:30rpx;color:var(--theme-text)}.theme-shell .empty-desc{font-size:23rpx;color:var(--theme-muted);line-height:1.65}.theme-shell .no-more{font-size:19rpx;color:var(--theme-muted);letter-spacing:1rpx;padding:30rpx 0}.theme-shell .settings-item{background:var(--theme-surface);border-color:var(--theme-line);color:var(--theme-text)}.theme-shell .settings-item input{background:transparent}.theme-shell .theme-option{background:var(--theme-soft);border-color:var(--theme-line)}.theme-shell .theme-option.selected{background:var(--theme-glass-strong);border-color:var(--theme-primary-strong)}
.theme-shell .detail-nav{position:sticky;top:0;z-index:70;background:var(--theme-glass);backdrop-filter:blur(28rpx);color:var(--theme-text);box-shadow:none}.theme-shell .nav-title{font-size:29rpx;font-weight:600;color:var(--theme-text)}.theme-shell .nav-round,.theme-shell .nav-back,.theme-shell .nav-capsule,.theme-shell .capsule-menu{color:var(--theme-text);background:var(--theme-glass);border:1rpx solid var(--theme-line);box-shadow:none}.theme-shell .hero-counter{background:var(--theme-glass);color:var(--theme-text);backdrop-filter:blur(20rpx)}.theme-shell .detail-content,.theme-shell .desc-text{color:var(--theme-text);font-size:27rpx;line-height:1.8}.theme-shell .product-title{color:var(--theme-text);font-weight:650}.theme-shell .price,.theme-shell .product-price{color:var(--theme-accent)}.theme-shell .green-pill,.theme-shell .blue-pill,.theme-shell .condition-pill,.theme-shell .seller-tags text,.theme-shell .location-card{background:var(--theme-soft);color:var(--theme-primary-strong);border-color:var(--theme-line)}.theme-shell .bottom-bar,.theme-shell .detail-bottom-bar{position:fixed;z-index:80;bottom:0;background:var(--theme-glass-strong);color:var(--theme-text);border-top:1rpx solid var(--theme-line);backdrop-filter:blur(30rpx);box-shadow:0 -12rpx 45rpx var(--theme-shadow);padding-bottom:calc(20rpx + env(safe-area-inset-bottom))}.theme-shell .bottom-bar .bar-icon-btn,.theme-shell .bottom-action{color:var(--theme-text)}.theme-shell .chat-btn{background:var(--theme-soft);color:var(--theme-primary-strong);border:1rpx solid var(--theme-line);box-shadow:none}.theme-shell .buy-btn{background:var(--theme-primary-strong);color:var(--theme-bg);box-shadow:none}.theme-shell .comment-input{background:var(--theme-soft);border-color:var(--theme-line);color:var(--theme-text);min-width:0}.theme-shell .bottom-spacer{height:190rpx}.theme-shell .ui-safe-bottom{height:42rpx}.theme-shell.home-page .ui-safe-bottom,.theme-shell.wall-page .ui-safe-bottom,.theme-shell.market-page .ui-safe-bottom,.theme-shell.publish-page .ui-safe-bottom,.theme-shell .profile-safe-bottom{height:180rpx}.theme-shell .theme-sheet-open{overflow:hidden}
.theme-ink-light .post-content,.theme-ink-light .author-name,.theme-ink-light .author-school,.theme-ink-light .comment-content,.theme-ink-light .comment-author,.theme-ink-light .seller-name,.theme-ink-light .section-title-row,.theme-ink-light .param-value{color:var(--theme-text)}.theme-ink-light .post-actions image,.theme-ink-light .post-save-btn image,.theme-ink-light .post-more image,.theme-ink-light .post-meta image,.theme-ink-light .product-fav-btn image{filter:brightness(0) invert(.85)}
@media(prefers-reduced-motion:reduce){.theme-shell::after,.hero-light{animation:none}.theme-shell button{transition:opacity .15s}.theme-shell button:active{transform:none}.hero-scene-layer{transition:opacity .15s}}@media(prefers-reduced-transparency:reduce){.theme-shell .glass-card,.theme-toggle,.daylight-console,.theme-shell .home-search,.theme-shell .wall-search,.theme-shell .market-search,.theme-shell .bottom-bar,.theme-shell .detail-bottom-bar{background:var(--theme-surface)!important;backdrop-filter:none}}@media(prefers-contrast:more){.theme-shell .glass-card,.theme-toggle,.daylight-console{background:var(--theme-surface);border-color:var(--theme-muted)}}

.theme-shell .quick-entry-symbol{background:transparent!important;padding:3rpx}.theme-shell .scan-btn{background:var(--theme-soft)!important;border-radius:20rpx;margin-right:10rpx}.theme-shell image{transition:opacity .22s}.theme-shell .hero-scene-layer{transition:opacity .18s}.theme-ink-light .hero-theme-copy{background:linear-gradient(90deg,rgba(13,22,48,.4),rgba(13,22,48,.03) 80%,transparent)}
`,"/custom-tab-bar/index.wxml":`<view class="campus-tabbar {{themeClass}}" style="{{themeStyle}}"><button wx:for="{{list}}" wx:key="path" data-index="{{index}}" class="campus-tab {{selected === index ? 'selected' : ''}} {{index === 2 ? 'publish-tab' : ''}}" bindtap="switchTab" aria-label="{{item.text}}"><view><text wx:if="{{index === 2}}" class="tab-plus">＋</text><image wx:else src="{{item.icon}}" mode="aspectFit" /></view><text>{{item.text}}</text></button></view>
`,"/custom-tab-bar/index.wxss":`.campus-tabbar{position:fixed;left:28rpx;right:28rpx;bottom:calc(16rpx + env(safe-area-inset-bottom));height:120rpx;z-index:200;display:flex;align-items:center;padding:6rpx 12rpx;border-radius:42rpx;background:var(--theme-glass-strong);border:1rpx solid rgba(255,255,255,.48);box-shadow:0 12rpx 50rpx var(--theme-shadow);backdrop-filter:blur(34rpx) saturate(1.3)}.campus-tab{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3rpx;background:transparent;border:0;min-height:104rpx;color:var(--theme-muted);font-size:19rpx;line-height:1.3;padding:0}.campus-tab::after{border:0}.campus-tab>view{display:flex;align-items:center;justify-content:center;width:80rpx;height:54rpx;border-radius:22rpx;transition:background .24s}.campus-tab image{width:36rpx;height:36rpx;opacity:.48;filter:var(--theme-icon-filter)}.campus-tab.selected{color:var(--theme-primary-strong);font-weight:600}.campus-tab.selected>view{background:var(--theme-soft)}.campus-tab.selected image{opacity:1}.campus-tab.publish-tab>view{width:60rpx;height:60rpx;border-radius:24rpx;background:var(--theme-soft)}.campus-tab.publish-tab image{width:31rpx;height:31rpx;opacity:1}.campus-tab:active{transform:scale(.94)}@media(prefers-reduced-transparency:reduce){.campus-tabbar{background:var(--theme-surface);backdrop-filter:none}}

.campus-tab .tab-plus{font-size:45rpx;font-weight:300;line-height:1;color:var(--theme-primary-strong)}
`,"/custom-tab-bar/index.json":`{"component":true}
`,"/components/ui-navbar/index.wxml":`<view class="ui-navbar" style="background:{{bgColor}};">
  <view class="ui-navbar-status" style="height:{{statusBarHeight}}px;"></view>
  <view class="ui-navbar-content">
    <view class="ui-navbar-left" wx:if="{{showBack}}">
      <view class="ui-navbar-back" hover-class="ui-navbar-back--pressed" bindtap="onBack">
        <image src="assets/ui/icons/arrow-left.png" mode="aspectFit" />
      </view>
    </view>
    <view class="ui-navbar-left" wx:else>
      <slot name="left"></slot>
    </view>
    <view class="ui-navbar-title ui-navbar-title--{{titleAlign}}">
      <view class="ui-navbar-brand">
        <image class="ui-navbar-goose" src="assets/daylight/goose.png" mode="aspectFill" />
        <text>{{title}}</text>
      </view>
    </view>
    <view class="ui-navbar-right">
      <slot name="right"></slot>
    </view>
  </view>
</view>
<view class="ui-navbar-placeholder" style="height:{{statusBarHeight + 44}}px;"></view>
`,"/components/ui-navbar/index.wxss":`:host{display:block}.ui-navbar{position:fixed;top:0;left:0;right:0;z-index:90;background:var(--theme-bg,#f3f6ee)!important}.ui-navbar-content{display:flex;align-items:center;height:88rpx;padding:0 24rpx}.ui-navbar-left,.ui-navbar-right{display:flex;align-items:center;width:88rpx;flex:none}.ui-navbar-right{justify-content:flex-end}.ui-navbar-back{display:flex;align-items:center;justify-content:center;width:88rpx;height:88rpx;border-radius:20rpx}.ui-navbar-back image{width:32rpx;height:32rpx;filter:var(--theme-icon-filter,none)}.ui-navbar-back--pressed{background:var(--theme-soft,#e7efe0)}.ui-navbar-title{display:flex;align-items:center;justify-content:center;flex:1;min-width:0}.ui-navbar-title--left{justify-content:flex-start}.ui-navbar-brand{display:flex;align-items:center;min-width:0}.ui-navbar-goose{display:none}.ui-navbar-title text{font-size:30rpx;font-weight:650;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--theme-text,#293b2d)}.ui-navbar-placeholder{width:100%}
`,"/components/ui-navbar/index.json":`{
  "component": true
}
`,"/components/theme-experience/index.wxml":`<view class="daylight-sheet-layer" wx:if="{{show}}" catchtap="close" catchtouchmove="stop">
  <view aria-role="dialog" aria-label="校园昼夜体验" class="daylight-sheet {{dragging ? 'is-dragging' : ''}}" style="transform:translateY({{offset}}px)" catchtap="stop">
    <view class="daylight-sheet-handle" bindtouchstart="touchStart" bindtouchmove="touchMove" bindtouchend="touchEnd"><view></view></view>
    <view class="daylight-sheet-header"><view><text class="daylight-eyebrow">CAMPUS, AROUND THE CLOCK</text><text class="daylight-sheet-title">把一天，轻轻拨动。</text></view><button class="daylight-close" bindtap="close" aria-label="关闭主题体验">×</button></view>
    <view class="daylight-sheet-scene"><image class="sheet-scene sheet-scene-morning" src="assets/daylight/morning.jpg" mode="aspectFill"/><image class="sheet-scene sheet-scene-noon" src="assets/daylight/noon.jpg" mode="aspectFill"/><image class="sheet-scene sheet-scene-night" src="assets/daylight/night.jpg" mode="aspectFill"/><view class="daylight-sheet-scene-label"><text class="theme-live-clock">{{clock}}</text><text class="theme-live-label">{{label}}</text></view></view>
    <view class="daylight-segments"><button class="{{phase === 'morning' ? 'selected' : ''}}" data-phase="morning" bindtap="select"><text>☀</text><text>晨光</text></button><button class="{{phase === 'noon' ? 'selected' : ''}}" data-phase="noon" bindtap="select"><text>◒</text><text>暖昼</text></button><button class="{{phase === 'night' ? 'selected' : ''}}" data-phase="night" bindtap="select"><text>☾</text><text>晚风</text></button></view>
    <view class="daylight-range"><slider min="0" max="1439" step="1" value="{{minute}}" block-size="24" activeColor="#A5B9D1" backgroundColor="#D6DDE7" bindchanging="scrub" bindchange="commit" aria-label="拖动体验校园昼夜"/><view class="daylight-scale"><text>00:00</text><text>06:00</text><text>12:00</text><text>18:00</text><text>24:00</text></view></view>
    <text class="daylight-instruction">拖动时间轴，光影、配图和所有页面一起变化</text><button class="daylight-auto {{isAuto ? 'selected' : ''}}" bindtap="auto"><text>{{isAuto ? '✓ 正在跟随当地时间' : '恢复自动，跟随当地时间'}}</text><text>↗</text></button>
  </view>
</view>
`,"/components/theme-experience/index.wxss":`:host{display:block}.daylight-sheet-layer{position:fixed;inset:0;z-index:900;background:rgba(12,19,35,.3);backdrop-filter:blur(5px)}.daylight-sheet{position:absolute;left:0;right:0;bottom:0;border-radius:48rpx 48rpx 0 0;padding:0 34rpx calc(38rpx + env(safe-area-inset-bottom));background:var(--theme-glass-strong,rgba(249,252,255,.95));color:var(--theme-text,#213436);border:1rpx solid rgba(255,255,255,.38);box-shadow:0 -26rpx 100rpx rgba(15,26,58,.2);backdrop-filter:blur(40rpx) saturate(1.25);transition:transform .25s cubic-bezier(.2,.8,.2,1);animation:sheet-arrive .38s cubic-bezier(.2,.8,.2,1)}.daylight-sheet.is-dragging{transition:none}.daylight-sheet-handle{height:46rpx;display:flex;justify-content:center;align-items:center;touch-action:none}.daylight-sheet-handle>view{width:68rpx;height:8rpx;border-radius:10rpx;background:var(--theme-muted);opacity:.28}.daylight-sheet-header{display:flex;justify-content:space-between;align-items:center;padding:10rpx 0 24rpx}.daylight-sheet-header>view{display:flex;flex-direction:column;gap:10rpx}.daylight-eyebrow{font-size:16rpx;letter-spacing:3rpx;color:var(--theme-muted);font-weight:600}.daylight-sheet-title{font-size:38rpx;font-weight:650;letter-spacing:-1.4rpx;line-height:1.3}.daylight-close{display:flex;align-items:center;justify-content:center;width:76rpx;height:76rpx;border-radius:50%;background:var(--theme-soft);color:var(--theme-muted);font-size:38rpx;line-height:1}.daylight-sheet-scene{height:310rpx;position:relative;overflow:hidden;border-radius:30rpx;isolation:isolate}.sheet-scene{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.sheet-scene-morning{opacity:var(--phase-morning,1)}.sheet-scene-noon{opacity:var(--phase-noon,0)}.sheet-scene-night{opacity:var(--phase-night,0)}.daylight-sheet-scene-label{position:absolute;left:26rpx;top:30rpx;display:flex;flex-direction:column;gap:5rpx;color:var(--theme-hero-ink,#213436)}.daylight-sheet-scene-label text:first-child{font-size:58rpx;font-weight:500;font-variant-numeric:tabular-nums;letter-spacing:-3rpx}.daylight-sheet-scene-label text:last-child{font-size:23rpx;letter-spacing:8rpx}.daylight-segments{display:flex;align-items:center;padding:8rpx;margin:24rpx 0 8rpx;gap:8rpx;border:1rpx solid var(--theme-line);border-radius:24rpx;background:var(--theme-soft)}.daylight-segments button{display:flex;align-items:center;justify-content:center;gap:12rpx;flex:1;min-height:78rpx;border-radius:18rpx;color:var(--theme-muted);font-size:25rpx;background:transparent;transition:background .25s,color .25s,box-shadow .25s}.daylight-segments button.selected{background:var(--theme-glass-strong);color:var(--theme-text);box-shadow:0 4rpx 12rpx var(--theme-shadow);font-weight:600}.daylight-segments button text:first-child{font-size:31rpx}.daylight-range{margin:10rpx 0 0}.daylight-range slider{margin:0;display:block}.daylight-scale{display:flex;justify-content:space-between;font-size:18rpx;color:var(--theme-muted);font-variant-numeric:tabular-nums;padding:0 6rpx}.daylight-instruction{display:block;text-align:center;font-size:21rpx;color:var(--theme-muted);line-height:1.7;margin:20rpx 0 24rpx}.daylight-auto{display:flex;align-items:center;justify-content:space-between;width:100%;padding:0 26rpx;min-height:88rpx;background:var(--theme-soft);color:var(--theme-text);border:1rpx solid var(--theme-line);border-radius:24rpx;font-size:23rpx}.daylight-auto.selected{color:var(--theme-primary-strong)}@keyframes sheet-arrive{from{opacity:.7;transform:translateY(36%)}to{opacity:1;transform:translateY(0)}}@media(prefers-reduced-motion:reduce){.daylight-sheet{animation:none;transition:opacity .15s}}
`,"/components/theme-experience/index.json":`{"component":true}
`,"/components/profile-card/index.wxml":`<view class="profile-card" hover-class="profile-card--pressed" bindtap="onTap">
  <image class="profile-corner-goose" src="assets/daylight/goose.png" mode="aspectFit" />
  <view class="profile-top">
    <view class="profile-avatar-wrap">
      <image
        wx:if="{{user.avatar}}"
        class="profile-avatar-img"
        src="{{user.avatar}}"
        mode="aspectFill"
        lazy-load
      />
      <image wx:else class="profile-avatar-img" src="assets/daylight/goose.png" mode="aspectFill" />
      <view wx:if="{{user.verified}}" class="profile-verified-badge">
        <image src="assets/ui/icons/check-circle-fill.png" mode="aspectFit" />
      </view>
    </view>
    <view class="profile-info">
      <view class="profile-name-row">
        <text class="profile-nickname">{{user.nickname || '校园同学'}}</text>
      </view>
      <text class="profile-school">{{user.school || '未设置学校'}}</text>
    </view>
    <view
      class="profile-verify-btn {{user.verified ? 'profile-verify-btn--done' : ''}}"
      catchtap="onVerify"
    >
      <text>{{user.verified ? '已认证' : '校园认证'}}</text>
    </view>
  </view>

  <view class="profile-stats">
    <view class="profile-stat-item tap-scale" hover-class="stat-hover" catchtap="onStatTap" data-stat="posts">
      <image src="assets/ui/icons/note-pencil.png" mode="aspectFit" />
      <text class="profile-stat-value">{{user.postCount || 0}}</text>
      <text class="profile-stat-label">发布</text>
    </view>
    <view class="profile-stat-divider"></view>
    <view class="profile-stat-item tap-scale" hover-class="stat-hover" catchtap="onStatTap" data-stat="products">
      <image src="assets/ui/icons/package.png" mode="aspectFit" />
      <text class="profile-stat-value">{{user.productCount || 0}}</text>
      <text class="profile-stat-label">二手</text>
    </view>
    <view class="profile-stat-divider"></view>
    <view class="profile-stat-item tap-scale" hover-class="stat-hover" catchtap="onStatTap" data-stat="likes">
      <image src="assets/ui/icons/heart-fill.png" mode="aspectFit" />
      <text class="profile-stat-value">{{user.likeCount || 0}}</text>
      <text class="profile-stat-label">获赞</text>
    </view>
  </view>
</view>
`,"/components/profile-card/index.wxss":`/* Profile Card - Purple gradient user profile card */
.profile-card {
  padding: 36rpx 32rpx 28rpx;
  border-radius: 36rpx;
  background: linear-gradient(135deg, #7B61FF 0%, #A78BFA 55%, #FF7EC7 100%);
  box-shadow: 0 24rpx 64rpx rgba(123, 97, 255, 0.22);
  overflow: hidden;
  position: relative;
}

/* Decorative circle in background */
.profile-card::before {
  content: '';
  position: absolute;
  width: 200rpx;
  height: 200rpx;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.06);
  top: -40rpx;
  right: -30rpx;
}

.profile-card::after {
  content: '';
  position: absolute;
  width: 140rpx;
  height: 140rpx;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.04);
  bottom: -20rpx;
  left: 60rpx;
}

/* Top Section */
.profile-top {
  display: flex;
  align-items: center;
  position: relative;
  z-index: 1;
}

/* Avatar */
.profile-avatar-wrap {
  flex: none;
  position: relative;
}

.profile-avatar-img {
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  border: 4rpx solid rgba(255, 255, 255, 0.6);
}

.profile-avatar-fallback {
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  border: 4rpx solid rgba(255, 255, 255, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
}

.profile-avatar-fallback text {
  color: #FFFFFF;
  font-size: 48rpx;
  font-weight: 800;
}

.profile-verified-badge {
  position: absolute;
  right: -2rpx;
  bottom: -2rpx;
  width: 36rpx;
  height: 36rpx;
  border-radius: 50%;
  background: #6EE7B7;
  border: 3rpx solid #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
}

.profile-verified-badge text {
  color: #FFFFFF;
  font-size: 18rpx;
  font-weight: 800;
}

/* Info */
.profile-info {
  flex: 1;
  min-width: 0;
  margin-left: 24rpx;
}

.profile-name-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.profile-nickname {
  color: #FFFFFF;
  font-size: 36rpx;
  font-weight: 900;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.profile-school {
  display: block;
  margin-top: 8rpx;
  color: #FFFFFF;
  font-size: 24rpx;
  opacity: 0.86;
}

/* Verify Button */
.profile-verify-btn {
  flex: none;
  height: 56rpx;
  padding: 0 28rpx;
  border-radius: 28rpx;
  background: rgba(255, 255, 255, 0.92);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.15s ease, opacity 0.15s ease;
  position: relative;
  z-index: 1;
}

.profile-verify-btn:active {
  transform: scale(0.95);
  opacity: 0.88;
}

.profile-verify-btn text {
  color: #7B61FF;
  font-size: 24rpx;
  font-weight: 800;
  white-space: nowrap;
}

.profile-verify-btn--done {
  background: rgba(255, 255, 255, 0.2);
}

.profile-verify-btn--done text {
  color: #FFFFFF;
}

/* Stats Row */
.profile-stats {
  display: flex;
  align-items: center;
  justify-content: space-around;
  margin-top: 32rpx;
  padding-top: 28rpx;
  border-top: 1rpx solid rgba(255, 255, 255, 0.18);
  position: relative;
  z-index: 1;
}

.profile-stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
  transition: opacity 0.2s ease, transform 0.15s ease;
}

.stat-hover {
  opacity: 0.75;
  transform: scale(0.95);
}

.profile-stat-value {
  color: #FFFFFF;
  font-size: 34rpx;
  font-weight: 900;
}

.profile-stat-label {
  color: #FFFFFF;
  font-size: 22rpx;
  opacity: 0.78;
  margin-top: 6rpx;
}

.profile-stat-divider {
  width: 1rpx;
  height: 48rpx;
  background: rgba(255, 255, 255, 0.18);
  flex: none;
}

.profile-card {
  background: linear-gradient(135deg, var(--theme-primary-strong, #7B61FF) 0%, var(--theme-primary, #A78BFA) 58%, var(--theme-accent, #FF7EC7) 132%);
  box-shadow: 0 24rpx 64rpx var(--theme-shadow, rgba(123, 97, 255, 0.22));
}
.profile-verify-btn text { color: var(--theme-primary-strong, #7B61FF); }

/* Component redesign v2: white editorial profile card */
.profile-card { position: relative; overflow: hidden; padding: 30rpx 28rpx 26rpx; border: 1rpx solid var(--theme-line, rgba(225,214,194,.68)); border-radius: 40rpx; background: var(--theme-surface, rgba(255,255,255,.98)); box-shadow: 0 22rpx 58rpx var(--theme-shadow, rgba(83,67,38,.1)); transition: transform .2s ease; }
.profile-card::before,.profile-card::after { display: none; }
.profile-card--pressed { transform: translateY(2rpx) scale(.99); }
.profile-corner-goose { position: absolute; right: -24rpx; top: -30rpx; width: 142rpx; height: 142rpx; opacity: .1; transform: rotate(10deg); }
.profile-top { z-index: 2; padding-right: 2rpx; }
.profile-avatar-img,.profile-avatar-fallback { width: 112rpx; height: 112rpx; border: 5rpx solid rgba(255,255,255,.94); border-radius: 34rpx; background: var(--theme-soft, #f7f2e8); box-shadow: 0 12rpx 28rpx var(--theme-shadow, rgba(83,67,38,.12)); box-sizing: border-box; }
.profile-verified-badge { right: -5rpx; bottom: -5rpx; width: 38rpx; height: 38rpx; border: 4rpx solid var(--theme-surface, #fff); background: transparent; }
.profile-verified-badge image { width: 100%; height: 100%; }
.profile-info { margin-left: 22rpx; }
.profile-nickname { color: var(--theme-text, #202334); font-size: 34rpx; font-weight: 950; }
.profile-school { margin-top: 9rpx; color: var(--theme-muted, #7f899b); font-size: 23rpx; opacity: 1; }
.profile-verify-btn { height: 56rpx; padding: 0 22rpx; border: 1rpx solid var(--theme-line, rgba(225,214,194,.72)); border-radius: 18rpx; background: var(--theme-soft, #f6f1e7); }
.profile-verify-btn text { color: var(--theme-primary-strong, #a7792e); font-size: 21rpx; font-weight: 850; }
.profile-verify-btn--done { background: rgba(46,175,131,.1); }
.profile-verify-btn--done text { color: #2e9b77; }
.profile-stats { gap: 10rpx; margin-top: 26rpx; padding: 16rpx 8rpx; border: 0; border-radius: 26rpx; background: var(--theme-soft, #f8f4eb); }
.profile-stat-item { display: grid; grid-template-columns: 30rpx auto; grid-template-rows: auto auto; column-gap: 8rpx; text-align: left; }
.profile-stat-item image { grid-row: 1 / span 2; align-self: center; width: 27rpx; height: 27rpx; }
.profile-stat-item image { filter: var(--theme-icon-filter, none); }
.profile-verified-badge image { filter: none; }
.profile-stat-value { color: var(--theme-text, #2d3242); font-size: 27rpx; font-weight: 950; line-height: 1.1; }
.profile-stat-label { margin-top: 3rpx; color: var(--theme-muted, #8a94a5); font-size: 18rpx; opacity: 1; }
.profile-stat-divider { width: 1rpx; height: 48rpx; background: var(--theme-line, rgba(225,214,194,.72)); }
`,"/components/profile-card/index.json":`{
  "component": true
}
`,"/components/post-card/index.wxml":`<view class="post-card" hover-class="post-card--pressed" bindtap="onTap">
  <view class="post-head">
    <image wx:if="{{post.avatar}}" class="post-avatar-img" src="{{post.avatar}}" mode="aspectFill" lazy-load />
    <image wx:else class="post-avatar-img post-avatar-goose" src="assets/daylight/goose.png" mode="aspectFill" />

    <view class="post-user">
      <view class="post-user-top">
        <text class="post-nickname">{{post.nickname || '小同学'}}</text>
        <view class="post-topic-chip" wx:if="{{post.topic}}">
          <text>{{post.topic}}</text>
        </view>
      </view>
      <view class="post-meta">
        <text>{{post.createdAtText || '刚刚'}}</text>
        <view class="post-meta-dot"></view>
        <image src="assets/ui/icons/map-pin.png" mode="aspectFit" />
        <text>{{post.location || '校园内'}}</text>
      </view>
    </view>
    <view class="post-head-actions">
      <view class="post-save-btn {{post.isFavorited ? 'post-save-btn--active' : ''}} {{favoriteAnimating ? 'post-action-btn--bounce' : ''}}" catchtap="onFavorite">
        <image src="{{post.isFavorited ? 'assets/ui/icons/bookmark-simple-fill.png' : 'assets/ui/icons/bookmark-simple.png'}}" mode="aspectFit" />
      </view>
      <view class="post-more" catchtap="onTap"><image src="assets/ui/icons/dots-three.png" mode="aspectFit" /></view>
    </view>
  </view>

  <text class="post-content">{{post.content}}</text>

    <view class="post-images post-images--{{post.images.length}}" wx:if="{{post.images && post.images.length}}">
      <block wx:for="{{post.images}}" wx:for-item="img" wx:key="*this">
        <view class="post-img-wrap" wx:if="{{index < 3}}">
          <image
            class="post-img"
            src="{{img}}"
            mode="aspectFill"
            lazy-load
            data-current="{{img}}"
            data-urls="{{post.images}}"
            catchtap="onPreviewImage"
          />
          <view wx:if="{{index == 2 && post.images.length > 3}}" class="post-more-mask"><text>+{{post.images.length - 3}}</text></view>
        </view>
      </block>
    </view>

    <view class="post-inline-card" wx:else>
      <view class="inline-icon"><image src="assets/ui/icons/note-pencil.png" mode="aspectFit" /></view>
      <view class="inline-copy">
        <text class="inline-title">{{post.topic || '校园动态'}}</text>
        <text class="inline-desc">打开详情，和同学们继续聊聊</text>
      </view>
      <image class="inline-arrow" src="assets/ui/icons/caret-right.png" mode="aspectFit" />
    </view>

  <view class="post-actions">
    <view class="post-action-btn {{post.isLiked ? 'post-action-btn--liked' : ''}} {{likeAnimating ? 'post-action-btn--bounce' : ''}}" catchtap="onLike">
      <image src="{{post.isLiked ? 'assets/ui/icons/heart-fill.png' : 'assets/ui/icons/heart.png'}}" mode="aspectFit" />
      <text class="post-action-label">点赞</text>
      <text class="post-action-count">{{post.likeCount || 0}}</text>
    </view>
    <view class="post-action-separator"></view>
    <view class="post-action-btn" catchtap="onComment">
      <image src="assets/ui/icons/chat-circle.png" mode="aspectFit" />
      <text class="post-action-label">评论</text>
      <text class="post-action-count">{{post.commentCount || 0}}</text>
    </view>
    <view class="post-action-separator"></view>
    <button class="post-action-btn" open-type="share" data-id="{{post.id}}"><image src="assets/ui/icons/share-network.png" mode="aspectFit" /><text class="post-action-label">分享</text></button>
  </view>
</view>
`,"/components/post-card/index.wxss":`:host{display:block}.post-card{padding:28rpx;margin-bottom:20rpx;border:1rpx solid var(--theme-line,#dce6d8);border-radius:26rpx;background:var(--theme-surface,#fffefa);box-shadow:0 4rpx 16rpx rgba(55,80,54,.025)}.post-head{display:flex;align-items:center;gap:16rpx}.post-avatar-img{flex:none;width:72rpx;height:72rpx;border-radius:50%;background:var(--theme-soft,#e7efe2)}.post-user{flex:1;min-width:0}.post-user-top{display:flex;align-items:center;gap:12rpx;flex-wrap:wrap}.post-nickname{font-size:26rpx;font-weight:650;color:var(--theme-text,#293b2d)}.post-topic-chip{font-size:18rpx;padding:5rpx 12rpx;border-radius:8rpx;background:var(--theme-soft,#e7efe2);color:var(--theme-primary-strong,#45664a)}.post-meta{display:flex;align-items:center;gap:8rpx;margin-top:8rpx;font-size:19rpx;color:var(--theme-muted,#748270)}.post-meta image{width:18rpx;height:18rpx;opacity:.6}.post-meta-dot{width:4rpx;height:4rpx;background:var(--theme-line,#dce6d8);border-radius:50%;margin:0 4rpx}.post-head-actions{display:flex;align-items:center;gap:0}.post-save-btn,.post-more{display:flex;align-items:center;justify-content:center;width:72rpx;height:80rpx}.post-save-btn image,.post-more image{width:30rpx;height:30rpx;opacity:.6}.post-save-btn--active image{opacity:1}.post-content{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:4;overflow:hidden;margin-top:22rpx;font-size:27rpx;line-height:1.75;word-break:break-word;white-space:pre-wrap;color:var(--theme-text,#293b2d)}.post-images{display:flex;gap:10rpx;width:100%;margin-top:22rpx}.post-img-wrap{position:relative;overflow:hidden;flex:1;min-width:0;border-radius:16rpx;height:200rpx;background:var(--theme-soft,#e7efe2)}.post-images--1 .post-img-wrap{height:330rpx}.post-img{width:100%;height:100%}.post-more-mask{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(30,45,32,.45);color:#f8fbf5;font-size:32rpx}.post-inline-card{display:flex;gap:16rpx;align-items:center;margin-top:20rpx;padding:18rpx;border:1rpx solid var(--theme-line,#dce6d8);border-radius:16rpx;background:var(--theme-bg,#f4f7f0)}.inline-icon image{width:32rpx;height:32rpx;opacity:.6}.inline-copy{flex:1;display:flex;flex-direction:column;gap:5rpx}.inline-title{font-size:23rpx;color:var(--theme-primary-strong,#45664a)}.inline-desc{font-size:19rpx;color:var(--theme-muted,#748270)}.inline-arrow{width:20rpx;height:20rpx;opacity:.5}.post-actions{display:flex;align-items:center;justify-content:space-between;padding-top:14rpx;margin-top:20rpx;border-top:1rpx solid var(--theme-line,#dce6d8)}.post-action-btn{display:flex;align-items:center;justify-content:center;gap:9rpx;flex:1;min-height:80rpx;font-size:22rpx;color:var(--theme-muted,#748270)}.post-action-btn image{width:29rpx;height:29rpx;opacity:.65}.post-action-btn--liked{color:#b2634a}.post-action-count{font-size:21rpx;font-variant-numeric:tabular-nums}.post-action-separator{height:26rpx;width:1rpx;background:var(--theme-line,#dce6d8)}.post-card--pressed{background:var(--theme-bg,#f4f7f0)}.theme-night image{filter:var(--theme-icon-filter,none)}

button.post-action-btn{background:transparent;padding:0;border:0;line-height:1.5;font-weight:400}button.post-action-btn::after{border:0}
`,"/components/post-card/index.json":`{
  "component": true
}
`,"/components/empty-state/index.wxml":`<view class="empty-state">
  <view class="empty-state-panel">
    <view class="empty-state-illustration" wx:if="{{showImage}}">
      <image wx:if="{{imageUrl}}" class="empty-state-img" src="{{imageUrl}}" mode="aspectFit" lazy-load />
      <image wx:else class="empty-state-img" src="assets/daylight/goose.png" mode="aspectFit" />
    </view>
    <view class="empty-state-copy">
      <text class="empty-state-title">{{title}}</text>
      <text class="empty-state-desc" wx:if="{{desc}}">{{desc}}</text>
    </view>
    <view wx:if="{{buttonText}}" class="empty-state-btn" hover-class="empty-state-btn--pressed" bindtap="onAction">
      <image src="assets/ui/icons/note-pencil.png" mode="aspectFit" />
      <text>{{buttonText}}</text>
    </view>
  </view>
</view>
`,"/components/empty-state/index.wxss":`/* Empty State Component */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400rpx;
  padding: 60rpx 40rpx;
  text-align: center;
}

/* Illustration area */
.empty-state-illustration {
  width: 240rpx;
  height: 240rpx;
  margin-bottom: 32rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.empty-state-img {
  width: 100%;
  height: 100%;
}

.empty-state-goose {
  border: 6rpx solid rgba(255, 255, 255, 0.9);
  border-radius: 50%;
  box-shadow: 0 20rpx 54rpx var(--theme-shadow, rgba(123, 97, 255, 0.18));
  animation: gooseNod 3.8s ease-in-out infinite;
}

@keyframes gooseNod {
  0%, 100% { transform: translateY(0) rotate(-2deg); }
  50% { transform: translateY(-10rpx) rotate(2deg); }
}

/* Fallback illustration - abstract mascot shape */
.empty-state-placeholder {
  position: relative;
  width: 200rpx;
  height: 200rpx;
}

.empty-state-mascot {
  width: 160rpx;
  height: 160rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, rgba(123, 97, 255, 0.12), rgba(167, 139, 250, 0.08));
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}

.empty-state-dot {
  position: absolute;
  border-radius: 50%;
  animation: emptyDotFloat 3s ease-in-out infinite;
}

.empty-state-dot--1 {
  width: 24rpx;
  height: 24rpx;
  background: #A78BFA;
  top: 20rpx;
  right: 20rpx;
  animation-delay: 0s;
}

.empty-state-dot--2 {
  width: 16rpx;
  height: 16rpx;
  background: #FF7EC7;
  bottom: 30rpx;
  left: 16rpx;
  animation-delay: 0.8s;
}

.empty-state-dot--3 {
  width: 20rpx;
  height: 20rpx;
  background: #7DD3FC;
  top: 40rpx;
  left: 10rpx;
  animation-delay: 1.6s;
}

@keyframes emptyDotFloat {
  0%, 100% { transform: translateY(0); opacity: 0.7; }
  50% { transform: translateY(-12rpx); opacity: 1; }
}

/* Title */
.empty-state-title {
  color: var(--theme-text, #1E1E2E);
  font-size: 32rpx;
  font-weight: 800;
  margin-bottom: 12rpx;
}

/* Description */
.empty-state-desc {
  color: var(--theme-muted, #888888);
  font-size: 26rpx;
  line-height: 1.6;
  margin-bottom: 8rpx;
}

/* Action Button */
.empty-state-btn {
  margin-top: 32rpx;
  height: 76rpx;
  padding: 0 48rpx;
  border-radius: 38rpx;
  background: linear-gradient(135deg, var(--theme-primary, #7B61FF), var(--theme-primary-strong, #A78BFA));
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 12rpx 36rpx var(--theme-shadow, rgba(123, 97, 255, 0.2));
  transition: transform 0.15s ease, opacity 0.15s ease;
}

.empty-state-btn:active {
  transform: scale(0.95);
  opacity: 0.88;
}

.empty-state-btn text {
  color: #FFFFFF;
  font-size: 28rpx;
  font-weight: 700;
  white-space: nowrap;
}

/* Component redesign v2: reference-style warm elevated panel */
.empty-state { min-height: 360rpx; padding: 28rpx 18rpx; }
.empty-state-panel { box-sizing: border-box; width: 100%; padding: 34rpx 34rpx 38rpx; border: 1rpx solid var(--theme-line, rgba(225,214,194,.7)); border-radius: 42rpx; background: var(--theme-surface, rgba(255,255,255,.98)); box-shadow: 0 22rpx 64rpx var(--theme-shadow, rgba(83,67,38,.09)); }
.empty-state-illustration { width: 260rpx; height: 204rpx; margin: -10rpx auto 12rpx; }
.empty-state-img { width: 100%; height: 100%; border: 0; border-radius: 0; box-shadow: none; animation: emptyGooseFloat 4s ease-in-out infinite; }
.empty-state-copy { display: flex; flex-direction: column; align-items: center; }
.empty-state-title { margin: 0; color: var(--theme-text, #202334); font-size: 34rpx; font-weight: 900; line-height: 1.35; }
.empty-state-desc { max-width: 520rpx; margin: 12rpx 0 0; color: var(--theme-muted, #8d97aa); font-size: 24rpx; line-height: 1.55; }
.empty-state-btn { gap: 12rpx; min-width: 214rpx; height: 76rpx; margin: 28rpx auto 0; padding: 0 34rpx; border: 1rpx solid rgba(255,255,255,.8); border-radius: 24rpx; background: var(--theme-primary-strong, #cda34f); box-shadow: 0 12rpx 26rpx var(--theme-shadow, rgba(160,119,43,.2)); }
.empty-state-btn image { width: 30rpx; height: 30rpx; filter: brightness(0) invert(1); }
.empty-state-btn text { color: #fff; font-size: 26rpx; font-weight: 850; }
.empty-state-btn--pressed { transform: translateY(2rpx) scale(.97); opacity: .88; }
@keyframes emptyGooseFloat { 0%,100% { transform: translateY(0) rotate(-1deg); } 50% { transform: translateY(-7rpx) rotate(1deg); } }
`,"/components/empty-state/index.json":`{
  "component": true
}
`,"/components/product-card/index.wxml":`<view class="product-card" hover-class="product-card--pressed" bindtap="onTap">
  <view class="product-cover-wrap">
    <image class="product-cover" src="{{product.cover}}" mode="aspectFill" lazy-load />
    <view class="product-campus-chip"><text>校园闲置</text></view>
    <view class="product-fav-btn {{product.isFavorited ? 'product-fav-btn--active' : ''}} {{favoriteAnimating ? 'product-fav-btn--bounce' : ''}}" catchtap="onFavorite">
      <image src="{{product.isFavorited ? 'assets/ui/icons/star-fill.png' : 'assets/ui/icons/star.png'}}" mode="aspectFit" />
    </view>
  </view>
  <view class="product-body">
    <text class="product-title">{{product.title}}</text>
    <view class="product-price-row">
      <view class="product-price">
        <text class="product-price-symbol">¥</text>
        <text class="product-price-value">{{product.price}}</text>
      </view>
      <view class="product-condition" wx:if="{{product.condition}}"><text>{{product.condition}}</text></view>
    </view>
    <view class="product-seller">
      <image wx:if="{{product.sellerAvatar}}" class="product-seller-avatar" src="{{product.sellerAvatar}}" mode="aspectFill" lazy-load />
      <image wx:else class="product-seller-avatar product-seller-goose" src="assets/daylight/goose.png" mode="aspectFill" />
      <view class="product-seller-meta">
        <text class="product-seller-name">{{product.sellerName || '校园卖家'}}</text>
        <view class="product-location-row">
          <image src="assets/ui/icons/map-pin.png" mode="aspectFit" />
          <text class="product-location" wx:if="{{product.location}}">{{product.location}}</text>
          <text class="product-distance" wx:if="{{product.distance}}">{{product.distance}}</text>
        </view>
      </view>
    </view>
  </view>
</view>
`,"/components/product-card/index.wxss":`:host{display:block}.product-card{position:relative;overflow:hidden;border:1rpx solid var(--theme-line,#dce6d8);border-radius:24rpx;background:var(--theme-surface,#fffefa);box-shadow:0 4rpx 16rpx rgba(55,80,54,.025)}.product-cover-wrap{position:relative;width:100%;height:290rpx;background:var(--theme-soft,#e7efe2);overflow:hidden}.product-cover{width:100%;height:100%}.product-campus-chip{position:absolute;left:14rpx;top:14rpx;display:flex;align-items:center;min-height:36rpx;padding:5rpx 12rpx;border-radius:10rpx;background:rgba(255,254,249,.9);color:#52634b;font-size:17rpx}.product-fav-btn{position:absolute;right:10rpx;top:10rpx;display:flex;align-items:center;justify-content:center;width:70rpx;height:70rpx;border-radius:20rpx;background:rgba(255,254,249,.92)}.product-fav-btn image{width:30rpx;height:30rpx;opacity:.6}.product-fav-btn--active image{opacity:1}.product-body{padding:18rpx}.product-title{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;font-size:25rpx;line-height:1.5;min-height:75rpx;font-weight:550;color:var(--theme-text,#293b2d);word-break:break-word}.product-price-row{display:flex;align-items:center;justify-content:space-between;gap:8rpx;margin-top:12rpx}.product-price{display:flex;align-items:baseline;gap:2rpx;flex-shrink:0;font-variant-numeric:tabular-nums;color:#b25e3c}.product-price-symbol{font-size:21rpx}.product-price-value{font-size:33rpx;font-weight:700;letter-spacing:-1rpx}.product-condition{padding:5rpx 8rpx;background:var(--theme-soft,#e7efe2);border-radius:8rpx;font-size:17rpx;color:var(--theme-primary-strong,#45664a);white-space:nowrap}.product-seller{display:flex;align-items:center;gap:10rpx;margin-top:20rpx;padding-top:16rpx;border-top:1rpx solid var(--theme-line,#dce6d8)}.product-seller-avatar{flex:none;width:40rpx;height:40rpx;border-radius:50%;background:var(--theme-soft,#e7efe2)}.product-seller-meta{flex:1;min-width:0}.product-seller-name{display:block;font-size:19rpx;color:var(--theme-muted,#748270);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.product-location-row{display:flex;align-items:center;gap:4rpx;min-width:0;margin-top:5rpx;font-size:17rpx;color:var(--theme-muted,#748270)}.product-location-row image{flex:none;width:17rpx;height:17rpx;opacity:.6}.product-location{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.product-distance{white-space:nowrap}.product-card--pressed{opacity:.9}
`,"/components/product-card/index.json":`{
  "component": true
}
`,"/components/ui-search/index.wxml":`<view class="ui-search {{focused ? 'ui-search--focused' : ''}}">
  <view class="ui-search-box">
    <view class="ui-search-icon-wrap">
      <image class="ui-search-icon" src="assets/ui/icons/magnifying-glass.png" mode="aspectFit" />
    </view>
    <input
      class="ui-search-input"
      value="{{value}}"
      placeholder="{{placeholder}}"
      placeholder-class="ui-search-placeholder"
      confirm-type="search"
      bindinput="onInput"
      bindfocus="onFocus"
      bindblur="onBlur"
      bindconfirm="onConfirm"
    />
    <view
      wx:if="{{showButton}}"
      class="ui-search-btn"
      bindtap="onSearch"
    >
      <image src="assets/ui/icons/magnifying-glass.png" mode="aspectFit" />
      <text>搜索</text>
    </view>
  </view>
</view>
`,"/components/ui-search/index.wxss":`.ui-search {
  width: 100%;
}

.ui-search-box {
  display: flex;
  align-items: center;
  height: 78rpx;
  padding: 0 12rpx 0 24rpx;
  border-radius: 39rpx;
  background: rgba(255, 255, 255, 0.86);
  box-shadow: 0 12rpx 40rpx rgba(123, 97, 255, 0.08);
  backdrop-filter: blur(10rpx);
  -webkit-backdrop-filter: blur(10rpx);
  transition: box-shadow 0.25s ease;
}

.ui-search-icon {
  flex: none;
  width: 36rpx;
  height: 36rpx;
  position: relative;
  margin-right: 16rpx;
}

.ui-search-icon-circle {
  width: 24rpx;
  height: 24rpx;
  border: 4rpx solid #A78BFA;
  border-radius: 50%;
  position: absolute;
  top: 0;
  left: 0;
}

.ui-search-icon-line {
  width: 14rpx;
  height: 4rpx;
  background: #A78BFA;
  border-radius: 2rpx;
  position: absolute;
  bottom: 4rpx;
  right: 0;
  transform: rotate(45deg);
}

.ui-search-input {
  flex: 1;
  min-width: 0;
  height: 78rpx;
  font-size: 28rpx;
  color: #1E1E2E;
  background: transparent;
}

.ui-search-placeholder {
  color: #B8B8C8;
  font-size: 28rpx;
}

.ui-search-btn {
  flex: none;
  height: 56rpx;
  padding: 0 32rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 28rpx;
  background: linear-gradient(135deg, #7B61FF, #A78BFA);
  margin-left: 12rpx;
  transition: transform 0.15s ease, opacity 0.15s ease;
}

.ui-search-btn:active {
  transform: scale(0.95);
  opacity: 0.88;
}

.ui-search-btn text {
  color: #FFFFFF;
  font-size: 24rpx;
  font-weight: 700;
  white-space: nowrap;
}

.ui-search-box {
  background: var(--theme-surface, rgba(255, 255, 255, 0.86));
  box-shadow: 0 12rpx 40rpx var(--theme-shadow, rgba(123, 97, 255, 0.08));
}
.ui-search-icon-circle { border-color: var(--theme-primary, #A78BFA); }
.ui-search-icon-line { background: var(--theme-primary, #A78BFA); }
.ui-search-input { color: var(--theme-text, #1E1E2E); }
.ui-search-placeholder { color: var(--theme-muted, #B8B8C8); }
.ui-search-btn { background: linear-gradient(135deg, var(--theme-primary, #7B61FF), var(--theme-primary-strong, #A78BFA)); }

/* Component redesign v2: icon-led elevated search field */
.ui-search-box { height: 82rpx; padding: 0 10rpx 0 12rpx; border: 2rpx solid var(--theme-line, rgba(225,214,194,.7)); border-radius: 28rpx; background: var(--theme-surface, rgba(255,255,255,.96)); box-shadow: 0 12rpx 34rpx var(--theme-shadow, rgba(83,67,38,.08)); backdrop-filter: blur(14rpx); -webkit-backdrop-filter: blur(14rpx); transition: border-color .22s ease, box-shadow .22s ease, transform .22s ease; }
.ui-search--focused .ui-search-box { border-color: var(--theme-primary-strong, #cda34f); box-shadow: 0 16rpx 38rpx var(--theme-shadow, rgba(151,111,35,.14)); transform: translateY(-1rpx); }
.ui-search-icon-wrap { flex: none; display: flex; align-items: center; justify-content: center; width: 54rpx; height: 54rpx; margin-right: 8rpx; border-radius: 18rpx; background: var(--theme-soft, #f5efe2); }
.ui-search-icon { width: 27rpx; height: 27rpx; margin: 0; }
.ui-search-icon { filter: var(--theme-icon-filter, none); }
.ui-search-input { height: 82rpx; color: var(--theme-text, #202334); font-size: 27rpx; }
.ui-search-placeholder { color: var(--theme-muted, #9ca5b5); font-size: 26rpx; }
.ui-search-btn { gap: 8rpx; height: 58rpx; margin-left: 10rpx; padding: 0 24rpx; border-radius: 19rpx; background: var(--theme-primary-strong, #cda34f); box-shadow: 0 8rpx 20rpx var(--theme-shadow, rgba(151,111,35,.16)); }
.ui-search-btn image { width: 24rpx; height: 24rpx; filter: brightness(0) invert(1); }
.ui-search-btn text { font-size: 23rpx; font-weight: 850; }
.ui-search-icon-circle,.ui-search-icon-line { display: none; }
`,"/components/ui-search/index.json":`{
  "component": true
}
`,"/components/ui-category-grid/index.wxml":`<scroll-view class="ui-category-grid" scroll-x enhanced show-scrollbar="{{false}}">
  <view class="ui-category-goose-label">
    <image src="assets/daylight/goose.png" mode="aspectFill" />
    <text>鹅选</text>
  </view>
  <view class="ui-category-inner">
    <view
      class="ui-category-item"
      wx:for="{{displayItems}}"
      wx:key="key"
      data-item="{{item}}"
      bindtap="onSelect"
    >
      <view class="ui-category-icon">
        <image src="{{item.image}}" mode="aspectFit" />
        <text class="ui-category-hot" wx:if="{{item.hot}}">HOT</text>
      </view>
      <text class="ui-category-name">{{item.name}}</text>
      <text class="ui-category-desc" wx:if="{{item.desc}}">{{item.desc}}</text>
    </view>
  </view>
</scroll-view>
`,"/components/ui-category-grid/index.wxss":`.ui-category-grid {
  width: 100%;
  white-space: nowrap;
  border: 1rpx solid rgba(238, 232, 219, 0.72);
  border-radius: 44rpx;
  background: rgba(255, 255, 255, 0.97);
  box-shadow: 0 20rpx 70rpx rgba(81, 65, 36, 0.07);
}

.ui-category-inner {
  display: inline-flex;
  min-width: 100%;
  gap: 0;
  padding: 54rpx 14rpx 22rpx;
}

.ui-category-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 25%;
  min-width: 168rpx;
  flex: none;
  padding: 8rpx 2rpx 4rpx;
  border-radius: 28rpx;
  transition: transform 0.15s ease;
}

.ui-category-item:active {
  transform: scale(0.92);
}

.ui-category-icon {
  position: relative;
  width: 122rpx;
  height: 112rpx;
  border-radius: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: box-shadow 0.2s ease;
}
.ui-category-icon image { width: 118rpx; height: 108rpx; border-radius: 0; object-fit: contain; }
.ui-category-hot { position: absolute; top: -18rpx; left: 50%; min-width: 70rpx; height: 36rpx; padding: 0 10rpx; border-radius: 14rpx; color: #fff; background: #ff56a5; box-shadow: 0 6rpx 18rpx rgba(255,86,165,.28); font-size: 21rpx; font-weight: 900; line-height: 36rpx; text-align: center; }

.ui-category-name {
  display: block;
  margin-top: 8rpx;
  color: #171725;
  font-size: 27rpx;
  font-weight: 900;
  white-space: nowrap;
  max-width: 120rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  text-align: center;
}
.ui-category-desc { display: block; max-width: 150rpx; margin-top: 9rpx; overflow: hidden; color: #9aa7bd; font-size: 19rpx; line-height: 1.25; text-overflow: ellipsis; white-space: nowrap; }

/* Component redesign v2: goose curation marker */
.ui-category-grid { position: relative; overflow: visible; }
.ui-category-goose-label { position: absolute; z-index: 4; left: 20rpx; top: 12rpx; display: flex; align-items: center; height: 38rpx; padding-right: 12rpx; border-radius: 15rpx; background: var(--theme-soft, #f7f1e5); }
.ui-category-goose-label image { width: 38rpx; height: 38rpx; border: 2rpx solid rgba(255,255,255,.9); border-radius: 14rpx; }
.ui-category-goose-label text { margin-left: 6rpx; color: var(--theme-primary-strong, #9d762d); font-size: 18rpx; font-weight: 900; }
.ui-category-name { color: var(--theme-text, #202334); }
.ui-category-desc { color: var(--theme-muted, #98a2b4); }
`,"/components/ui-category-grid/index.json":`{
  "component": true
}
`,"/components/message-item/index.wxml":`<view class="message-item {{message.unread ? 'message-item--unread' : ''}}" hover-class="message-item--pressed" bindtap="onTap">
  <view class="message-avatar-wrap">
    <image wx:if="{{message.avatar}}" class="message-avatar-img" src="{{message.avatar}}" mode="aspectFill" lazy-load />
    <image wx:else class="message-avatar-img message-avatar-goose" src="assets/daylight/goose.png" mode="aspectFit" />
    <view class="message-type-badge">
      <image src="assets/ui/icons/envelope-simple.png" mode="aspectFit" />
    </view>
  </view>
  <view class="message-body">
    <view class="message-top">
      <text class="message-title">{{message.title}}</text>
      <text class="message-time">{{message.createdAtText}}</text>
    </view>
    <text class="message-summary">{{message.content}}</text>
  </view>
  <view wx:if="{{message.unread}}" class="message-unread"></view>
  <image class="message-arrow" src="assets/ui/icons/caret-right.png" mode="aspectFit" />
</view>
`,"/components/message-item/index.wxss":`/* Message Item */
.message-item {
  position: relative;
  display: flex;
  align-items: center;
  gap: 20rpx;
  padding: 24rpx 28rpx;
  transition: background 0.15s ease;
}

.message-item:active {
  background: rgba(123, 97, 255, 0.04);
}

/* Avatar */
.message-avatar-img {
  flex: none;
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  border: 2rpx solid rgba(123, 97, 255, 0.1);
}

.message-avatar-fallback {
  flex: none;
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #7B61FF, #FF7EC7);
  display: flex;
  align-items: center;
  justify-content: center;
}

.message-avatar-fallback text {
  color: #FFFFFF;
  font-size: 28rpx;
  font-weight: 800;
}

/* Body */
.message-body {
  flex: 1;
  min-width: 0;
}

.message-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.message-title {
  color: #1E1E2E;
  font-size: 28rpx;
  font-weight: 800;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex: 1;
  min-width: 0;
}

.message-time {
  flex: none;
  color: #B8B8C8;
  font-size: 22rpx;
}

.message-summary {
  display: block;
  margin-top: 8rpx;
  color: #888888;
  font-size: 24rpx;
  line-height: 1.5;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Unread Dot */
.message-unread {
  flex: none;
  width: 16rpx;
  height: 16rpx;
  border-radius: 50%;
  background: #FF7EC7;
  box-shadow: 0 4rpx 12rpx rgba(255, 126, 199, 0.4);
}

/* Divider */
.message-divider {
  position: absolute;
  bottom: 0;
  left: 128rpx;
  right: 28rpx;
  height: 1rpx;
  background: rgba(123, 97, 255, 0.06);
}

.message-item:active { background: var(--theme-soft, rgba(123, 97, 255, 0.04)); }
.message-avatar-img { border-color: var(--theme-line, rgba(123, 97, 255, 0.1)); }
.message-avatar-fallback { background: linear-gradient(135deg, var(--theme-primary, #7B61FF), var(--theme-primary-strong, #FF7EC7)); }
.message-title { color: var(--theme-text, #1E1E2E); }
.message-time,
.message-summary { color: var(--theme-muted, #888888); }
.message-unread { background: var(--theme-accent, #FF7EC7); }
.message-divider { background: var(--theme-line, rgba(123, 97, 255, 0.06)); }

/* Component redesign v2: independent message card */
.message-item { position: relative; gap: 20rpx; margin: 0 0 16rpx; padding: 22rpx 22rpx; border: 1rpx solid var(--theme-line, rgba(225,214,194,.68)); border-radius: 30rpx; background: var(--theme-surface, rgba(255,255,255,.98)); box-shadow: 0 12rpx 34rpx var(--theme-shadow, rgba(83,67,38,.07)); transition: transform .18s ease, box-shadow .18s ease; }
.message-item--unread { border-color: var(--theme-primary, #e4bd64); box-shadow: 0 14rpx 38rpx var(--theme-shadow, rgba(151,111,35,.12)); }
.message-item--pressed { transform: translateY(2rpx) scale(.985); }
.message-avatar-wrap { position: relative; flex: none; width: 86rpx; height: 86rpx; }
.message-avatar-img { width: 86rpx; height: 86rpx; border: 3rpx solid rgba(255,255,255,.9); border-radius: 28rpx; background: var(--theme-soft, #f7f2e8); box-shadow: 0 8rpx 20rpx var(--theme-shadow, rgba(83,67,38,.1)); box-sizing: border-box; }
.message-avatar-goose { padding: 5rpx; }
.message-type-badge { position: absolute; right: -6rpx; bottom: -5rpx; display: flex; align-items: center; justify-content: center; width: 34rpx; height: 34rpx; border: 3rpx solid var(--theme-surface, #fff); border-radius: 12rpx; background: var(--theme-primary, #e4bd64); }
.message-type-badge image { width: 20rpx; height: 20rpx; filter: brightness(0) invert(1); }
.message-title { color: var(--theme-text, #202334); font-size: 28rpx; font-weight: 900; }
.message-time { color: var(--theme-muted, #a1a8b5); font-size: 20rpx; }
.message-summary { margin-top: 9rpx; padding-right: 26rpx; color: var(--theme-muted, #7e899c); font-size: 23rpx; }
.message-unread { position: absolute; right: 38rpx; top: 50%; width: 13rpx; height: 13rpx; background: #ff5c9f; transform: translateY(-50%); box-shadow: 0 4rpx 12rpx rgba(255,92,159,.34); }
.message-arrow { flex: none; width: 24rpx; height: 24rpx; opacity: .72; }
.message-arrow { filter: var(--theme-icon-filter, none); }
.message-divider { display: none; }
`,"/components/message-item/index.json":`{
  "component": true
}
`,"/components/floating-publish/index.wxml":`<view
  wx:if="{{show}}"
  class="floating-publish"
  style="padding-bottom:{{safeAreaBottom}}px;"
  bindtap="onTap"
>
  <view class="floating-publish-pill" hover-class="floating-publish-pill--pressed">
    <view class="floating-publish-mascot">
      <image class="floating-publish-goose" src="assets/daylight/goose.png" mode="aspectFit" />
    </view>
    <view class="floating-publish-copy">
      <text class="floating-publish-title">发布</text>
      <text class="floating-publish-subtitle">分享校园新鲜事</text>
    </view>
    <view class="floating-publish-add">
      <image src="assets/ui/icons/plus.png" mode="aspectFit" />
    </view>
  </view>
</view>
`,"/components/floating-publish/index.wxss":`.floating-publish {
  position: fixed;
  left: 50%;
  bottom: 36rpx;
  z-index: 100;
  transform: translateX(-50%);
}

.floating-publish-circle {
  width: 112rpx;
  height: 112rpx;
  border-radius: 50%;
  border: 6rpx solid rgba(255, 255, 255, 0.92);
  background: var(--theme-surface, #ffffff);
  box-shadow: 0 16rpx 48rpx var(--theme-shadow, rgba(31, 124, 255, 0.30));
  display: flex;
  align-items: center;
  justify-content: center;
  animation: breathPulse 2.5s ease-in-out infinite;
  transition: transform 0.15s ease;
}

.floating-publish-circle:active {
  transform: scale(0.9);
}

.floating-publish-plus {
  position: absolute;
  right: -4rpx;
  bottom: -2rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 42rpx;
  height: 42rpx;
  border: 4rpx solid #ffffff;
  border-radius: 50%;
  color: #FFFFFF;
  background: var(--theme-primary-strong, #1f7cff);
  font-size: 32rpx;
  font-weight: 700;
  line-height: 1;
  margin-top: -4rpx;
}

.floating-publish-goose {
  width: 100%;
  height: 100%;
  border-radius: 50%;
}

@keyframes breathPulse {
  0%, 100% {
    transform: scale(1);
    box-shadow: 0 16rpx 48rpx rgba(31, 124, 255, 0.30);
  }
  50% {
    transform: scale(1.06);
    box-shadow: 0 20rpx 60rpx rgba(31, 124, 255, 0.38);
  }
}

/* Component redesign v2: compact mascot action capsule */
.floating-publish { bottom: 30rpx; width: 388rpx; }
.floating-publish-pill { position: relative; display: flex; align-items: center; width: 100%; height: 92rpx; padding: 0 18rpx 0 12rpx; border: 4rpx solid rgba(255,255,255,.92); border-radius: 32rpx; background: var(--theme-surface, rgba(255,255,255,.98)); box-shadow: 0 22rpx 54rpx var(--theme-shadow, rgba(83,67,38,.22)); box-sizing: border-box; transition: transform .2s ease, box-shadow .2s ease; }
.floating-publish-pill--pressed { transform: translateY(3rpx) scale(.97); box-shadow: 0 12rpx 32rpx var(--theme-shadow, rgba(83,67,38,.17)); }
.floating-publish-mascot { flex: none; width: 94rpx; height: 102rpx; align-self: flex-end; margin-right: 12rpx; overflow: visible; }
.floating-publish-goose { width: 100%; height: 100%; border-radius: 0; animation: publishGoose 3.5s ease-in-out infinite; }
.floating-publish-copy { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.floating-publish-title { color: var(--theme-text, #202334); font-size: 29rpx; font-weight: 900; line-height: 1.2; }
.floating-publish-subtitle { margin-top: 5rpx; color: var(--theme-muted, #8c96a8); font-size: 20rpx; white-space: nowrap; }
.floating-publish-add { flex: none; display: flex; align-items: center; justify-content: center; width: 52rpx; height: 52rpx; border-radius: 18rpx; background: var(--theme-primary-strong, #cda34f); box-shadow: 0 9rpx 22rpx var(--theme-shadow, rgba(169,126,46,.22)); }
.floating-publish-add image { width: 26rpx; height: 26rpx; }
@keyframes publishGoose { 0%,100% { transform: translateY(0) rotate(-1deg); } 50% { transform: translateY(-5rpx) rotate(1deg); } }
`,"/components/floating-publish/index.json":`{
  "component": true
}
`,"/components/success-modal/index.wxml":`<view wx:if="{{show}}" class="success-modal-overlay" catchtap="onClose">
  <view class="success-modal-card" catchtap="preventBubble">
    <view class="success-modal-illustration">
      <image class="success-modal-goose" src="assets/daylight/goose.png" mode="aspectFit" />
    </view>
    <text class="success-modal-title">{{title}}</text>
    <text class="success-modal-desc" wx:if="{{description}}">{{description}}</text>
    <view class="success-modal-buttons">
      <view class="success-modal-btn success-modal-btn--secondary" bindtap="onAction2">
        <text>{{buttonText2}}</text>
      </view>
      <view class="success-modal-btn success-modal-btn--primary" bindtap="onAction1">
        <text>{{buttonText1}}</text>
      </view>
    </view>
  </view>
</view>
`,"/components/success-modal/index.wxss":`/* Success Modal */
.success-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 60rpx;
  background: rgba(30, 30, 46, 0.35);
  backdrop-filter: blur(8rpx);
  -webkit-backdrop-filter: blur(8rpx);
  animation: modalFadeIn 0.3s ease;
}

@keyframes modalFadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.success-modal-card {
  width: 100%;
  padding: 52rpx 40rpx 40rpx;
  border-radius: 40rpx;
  background: var(--theme-surface, #FFFFFF);
  box-shadow: 0 32rpx 80rpx var(--theme-shadow, rgba(123, 97, 255, 0.18));
  text-align: center;
  animation: modalPopIn 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
}

@keyframes modalPopIn {
  from {
    opacity: 0;
    transform: scale(0.8) translateY(30rpx);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

/* Illustration */
.success-modal-illustration {
  position: relative;
  width: 200rpx;
  height: 200rpx;
  margin: 0 auto 28rpx;
}

.success-modal-goose {
  width: 176rpx;
  height: 176rpx;
  margin: 12rpx;
  border: 6rpx solid rgba(255, 255, 255, 0.92);
  border-radius: 50%;
  box-shadow: 0 18rpx 44rpx var(--theme-shadow, rgba(123, 97, 255, 0.18));
}

.success-modal-circle {
  width: 160rpx;
  height: 160rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, rgba(123, 97, 255, 0.12), rgba(110, 231, 183, 0.12));
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}

.success-modal-check {
  position: absolute;
  right: 2rpx;
  bottom: 4rpx;
  width: 58rpx;
  height: 58rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--theme-primary, #7B61FF), var(--theme-primary-strong, #6EE7B7));
  display: flex;
  align-items: center;
  justify-content: center;
}

.success-modal-check text {
  color: #FFFFFF;
  font-size: 44rpx;
  font-weight: 700;
}

/* Sparkles */
.success-modal-sparkle {
  position: absolute;
  border-radius: 50%;
  animation: sparkleFloat 2s ease-in-out infinite;
}

.success-modal-sparkle--1 {
  width: 20rpx;
  height: 20rpx;
  background: #FFB347;
  top: 8rpx;
  right: 16rpx;
  animation-delay: 0s;
}

.success-modal-sparkle--2 {
  width: 14rpx;
  height: 14rpx;
  background: #FF7EC7;
  bottom: 20rpx;
  left: 12rpx;
  animation-delay: 0.6s;
}

.success-modal-sparkle--3 {
  width: 18rpx;
  height: 18rpx;
  background: #7DD3FC;
  top: 24rpx;
  left: 8rpx;
  animation-delay: 1.2s;
}

@keyframes sparkleFloat {
  0%, 100% {
    transform: translateY(0) scale(1);
    opacity: 0.8;
  }
  50% {
    transform: translateY(-10rpx) scale(1.2);
    opacity: 1;
  }
}

/* Title */
.success-modal-title {
  display: block;
  color: var(--theme-text, #1E1E2E);
  font-size: 38rpx;
  font-weight: 900;
  margin-bottom: 36rpx;
}

/* Buttons */
.success-modal-buttons {
  display: flex;
  gap: 20rpx;
}

.success-modal-btn {
  flex: 1;
  height: 88rpx;
  border-radius: 44rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.15s ease, opacity 0.15s ease;
}

.success-modal-btn:active {
  transform: scale(0.96);
  opacity: 0.88;
}

.success-modal-btn--primary {
  background: linear-gradient(135deg, var(--theme-primary, #7B61FF), var(--theme-primary-strong, #A78BFA));
  box-shadow: 0 12rpx 36rpx var(--theme-shadow, rgba(123, 97, 255, 0.2));
}

.success-modal-btn--primary text {
  color: #FFFFFF;
  font-size: 28rpx;
  font-weight: 800;
}

.success-modal-btn--secondary {
  background: var(--theme-soft, #F7F7FF);
}

.success-modal-btn--secondary text {
  color: var(--theme-primary-strong, #7B61FF);
  font-size: 28rpx;
  font-weight: 700;
}

/* Component redesign v2: illustration-led confirmation */
.success-modal-overlay { padding: 56rpx; background: rgba(27,29,37,.46); backdrop-filter: blur(12rpx); -webkit-backdrop-filter: blur(12rpx); }
.success-modal-card { box-sizing: border-box; padding: 34rpx 34rpx 32rpx; border: 1rpx solid rgba(255,255,255,.72); border-radius: 44rpx; background: var(--theme-surface, #fff); box-shadow: 0 34rpx 90rpx rgba(19,21,29,.24); }
.success-modal-illustration { width: 270rpx; height: 224rpx; margin: -10rpx auto 6rpx; }
.success-modal-goose { width: 100%; height: 100%; margin: 0; border: 0; border-radius: 0; box-shadow: none; animation: successGoose 3.4s ease-in-out infinite; }
.success-modal-check,.success-modal-circle { display: none; }
.success-modal-title { margin: 0; color: var(--theme-text, #202334); font-size: 38rpx; font-weight: 950; line-height: 1.3; }
.success-modal-desc { display: block; margin: 12rpx auto 30rpx; color: var(--theme-muted, #8993a5); font-size: 24rpx; line-height: 1.5; }
.success-modal-buttons { gap: 16rpx; }
.success-modal-btn { height: 80rpx; border-radius: 24rpx; }
.success-modal-btn--primary { background: var(--theme-primary-strong, #cda34f); box-shadow: 0 12rpx 28rpx var(--theme-shadow, rgba(151,111,35,.2)); }
.success-modal-btn--secondary { border: 1rpx solid var(--theme-line, rgba(225,214,194,.72)); background: var(--theme-soft, #f7f2e8); }
.success-modal-btn--secondary text { color: var(--theme-text, #4b4f5d); }
@keyframes successGoose { 0%,100% { transform: translateY(0) rotate(-1deg); } 50% { transform: translateY(-6rpx) rotate(1deg); } }
`,"/components/success-modal/index.json":`{
  "component": true
}
`,"/components/ui-banner/index.wxml":`<view class="ui-banner ui-banner--{{gradient}}" bindtap="onTap">
  <view class="ui-banner-body">
    <view class="ui-banner-text">
      <view class="ui-banner-kicker">
        <image src="assets/daylight/goose.png" mode="aspectFill" />
        <text>校园鹅推荐</text>
      </view>
      <text class="ui-banner-title">{{title}}</text>
      <text class="ui-banner-subtitle" wx:if="{{subtitle}}">{{subtitle}}</text>
      <view wx:if="{{buttonText}}" class="ui-banner-btn" catchtap="onAction">
        <text>{{buttonText}}</text>
        <image src="assets/ui/icons/caret-right.png" mode="aspectFit" />
      </view>
    </view>
    <view class="ui-banner-media">
      <image wx:if="{{imageUrl}}" class="ui-banner-image" src="{{imageUrl}}" mode="aspectFill" lazy-load />
      <image wx:else class="ui-banner-goose" src="{{mascotUrl}}" mode="aspectFit" />
      <view class="ui-banner-mascot-slot"><slot name="mascot"></slot></view>
    </view>
  </view>
</view>
`,"/components/ui-banner/index.wxss":`.ui-banner {
  position: relative;
  height: 280rpx;
  border-radius: 36rpx;
  overflow: hidden;
  animation: bannerFloat 4s ease-in-out infinite;
}

@keyframes bannerFloat {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-6rpx); }
}

.ui-banner-bg {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
}

.ui-banner-image {
  width: 100%;
  height: 100%;
}

.ui-banner-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
}

/* Brand gradient */
.ui-banner--brand {
  background: linear-gradient(135deg, #7B61FF 0%, #A78BFA 52%, #FF7EC7 100%);
}
.ui-banner--brand .ui-banner-overlay {
  background: linear-gradient(90deg, rgba(123, 97, 255, 0.72) 0%, rgba(167, 139, 250, 0.36) 100%);
}

/* Blue-purple gradient */
.ui-banner--blue {
  background: linear-gradient(135deg, #7DD3FC 0%, #7B61FF 52%, #A78BFA 100%);
}
.ui-banner--blue .ui-banner-overlay {
  background: linear-gradient(90deg, rgba(125, 211, 252, 0.5) 0%, rgba(123, 97, 255, 0.3) 100%);
}

/* Green-purple gradient */
.ui-banner--green {
  background: linear-gradient(135deg, #6EE7B7 0%, #7B61FF 52%, #A78BFA 100%);
}
.ui-banner--green .ui-banner-overlay {
  background: linear-gradient(90deg, rgba(110, 231, 183, 0.5) 0%, rgba(123, 97, 255, 0.3) 100%);
}

/* Market gradient: purple-blue-orange */
.ui-banner--market {
  background: linear-gradient(135deg, #7B61FF 0%, #7DD3FC 54%, #FFB347 100%);
}
.ui-banner--market .ui-banner-overlay {
  background: linear-gradient(90deg, rgba(123, 97, 255, 0.68) 0%, rgba(125, 211, 252, 0.28) 100%);
}

.ui-banner-body {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 100%;
  padding: 40rpx 36rpx;
}

.ui-banner-text {
  flex: 1;
  min-width: 0;
}

.ui-banner-title {
  display: block;
  color: #FFFFFF;
  font-size: 48rpx;
  font-weight: 900;
  line-height: 1.15;
  text-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.1);
}

.ui-banner-subtitle {
  display: block;
  color: #FFFFFF;
  font-size: 26rpx;
  margin-top: 12rpx;
  opacity: 0.92;
  line-height: 1.5;
}

.ui-banner-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 56rpx;
  padding: 0 32rpx;
  margin-top: 24rpx;
  border-radius: 28rpx;
  background: rgba(255, 255, 255, 0.95);
  transition: transform 0.15s ease, opacity 0.15s ease;
}

.ui-banner-btn:active {
  transform: scale(0.95);
  opacity: 0.88;
}

.ui-banner-btn text {
  color: #7B61FF;
  font-size: 24rpx;
  font-weight: 800;
  white-space: nowrap;
}

.ui-banner-mascot {
  flex: none;
  width: 200rpx;
  height: 180rpx;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

.ui-banner--brand,
.ui-banner--blue,
.ui-banner--green,
.ui-banner--market {
  background: linear-gradient(135deg, var(--theme-primary-strong, #7B61FF), var(--theme-primary, #A78BFA), var(--theme-accent, #FFB347));
  box-shadow: 0 20rpx 54rpx var(--theme-shadow, rgba(123, 97, 255, 0.18));
}
.ui-banner--brand .ui-banner-overlay,
.ui-banner--blue .ui-banner-overlay,
.ui-banner--green .ui-banner-overlay,
.ui-banner--market .ui-banner-overlay {
  background: linear-gradient(90deg, rgba(31, 36, 47, 0.42), transparent 82%);
}
.ui-banner-btn text { color: var(--theme-primary-strong, #7B61FF); }

/* Component redesign v2: split editorial card, no decorative CSS art */
.ui-banner { height: 286rpx; overflow: hidden; border: 1rpx solid var(--theme-line, rgba(225,214,194,.7)); border-radius: 40rpx; background: var(--theme-surface, rgba(255,255,255,.98)); box-shadow: 0 22rpx 58rpx var(--theme-shadow, rgba(83,67,38,.1)); animation: none; }
.ui-banner--brand,.ui-banner--blue,.ui-banner--green,.ui-banner--market { background: var(--theme-surface, rgba(255,255,255,.98)); }
.ui-banner-body { box-sizing: border-box; height: 100%; padding: 26rpx 24rpx 24rpx 30rpx; }
.ui-banner-text { position: relative; z-index: 2; flex: 1.25; }
.ui-banner-kicker { display: inline-flex; align-items: center; height: 42rpx; padding: 0 13rpx 0 5rpx; border-radius: 15rpx; background: var(--theme-soft, #f6f1e7); }
.ui-banner-kicker image { width: 33rpx; height: 33rpx; border: 2rpx solid #fff; border-radius: 12rpx; }
.ui-banner-kicker text { margin-left: 8rpx; color: var(--theme-primary-strong, #a7792e); font-size: 19rpx; font-weight: 850; }
.ui-banner-title { margin-top: 16rpx; color: var(--theme-text, #202334); font-size: 40rpx; font-weight: 950; line-height: 1.18; text-shadow: none; }
.ui-banner-subtitle { margin-top: 9rpx; color: var(--theme-muted, #7d879a); font-size: 23rpx; line-height: 1.4; opacity: 1; }
.ui-banner-btn { gap: 7rpx; height: 52rpx; margin-top: 18rpx; padding: 0 20rpx; border: 1rpx solid var(--theme-line, rgba(225,214,194,.72)); border-radius: 17rpx; background: var(--theme-soft, #f7f2e8); }
.ui-banner-btn text { color: var(--theme-text, #4c4f5d); font-size: 21rpx; }
.ui-banner-btn image { width: 20rpx; height: 20rpx; }
.ui-banner-btn image { filter: var(--theme-icon-filter, none); }
.ui-banner-media { position: relative; flex: .8; align-self: stretch; min-width: 0; overflow: hidden; border-radius: 28rpx; background: var(--theme-soft, #f8f2e6); }
.ui-banner-image { width: 100%; height: 100%; }
.ui-banner-goose { width: 118%; height: 118%; margin: -9% 0 0 -9%; animation: bannerGoose 4s ease-in-out infinite; }
.ui-banner-mascot-slot { position: absolute; inset: 0; }
.ui-banner-overlay,.ui-banner-bg,.ui-banner-mascot { display: none; }
@keyframes bannerGoose { 0%,100% { transform: translateY(0) rotate(-1deg); } 50% { transform: translateY(-5rpx) rotate(1deg); } }
`,"/components/ui-banner/index.json":`{
  "component": true
}
`,"assets/daylight/manifest.json":`{
  "generation": "built-in image_gen",
  "assets": [
    {
      "file": "assets/daylight/bag.jpg",
      "bytes": 153176
    },
    {
      "file": "assets/daylight/books.jpg",
      "bytes": 167543
    },
    {
      "file": "assets/daylight/goose.png",
      "bytes": 294957
    },
    {
      "file": "assets/daylight/headphones.jpg",
      "bytes": 129114
    },
    {
      "file": "assets/daylight/lamp.jpg",
      "bytes": 98040
    },
    {
      "file": "assets/daylight/morning.jpg",
      "bytes": 269449
    },
    {
      "file": "assets/daylight/night.jpg",
      "bytes": 336182
    },
    {
      "file": "assets/daylight/noon.jpg",
      "bytes": 331554
    },
    {
      "file": "assets/daylight/tablet.jpg",
      "bytes": 107255
    }
  ],
  "hero_prompts": {
    "mode": "built-in image_gen",
    "prompts": {
      "mascot": "Use case: stylized-concept. Create one premium 3D clay/porcelain goose character asset for an original Chinese university community app named Campus Circle. A charming small white goose with a rounded pear-shaped body, long gently curved neck, tiny black oval eyes, warm apricot beak and feet. Soft matte ivory feathers, sculptural simplicity, one sage-green silk scarf and a small cream canvas book satchel. Three-quarter view, standing and raising one wing in a friendly greeting, full body visible, centered with generous transparent padding. Sophisticated charming designer toy rendered with soft natural light, subtle tactile surface and delicate soft contact shadow. Polished contemporary mobile product illustration, not a cartoon screenshot. Genuinely transparent background. No text, no logos, no UI, no panels, no border.",
      "morning": "Use case: stylized-concept. Asset type: wide cinematic mobile app hero background, landscape 3:2, high resolution. A premium miniature university campus at sunrise rendered in refined matte porcelain and soft 3D clay with beautiful realistic lighting, airy mint-sage and pale cyan sky, warm pale apricot sunlight, delicate translucent morning mist, a simple modern university library in pale limestone, a curved campus path and young trees. On the RIGHT THIRD only stands one charming small white goose with rounded pear-shaped ivory body, long gently curved neck, tiny black oval eyes, warm apricot beak and feet, sage-green silk scarf and cream canvas book satchel, raising a wing. Left 55 percent is quiet expansive mint-blue sky and soft light haze for an overlay headline, no objects in that copy area. Strong composed scene depth, understated editorial art direction, minimal rich details, soft diffuse morning light, dreamlike but tasteful. No text, no letters, no logo, no UI, no frame. Full-bleed scene.",
      "noon": "Use case: stylized-concept. Asset type: wide cinematic mobile app hero background, landscape 3:2, high resolution. A premium miniature university campus at golden afternoon rendered in refined matte porcelain and soft 3D clay with beautiful realistic lighting, buttery ivory sky flowing into peach and soft terracotta, warm sunbeams, a simple modern university library in pale limestone, curved campus path and young trees. On the RIGHT THIRD only stands one charming small white goose with rounded pear-shaped ivory body, long gently curved neck, tiny black oval eyes, warm apricot beak and feet, sage-green silk scarf and cream canvas book satchel, carrying two small books. Left 55 percent is quiet expansive ivory-peach sky and warm light for overlay headline, no objects in that copy area. Strong composed scene depth, understated editorial art direction, minimal rich details, late afternoon sunshine casting elegant long shadows, dreamlike but tasteful. No text, no letters, no logo, no UI, no frame. Full-bleed scene.",
      "night": "Use case: stylized-concept. Asset type: wide cinematic mobile app hero background, landscape 3:2, high resolution. A premium miniature university campus at blue hour night rendered in refined matte porcelain and soft 3D clay with beautiful realistic lighting, a luminous deep indigo sky fading to lavender at horizon, delicate crescent moon and very few tiny stars, softly lit windows of a simple modern university library, curved campus path with a few warm glowing lanterns and trees. On the RIGHT THIRD only stands one charming small white goose with rounded pear-shaped ivory body, long gently curved neck, tiny black oval eyes, warm apricot beak and feet, sage-green silk scarf and cream canvas book satchel, holding a small glowing warm lantern. Left 55 percent is quiet expansive indigo-lavender sky for overlay headline, no objects in that copy area. Strong composed scene depth, exquisite warm/cool lighting contrast, understated editorial art direction, peaceful inviting campus evening. No text, no letters, no logo, no UI, no frame. Full-bleed scene."
    }
  },
  "product_prompts": {
    "mode": "built-in image_gen",
    "prompts": [
      [
        "tablet",
        "A slim modern sky-blue 11 inch tablet in three quarter angle, its screen displaying a simple soft blue-to-lilac abstract gradient, paired with a plain white stylus. No text or brands."
      ],
      [
        "books",
        "A carefully composed short stack of four university mathematics and English textbooks, cream linen paper covers with subtle sage and sand spines, a simple pencil and one bookmark. No legible cover text."
      ],
      [
        "lamp",
        "A sculptural white aluminium articulated desk lamp switched on, a small pool of warm light illuminating the base and one corner of a blank notebook. Restrained modern design."
      ],
      [
        "headphones",
        "A pair of premium over-ear charcoal grey wireless headphones, softly padded ear cups and minimal clean silhouette, placed at a three quarter angle with a closed dark grey carry case."
      ],
      [
        "bag",
        "A soft ivory canvas university shoulder tote bag, two handles, stitched natural texture, a tiny sage loop tag and one book peeking from the opening. Clean gently used condition, no logos."
      ]
    ]
  },
  "references": [
    "https://developer.apple.com/design/human-interface-guidelines/materials",
    "https://developer.apple.com/design/human-interface-guidelines/motion",
    "https://github.com/farkasseb/liquid-glass-skill/blob/main/references/design-rules.md"
  ],
  "notes": [
    "Nine newly generated project-owned illustration and sample-product assets.",
    "Existing user-supplied listing photos are not recolored by time of day.",
    "The local sample database has been updated to use these assets."
  ]
}`,"/pages/wall-review/index.wxml":`<view class="{{themeClass}} page review-page fade-rise" style="{{themeStyle}}">
  <!-- Nav Bar -->
  <ui-navbar title="审核管理" bind:back="goBack" />

  <!-- Stats Banner -->
  <view class="stats-banner glass-card fade-rise-soft">
    <view class="banner-bg"></view>
    <view class="banner-content">
      <view class="banner-left">
        <text class="banner-title">待审核动态</text>
        <text class="banner-desc">按投稿顺序逐条处理，通过后公开展示</text>
      </view>
      <view class="banner-stat">
        <text class="stat-num">{{total}}</text>
        <text class="stat-label">待处理</text>
      </view>
    </view>
  </view>

  <!-- Loading Skeleton -->
  <view class="skeleton-list" wx:if="{{loading && !posts.length}}">
    <view class="skeleton-card glass-card skeleton-breath stagger-item" wx:for="{{[1,2,3]}}" wx:key="*this" style="animation-delay: {{index * 0.08}}s; height:300rpx; margin-bottom:20rpx; border-radius:32rpx;"></view>
  </view>

  <!-- Error -->
  <view class="error-section" wx:if="{{!loading && error && !posts.length}}">
    <empty-state title="加载失败" desc="{{error}}" buttonText="重试" bind:action="retryLoad" />
  </view>

  <!-- Review List -->
  <view class="review-list" wx:if="{{posts.length}}">
    <view class="review-card glass-card fade-rise-soft stagger-item" wx:for="{{posts}}" wx:key="id" style="animation-delay: {{index * 0.05}}s">
      <!-- Header -->
      <view class="review-head">
        <view class="review-meta">
          <view class="review-type type-{{item.type}}">
            <text>{{item.typeLabel}}</text>
          </view>
          <text class="review-time">{{item.createdAt}}</text>
        </view>
        <view class="review-author">
          <text>投稿人 #{{item.authorId}}</text>
        </view>
      </view>

      <!-- Content -->
      <text class="review-content">{{item.content}}</text>

      <!-- Images -->
      <view class="review-images" wx:if="{{item.images && item.images.length}}">
        <image
          wx:for="{{item.images}}"
          wx:for-item="img"
          wx:key="*this"
          class="review-img tap-scale"
          hover-class="tap-hover"
          src="{{img}}"
          mode="aspectFill"
          lazy-load
          data-current="{{img}}"
          data-urls="{{item.images}}"
          bindtap="previewImage"
        />
      </view>

      <!-- Reject Reason Input -->
      <view class="reject-section">
        <textarea
          class="reject-input"
          maxlength="512"
          placeholder="拒绝原因（选填，不填则默认「内容未通过审核」）"
          data-id="{{item.id}}"
          bindinput="onRejectReasonInput"
        />
      </view>

      <!-- Actions -->
      <view class="review-actions">
        <button
          class="action-btn reject-btn tap-scale"
          hover-class="tap-hover"
          data-id="{{item.id}}"
          loading="{{processingIds[item.id]}}"
          disabled="{{processingIds[item.id]}}"
          bindtap="rejectPost"
        >
          <text class="btn-text">拒绝</text>
        </button>
        <button
          class="action-btn approve-btn tap-scale"
          hover-class="tap-hover"
          data-id="{{item.id}}"
          loading="{{processingIds[item.id]}}"
          disabled="{{processingIds[item.id]}}"
          bindtap="approvePost"
        >
          <text class="btn-text">通过</text>
        </button>
      </view>
    </view>

    <!-- Load More -->
    <view class="load-more" wx:if="{{loadMore}}" bindtap="loadMoreReviews">
      <text>{{loading ? '加载中...' : '加载更多'}}</text>
    </view>
  </view>

  <!-- Empty State -->
  <view class="empty-section" wx:if="{{!loading && !error && !posts.length}}">
    <empty-state title="暂无待审核内容" desc="新的投稿会出现在这里" />
  </view>

  <theme-experience show="{{themeSheetOpen}}" minute="{{themeMinute}}" phase="{{themePhase}}" clock="{{themeClock}}" label="{{themeLabel}}" isAuto="{{themeIsAuto}}" bindclose="closeThemeExperience" bindscrub="onThemeScrub" bindselect="onThemeSelect" bindauto="onThemeAuto"></theme-experience>
</view>
`,"/pages/wall-review/index.wxss":`/* ===== Page Layout ===== */
.review-page {
  min-height: 100vh;
  padding: 0 28rpx 60rpx;
  background:
    radial-gradient(circle at 84% 2%, rgba(255, 126, 199, 0.14), transparent 30%),
    linear-gradient(180deg, #f7f7ff 0%, #ffffff 100%);
}

/* ===== Stats Banner ===== */
.stats-banner {
  position: relative;
  margin-top: 20rpx;
  overflow: hidden;
  border-radius: 32rpx;
}
.banner-bg {
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, #7b61ff, #a78bfa 58%, #ff7ec7);
}
.banner-content {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 34rpx 30rpx;
}
.banner-left {
  flex: 1;
  min-width: 0;
}
.banner-title {
  display: block;
  color: #ffffff;
  font-size: 38rpx;
  font-weight: 900;
}
.banner-desc {
  display: block;
  margin-top: 8rpx;
  color: rgba(255, 255, 255, 0.82);
  font-size: 24rpx;
  line-height: 1.5;
}
.banner-stat {
  flex: none;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16rpx 24rpx;
  border-radius: 24rpx;
  background: rgba(255, 255, 255, 0.2);
}
.stat-num {
  color: #ffffff;
  font-size: 42rpx;
  font-weight: 900;
}
.stat-label {
  color: rgba(255, 255, 255, 0.86);
  font-size: 22rpx;
  font-weight: 800;
}

/* ===== Skeleton ===== */
.skeleton-list {
  margin-top: 20rpx;
}

/* ===== Error / Empty ===== */
.error-section,
.empty-section {
  margin-top: 120rpx;
}

/* ===== Review List ===== */
.review-list {
  margin-top: 20rpx;
}
.review-card {
  padding: 28rpx;
  margin-bottom: 20rpx;
}

/* ===== Review Head ===== */
.review-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16rpx;
  margin-bottom: 18rpx;
}
.review-meta {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}
.review-type {
  display: inline-flex;
  align-self: flex-start;
  padding: 6rpx 16rpx;
  border-radius: 999rpx;
  font-size: 22rpx;
  font-weight: 900;
  color: #7b61ff;
  background: #f3f0ff;
}
.review-type.type-confession {
  color: #ff7ec7;
  background: #fff0f8;
}
.review-type.type-lost_found {
  color: #6ee7b7;
  background: #ecfdf5;
}
.review-type.type-help {
  color: #ffb347;
  background: #fff7e8;
}
.review-time {
  color: #b8b8c8;
  font-size: 22rpx;
}
.review-author {
  flex: none;
  padding: 6rpx 16rpx;
  border-radius: 999rpx;
  background: #f7f7ff;
  color: #888888;
  font-size: 22rpx;
  font-weight: 800;
}

/* ===== Review Content ===== */
.review-content {
  display: block;
  color: #333333;
  font-size: 28rpx;
  line-height: 1.7;
  white-space: pre-wrap;
}

/* ===== Review Images ===== */
.review-images {
  display: flex;
  flex-wrap: wrap;
  gap: 10rpx;
  margin-top: 18rpx;
}
.review-img {
  width: calc((100% - 20rpx) / 3);
  height: 160rpx;
  border-radius: 18rpx;
  background: #f3f0ff;
}

/* ===== Reject Section ===== */
.reject-section {
  margin-top: 18rpx;
}
.reject-input {
  width: 100%;
  min-height: 100rpx;
  padding: 18rpx 20rpx;
  border-radius: 20rpx;
  color: #333333;
  background: #f7f7ff;
  font-size: 25rpx;
  line-height: 1.55;
}

/* ===== Review Actions ===== */
.review-actions {
  display: flex;
  gap: 16rpx;
  margin-top: 20rpx;
}
.action-btn {
  flex: 1;
  height: 82rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 999rpx;
  font-size: 28rpx;
  font-weight: 900;
}
.reject-btn {
  color: #ffffff;
  background: linear-gradient(135deg, #b8b8c8, #888888);
}
.approve-btn {
  color: #ffffff;
  background: linear-gradient(135deg, #6ee7b7, #22c55e);
  box-shadow: 0 8rpx 24rpx rgba(34, 197, 94, 0.2);
}
.action-btn[disabled] {
  opacity: 0.6;
}
.btn-text {
  font-weight: 900;
}

/* ===== Load More ===== */
.load-more {
  padding: 30rpx 0;
  text-align: center;
  color: #a78bfa;
  font-size: 26rpx;
  font-weight: 800;
}
`,"/pages/wall-review/index.json":`{
  "navigationStyle": "custom",
  "navigationBarTitleText": "审核管理",
  "usingComponents": {
    "ui-navbar": "/components/ui-navbar/index",
    "empty-state": "/components/empty-state/index"
  }
}
`,"/pages/settings/index.wxml":`<view class="{{themeClass}} page settings-page" style="{{themeStyle}}">
  <ui-navbar title="编辑资料" showBack="{{true}}"></ui-navbar>
  <view class="profile-editor" wx:if="{{!loading}}">
    <view class="avatar-panel">
      <button class="avatar-button" bindtap="chooseAvatar" loading="{{uploading}}" aria-label="更换头像">
        <image src="{{avatarUrl || 'assets/daylight/goose.png'}}" mode="aspectFill"></image>
        <view class="avatar-camera">更换</view>
      </button>
      <view class="avatar-copy"><text class="section-title">你的校园头像</text><text class="section-note">建议使用清晰、友好的正方形照片</text></view>
    </view>

    <view class="form-card">
      <view class="field-row"><text class="field-label">昵称</text><input class="field-input" value="{{nickname}}" maxlength="30" placeholder="填写你的昵称" bindinput="onNicknameInput" /></view>
      <view class="field-row"><text class="field-label">学校</text><text class="field-value">{{school || '完成学生认证后自动显示'}}</text></view>
      <picker mode="selector" range="{{gradeOptions}}" value="{{gradeIndex}}" bindchange="onGradeChange">
        <view class="field-row"><text class="field-label">年级</text><view class="field-picker"><text class="{{grade ? '' : 'placeholder'}}">{{grade || '请选择年级'}}</text><text class="arrow">›</text></view></view>
      </picker>
    </view>

    <view class="theme-card">
      <view class="section-head"><view><text class="section-title">主题外观</text><text class="section-note">选择自动跟随时间，或固定为你喜欢的时段</text></view><image src="assets/daylight/goose.png" mode="aspectFit"></image></view>
      <view class="theme-grid">
        <button wx:for="{{themeOptions}}" wx:key="key" class="theme-option {{item.selected ? 'is-selected' : ''}}" data-theme="{{item.key}}" bindtap="selectTheme" aria-label="选择{{item.label}}主题，{{item.description}}" aria-pressed="{{item.selected}}">
          <view class="theme-swatch theme-swatch-{{item.key}}"></view>
          <view><text>{{item.label}}</text><text>{{item.description}}</text></view>
          <text class="theme-state">{{item.selected ? '当前' : '切换'}}</text>
        </button>
      </view>
    </view>

    <view class="preference-card">
      <view class="section-head"><view><text class="section-title">我的喜好</text><text class="section-note">用于优化内容推荐，最多选择 6 项</text></view><image src="assets/daylight/goose.png" mode="aspectFit"></image></view>
      <view class="preference-grid"><button wx:for="{{preferenceOptions}}" wx:key="label" class="preference-chip {{item.selected ? 'is-selected' : ''}}" data-label="{{item.label}}" bindtap="togglePreference">{{item.label}}</button></view>
    </view>

    <button class="save-button" bindtap="saveProfile" loading="{{saving}}" disabled="{{saving || uploading}}">保存资料</button>
    <view class="settings-list">
      <view class="settings-item" bindtap="onAccountSecurity"><text>账号与安全</text><text>›</text></view>
      <view class="settings-item" bindtap="onAgreement"><text>用户协议</text><text>›</text></view>
      <view class="settings-item" bindtap="onPrivacy"><text>隐私政策</text><text>›</text></view>
    </view>
  </view>
  <view class="loading-state" wx:else><image src="assets/daylight/goose.png" mode="aspectFit"></image><text>正在加载资料…</text></view>
  <view class="ui-safe-bottom"></view>

  <theme-experience show="{{themeSheetOpen}}" minute="{{themeMinute}}" phase="{{themePhase}}" clock="{{themeClock}}" label="{{themeLabel}}" isAuto="{{themeIsAuto}}" bindclose="closeThemeExperience" bindscrub="onThemeScrub" bindselect="onThemeSelect" bindauto="onThemeAuto"></theme-experience>
</view>
`,"/pages/settings/index.wxss":`.settings-page { min-height: 100vh; padding: 18rpx 24rpx 48rpx; background: linear-gradient(180deg, var(--theme-bg), var(--theme-bg-mid) 44%, var(--theme-bg-lower)); }
.profile-editor { padding-top: 14rpx; }
.avatar-panel, .form-card, .theme-card, .preference-card, .settings-list { border: 1rpx solid var(--theme-line); background: var(--theme-surface); box-shadow: 0 16rpx 42rpx var(--theme-shadow); }
.avatar-panel { display: flex; align-items: center; gap: 26rpx; padding: 28rpx; border-radius: 30rpx; }
.avatar-button { position: relative; width: 132rpx; height: 132rpx; flex: none; padding: 0; overflow: hidden; border: 6rpx solid rgba(255,255,255,.9); border-radius: 50%; background: var(--theme-soft); box-shadow: 0 12rpx 30rpx var(--theme-shadow); }
.avatar-button::after, .preference-chip::after, .save-button::after { border: 0; }
.avatar-button image { width: 100%; height: 100%; }
.avatar-camera { position: absolute; right: 0; bottom: 0; left: 0; height: 38rpx; color: #fff; background: rgba(42,44,56,.72); font-size: 20rpx; line-height: 38rpx; text-align: center; }
.avatar-copy { display: flex; min-width: 0; flex-direction: column; gap: 8rpx; }
.section-title { color: var(--theme-text); font-size: 30rpx; font-weight: 800; line-height: 1.3; }
.section-note { color: var(--theme-muted); font-size: 23rpx; line-height: 1.5; }
.form-card { margin-top: 22rpx; overflow: hidden; border-radius: 30rpx; }
.field-row { display: flex; min-height: 104rpx; align-items: center; gap: 24rpx; margin: 0 28rpx; border-bottom: 1rpx solid var(--theme-line); }
.field-row:last-child { border-bottom: 0; }
.field-label { width: 106rpx; flex: none; color: var(--theme-text); font-size: 27rpx; font-weight: 700; }
.field-input { flex: 1; height: 72rpx; color: var(--theme-text); font-size: 27rpx; text-align: right; }
.field-value { flex: 1; overflow: hidden; color: var(--theme-muted); font-size: 25rpx; text-align: right; text-overflow: ellipsis; white-space: nowrap; }
.field-picker { display: flex; flex: 1; align-items: center; justify-content: flex-end; color: var(--theme-text); font-size: 27rpx; }
.field-picker .placeholder { color: var(--theme-muted); }
.field-picker .arrow { margin-left: 14rpx; color: var(--theme-primary-strong); font-size: 36rpx; }
.theme-card { margin-top: 22rpx; padding: 28rpx; border-radius: 30rpx; }
.theme-grid { display: grid; gap: 14rpx; margin-top: 24rpx; grid-template-columns: repeat(2, minmax(0, 1fr)); }
.theme-option { display: grid; min-height: 112rpx; padding: 16rpx; align-items: center; gap: 12rpx; border: 2rpx solid var(--theme-line); border-radius: 24rpx; color: var(--theme-text); background: var(--theme-surface-soft); grid-template-columns: 56rpx minmax(0, 1fr); text-align: left; }
.theme-option::after { border: 0; }
.theme-option:active { transform: scale(.985); }
.theme-option.is-selected { border-color: var(--theme-primary); background: var(--theme-soft); box-shadow: 0 10rpx 22rpx var(--theme-shadow); }
.theme-option > view:last-of-type { display: flex; min-width: 0; flex-direction: column; gap: 4rpx; }
.theme-option > view:last-of-type text:first-child { color: var(--theme-text); font-size: 25rpx; font-weight: 800; }
.theme-option > view:last-of-type text:last-child { color: var(--theme-muted); font-size: 18rpx; line-height: 1.3; }
.theme-swatch { width: 56rpx; height: 56rpx; border: 3rpx solid rgba(255,255,255,.88); border-radius: 18rpx; box-shadow: 0 8rpx 16rpx var(--theme-shadow); }
.theme-swatch-auto { background: linear-gradient(135deg, #6EAA87 0 33%, #D79B45 33% 66%, #8977DC 66%); }
.theme-swatch-morning { background: linear-gradient(135deg, #EAF8EF, #6EAA87); }
.theme-swatch-noon { background: linear-gradient(135deg, #FFF8E8, #D79B45); }
.theme-swatch-night { background: linear-gradient(135deg, #161A3B, #A198E8); }
.theme-state { grid-column: 2; padding: 3rpx 10rpx; justify-self: start; border-radius: 999rpx; color: var(--theme-primary-strong); background: var(--theme-surface); font-size: 17rpx; font-weight: 800; }
.preference-card { margin-top: 22rpx; padding: 28rpx; border-radius: 30rpx; }
.section-head { display: flex; align-items: flex-start; justify-content: space-between; }
.section-head > view { display: flex; min-width: 0; flex-direction: column; gap: 8rpx; }
.section-head image { width: 82rpx; height: 82rpx; flex: none; margin-top: -8rpx; }
.preference-grid { display: flex; flex-wrap: wrap; gap: 16rpx; margin-top: 24rpx; }
.preference-chip { width: auto; min-height: 64rpx; margin: 0; padding: 0 24rpx; border: 1rpx solid var(--theme-line); border-radius: 999rpx; color: var(--theme-muted); background: var(--theme-surface-soft); font-size: 24rpx; font-weight: 650; line-height: 62rpx; }
.preference-chip.is-selected { border-color: var(--theme-primary); color: var(--theme-primary-strong); background: var(--theme-soft); }
.save-button { height: 90rpx; margin: 28rpx 0 0; border-radius: 26rpx; color: #fff; background: linear-gradient(135deg, var(--theme-primary), var(--theme-primary-strong)); box-shadow: 0 16rpx 36rpx var(--theme-shadow); font-size: 28rpx; font-weight: 800; line-height: 90rpx; }
.settings-list { margin-top: 22rpx; overflow: hidden; border-radius: 28rpx; }
.settings-item { display: flex; min-height: 88rpx; align-items: center; justify-content: space-between; margin: 0 26rpx; border-bottom: 1rpx solid var(--theme-line); color: var(--theme-text); font-size: 25rpx; }
.settings-item:last-child { border-bottom: 0; }
.settings-item text:last-child { color: var(--theme-muted); font-size: 32rpx; }
.loading-state { display: flex; min-height: 440rpx; align-items: center; justify-content: center; flex-direction: column; gap: 18rpx; color: var(--theme-muted); font-size: 25rpx; }
.loading-state image { width: 150rpx; height: 150rpx; }
`,"/pages/settings/index.json":`{
  "usingComponents": {
    "ui-navbar": "/components/ui-navbar/index"
  },
  "navigationBarTitleText": "编辑资料",
  "navigationStyle": "custom"
}
`,"/pages/home/index.wxml":`<view class="{{themeClass}} page home-page {{pageReady ? 'page-enter' : ''}}" style="{{themeStyle}}">
  <view class="status-bar-spacer" style="height: {{statusBarHeight}}px;"></view>
  <view class="home-title-row">
    <view class="home-title-wrap"><image class="home-brand-goose" bindtap="onGooseTap" src="assets/daylight/goose.png" mode="aspectFit" /><view class="home-title-copy"><text class="home-title">校园圈</text><text class="home-subtitle">你的校园生活，在这里相遇</text></view></view>
    <button class="theme-toggle" bindtap="openThemeExperience" aria-label="打开昼夜主题体验"><text class="theme-toggle-symbol">{{themeSymbol}}</text><view><text class="theme-live-label">{{themeLabel}}</text><text class="theme-live-clock">{{themeClock}}</text></view><text class="theme-toggle-chevron">⌄</text></button>
  </view>
  <view class="home-search-row"><view class="home-search tap-scale" bindtap="goToSearch"><image class="search-symbol-img" src="assets/ui/icons/magnifying-glass.png" mode="aspectFit" /><text class="search-placeholder">搜校园新鲜事、闲置好物</text></view><button class="message-bubble" aria-label="查看消息" bindtap="goToMessages"><image src="assets/ui/icons/envelope-simple.png" mode="aspectFit" /><view class="message-dot" wx:if="{{unreadCount > 0}}"></view></button></view>
  <swiper class="hero-swiper" circular indicator-dots="{{homeAds.length > 0}}" indicator-color="rgba(255,255,255,.7)" indicator-active-color="#3e6c4f" bindchange="onAdChange">
    <swiper-item><view class="hero-card theme-hero-card"><image wx:for="{{themeScenes}}" wx:key="key" class="hero-img hero-scene-layer scene-{{item.key}}" src="{{item.src}}" style="opacity:{{item.opacity}}" mode="aspectFill"/><view class="hero-light"></view><view class="hero-theme-copy"><text class="hero-theme-kicker">CAMPUS IN THE LIGHT</text><text class="hero-theme-title">{{themeTitle1}}</text><text class="hero-theme-title">{{themeTitle2}}</text><view class="hero-button" bindtap="goToWall"><text>去校园逛逛</text><text>↗</text></view></view></view></swiper-item>
    <swiper-item wx:for="{{homeAds}}" wx:key="id"><view class="hero-card" data-index="{{index}}" bindtap="openAd"><image class="hero-img" src="{{item.id ? item.imageUrl : themeHero}}" mode="aspectFill" /><view class="hero-theme-copy"><text class="hero-theme-kicker">校园精选</text><text class="hero-theme-title">{{item.title}}</text><text class="hero-theme-sub">{{item.subtitle}}</text><view class="hero-button"><text>去看看</text><text>↗</text></view></view></view></swiper-item>
  </swiper>

  <view class="daylight-console">
    <view class="daylight-console-top"><view><text class="daylight-console-label">校园的一天</text><text class="daylight-console-hint">拖动，感受光影变化</text></view><text class="daylight-console-clock theme-live-clock">{{themeClock}}</text></view>
    <slider class="home-daylight-slider" min="0" max="1439" step="1" value="{{themeMinute}}" block-size="22" activeColor="#92B6C5" backgroundColor="#D8E0E5" bindchanging="onThemeMinuteChanging" bindchange="onThemeMinuteChange" aria-label="校园昼夜时间轴"/>
    <view class="daylight-console-presets"><button data-phase="morning" class="{{themePhase === 'morning' ? 'selected' : ''}}" bindtap="onThemeSelect"><text>☀</text><text>晨光</text></button><button data-phase="noon" class="{{themePhase === 'noon' ? 'selected' : ''}}" bindtap="onThemeSelect"><text>◒</text><text>暖昼</text></button><button data-phase="night" class="{{themePhase === 'night' ? 'selected' : ''}}" bindtap="onThemeSelect"><text>☾</text><text>晚风</text></button><button class="console-auto" bindtap="onThemeAuto">{{themeIsAuto ? '自动 ✓' : '跟随时间'}}</button></view>
  </view>
  <view class="quick-strip"><button class="quick-entry" wx:for="{{quickEntries}}" wx:key="key" data-target="{{item.target}}" data-keyword="{{item.keyword}}" bindtap="tapQuickEntry"><view class="quick-icon-wrap"><image class="quick-icon-image" src="{{item.image}}" mode="aspectFit" /><image class="quick-entry-symbol" src="{{item.icon}}" mode="aspectFit" /></view><text class="quick-name">{{item.name}}</text><text class="quick-desc">{{item.desc}}</text></button></view>
  <view class="notice-bar" bindtap="goToWall"><image src="assets/ui/icons/bell.png" mode="aspectFit" /><text class="notice-text">{{noticeText}}</text><text class="notice-arrow">›</text></view>
  <view class="loading-area" wx:if="{{loading}}"><view class="skeleton-card skeleton-breath" wx:for="{{[1,2]}}" wx:key="*this"></view></view>
  <view class="error-area" wx:if="{{error && !loading}}"><empty-state title="暂时没有连接上" desc="{{error}}" buttonText="重新加载" bindaction="loadFeed"></empty-state></view>
  <block wx:if="{{!loading && !error}}">
    <view class="section-block"><view class="section-head"><view><text class="section-title">校园正在发生</text><text class="section-subtitle">同学们的日常，值得被看见</text></view><button class="section-more" bindtap="goToWall">全部 ›</button></view>
      <scroll-view scroll-x enhanced show-scrollbar="{{false}}" class="hot-scroll" wx:if="{{wallFeeds.length}}"><view class="hot-list"><view class="hot-card" wx:for="{{wallFeeds}}" wx:key="id" data-id="{{item.rawId || item.id}}" bindtap="goToWallDetail"><image class="hot-cover" src="{{item.images.length ? item.images[0] : 'assets/daylight/goose.png'}}" mode="aspectFill" lazy-load /><view class="hot-body"><text class="hot-topic">{{item.typeLabel || '校园日常'}}</text><text class="hot-title">{{item.contentText || item.content}}</text><view class="hot-meta"><text>{{item.nickname || '校园同学'}}</text><text>♡ {{item.likeCount || 0}}</text></view></view></view></view></scroll-view>
      <empty-state wx:else title="等待你的第一条分享" desc="把校园里的小美好，分享给同学们" buttonText="去发布" bindaction="goToPublish"></empty-state>
    </view>
    <view class="section-block" wx:if="{{productFeeds.length}}"><view class="section-head"><view><text class="section-title">让好物，继续发光</text><text class="section-subtitle">校内闲置 · 轻松见面交易</text></view><button class="section-more" bindtap="goToMarket">逛二手 ›</button></view><view class="home-goods-grid"><view class="goods-card" wx:for="{{productFeeds}}" wx:key="id" data-id="{{item.rawId || item.id}}" bindtap="openProductDetail"><image class="goods-cover" src="{{item.cover}}" mode="aspectFill" lazy-load /><view class="goods-body"><text class="goods-title">{{item.title}}</text><view class="goods-price-row"><text class="goods-price">¥{{item.price}}</text><text class="goods-condition">{{item.conditionLabel}}</text></view><text class="goods-seller">{{item.sellerName || '校园同学'}}</text></view></view></view></view>
    <view class="merchant-banner" bindtap="goToMerchants"><view class="merchant-copy"><text class="merchant-label">校园周边</text><text class="merchant-title">下一站，去发现好店</text><text class="merchant-desc">咖啡 · 美食 · 生活服务</text></view><view class="merchant-btn">↗</view></view>
  </block>
  <view class="no-more" wx:if="{{!loading && !error}}"><text>和鹅同学一起，慢慢发现校园</text></view><view class="ui-safe-bottom"></view>

  <theme-experience show="{{themeSheetOpen}}" minute="{{themeMinute}}" phase="{{themePhase}}" clock="{{themeClock}}" label="{{themeLabel}}" isAuto="{{themeIsAuto}}" bindclose="closeThemeExperience" bindscrub="onThemeScrub" bindselect="onThemeSelect" bindauto="onThemeAuto"></theme-experience>
</view>
`,"/pages/home/index.wxss":`.home-page{padding:0 32rpx;background:var(--theme-bg);overflow:hidden}.home-title-row{display:flex;align-items:center;justify-content:space-between;padding:24rpx 0 28rpx}.home-title-wrap{display:flex;align-items:center;gap:14rpx;min-width:0}.home-brand-goose{width:80rpx;height:80rpx;background:var(--theme-surface);border:1rpx solid var(--theme-line);border-radius:24rpx;padding:4rpx}.home-title-copy{display:flex;flex-direction:column;gap:6rpx}.home-title{font-size:44rpx;font-weight:750;letter-spacing:-1rpx}.home-subtitle{font-size:20rpx;color:var(--theme-muted);line-height:1.5}.home-campus-badge{display:flex;align-items:center;gap:8rpx;border:1rpx solid var(--theme-line);border-radius:30rpx;padding:12rpx 16rpx;color:var(--theme-primary-strong);font-size:19rpx}.campus-status-dot{width:8rpx;height:8rpx;background:var(--theme-primary-strong);border-radius:50%}.home-search-row{display:flex;align-items:center;gap:14rpx;margin-bottom:24rpx}.home-search{display:flex;align-items:center;gap:14rpx;min-width:0;flex:1;height:88rpx;background:var(--theme-surface);border:1rpx solid var(--theme-line);border-radius:24rpx;padding:0 24rpx}.search-symbol-img{width:30rpx;height:30rpx;opacity:.55}.search-placeholder{font-size:23rpx;color:var(--theme-muted)}.message-bubble{display:flex;align-items:center;justify-content:center;width:88rpx;height:88rpx;background:var(--theme-surface);border:1rpx solid var(--theme-line);border-radius:24rpx;position:relative}.message-bubble image{width:36rpx;height:36rpx}.message-dot{position:absolute;width:12rpx;height:12rpx;background:var(--theme-accent);right:22rpx;top:20rpx;border-radius:50%}.hero-swiper{height:330rpx;border-radius:30rpx;overflow:hidden}.hero-card{position:relative;width:100%;height:100%;border-radius:30rpx;overflow:hidden}.hero-img{width:100%;height:100%}.hero-theme-copy{position:absolute;top:0;bottom:0;left:0;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;padding:25rpx 26rpx;width:62%;background:linear-gradient(90deg,rgba(244,250,234,.93),rgba(244,250,234,.3) 80%,transparent)}.hero-theme-kicker{color:#426546;font-size:16rpx;font-weight:700;letter-spacing:3rpx;margin-bottom:16rpx}.hero-theme-title{display:block;color:#263e2a;font-size:38rpx;font-weight:750;line-height:1.4;letter-spacing:-1rpx}.hero-theme-sub{font-size:21rpx;color:#3c5a42;line-height:1.5;margin-top:8rpx}.hero-button{display:flex;align-items:center;gap:14rpx;border:1rpx solid #719073;border-radius:30rpx;padding:12rpx 20rpx;font-size:20rpx;font-weight:600;margin-top:20rpx;color:#36543d;min-height:64rpx}.theme-night .hero-theme-copy{background:linear-gradient(90deg,rgba(22,26,59,.94),rgba(22,26,59,.3) 80%,transparent)}.theme-night .hero-theme-title,.theme-night .hero-theme-kicker,.theme-night .hero-button{color:#f7f5ff}.quick-strip{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8rpx;padding:30rpx 0 22rpx}.quick-entry{display:flex;align-items:center;flex-direction:column;padding:0;background:transparent;border:0;min-width:0;line-height:1.5}.quick-icon-wrap{display:flex;align-items:center;justify-content:center;width:100rpx;height:100rpx;border-radius:28rpx;background:var(--theme-soft);margin-bottom:12rpx}.quick-entry:nth-child(2) .quick-icon-wrap{background:#f0e9dd}.quick-entry:nth-child(3) .quick-icon-wrap{background:#e8e9f0}.quick-entry:nth-child(4) .quick-icon-wrap{background:#f1e7dc}.quick-icon-image{width:90rpx;height:90rpx}.quick-name{font-size:24rpx;font-weight:650;color:var(--theme-text)}.quick-desc{font-size:17rpx;color:var(--theme-muted);margin-top:5rpx;white-space:nowrap}.notice-bar{display:flex;align-items:center;gap:12rpx;background:var(--theme-soft);padding:17rpx 20rpx;border-radius:18rpx;min-height:68rpx;margin-bottom:36rpx}.notice-bar image{width:24rpx;height:24rpx;opacity:.65;flex:none}.notice-text{font-size:21rpx;color:var(--theme-primary-strong);overflow:hidden;white-space:nowrap;text-overflow:ellipsis;flex:1}.notice-arrow{font-size:25rpx;color:var(--theme-primary-strong)}.section-block{margin:0 0 38rpx}.section-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:20rpx}.section-head>view{display:flex;flex-direction:column;gap:7rpx}.section-title{font-size:33rpx;line-height:1.4;font-weight:700;letter-spacing:-.6rpx}.section-subtitle{font-size:20rpx;line-height:1.4;color:var(--theme-muted)}.section-more{display:flex;align-items:center;justify-content:center;min-height:88rpx;color:var(--theme-primary-strong);font-size:21rpx;background:transparent;min-width:80rpx}.hot-scroll{width:100%;white-space:nowrap}.hot-list{display:flex;gap:20rpx;padding-bottom:6rpx}.hot-card{width:302rpx;flex-shrink:0;border-radius:24rpx;border:1rpx solid var(--theme-line);overflow:hidden;background:var(--theme-surface);white-space:normal}.hot-cover{width:100%;height:180rpx}.hot-body{padding:18rpx 20rpx}.hot-topic{display:block;color:var(--theme-primary-strong);font-size:18rpx;margin-bottom:8rpx}.hot-title{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:25rpx;line-height:1.55;min-height:77rpx;font-weight:550}.hot-meta{display:flex;justify-content:space-between;gap:8rpx;margin-top:18rpx;color:var(--theme-muted);font-size:18rpx}.home-goods-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20rpx}.goods-card{overflow:hidden;background:var(--theme-surface);border:1rpx solid var(--theme-line);border-radius:24rpx;min-width:0}.goods-cover{width:100%;height:262rpx;background:var(--theme-soft)}.goods-body{padding:18rpx}.goods-title{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;line-height:1.5;font-size:24rpx;font-weight:550;min-height:72rpx}.goods-price-row{display:flex;align-items:center;justify-content:space-between;gap:6rpx;margin-top:12rpx}.goods-price{color:#b45d3b;font-size:31rpx;font-weight:700}.goods-condition{font-size:17rpx;color:var(--theme-muted);background:var(--theme-soft);padding:5rpx 8rpx;border-radius:8rpx}.goods-seller{display:block;font-size:19rpx;color:var(--theme-muted);margin-top:10rpx}.merchant-banner{display:flex;justify-content:space-between;align-items:center;padding:28rpx;border:1rpx solid var(--theme-line);border-radius:26rpx;background:var(--theme-soft)}.merchant-copy{display:flex;flex-direction:column;gap:8rpx}.merchant-label{font-size:17rpx;letter-spacing:3rpx;color:var(--theme-primary-strong)}.merchant-title{font-size:29rpx;font-weight:650}.merchant-desc{font-size:20rpx;color:var(--theme-muted)}.merchant-btn{display:flex;align-items:center;justify-content:center;width:70rpx;height:70rpx;background:var(--theme-surface);border-radius:50%;color:var(--theme-primary-strong);font-size:32rpx}.no-more{padding:34rpx 0 14rpx;text-align:center;font-size:19rpx;letter-spacing:2rpx;color:var(--theme-muted)}.ui-safe-bottom{height:30rpx}
`,"/pages/home/index.json":`{
  "navigationBarTitleText": "",
  "navigationStyle": "custom",
  "enablePullDownRefresh": true,
  "backgroundColor": "#F7F7FF"
}
`,"/pages/wall/index.wxml":`<view class="{{themeClass}} wall-page {{pageReady ? 'page-enter' : ''}}" style="{{themeStyle}}">
  <view class="status-bar-spacer" style="height: {{statusBarHeight}}px;"></view>

  <view class="wall-title-row fade-rise">
    <view class="title-wrap">
      <text class="wall-title">校园墙</text>
      <view class="title-underline"></view>
      <view class="title-splash"></view>
    </view>
    <button class="theme-toggle" bindtap="openThemeExperience"><text class="theme-toggle-symbol">{{themeSymbol}}</text><view><text class="theme-live-label">{{themeLabel}}</text><text class="theme-live-clock">{{themeClock}}</text></view><text class="theme-toggle-chevron">⌄</text></button>
  </view>

  <view class="search-row fade-rise">
    <view class="wall-search {{keyword ? 'is-active' : ''}}">
      <text class="search-icon">⌕</text>
      <input
        class="wall-search-input"
        placeholder="搜索帖子、话题、用户"
        placeholder-class="search-placeholder"
        value="{{keyword}}"
        confirm-type="search"
        bindinput="onKeywordInput"
        bindconfirm="searchWall"
      />
      <view class="scan-btn tap-scale" hover-class="tap-hover" bindtap="searchWall"><image src="assets/ui/icons/magnifying-glass.png" mode="aspectFit" /></view>
      <view wx:if="{{keyword}}" class="clear-search tap-scale" hover-class="tap-hover" bindtap="clearKeyword"><text>清除</text></view>
    </view>
    <view class="message-btn tap-scale" hover-class="tap-hover" bindtap="goMessages">
      <image src="assets/ui/icons/envelope-simple.png" mode="aspectFit" />
      <view class="message-dot"></view>
    </view>
  </view>

  <scroll-view class="channel-scroll fade-rise" scroll-x enhanced show-scrollbar="{{false}}">
    <view class="channel-list">
      <view
        class="channel-item {{activeChannel === item.key ? 'channel-active' : ''}} tap-scale"
        wx:for="{{channels}}"
        wx:key="key"
        data-key="{{item.key}}"
        bindtap="switchChannel"
      >
        <text>{{item.name}}</text>
      </view>
      <view class="channel-more"><text>⌄</text></view>
    </view>
  </scroll-view>

  <view class="wall-banner float-banner" wx:if="{{!keyword}}" bindtap="goPublishWall" data-type="activity">
    <image class="banner-img" src="{{themeHero}}" mode="aspectFill" lazy-load /><view class="wall-banner-copy"><text>让小小日常，</text><text>被更多人看见。</text><text class="wall-banner-caption">分享你眼里的校园生活 ↗</text></view>
  </view>

  <view class="loading-area" wx:if="{{loading}}">
    <view class="skeleton-card skeleton-breath" wx:for="{{[1,2,3]}}" wx:key="*this"></view>
  </view>

  <view class="error-area" wx:if="{{!loading && error}}">
    <empty-state title="加载失败" desc="{{error}}" buttonText="重新加载" bindaction="loadPosts"></empty-state>
  </view>

  <view class="post-feed" wx:if="{{!loading && !error}}">
    <post-card
      wx:for="{{posts}}"
      wx:key="id"
      post="{{item}}"
      class="stagger-item"
      style="animation-delay: {{index * 0.05}}s"
      bindopen="onPostOpen"
      bindcomment="onPostComment"
      bindpreview="previewImage"
      bindlike="onLikePost"
      bindfavorite="onFavoritePost"
    ></post-card>

    <view wx:if="{{posts.length === 0}}" class="empty-area">
      <empty-state title="这里还没有动态" desc="换个频道或关键词，也可以发布第一条校园墙" buttonText="去发布" bindaction="goPublishWall"></empty-state>
    </view>
  </view>

  <view class="loading-more" wx:if="{{loadingMore}}"><text>加载中...</text></view>
  <view class="no-more" wx:if="{{noMore && posts.length > 0}}"><text>已经到底啦</text></view>

  <view class="ui-safe-bottom"></view>

  <theme-experience show="{{themeSheetOpen}}" minute="{{themeMinute}}" phase="{{themePhase}}" clock="{{themeClock}}" label="{{themeLabel}}" isAuto="{{themeIsAuto}}" bindclose="closeThemeExperience" bindscrub="onThemeScrub" bindselect="onThemeSelect" bindauto="onThemeAuto"></theme-experience>
</view>


`,"/pages/wall/index.wxss":`.wall-page {
  min-height: 100vh;
  padding: 0 24rpx;
  overflow: hidden;
  background:
    radial-gradient(circle at 88% 0%, rgba(63, 180, 255, 0.48), transparent 360rpx),
    radial-gradient(circle at 4% 18%, rgba(109, 235, 215, 0.26), transparent 330rpx),
    linear-gradient(180deg, #e7f9ff 0%, #f4fbff 46%, #ffffff 100%);
}

.page-enter {
  animation: fadeRise 0.3s cubic-bezier(0.25, 1, 0.5, 1) both;
}

.status-bar-spacer {
  width: 100%;
}

.wall-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 92rpx;
}

.title-wrap {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.wall-title {
  color: #07142f;
  font-size: 56rpx;
  font-weight: 1000;
  line-height: 1;
  letter-spacing: -2rpx;
}

.title-underline {
  width: 116rpx;
  height: 9rpx;
  margin-top: 8rpx;
  border-radius: 999rpx;
  background: linear-gradient(90deg, rgba(31, 124, 255, 0.15), #1f7cff 52%, rgba(31, 124, 255, 0.15));
}

.title-splash::before,
.title-splash::after {
  content: '';
  position: absolute;
  right: -34rpx;
  top: -6rpx;
  width: 8rpx;
  height: 28rpx;
  border-radius: 999rpx;
  background: #2086ff;
}

.title-splash::after {
  right: -46rpx;
  top: 12rpx;
  height: 24rpx;
  transform: rotate(58deg);
}

.wall-capsule {
  display: flex;
  align-items: center;
  gap: 18rpx;
  height: 68rpx;
  padding: 0 25rpx;
  border: 1rpx solid rgba(255, 255, 255, 0.82);
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.70);
  box-shadow: 0 12rpx 28rpx rgba(51, 116, 189, 0.10);
}

.wall-capsule text {
  color: #07142f;
  font-size: 30rpx;
  font-weight: 1000;
}

.wall-capsule view {
  width: 2rpx;
  height: 32rpx;
  background: rgba(7, 20, 47, 0.10);
}

.search-row {
  display: flex;
  align-items: center;
  gap: 18rpx;
  margin-top: 30rpx;
}

.wall-search {
  flex: 1;
  display: flex;
  align-items: center;
  height: 88rpx;
  padding: 0 22rpx 0 26rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.94);
  box-shadow: 0 13rpx 34rpx rgba(82, 140, 205, 0.13);
}

.wall-search.is-active {
  box-shadow: 0 15rpx 38rpx rgba(31, 124, 255, 0.16);
}

.search-icon {
  flex: none;
  margin-right: 14rpx;
  color: #33445f;
  font-size: 40rpx;
  font-weight: 900;
}

.wall-search-input {
  flex: 1;
  min-width: 0;
  height: 88rpx;
  color: #07142f;
  background: transparent;
  border: 0;
  outline: 0;
  font-size: 29rpx;
}

.search-placeholder {
  color: #7b8799;
}

.scan-btn,
.clear-search {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 56rpx;
  margin-left: 10rpx;
  padding: 0 16rpx;
  border-radius: 28rpx;
  color: #23334f;
  background: #f1f8ff;
  font-size: 25rpx;
  font-weight: 1000;
}

.clear-search {
  color: #1f7cff;
  font-size: 22rpx;
}

.message-btn {
  position: relative;
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 88rpx;
  height: 88rpx;
  border-radius: 34rpx;
  color: #07142f;
  background: rgba(255, 255, 255, 0.92);
  box-shadow: 0 12rpx 30rpx rgba(82, 140, 205, 0.14);
  font-size: 30rpx;
  font-weight: 1000;
}

.message-dot {
  position: absolute;
  right: 6rpx;
  top: -2rpx;
  width: 22rpx;
  height: 22rpx;
  border: 4rpx solid #ffffff;
  border-radius: 50%;
  background: #ff3b52;
}

.channel-scroll {
  height: 86rpx;
  margin-top: 22rpx;
  white-space: nowrap;
}

.channel-list {
  display: flex;
  align-items: center;
  gap: 35rpx;
  height: 86rpx;
}

.channel-item {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 62rpx;
  padding: 0 24rpx;
  border-radius: 999rpx;
  color: #07142f;
  font-size: 31rpx;
  font-weight: 900;
}

.channel-item.channel-active {
  color: #ffffff;
  background: linear-gradient(135deg, #34c5ff, #1f7cff);
  box-shadow: 0 10rpx 24rpx rgba(31, 124, 255, 0.18);
}

.channel-more {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 54rpx;
  height: 62rpx;
  color: #243651;
  font-size: 34rpx;
}

.wall-banner {
  position: relative;
  height: 176rpx;
  margin-top: 8rpx;
  overflow: hidden;
  border-radius: 30rpx;
  background: #daf6ee;
  box-shadow: 0 14rpx 36rpx rgba(82, 140, 205, 0.13);
}

.banner-img {
  width: 100%;
  height: 100%;
}

.loading-area,
.post-feed,
.error-area {
  margin-top: 24rpx;
}

.post-feed post-card {
  display: block;
  margin-bottom: 20rpx;
}

.skeleton-card {
  height: 230rpx;
  margin-bottom: 20rpx;
  border-radius: 30rpx;
  background: rgba(255, 255, 255, 0.92);
}

.empty-area {
  margin-top: 48rpx;
}

.loading-more,
.no-more {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 82rpx;
  color: #7a8496;
  font-size: 24rpx;
}

.stagger-item {
  animation: slideUpFadeIn 0.3s cubic-bezier(0.25, 1, 0.5, 1) both;
}
`,"/pages/wall/index.json":`{
  "navigationBarTitleText": "",
  "navigationStyle": "custom",
  "enablePullDownRefresh": true,
  "backgroundColor": "#F7F7FF"
}
`,"/pages/messages/index.wxml":`<view class="{{themeClass}} page messages-page {{pageReady ? 'page-enter' : ''}}" style="{{themeStyle}}">
  <view class="status-bar-spacer"></view>

  <!-- Header -->
  <view class="messages-header fade-rise">
    <view class="messages-header-text">
      <text class="page-title">消息</text>
      <text class="page-subtitle">校园互动都在这里</text>
    </view>
    <view class="search-btn tap-scale" hover-class="tap-hover" bindtap="goToSearch">
      <text class="search-btn-icon">🔍</text>
    </view>
  </view>

  <view class="message-view-tabs fade-rise-soft">
    <view class="message-view-tab {{viewMode === 'conversations' ? 'active' : ''}}" data-mode="conversations" bindtap="switchView">私信会话</view>
    <view class="message-view-tab {{viewMode === 'notifications' ? 'active' : ''}}" data-mode="notifications" bindtap="switchView">互动通知</view>
  </view>

  <!-- Category Grid -->
  <view class="msg-category-grid fade-rise-soft" wx:if="{{viewMode === 'notifications'}}">
    <view
      class="msg-category-item tap-scale"
      hover-class="tap-hover"
      wx:for="{{categories}}"
      wx:key="key"
      data-key="{{item.key}}"
      bindtap="switchType"
    >
      <view class="msg-cat-icon-wrap" style="background: {{item.color}}18;">
        <image class="msg-cat-image" src="{{item.icon}}" mode="aspectFit"></image>
        <view class="msg-badge" wx:if="{{item.count > 0}}">
          <text>{{item.count > 99 ? '99+' : item.count}}</text>
        </view>
      </view>
      <text class="msg-cat-name">{{item.name}}</text>
    </view>
  </view>

  <view class="conversation-list fade-rise-soft" wx:if="{{viewMode === 'conversations' && !loading && !error && conversations.length > 0}}">
    <view class="conversation-card glass-card tap-scale" wx:for="{{conversations}}" wx:key="id" data-item="{{item}}" bindtap="openConversation">
      <image class="conversation-avatar" src="{{item.peer.avatarUrl || 'assets/daylight/goose.png'}}" mode="aspectFill"></image>
      <view class="conversation-main">
        <view class="conversation-head"><text>{{item.peer.nickname || '同学'}}</text><text>{{item.lastMessageAt}}</text></view>
        <view class="conversation-preview">
          <text wx:if="{{item.lastMessage && item.lastMessage.reviewStatus === 'PENDING'}}" class="pending-tag">审核中</text>
          <text>{{item.lastMessage ? item.lastMessage.content : '开始一段校园对话'}}</text>
        </view>
      </view>
    </view>
  </view>

  <!-- Message List -->
  <view class="msg-list glass-card fade-rise-soft" wx:if="{{viewMode === 'notifications' && !loading && !error && messages.length > 0}}">
    <message-item
      wx:for="{{messages}}"
      wx:key="id"
      message="{{item}}"
      class="stagger-item"
      style="animation-delay: {{index * 0.06}}s"
      data-item="{{item}}"
      bindtap="openMessage"
    ></message-item>
  </view>

  <!-- Loading State -->
  <view class="msg-loading-area" wx:if="{{loading}}">
    <view
      class="skeleton-card skeleton-breath"
      wx:for="{{[1,2,3,4,5]}}"
      wx:key="*this"
    ></view>
  </view>

  <!-- Error State -->
  <view class="msg-error-wrap" wx:if="{{!loading && error}}">
    <empty-state
      title="加载失败"
      desc="{{error}}"
      buttonText="重新加载"
      bindaction="loadCurrentView"
    ></empty-state>
  </view>

  <!-- Empty State -->
  <view class="msg-empty-wrap" wx:if="{{viewMode === 'notifications' && !loading && !error && messages.length === 0}}">
    <empty-state
      title="暂无新消息"
      desc="有点赞、评论或系统通知时会出现在这里"
      imageUrl="assets/daylight/goose.png"
    ></empty-state>
  </view>

  <view class="msg-empty-wrap" wx:if="{{viewMode === 'conversations' && !loading && !error && conversations.length === 0}}">
    <empty-state title="还没有私信" desc="从二手商品详情点击“聊一聊”，在平台内安全沟通" imageUrl="assets/daylight/goose.png"></empty-state>
  </view>

  <view class="ui-safe-bottom"></view>

  <theme-experience show="{{themeSheetOpen}}" minute="{{themeMinute}}" phase="{{themePhase}}" clock="{{themeClock}}" label="{{themeLabel}}" isAuto="{{themeIsAuto}}" bindclose="closeThemeExperience" bindscrub="onThemeScrub" bindselect="onThemeSelect" bindauto="onThemeAuto"></theme-experience>
</view>
`,"/pages/messages/index.wxss":`/* ==========================================================================
   Messages Page - Design System Rewrite
   ========================================================================== */

/* Page Container */
.messages-page {
  min-height: 100vh;
  padding: 0 28rpx 0;
  background:
    radial-gradient(circle at 12% 4%, rgba(167, 139, 250, 0.24), rgba(167, 139, 250, 0) 260rpx),
    radial-gradient(circle at 92% 16%, rgba(255, 126, 199, 0.18), rgba(255, 126, 199, 0) 260rpx),
    linear-gradient(180deg, #F7F7FF 0%, #FFFFFF 58%, #F7F7FF 100%);
  opacity: 0;
}

.messages-page.page-enter {
  animation: pageEnter 0.35s cubic-bezier(0.25, 1, 0.5, 1) forwards;
}

@keyframes pageEnter {
  from { opacity: 0; }
  to   { opacity: 1; }
}

/* Status bar spacer for custom nav */
.status-bar-spacer {
  height: env(safe-area-inset-top, 44rpx);
}

/* ==========================================================================
   Header
   ========================================================================== */
.messages-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24rpx 0 20rpx;
}

.messages-header-text {
  display: flex;
  flex-direction: column;
}

.page-title {
  color: #1E1E2E;
  font-size: 44rpx;
  font-weight: 900;
  line-height: 1.2;
}

.page-subtitle {
  margin-top: 8rpx;
  color: #888888;
  font-size: 25rpx;
  line-height: 1.3;
}

.search-btn {
  width: 76rpx;
  height: 76rpx;
  border-radius: 26rpx;
  background: rgba(255, 255, 255, 0.92);
  box-shadow: 0 12rpx 32rpx rgba(123, 97, 255, 0.12);
  display: flex;
  align-items: center;
  justify-content: center;
}

.search-btn-icon {
  font-size: 30rpx;
}

/* ==========================================================================
   Category Grid
   ========================================================================== */
.msg-category-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16rpx;
  margin-top: 28rpx;
}

.msg-category-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 24rpx 8rpx 18rpx;
  border-radius: 28rpx;
  background: rgba(255, 255, 255, 0.88);
  box-shadow: 0 8rpx 48rpx rgba(0, 0, 0, 0.04);
  position: relative;
}

.msg-cat-icon-wrap {
  position: relative;
  width: 72rpx;
  height: 72rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 12rpx;
}

.msg-cat-emoji {
  font-size: 30rpx;
  line-height: 1;
}

.msg-cat-image { width: 34rpx; height: 34rpx; }
.message-view-tabs { display: grid; grid-template-columns: 1fr 1fr; gap: 10rpx; padding: 8rpx; border-radius: 24rpx; background: rgba(255,255,255,.78); box-shadow: 0 12rpx 30rpx rgba(123,97,255,.1); }
.message-view-tab { padding: 18rpx 12rpx; border-radius: 18rpx; color: #888; text-align: center; font-size: 26rpx; font-weight: 800; }
.message-view-tab.active { color: #fff; background: linear-gradient(135deg, #7B61FF, #A78BFA); box-shadow: 0 10rpx 24rpx rgba(123,97,255,.24); }
.conversation-list { display: flex; flex-direction: column; gap: 18rpx; margin-top: 24rpx; }
.conversation-card { display: flex; align-items: center; gap: 20rpx; padding: 24rpx; }
.conversation-avatar { flex: none; width: 88rpx; height: 88rpx; border-radius: 30rpx; background: #F1EDFF; }
.conversation-main { flex: 1; min-width: 0; }
.conversation-head { display: flex; justify-content: space-between; gap: 16rpx; color: #1E1E2E; font-size: 28rpx; font-weight: 900; }
.conversation-head text:last-child { color: #B8B8C8; font-size: 20rpx; font-weight: 500; }
.conversation-preview { display: flex; align-items: center; gap: 10rpx; margin-top: 10rpx; color: #888; font-size: 24rpx; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pending-tag { flex: none; padding: 4rpx 10rpx; border-radius: 999rpx; color: #7B61FF; background: #EEE9FF; font-size: 19rpx; font-weight: 800; }

.msg-badge {
  position: absolute;
  top: -6rpx;
  right: -10rpx;
  min-width: 32rpx;
  height: 32rpx;
  line-height: 32rpx;
  padding: 0 8rpx;
  border-radius: 16rpx;
  background: #FF4F7D;
  text-align: center;
  box-shadow: 0 4rpx 12rpx rgba(255, 79, 125, 0.35);
}

.msg-badge text {
  color: #FFFFFF;
  font-size: 18rpx;
  font-weight: 900;
  line-height: 32rpx;
}

.msg-cat-name {
  color: #333333;
  font-size: 22rpx;
  font-weight: 800;
  text-align: center;
}

/* ==========================================================================
   Message List (Glass Card Container)
   ========================================================================== */
.msg-list {
  margin-top: 28rpx;
  padding: 8rpx 0;
  overflow: hidden;
}

/* ==========================================================================
   Loading State
   ========================================================================== */
.msg-loading-area {
  margin-top: 28rpx;
}

.msg-loading-area .skeleton-card {
  height: 120rpx;
  margin-bottom: 16rpx;
  border-radius: 32rpx;
  background: rgba(255, 255, 255, 0.86);
}

/* ==========================================================================
   Error & Empty Wrappers
   ========================================================================== */
.msg-error-wrap,
.msg-empty-wrap {
  margin-top: 28rpx;
  border-radius: 32rpx;
  background: rgba(255, 255, 255, 0.86);
  box-shadow: 0 18rpx 56rpx rgba(123, 97, 255, 0.09);
  overflow: hidden;
}
`,"/pages/messages/index.json":`{
  "navigationBarTitleText": "消息",
  "navigationStyle": "custom",
  "backgroundColor": "#F7F7FF",
  "usingComponents": {
    "message-item": "/components/message-item/index",
    "empty-state": "/components/empty-state/index"
  }
}
`,"/pages/my-posts/index.wxml":`<view class="{{themeClass}} page my-posts-page" style="{{themeStyle}}">
  <ui-navbar title="我的帖子" showBack="{{true}}"></ui-navbar>

  <!-- Loading State -->
  <view class="loading-area" wx:if="{{loading}}">
    <view class="skeleton-card skeleton-breath" wx:for="{{[1,2,3]}}" wx:key="*this"></view>
  </view>

  <!-- Empty State -->
  <view class="empty-area" wx:if="{{!loading && posts.length === 0}}">
    <empty-state title="暂无帖子" desc="你还没有发布过帖子哦～" buttonText="去发布" bindaction="goPublish"></empty-state>
  </view>

  <!-- Posts List -->
  <view class="posts-list" wx:if="{{!loading && posts.length > 0}}">
    <post-card
      wx:for="{{posts}}"
      wx:key="id"
      post="{{item}}"
      bindopen="onPostOpen"
    ></post-card>
  </view>

  <view class="ui-safe-bottom"></view>

  <theme-experience show="{{themeSheetOpen}}" minute="{{themeMinute}}" phase="{{themePhase}}" clock="{{themeClock}}" label="{{themeLabel}}" isAuto="{{themeIsAuto}}" bindclose="closeThemeExperience" bindscrub="onThemeScrub" bindselect="onThemeSelect" bindauto="onThemeAuto"></theme-experience>
</view>
`,"/pages/my-posts/index.wxss":`.my-posts-page {
  min-height: 100vh;
  background: #F7F7FF;
  padding: 20rpx 24rpx;
}

.loading-area {
  padding: 40rpx 0;
}

.skeleton-card {
  height: 200rpx;
  background: rgba(123, 97, 255, 0.08);
  border-radius: 16rpx;
  margin-bottom: 20rpx;
}

.skeleton-breath {
  animation: breath 1.5s ease-in-out infinite;
}

@keyframes breath {
  0%, 100% { opacity: 0.6; }
  50% { opacity: 1; }
}

.empty-area {
  padding: 100rpx 0;
}

.posts-list {
  padding-bottom: 40rpx;
}
`,"/pages/my-posts/index.json":`{
  "usingComponents": {
    "ui-navbar": "/components/ui-navbar/index",
    "post-card": "/components/post-card/index",
    "empty-state": "/components/empty-state/index"
  },
  "navigationBarTitleText": "我的帖子",
  "navigationStyle": "custom"
}
`,"/pages/product-detail/index.wxml":`<view class="{{themeClass}} product-detail-page fade-rise" style="{{themeStyle}}">
  <view class="status-fill" style="height: {{statusBarHeight}}px;"></view>

  <view class="detail-nav">
    <view class="nav-round tap-scale" hover-class="tap-hover" bindtap="goBack">
      <text>‹</text>
    </view>
    <text class="nav-title">二手商品详情</text>
    <view class="nav-actions">
      <view class="nav-round small tap-scale" hover-class="tap-hover" bindtap="contactSeller">
        <text>↗</text>
      </view>
      <view class="capsule-menu">
        <text>•••</text>
        <view></view>
        <text>○</text>
      </view>
    </view>
  </view>

  <view class="skeleton-wrap" wx:if="{{loading}}">
    <view class="skeleton-swiper skeleton-breath"></view>
    <view class="skeleton-card skeleton-breath"></view>
    <view class="skeleton-card small skeleton-breath"></view>
  </view>

  <view class="error-wrap" wx:if="{{!loading && error}}">
    <empty-state title="加载失败" desc="{{error}}" buttonText="重试" bind:action="retryLoad" />
  </view>

  <view class="empty-wrap" wx:if="{{!loading && !error && !product.id}}">
    <empty-state title="商品不存在" desc="可能已下架或链接无效" />
  </view>

  <block wx:if="{{!loading && !error && product.id}}">
    <view class="hero-card fade-rise-soft">
      <swiper
        class="product-swiper"
        indicator-dots="{{false}}"
        autoplay="{{true}}"
        interval="{{4200}}"
        circular
        bindchange="onSwiperChange"
      >
        <swiper-item wx:for="{{product.images}}" wx:key="*this">
          <image
            class="hero-image"
            src="{{item}}"
            mode="aspectFill"
            lazy-load
            data-current="{{item}}"
            bindtap="previewImage"
          />
        </swiper-item>
        <swiper-item wx:if="{{!product.images || !product.images.length}}">
          <image class="hero-image" src="{{product.cover}}" mode="aspectFill" lazy-load />
        </swiper-item>
      </swiper>
      <view class="hero-dots" wx:if="{{product.images && product.images.length > 1}}">
        <view class="hero-dot {{currentSwiperIndex === index ? 'active' : ''}}" wx:for="{{product.images}}" wx:key="*this"></view>
      </view>
      <view class="hero-counter"><text>{{currentSwiperIndex + 1}}/{{product.images && product.images.length ? product.images.length : 1}}</text></view>
    </view>

    <view class="price-card fade-rise-soft">
      <view class="title-row">
        <text class="product-title">{{product.title}}</text>
        <view class="favorite-chip {{favorited ? 'active' : ''}}" hover-class="tap-hover" bindtap="toggleFavorite">
          <text>{{favorited ? '★' : '☆'}}</text>
          <text>{{favorited ? '已收藏' : '收藏'}}</text>
        </view>
      </view>
      <view class="price-row">
        <text class="price">¥{{product.price}}</text>
        <text class="original-price" wx:if="{{product.originalPrice}}">¥{{product.originalPrice}}</text>
        <text class="condition-pill">{{product.conditionLabel}}</text>
      </view>
      <view class="guarantee-row">
        <text class="green-pill">{{product.tradeMethodLabel}}</text>
        <text class="blue-pill" wx:if="{{product.sellerVerified}}">校园认证卖家</text>
      </view>
      <view class="meta-row">
        <text>{{product.createdAtText || '发布时间未提供'}}</text>
        <text>{{product.viewCount || 0}}浏览</text>
        <text>{{product.location}}</text>
      </view>
    </view>

    <view class="desc-card fade-rise-soft">
      <view class="section-title-row">
        <text>商品描述</text>
      </view>
      <text class="desc-text {{descriptionExpanded ? 'expanded' : ''}}">{{product.description}}</text>
      <view class="expand-btn" bindtap="toggleDescription">
        <text>{{descriptionExpanded ? '收起' : '展开'}}⌄</text>
      </view>
    </view>

    <view class="param-card fade-rise-soft">
      <view class="section-title-row">
        <text>商品参数</text>
      </view>
      <view class="param-grid">
        <view class="param-item" wx:for="{{product.specList}}" wx:key="key">
          <text class="param-key">{{item.key}}</text>
          <text class="param-value">{{item.value}}</text>
        </view>
      </view>
      <view class="all-param"><text>查看全部参数 ›</text></view>
    </view>

    <view class="seller-card fade-rise-soft">
      <view class="seller-avatar">
        <image wx:if="{{product.sellerAvatar}}" src="{{product.sellerAvatar}}" mode="aspectFill" lazy-load />
        <text wx:else>{{product.sellerInitial || '卖'}}</text>
      </view>
      <view class="seller-main">
        <view class="seller-name-row">
          <text class="seller-name">{{product.sellerName}}</text>
          
        </view>
        <view class="seller-tags">
          <text wx:if="{{product.sellerVerified}}">校园认证</text>
          
          <text>累计交易 {{product.sellerStats.completedOrderCount || 0}} 笔</text>
        </view>
        <text class="seller-sub">{{product.sellerVerified ? '已通过校园身份认证' : '请在交易前核实对方身份'}}</text>
      </view>
      <view class="seller-home" bindtap="contactSeller"><text>联系卖家</text></view>
    </view>

    <view class="related-card fade-rise-soft" wx:if="{{product.relatedProducts && product.relatedProducts.length}}">
      <view class="related-head">
        <text>相关推荐</text>
        <text>查看更多 ›</text>
      </view>
      <scroll-view class="related-scroll" scroll-x enhanced show-scrollbar="{{false}}">
        <view class="related-inner">
          <view class="related-item" wx:for="{{product.relatedProducts}}" wx:key="id" data-id="{{item.id}}" bindtap="goToDetail">
            <image src="{{item.cover}}" mode="aspectFill" lazy-load />
            <text>{{item.title}}</text>
            <view>
              <text class="related-price">¥{{item.price}}</text>
              <text class="related-cond">{{item.conditionLabel}}</text>
            </view>
          </view>
        </view>
      </scroll-view>
    </view>

    <view class="comments-card fade-rise-soft">
      <view class="section-title-row">
        <text>全部评论（{{product.commentCount || comments.length || 0}}）</text>
        <text class="sort-text">默认排序⌄</text>
      </view>

      <view class="comment-skeleton skeleton-breath" wx:if="{{commentLoading}}"></view>

      <view class="comment-list" wx:if="{{!commentLoading && comments.length}}">
        <view class="comment-item" wx:for="{{comments}}" wx:key="id">
          <view class="comment-avatar"><text>{{item.avatarText || '同'}}</text></view>
          <view class="comment-body">
            <view class="comment-head">
              <text class="comment-author">{{item.authorName}}</text>
              <view class="comment-like {{item.liked ? 'active' : ''}}" data-id="{{item.id}}" bindtap="toggleCommentLike">
                <text>{{item.liked ? '♥' : '♡'}} {{item.likeCount || 0}}</text>
              </view>
            </view>
            <text class="comment-text">{{item.content}}</text>
            <view class="comment-actions">
              <text>{{item.createdAtText || '刚刚'}}</text>
              <text data-id="{{item.id}}" data-parent-id="{{item.id}}" data-author-name="{{item.authorName}}" bindtap="setReplyTarget">回复</text>
            </view>
            <view class="reply-wrap" wx:if="{{item.replies && item.replies.length}}">
              <view class="reply-item" wx:for="{{item.replies}}" wx:for-item="reply" wx:key="id">
                <text class="reply-author">{{reply.authorName}}</text>
                <text wx:if="{{reply.replyToAuthorName}}"> 回复 @{{reply.replyToAuthorName}}</text>
                <text>：{{reply.content}}</text>
                <text class="reply-action" data-id="{{reply.id}}" data-parent-id="{{item.id}}" data-author-name="{{reply.authorName}}" bindtap="setReplyTarget"> 回复</text>
              </view>
            </view>
          </view>
        </view>
      </view>

      <view class="empty-comments" wx:if="{{!commentLoading && !comments.length}}">
        <text>还没有评论，来问问卖家更多细节</text>
      </view>

      <view class="inline-input-wrap">
        <view class="reply-hint" wx:if="{{replyTarget}}">
          <text>回复 @{{replyTarget.authorName}}</text>
          <text class="reply-cancel" bindtap="clearReplyTarget">×</text>
        </view>
        <view class="input-row">
          <input
            class="comment-input"
            placeholder="{{replyTarget ? '写下你的回复...' : '问问成色、交易地点...'}}"
            value="{{commentText}}"
            focus="{{inputFocused}}"
            bindinput="onCommentInput"
            bindfocus="focusInput"
            bindblur="blurInput"
            confirm-type="send"
            bindconfirm="submitComment"
          />
          <button class="send-btn" loading="{{submittingComment}}" disabled="{{submittingComment || !commentText}}" bindtap="submitComment">发送</button>
        </view>
      </view>
    </view>

    <view class="bottom-spacer"></view>
  </block>

  <view class="bottom-bar" wx:if="{{!loading && !error && product.id}}">
    <view class="bar-icon-btn {{favorited ? 'active' : ''}}" bindtap="toggleFavorite">
      <text>{{favorited ? '★' : '☆'}}</text>
      <text>收藏</text>
    </view>
    <view class="bar-icon-btn" bindtap="contactSeller">
      <text>评</text>
      <text>私信</text>
    </view>
    <button class="chat-btn" bindtap="contactSeller">聊一聊</button>
    <button class="buy-btn" bindtap="buyNow">我想要</button>
  </view>

  <theme-experience show="{{themeSheetOpen}}" minute="{{themeMinute}}" phase="{{themePhase}}" clock="{{themeClock}}" label="{{themeLabel}}" isAuto="{{themeIsAuto}}" bindclose="closeThemeExperience" bindscrub="onThemeScrub" bindselect="onThemeSelect" bindauto="onThemeAuto"></theme-experience>
</view>
`,"/pages/product-detail/index.wxss":`.product-detail-page {
  min-height: 100vh;
  padding: 0 30rpx;
  background:
    radial-gradient(circle at 86% 0%, rgba(90, 190, 255, 0.34), transparent 360rpx),
    linear-gradient(180deg, #eaf8ff 0%, #f8fbff 34%, #ffffff 100%);
}

.status-fill {
  width: 100%;
}

.detail-nav {
  position: sticky;
  top: 0;
  z-index: 30;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 88rpx;
}

.nav-title {
  position: absolute;
  left: 170rpx;
  right: 170rpx;
  overflow: hidden;
  color: #07142f;
  font-size: 32rpx;
  font-weight: 1000;
  text-align: center;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.nav-round {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 66rpx;
  height: 66rpx;
  border-radius: 50%;
  color: #07142f;
  background: rgba(255, 255, 255, 0.88);
  box-shadow: 0 8rpx 24rpx rgba(51, 116, 189, 0.11);
  font-size: 46rpx;
  font-weight: 900;
}

.nav-round.small {
  width: 60rpx;
  height: 60rpx;
  font-size: 30rpx;
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: 14rpx;
}

.capsule-menu {
  display: flex;
  align-items: center;
  gap: 16rpx;
  height: 60rpx;
  padding: 0 20rpx;
  border-radius: 32rpx;
  color: #07142f;
  background: rgba(255,255,255,.78);
  box-shadow: 0 8rpx 24rpx rgba(51,116,189,.10);
  font-size: 24rpx;
  font-weight: 900;
}

.capsule-menu view {
  width: 2rpx;
  height: 28rpx;
  background: rgba(7, 20, 47, 0.12);
}

.skeleton-wrap {
  padding-top: 20rpx;
}

.skeleton-swiper,
.skeleton-card {
  border-radius: 28rpx;
  background: rgba(255,255,255,.85);
}

.skeleton-swiper {
  height: 420rpx;
}

.skeleton-card {
  height: 220rpx;
  margin-top: 20rpx;
}

.skeleton-card.small {
  height: 160rpx;
}

.error-wrap,
.empty-wrap {
  padding-top: 160rpx;
}

.hero-card {
  position: relative;
  overflow: hidden;
  height: 420rpx;
  border: 4rpx solid #ffffff;
  border-radius: 30rpx;
  background: #eef8ff;
  box-shadow: 0 14rpx 36rpx rgba(51,116,189,.12);
}

.product-swiper,
.hero-image {
  width: 100%;
  height: 420rpx;
}

.hero-dots {
  position: absolute;
  left: 50%;
  bottom: 20rpx;
  display: flex;
  gap: 10rpx;
  transform: translate3d(-50%, 0, 0);
}

.hero-dot {
  width: 12rpx;
  height: 12rpx;
  border-radius: 50%;
  background: rgba(255,255,255,.72);
}

.hero-dot.active {
  width: 32rpx;
  border-radius: 8rpx;
  background: #1f7cff;
}

.hero-counter {
  position: absolute;
  right: 20rpx;
  bottom: 20rpx;
  height: 42rpx;
  padding: 0 18rpx;
  display: flex;
  align-items: center;
  border-radius: 22rpx;
  color: #fff;
  background: rgba(0,0,0,.38);
  font-size: 22rpx;
  font-weight: 800;
}

.price-card,
.desc-card,
.param-card,
.seller-card,
.related-card,
.comments-card {
  margin-top: 18rpx;
  padding: 24rpx 28rpx;
  border-radius: 26rpx;
  background: rgba(255,255,255,.96);
  box-shadow: 0 10rpx 30rpx rgba(51,116,189,.09);
}

.title-row {
  display: flex;
  gap: 18rpx;
  align-items: flex-start;
  justify-content: space-between;
}

.product-title {
  flex: 1;
  min-width: 0;
  color: #07142f;
  font-size: 34rpx;
  line-height: 1.24;
  font-weight: 1000;
}

.favorite-chip {
  flex: none;
  display: flex;
  align-items: center;
  gap: 8rpx;
  height: 58rpx;
  padding: 0 18rpx;
  border-radius: 30rpx;
  color: #07142f;
  background: #ffffff;
  box-shadow: 0 8rpx 22rpx rgba(7,20,47,.08);
  font-size: 25rpx;
  font-weight: 800;
}

.favorite-chip.active {
  color: #ff3348;
}

.price-row {
  display: flex;
  align-items: baseline;
  gap: 16rpx;
  margin-top: 12rpx;
}

.price {
  color: #ff202e;
  font-size: 54rpx;
  font-weight: 1000;
}

.original-price {
  color: #8a95a8;
  font-size: 26rpx;
  text-decoration: line-through;
}

.condition-pill,
.blue-pill,
.green-pill {
  height: 34rpx;
  padding: 0 14rpx;
  display: inline-flex;
  align-items: center;
  border-radius: 8rpx;
  font-size: 21rpx;
  font-weight: 900;
}

.condition-pill,
.green-pill {
  color: #18aa60;
  background: #ebfff1;
  border: 1rpx solid rgba(24,170,96,.2);
}

.blue-pill {
  color: #1f7cff;
  background: #eaf4ff;
}

.guarantee-row {
  display: flex;
  gap: 14rpx;
  margin-top: 8rpx;
}

.meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
  margin-top: 22rpx;
  color: #60708c;
  font-size: 22rpx;
}

.meta-row text {
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.section-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #07142f;
  font-size: 29rpx;
  font-weight: 1000;
}

.desc-text {
  display: -webkit-box;
  margin-top: 14rpx;
  overflow: hidden;
  color: #15233d;
  font-size: 26rpx;
  line-height: 1.72;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 4;
}

.desc-text.expanded {
  display: block;
}

.expand-btn {
  margin-top: 8rpx;
  text-align: right;
  color: #1f7cff;
  font-size: 24rpx;
  font-weight: 900;
}

.param-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  row-gap: 18rpx;
  column-gap: 24rpx;
  margin-top: 20rpx;
}

.param-item {
  display: flex;
  align-items: center;
  gap: 18rpx;
}

.param-key {
  flex: none;
  color: #7a8496;
  font-size: 24rpx;
}

.param-value {
  min-width: 0;
  overflow: hidden;
  color: #15233d;
  font-size: 24rpx;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.all-param {
  margin-top: 14rpx;
  text-align: right;
  color: #1f7cff;
  font-size: 23rpx;
  font-weight: 900;
}

.seller-card {
  display: flex;
  align-items: center;
  gap: 18rpx;
}

.seller-avatar,
.seller-avatar image {
  width: 82rpx;
  height: 82rpx;
  border-radius: 50%;
}

.seller-avatar {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  background: linear-gradient(135deg, #34c5ff, #1f7cff);
  font-size: 30rpx;
  font-weight: 1000;
}

.seller-main {
  flex: 1;
  min-width: 0;
}

.seller-name-row {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.seller-name {
  color: #07142f;
  font-size: 28rpx;
  font-weight: 1000;
}

.seller-level {
  padding: 2rpx 8rpx;
  border-radius: 10rpx;
  color: #fff;
  background: #4c95ff;
  font-size: 17rpx;
  font-weight: 900;
}

.seller-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8rpx;
  margin-top: 8rpx;
}

.seller-tags text {
  padding: 4rpx 10rpx;
  border-radius: 10rpx;
  color: #18aa60;
  background: #ebfff1;
  font-size: 18rpx;
  font-weight: 800;
}

.seller-sub {
  display: block;
  margin-top: 8rpx;
  color: #7a8496;
  font-size: 21rpx;
}

.seller-home {
  flex: none;
  height: 58rpx;
  padding: 0 22rpx;
  display: flex;
  align-items: center;
  border: 2rpx solid #1f7cff;
  border-radius: 30rpx;
  color: #1f7cff;
  font-size: 24rpx;
  font-weight: 900;
}

.related-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #07142f;
  font-size: 28rpx;
  font-weight: 1000;
}

.related-head text:last-child {
  color: #60708c;
  font-size: 22rpx;
  font-weight: 700;
}

.related-scroll {
  margin-top: 16rpx;
  white-space: nowrap;
}

.related-inner {
  display: inline-flex;
  gap: 18rpx;
}

.related-item {
  width: 210rpx;
  overflow: hidden;
  border-radius: 18rpx;
  background: #f8fbff;
}

.related-item image {
  width: 210rpx;
  height: 132rpx;
}

.related-item > text {
  display: -webkit-box;
  height: 64rpx;
  padding: 10rpx 12rpx 0;
  overflow: hidden;
  color: #07142f;
  font-size: 22rpx;
  font-weight: 800;
  line-height: 1.35;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.related-item view {
  display: flex;
  align-items: center;
  gap: 8rpx;
  padding: 6rpx 12rpx 12rpx;
}

.related-price {
  color: #ff202e;
  font-size: 24rpx;
  font-weight: 1000;
}

.related-cond {
  color: #18aa60;
  font-size: 18rpx;
}

.sort-text {
  color: #8a95a8;
  font-size: 22rpx;
  font-weight: 700;
}

.comment-skeleton {
  height: 110rpx;
  margin-top: 18rpx;
  border-radius: 18rpx;
}

.comment-list {
  margin-top: 18rpx;
}

.comment-item {
  display: flex;
  gap: 16rpx;
  padding: 18rpx 0;
  border-bottom: 1rpx solid #edf2f8;
}

.comment-avatar {
  flex: none;
  width: 58rpx;
  height: 58rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  color: #fff;
  background: linear-gradient(135deg, #34c5ff, #1f7cff);
  font-size: 22rpx;
  font-weight: 900;
}

.comment-body {
  flex: 1;
  min-width: 0;
}

.comment-head,
.comment-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.comment-author {
  color: #07142f;
  font-size: 24rpx;
  font-weight: 900;
}

.comment-like {
  color: #7a8496;
  font-size: 22rpx;
}

.comment-like.active {
  color: #ff3348;
}

.comment-text {
  display: block;
  margin-top: 8rpx;
  color: #15233d;
  font-size: 25rpx;
  line-height: 1.55;
}

.comment-actions {
  justify-content: flex-start;
  gap: 22rpx;
  margin-top: 8rpx;
  color: #8a95a8;
  font-size: 21rpx;
}

.reply-wrap {
  margin-top: 10rpx;
  padding: 12rpx;
  border-radius: 14rpx;
  background: #f4f8ff;
}

.reply-item {
  color: #4b5d7a;
  font-size: 22rpx;
  line-height: 1.5;
}

.reply-author {
  color: #07142f;
  font-weight: 900;
}

.reply-action {
  color: #1f7cff;
}

.empty-comments {
  padding: 30rpx 0 12rpx;
  text-align: center;
  color: #8a95a8;
  font-size: 24rpx;
}

.inline-input-wrap {
  margin-top: 18rpx;
}

.reply-hint {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10rpx;
  color: #1f7cff;
  font-size: 22rpx;
}

.reply-cancel {
  font-size: 30rpx;
}

.input-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.comment-input {
  flex: 1;
  height: 66rpx;
  padding: 0 22rpx;
  border-radius: 34rpx;
  color: #07142f;
  background: #f4f8ff;
  font-size: 24rpx;
}

.send-btn {
  flex: none;
  width: 112rpx;
  height: 66rpx;
  border-radius: 34rpx;
  color: #fff;
  background: linear-gradient(135deg, #34c5ff, #1f7cff);
  font-size: 24rpx;
  font-weight: 900;
}

.bottom-spacer {
  height: 150rpx;
}

.bottom-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 40;
  display: flex;
  align-items: center;
  gap: 18rpx;
  padding: 16rpx 30rpx calc(18rpx + env(safe-area-inset-bottom));
  background: rgba(255,255,255,.96);
  box-shadow: 0 -10rpx 34rpx rgba(51,116,189,.10);
}

.bar-icon-btn {
  flex: none;
  width: 70rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4rpx;
  color: #07142f;
  font-size: 20rpx;
  font-weight: 800;
}

.bar-icon-btn text:first-child {
  font-size: 34rpx;
  line-height: 1;
}

.bar-icon-btn.active {
  color: #ff3348;
}

.chat-btn,
.buy-btn {
  flex: 1;
  height: 72rpx;
  border-radius: 38rpx;
  font-size: 29rpx;
  font-weight: 1000;
}

.chat-btn {
  color: #1f7cff;
  background: #fff;
  border: 2rpx solid #1f7cff;
}

.buy-btn {
  color: #fff;
  background: linear-gradient(135deg, #34c5ff, #0f72ff);
  box-shadow: 0 12rpx 28rpx rgba(31,124,255,.24);
}
`,"/pages/product-detail/index.json":`{
  "navigationStyle": "custom",
  "navigationBarTitleText": "商品详情",
  "usingComponents": {
    "ui-navbar": "/components/ui-navbar/index",
    "empty-state": "/components/empty-state/index"
  }
}
`,"/pages/wall-detail/index.wxml":`<view class="{{themeClass}} page wall-detail-page fade-rise" style="{{themeStyle}}">
  <view class="detail-nav" style="padding-top: {{statusBarHeight}}px;">
    <view class="nav-back tap-scale" hover-class="tap-hover" bindtap="goBack">
      <text>‹</text>
    </view>
    <text class="nav-title">校园墙帖子详情</text>
    <view class="nav-capsule">
      <text>•••</text>
      <view></view>
      <text>◎</text>
    </view>
  </view>

  <view class="skeleton-wrap" wx:if="{{loading}}">
    <view class="skeleton-card skeleton-breath"></view>
    <view class="skeleton-card skeleton-breath small"></view>
    <view class="skeleton-card skeleton-breath small"></view>
  </view>

  <view class="error-wrap" wx:if="{{!loading && error}}">
    <empty-state title="加载失败" desc="{{error}}" buttonText="重试" bind:action="retryLoad" />
  </view>

  <view class="empty-wrap" wx:if="{{!loading && !error && !post.id}}">
    <empty-state title="内容不存在" desc="可能已删除或正在审核中" />
  </view>

  <block wx:if="{{!loading && !error && post.id}}">
    <view class="detail-card fade-rise-soft">
      <view class="detail-author-row">
        <view class="author-main">
          <image wx:if="{{post.avatar}}" class="author-avatar-img" src="{{post.avatar}}" mode="aspectFill" lazy-load />
          <view wx:else class="author-avatar">
            <text>{{post.avatarText || '墙'}}</text>
          </view>
          <view class="author-info">
            <view class="author-name-row">
              <text class="author-name">{{post.authorName || '校园小助手'}}</text>
              
            </view>
            <text class="author-school">{{post.college || post.school || '校园同学'}}</text>
            <text class="author-time">{{post.createdAtText || post.createdAt || '刚刚'}} 发布于 <text class="blue-text">校园墙</text></text>
          </view>
        </view>
        <view wx:if="{{!isOwn}}" class="follow-btn {{following ? 'followed' : ''}}" hover-class="tap-hover" bindtap="toggleFollow">
          <text>{{following ? '已关注' : '+ 关注'}}</text>
        </view>
      </view>

      <view class="topic-pill" wx:if="{{post.typeLabel}}">
        <text># {{post.typeLabel}}</text>
      </view>

      <text class="detail-content">{{post.content}}</text>

      <view class="detail-gallery" wx:if="{{post.images && post.images.length}}">
        <block wx:for="{{post.images}}" wx:key="*this">
          <image
            wx:if="{{index < 3}}"
            class="gallery-img"
            src="{{item}}"
            mode="aspectFill"
            lazy-load
            data-current="{{item}}"
            bindtap="previewImage"
          />
        </block>
      </view>

      <view class="gallery-dots" wx:if="{{post.images && post.images.length > 1}}">
        <view class="gallery-dot active"></view>
        <view class="gallery-dot"></view>
        <view class="gallery-dot"></view>
      </view>

      <view class="location-card">
        <view class="location-left">
          <text class="location-icon">●</text>
          <text>{{post.location || '校园内'}}</text>
        </view>
        <view class="view-count">
          <text>浏览 {{post.viewCount || 1260}}</text>
        </view>
      </view>

      <view class="detail-action-row">
        <view class="detail-action like {{post.liked ? 'active' : ''}}" hover-class="tap-hover" bindtap="togglePostLike">
          <text class="action-icon">{{post.liked ? '♥' : '♡'}}</text>
          <text>{{post.likeCount || 0}}</text>
        </view>
        <view class="action-divider"></view>
        <view class="detail-action" hover-class="tap-hover" bindtap="focusInput">
          <text class="action-icon">评</text>
          <text>{{post.commentCount || 0}}</text>
        </view>
        <view class="action-divider"></view>
        <view class="detail-action" hover-class="tap-hover" bindtap="sharePost">
          <text class="action-icon">转</text>
          <text>分享</text>
        </view>
      </view>
    </view>

    <view class="comments-card fade-rise-soft">
      <view class="comments-head">
        <text class="comments-title">全部评论（{{post.commentCount || comments.length || 0}}）</text>
        <view class="sort-btn"><text>默认排序⌄</text></view>
      </view>

      <view class="comment-skeleton skeleton-breath" wx:if="{{commentLoading}}"></view>

      <view class="comment-list" wx:if="{{!commentLoading && comments.length}}">
        <view class="comment-item stagger-item" wx:for="{{comments}}" wx:key="id" style="animation-delay: {{index * 0.04}}s">
          <view class="comment-avatar">
            <text>{{item.avatarText || '同'}}</text>
          </view>
          <view class="comment-body">
            <view class="comment-top">
              <view class="comment-meta">
                <text class="comment-author">{{item.authorName}}</text>
                <view class="comment-level"><text>Lv.{{(index % 3) + 1}}</text></view>
                <text class="comment-school">{{item.college || '外国语学院 · 英语21级'}}</text>
              </view>
              <view class="comment-like {{item.liked ? 'active' : ''}}" data-id="{{item.id}}" bindtap="toggleCommentLike">
                <text>{{item.liked ? '♥' : '♡'}} {{item.likeCount || 0}}</text>
              </view>
            </view>
            <text class="comment-text">{{item.content}}</text>
            <view class="comment-actions-row">
              <text>{{item.createdAtText || '刚刚'}}</text>
              <text data-id="{{item.id}}" data-parent-id="{{item.id}}" data-author-name="{{item.authorName}}" bindtap="setReplyTarget">回复</text>
            </view>

            <view class="reply-wrap" wx:if="{{item.replies && item.replies.length}}">
              <view class="reply-item" wx:for="{{item.replies}}" wx:for-item="reply" wx:key="id">
                <view class="reply-row">
                  <text class="reply-author">{{reply.authorName}}</text>
                  <text class="reply-target" wx:if="{{reply.replyToAuthorName}}"> 回复 @{{reply.replyToAuthorName}}</text>
                  <text class="reply-like {{reply.liked ? 'active' : ''}}" data-id="{{reply.id}}" bindtap="toggleCommentLike">{{reply.liked ? '♥' : '♡'}} {{reply.likeCount || 0}}</text>
                </view>
                <text class="reply-text">{{reply.content}}</text>
                <text class="reply-action" data-id="{{reply.id}}" data-parent-id="{{item.id}}" data-author-name="{{reply.authorName}}" bindtap="setReplyTarget">回复</text>
              </view>
            </view>
          </view>
        </view>
      </view>

      <view class="empty-comments" wx:if="{{!commentLoading && !comments.length}}">
        <text>还没有评论，快来抢沙发</text>
      </view>

      <view class="all-comments-btn" hover-class="tap-hover" bindtap="focusInput">
        <text>查看全部评论 ›</text>
      </view>
    </view>

    <view class="bottom-spacer"></view>
  </block>

  <view class="detail-bottom-bar" wx:if="{{!loading && !error && post.id}}">
    <view class="reply-hint" wx:if="{{replyTarget}}">
      <text>回复 @{{replyTarget.authorName}}</text>
      <text class="reply-cancel" bindtap="clearReplyTarget">×</text>
    </view>
    <view class="bottom-row">
      <input
        class="comment-input"
        placeholder="{{replyTarget ? '写下你的回复...' : '说点什么...'}}"
        value="{{commentText}}"
        focus="{{inputFocused}}"
        bindinput="onCommentInput"
        bindfocus="focusInput"
        bindblur="blurInput"
        confirm-type="send"
        bindconfirm="submitComment"
      />
      <button wx:if="{{commentText}}" class="send-btn" loading="{{submittingComment}}" disabled="{{submittingComment}}" bindtap="submitComment">发送</button>
      <view wx:else class="bottom-actions">
        <view class="bottom-action like {{post.liked ? 'active' : ''}}" bindtap="togglePostLike"><text>♥</text><text>点赞</text></view>
        <view class="bottom-action" bindtap="focusInput"><text>评</text><text>评论</text></view>
        <view class="bottom-action" bindtap="sharePost"><text>转</text><text>转发</text></view>
      </view>
    </view>
  </view>

  <theme-experience show="{{themeSheetOpen}}" minute="{{themeMinute}}" phase="{{themePhase}}" clock="{{themeClock}}" label="{{themeLabel}}" isAuto="{{themeIsAuto}}" bindclose="closeThemeExperience" bindscrub="onThemeScrub" bindselect="onThemeSelect" bindauto="onThemeAuto"></theme-experience>
</view>
`,"/pages/wall-detail/index.wxss":`.wall-detail-page {
  position: relative;
  min-height: 100vh;
  padding: 0 26rpx;
  background:
    radial-gradient(circle at 78% 0%, rgba(64, 181, 255, 0.34), transparent 310rpx),
    linear-gradient(180deg, #eef9ff 0%, #f8fcff 38%, #ffffff 100%);
}

.detail-nav {
  position: sticky;
  top: 0;
  z-index: 80;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 92rpx;
  margin: 0 -26rpx;
  padding-left: 28rpx;
  padding-right: 28rpx;
  background: rgba(239, 249, 255, 0.88);
}

.nav-back {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 66rpx;
  height: 66rpx;
  border-radius: 50%;
  color: #07142f;
  font-size: 56rpx;
  font-weight: 500;
}

.nav-title {
  color: #07142f;
  font-size: 34rpx;
  font-weight: 1000;
}

.nav-capsule {
  display: flex;
  align-items: center;
  gap: 18rpx;
  height: 66rpx;
  padding: 0 24rpx;
  border: 1rpx solid rgba(255, 255, 255, 0.82);
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.72);
  box-shadow: 0 10rpx 24rpx rgba(51, 116, 189, 0.10);
}

.nav-capsule text {
  color: #07142f;
  font-size: 30rpx;
  font-weight: 1000;
}

.nav-capsule view {
  width: 2rpx;
  height: 32rpx;
  background: rgba(7, 20, 47, 0.10);
}

.skeleton-wrap {
  padding-top: 24rpx;
}

.skeleton-card {
  height: 620rpx;
  border-radius: 28rpx;
  background: rgba(255, 255, 255, 0.92);
}

.skeleton-card.small {
  height: 260rpx;
  margin-top: 20rpx;
}

.error-wrap,
.empty-wrap {
  padding-top: 200rpx;
}

.detail-card,
.comments-card,
.related-card {
  border-radius: 28rpx;
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 12rpx 34rpx rgba(62, 137, 205, 0.09);
}

.detail-card {
  margin-top: 18rpx;
  padding: 28rpx 26rpx 0;
  overflow: hidden;
}

.detail-author-row,
.author-main,
.author-name-row,
.detail-action-row,
.location-card,
.comments-head,
.comment-top,
.comment-meta,
.related-head,
.bottom-row,
.bottom-actions,
.detail-action,
.bottom-action {
  display: flex;
  align-items: center;
}

.detail-author-row {
  justify-content: space-between;
  gap: 18rpx;
}

.author-main {
  flex: 1;
  min-width: 0;
  gap: 18rpx;
}

.author-avatar,
.author-avatar-img {
  flex: none;
  width: 88rpx;
  height: 88rpx;
  border-radius: 50%;
}

.author-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  background: linear-gradient(135deg, #34c5ff, #1f7cff);
  font-size: 30rpx;
  font-weight: 1000;
}

.author-avatar-img {
  border: 4rpx solid #ffffff;
  box-shadow: 0 8rpx 18rpx rgba(51, 116, 189, 0.12);
}

.author-info {
  flex: 1;
  min-width: 0;
}

.author-name-row {
  gap: 12rpx;
}

.author-name {
  max-width: 260rpx;
  overflow: hidden;
  color: #07142f;
  font-size: 32rpx;
  font-weight: 1000;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.level-chip,
.comment-level {
  flex: none;
  display: flex;
  align-items: center;
  height: 34rpx;
  padding: 0 14rpx;
  border-radius: 12rpx;
  color: #1f7cff;
  background: #eaf4ff;
  font-size: 20rpx;
  font-weight: 900;
}

.author-school,
.author-time {
  display: block;
  max-width: 430rpx;
  margin-top: 8rpx;
  overflow: hidden;
  color: #7a8499;
  font-size: 24rpx;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.blue-text {
  color: #1f7cff;
}

.follow-btn {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 142rpx;
  height: 68rpx;
  border-radius: 34rpx;
  color: #1f7cff;
  background: #eaf4ff;
  font-size: 28rpx;
  font-weight: 1000;
}

.follow-btn.followed {
  color: #667087;
  background: #f3f7fb;
}

.topic-pill {
  display: inline-flex;
  align-items: center;
  height: 48rpx;
  margin-top: 28rpx;
  padding: 0 20rpx;
  border-radius: 14rpx;
  color: #1f7cff;
  background: #eaf4ff;
  font-size: 25rpx;
  font-weight: 900;
}

.detail-content {
  display: block;
  margin-top: 22rpx;
  color: #07142f;
  font-size: 31rpx;
  line-height: 1.65;
  white-space: pre-wrap;
  word-break: break-all;
}

.detail-gallery {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14rpx;
  margin-top: 24rpx;
}

.gallery-img {
  width: 100%;
  height: 220rpx;
  border-radius: 18rpx;
  background: #edf7ff;
}

.gallery-dots {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10rpx;
  margin-top: 20rpx;
}

.gallery-dot {
  width: 16rpx;
  height: 12rpx;
  border-radius: 999rpx;
  background: #d2dbe8;
}

.gallery-dot.active {
  width: 34rpx;
  background: #1f7cff;
}

.location-card {
  justify-content: space-between;
  gap: 16rpx;
  height: 72rpx;
  margin-top: 22rpx;
  padding: 0 22rpx;
  border: 1rpx solid #e3eefc;
  border-radius: 16rpx;
  background: #f8fbff;
}

.location-left {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 10rpx;
  overflow: hidden;
  color: #1f7cff;
  font-size: 27rpx;
  font-weight: 900;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.location-icon {
  color: #1f7cff;
  font-size: 18rpx;
}

.view-count {
  flex: none;
  color: #7a8499;
  font-size: 24rpx;
}

.detail-action-row {
  height: 92rpx;
  margin: 18rpx -26rpx 0;
  border-top: 1rpx solid #edf3fb;
}

.detail-action {
  flex: 1;
  justify-content: center;
  gap: 14rpx;
  color: #07142f;
  font-size: 28rpx;
  font-weight: 900;
}

.detail-action.like.active,
.bottom-action.like.active {
  color: #ff334b;
}

.action-icon {
  font-size: 34rpx;
}

.action-divider {
  width: 1rpx;
  height: 42rpx;
  background: #edf3fb;
}

.comments-card {
  margin-top: 18rpx;
  padding: 24rpx 24rpx 8rpx;
}

.comments-head {
  justify-content: space-between;
  margin-bottom: 12rpx;
}

.comments-title {
  color: #07142f;
  font-size: 30rpx;
  font-weight: 1000;
}

.sort-btn {
  color: #7a8499;
  font-size: 24rpx;
}

.comment-skeleton {
  height: 150rpx;
  border-radius: 20rpx;
  background: #f3f8ff;
}

.comment-item {
  display: flex;
  gap: 18rpx;
  padding: 22rpx 0;
  border-bottom: 1rpx solid #eef3fa;
}

.comment-item:last-child {
  border-bottom: 0;
}

.comment-avatar {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 64rpx;
  height: 64rpx;
  border-radius: 50%;
  color: #ffffff;
  background: linear-gradient(135deg, #34c5ff, #1f7cff);
  font-size: 24rpx;
  font-weight: 1000;
}

.comment-body {
  flex: 1;
  min-width: 0;
}

.comment-top {
  justify-content: space-between;
  align-items: flex-start;
  gap: 12rpx;
}

.comment-meta {
  flex: 1;
  min-width: 0;
  gap: 10rpx;
  flex-wrap: wrap;
}

.comment-author {
  color: #07142f;
  font-size: 26rpx;
  font-weight: 1000;
}

.comment-level {
  height: 28rpx;
  padding: 0 10rpx;
  font-size: 18rpx;
}

.comment-school {
  color: #98a3b5;
  font-size: 22rpx;
}

.comment-like,
.reply-like {
  flex: none;
  color: #7a8499;
  font-size: 24rpx;
}

.comment-like.active,
.reply-like.active {
  color: #ff334b;
}

.comment-text {
  display: block;
  margin-top: 10rpx;
  color: #07142f;
  font-size: 28rpx;
  line-height: 1.52;
  word-break: break-all;
}

.comment-actions-row {
  display: flex;
  align-items: center;
  gap: 22rpx;
  margin-top: 10rpx;
  color: #8792a6;
  font-size: 23rpx;
}

.reply-wrap {
  margin-top: 16rpx;
  padding: 14rpx 18rpx;
  border-radius: 18rpx;
  background: #f7fbff;
}

.reply-item {
  padding: 12rpx 0;
  border-bottom: 1rpx solid rgba(255, 255, 255, 0.8);
}

.reply-item:last-child {
  border-bottom: 0;
}

.reply-row {
  display: flex;
  align-items: center;
  gap: 8rpx;
  flex-wrap: wrap;
}

.reply-author {
  color: #07142f;
  font-size: 24rpx;
  font-weight: 1000;
}

.reply-target {
  color: #1f7cff;
  font-size: 22rpx;
}

.reply-like {
  margin-left: auto;
}

.reply-text {
  display: block;
  margin-top: 6rpx;
  color: #07142f;
  font-size: 25rpx;
  line-height: 1.45;
}

.reply-action {
  display: inline-block;
  margin-top: 8rpx;
  color: #8792a6;
  font-size: 22rpx;
}

.empty-comments {
  padding: 46rpx 0 28rpx;
  text-align: center;
  color: #9aa6b8;
  font-size: 25rpx;
}

.all-comments-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 64rpx;
  color: #1f7cff;
  font-size: 26rpx;
  font-weight: 900;
}

.related-card {
  margin-top: 18rpx;
  padding: 24rpx;
}

.related-head {
  justify-content: space-between;
  color: #07142f;
  font-size: 28rpx;
  font-weight: 1000;
}

.related-head text:last-child {
  color: #7a8499;
  font-size: 24rpx;
  font-weight: 700;
}

.related-list {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 18rpx;
  margin-top: 18rpx;
}

.related-item {
  display: flex;
  gap: 12rpx;
  min-width: 0;
  padding: 16rpx;
  border-radius: 18rpx;
  background: #f8fbff;
}

.related-item view {
  flex: 1;
  min-width: 0;
}

.related-title,
.related-meta {
  display: block;
}

.related-title {
  overflow: hidden;
  color: #07142f;
  font-size: 24rpx;
  font-weight: 900;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.related-meta {
  margin-top: 12rpx;
  color: #8792a6;
  font-size: 21rpx;
}

.related-item image {
  flex: none;
  width: 112rpx;
  height: 70rpx;
  border-radius: 12rpx;
}

.bottom-spacer {
  height: 150rpx;
}

.detail-bottom-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 100;
  padding: 14rpx 26rpx calc(14rpx + env(safe-area-inset-bottom));
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 -6rpx 30rpx rgba(62, 137, 205, 0.10);
}

.reply-hint {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 48rpx;
  margin-bottom: 10rpx;
  padding: 0 18rpx;
  border-radius: 18rpx;
  color: #1f7cff;
  background: #eaf4ff;
  font-size: 23rpx;
  font-weight: 900;
}

.reply-cancel {
  color: #7a8499;
  font-size: 30rpx;
}

.bottom-row {
  gap: 16rpx;
}

.comment-input {
  flex: 1;
  min-width: 0;
  height: 72rpx;
  padding: 0 28rpx;
  border-radius: 999rpx;
  color: #07142f;
  background: #f7fbff;
  font-size: 26rpx;
}

.bottom-actions {
  flex: none;
  gap: 28rpx;
}

.bottom-action {
  flex-direction: column;
  justify-content: center;
  gap: 2rpx;
  color: #07142f;
  font-size: 23rpx;
  font-weight: 800;
}

.bottom-action text:first-child {
  font-size: 36rpx;
  line-height: 1;
}

.send-btn {
  flex: none;
  width: 112rpx;
  height: 64rpx;
  line-height: 64rpx;
  border-radius: 999rpx;
  color: #ffffff;
  background: linear-gradient(135deg, #34c5ff, #1f7cff);
  font-size: 25rpx;
  font-weight: 900;
}

.send-btn[disabled] {
  opacity: 0.55;
}
`,"/pages/wall-detail/index.json":`{
  "navigationStyle": "custom",
  "navigationBarTitleText": "帖子详情",
  "usingComponents": {
    "ui-navbar": "/components/ui-navbar/index",
    "empty-state": "/components/empty-state/index"
  }
}
`,"/pages/chat/index.wxml":`<view class="{{themeClass}} chat-page" style="{{themeStyle}}">
  <view class="chat-nav glass-card">
    <view class="nav-icon tap-scale" bindtap="goBack"><image src="assets/ui/icons/arrow-left.png" mode="aspectFit"></image></view>
    <view class="nav-copy"><text>{{peerName}}</text><text>站内安全沟通 · 内容先审后发</text></view>
    <view class="nav-icon tap-scale" bindtap="openActions"><image src="assets/ui/icons/dots-three.png" mode="aspectFit"></image></view>
  </view>

  <view class="product-context glass-card" wx:if="{{productTitle}}">
    <image src="assets/ui/icons/shopping-bag-open.png" mode="aspectFit"></image>
    <view><text>正在咨询</text><text>{{productTitle}}</text></view>
  </view>

  <scroll-view class="message-scroll" scroll-y scroll-into-view="{{scrollIntoView}}">
    <view class="chat-hint">请勿发送手机号、微信号、验证码或转账信息，线下交易请在校内公共区域完成。</view>
    <view class="message-row {{item.senderId === currentUserId ? 'mine' : ''}}" id="message-{{item.id}}" wx:for="{{messages}}" wx:key="id">
      <view class="message-bubble">
        <text>{{item.content}}</text>
        <view class="message-meta"><text wx:if="{{item.reviewStatus === 'PENDING'}}">审核中，仅自己可见</text><text wx:elif="{{item.reviewStatus === 'REJECTED'}}">未通过审核</text><text wx:else>已送达</text></view>
      </view>
    </view>
    <view class="chat-empty" wx:if="{{!loading && !messages.length}}"><image src="assets/daylight/goose.png" mode="aspectFit"></image><text>礼貌开场，让校园交易更轻松</text></view>
    <view class="chat-error" wx:if="{{error}}" bindtap="loadMessages">{{error}}，点击重试</view>
    <view class="scroll-bottom"></view>
  </scroll-view>

  <view class="chat-composer glass-card">
    <input value="{{inputText}}" maxlength="500" placeholder="输入消息，发送后进入审核" bindinput="onInput" confirm-type="send" bindconfirm="send" />
    <button class="send-button" loading="{{sending}}" disabled="{{sending || !inputText}}" bindtap="send">发送</button>
  </view>

  <theme-experience show="{{themeSheetOpen}}" minute="{{themeMinute}}" phase="{{themePhase}}" clock="{{themeClock}}" label="{{themeLabel}}" isAuto="{{themeIsAuto}}" bindclose="closeThemeExperience" bindscrub="onThemeScrub" bindselect="onThemeSelect" bindauto="onThemeAuto"></theme-experience>
</view>
`,"/pages/chat/index.wxss":`.chat-page { min-height: 100vh; padding: calc(env(safe-area-inset-top) + 18rpx) 24rpx calc(130rpx + env(safe-area-inset-bottom)); box-sizing: border-box; background: radial-gradient(circle at 85% 0, rgba(167,139,250,.3), transparent 34%), linear-gradient(180deg,#F7F7FF,#FFFFFF); }
.chat-nav { display: grid; grid-template-columns: 72rpx 1fr 72rpx; align-items: center; gap: 14rpx; padding: 14rpx; position: sticky; top: env(safe-area-inset-top); z-index: 5; }
.nav-icon { width: 64rpx; height: 64rpx; border-radius: 22rpx; display: flex; align-items: center; justify-content: center; background: #F2EEFF; }
.nav-icon image { width: 30rpx; height: 30rpx; }
.nav-copy { min-width: 0; text-align: center; }
.nav-copy text { display: block; color: #1E1E2E; font-size: 29rpx; font-weight: 900; }
.nav-copy text:last-child { margin-top: 5rpx; color: #888; font-size: 19rpx; font-weight: 500; }
.product-context { display: flex; align-items: center; gap: 18rpx; margin-top: 18rpx; padding: 20rpx 24rpx; }
.product-context image { width: 44rpx; height: 44rpx; }
.product-context text { display: block; color: #888; font-size: 21rpx; }
.product-context text:last-child { margin-top: 5rpx; color: #1E1E2E; font-size: 25rpx; font-weight: 800; }
.message-scroll { height: calc(100vh - 330rpx - env(safe-area-inset-top) - env(safe-area-inset-bottom)); margin-top: 14rpx; }
.chat-hint { margin: 18rpx auto 28rpx; padding: 16rpx 22rpx; border-radius: 20rpx; color: #7A6AAA; background: rgba(238,233,255,.85); font-size: 21rpx; line-height: 1.55; text-align: center; }
.message-row { display: flex; margin: 16rpx 0; justify-content: flex-start; }
.message-row.mine { justify-content: flex-end; }
.message-bubble { max-width: 72%; padding: 20rpx 22rpx 14rpx; border-radius: 28rpx 28rpx 28rpx 8rpx; color: #333; background: rgba(255,255,255,.94); box-shadow: 0 10rpx 28rpx rgba(60,44,120,.09); font-size: 27rpx; line-height: 1.55; }
.mine .message-bubble { border-radius: 28rpx 28rpx 8rpx 28rpx; color: #fff; background: linear-gradient(135deg,#7B61FF,#A78BFA); }
.message-meta { margin-top: 8rpx; color: #A89CCB; font-size: 18rpx; text-align: right; }
.mine .message-meta { color: rgba(255,255,255,.72); }
.chat-empty { display: flex; flex-direction: column; align-items: center; padding: 60rpx 20rpx; color: #888; font-size: 24rpx; }
.chat-empty image { width: 180rpx; height: 180rpx; margin-bottom: 18rpx; }
.chat-error { margin: 20rpx; color: #D84A57; text-align: center; font-size: 23rpx; }
.scroll-bottom { height: 30rpx; }
.chat-composer { position: fixed; left: 24rpx; right: 24rpx; bottom: calc(18rpx + env(safe-area-inset-bottom)); display: grid; grid-template-columns: 1fr 130rpx; gap: 14rpx; padding: 14rpx; z-index: 6; }
.chat-composer input { height: 76rpx; padding: 0 22rpx; border-radius: 22rpx; color: #1E1E2E; background: #F7F7FF; font-size: 26rpx; }
.send-button { height: 76rpx; line-height: 76rpx; border-radius: 22rpx; color: #fff; background: linear-gradient(135deg,#7B61FF,#A78BFA); font-size: 25rpx; font-weight: 900; }
.send-button[disabled] { opacity: .48; }
`,"/pages/chat/index.json":`{
  "navigationStyle": "custom",
  "navigationBarTitleText": "私信",
  "backgroundColor": "#F7F7FF"
}
`,"/pages/privacy-policy/index.wxml":`<view class="{{themeClass}} auth-page" style="{{themeStyle}}"><ui-navbar title="隐私政策" showBack="{{true}}"></ui-navbar><view class="legal-card">
<text class="auth-title">校园综合服务平台隐私政策</text>
<text>版本：{{legal.privacyVersion}}</text>
<text>运营主体：{{legal.operatorName || '正式发布前配置运营公司全称'}}</text>
<text>注册地址：{{legal.registeredAddress || '正式发布前配置注册地址'}}</text>
<text>隐私联系渠道：{{legal.contact || '正式发布前配置联系电话或邮箱'}}</text>
<text>我们按照合法、正当、必要和诚信原则处理个人信息。注册、登录和账号安全需要手机号、微信 OpenID、密码安全哈希、验证码记录、登录时间、IP、设备标识及安全日志。</text>
<text>校园认证需要真实姓名、学号、学校、院系、专业、年级及用户主动上传的校园证明。认证材料仅供授权管理员审核，普通用户不可查看；审核记录按合规和争议处理需要保存。</text>
<text>校园墙、评论、二手、活动、商家、私信和举报功能会处理昵称、头像、发布内容、图片、互动记录、交易意向和必要联系信息。所有用户内容在公开前接受机器和人工安全审核。</text>
<text>对象存储、短信、数据库和内容安全服务由境内合规云服务商提供。正式服务商名称、处理目的和信息种类将在微信小程序隐私保护指引中同步公示。</text>
<text>除法律法规另有要求外，业务数据在实现目的所需最短期限内保存；账号注销后删除或匿名化个人资料，安全、审计及争议记录在法定或合理期限届满后清理。</text>
<text>未成年人应在监护人指导下使用。我们不以拒绝非必要个人信息为由限制基本浏览功能。</text>
<text>你可以在“账号与安全”中访问、更正资料、退出或注销账号，也可以通过上述联系渠道申请复制、删除个人信息、撤回同意、投诉或申诉。</text>
</view>
  <theme-experience show="{{themeSheetOpen}}" minute="{{themeMinute}}" phase="{{themePhase}}" clock="{{themeClock}}" label="{{themeLabel}}" isAuto="{{themeIsAuto}}" bindclose="closeThemeExperience" bindscrub="onThemeScrub" bindselect="onThemeSelect" bindauto="onThemeAuto"></theme-experience>
</view>
`,"/pages/privacy-policy/index.wxss":`/* 使用全局法律文档样式。 */
`,"/pages/privacy-policy/index.json":`{
  "navigationStyle": "custom"
}
`,"/pages/drafts/index.wxml":`<view class="{{themeClass}} drafts-page page-enter" style="{{themeStyle}}">
  <ui-navbar title="草稿箱" showBack="{{true}}"></ui-navbar>

  <view class="drafts-hero">
    <view>
      <text class="drafts-title">草稿箱</text>
      <text class="drafts-desc">保存未发布内容，稍后继续编辑</text>
    </view>
    <button class="drafts-publish tap-scale" hover-class="tap-hover" bindtap="goPublish">去发布</button>
  </view>

  <view class="loading-area" wx:if="{{loading}}">
    <view class="skeleton-card skeleton-breath" wx:for="{{[1,2,3]}}" wx:key="*this"></view>
  </view>

  <view class="error-card" wx:if="{{!loading && error}}">
    <text>{{error}}</text>
    <button bindtap="loadDrafts">重试</button>
  </view>

  <view class="draft-list" wx:if="{{!loading && !error && drafts.length}}">
    <view class="draft-item tap-scale" hover-class="tap-hover" wx:for="{{drafts}}" wx:key="id" data-id="{{item.id}}" bindtap="openDraft">
      <view class="draft-type {{item.type}}"><text>{{item.typeText}}</text></view>
      <view class="draft-main">
        <text class="draft-name">{{item.title}}</text>
        <text class="draft-summary">{{item.summary}}</text>
        <text class="draft-time">{{item.updatedAtText}}</text>
      </view>
      <view class="draft-delete" data-id="{{item.id}}" catchtap="removeDraft"><text>删除</text></view>
    </view>
  </view>

  <view class="draft-empty" wx:if="{{!loading && !error && !drafts.length}}">
    <empty-state title="暂无草稿" desc="发布时点击存草稿，就会保存在这里" buttonText="去发布" bindaction="goPublish"></empty-state>
  </view>

  <theme-experience show="{{themeSheetOpen}}" minute="{{themeMinute}}" phase="{{themePhase}}" clock="{{themeClock}}" label="{{themeLabel}}" isAuto="{{themeIsAuto}}" bindclose="closeThemeExperience" bindscrub="onThemeScrub" bindselect="onThemeSelect" bindauto="onThemeAuto"></theme-experience>
</view>
`,"/pages/drafts/index.wxss":`.drafts-page {
  min-height: 100vh;
  padding: 24rpx;
  background:
    radial-gradient(circle at 86% 0%, rgba(90, 190, 255, 0.42), transparent 360rpx),
    linear-gradient(180deg, #eaf8ff 0%, #f7fbff 42%, #ffffff 100%);
}

.drafts-hero {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 16rpx;
  padding: 32rpx;
  border-radius: 36rpx;
  background: rgba(255, 255, 255, 0.88);
  box-shadow: 0 14rpx 40rpx rgba(51, 116, 189, 0.10);
}

.drafts-title {
  display: block;
  color: #07142f;
  font-size: 44rpx;
  font-weight: 1000;
}

.drafts-desc {
  display: block;
  margin-top: 12rpx;
  color: #667087;
  font-size: 26rpx;
}

.drafts-publish {
  height: 64rpx;
  padding: 0 28rpx;
  border-radius: 999rpx;
  color: #ffffff;
  background: linear-gradient(135deg, #34c5ff, #1f7cff);
  font-size: 26rpx;
  font-weight: 900;
}

.draft-list {
  margin-top: 24rpx;
}

.draft-item {
  display: flex;
  align-items: center;
  gap: 20rpx;
  margin-bottom: 20rpx;
  padding: 26rpx;
  border-radius: 28rpx;
  background: rgba(255, 255, 255, 0.94);
  box-shadow: 0 10rpx 30rpx rgba(51, 116, 189, 0.08);
}

.draft-type {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 112rpx;
  height: 52rpx;
  border-radius: 999rpx;
  color: #1f7cff;
  background: #eaf4ff;
  font-size: 23rpx;
  font-weight: 900;
}

.draft-type.product {
  color: #13a65f;
  background: #eafff2;
}

.draft-main {
  flex: 1;
  min-width: 0;
}

.draft-name {
  display: block;
  overflow: hidden;
  color: #07142f;
  font-size: 29rpx;
  font-weight: 1000;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.draft-summary,
.draft-time {
  display: block;
  margin-top: 8rpx;
  overflow: hidden;
  color: #7a8499;
  font-size: 23rpx;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.draft-delete {
  flex: none;
  padding: 12rpx 18rpx;
  border-radius: 999rpx;
  color: #ff455c;
  background: #fff0f3;
  font-size: 23rpx;
  font-weight: 900;
}

.error-card,
.draft-empty,
.loading-area {
  margin-top: 24rpx;
}
`,"/pages/drafts/index.json":`{
  "navigationBarTitleText": "草稿箱",
  "usingComponents": {
    "ui-navbar": "/components/ui-navbar/index",
    "empty-state": "/components/empty-state/index"
  },
  "navigationStyle": "custom"
}
`,"/pages/admin/index.wxml":`<view class="{{themeClass}} page admin-page fade-rise" style="{{themeStyle}}">
  <!-- Nav Bar -->
  <ui-navbar title="管理员中心" bind:back="goBack" />

  <!-- Hero Banner -->
  <view class="admin-hero fade-rise-soft">
    <view class="hero-bg"></view>
    <image
      class="hero-mascot float-banner"
      src="assets/daylight/goose.png"
      mode="aspectFit"
      lazy-load
    />
    <view class="hero-text">
      <text class="hero-kicker">Admin Center</text>
      <text class="hero-title">管理员中心</text>
      <text class="hero-desc">管理校园墙投稿、维护平台内容质量</text>
    </view>
  </view>

  <!-- Loading -->
  <view class="skeleton-wrap" wx:if="{{loading}}">
    <view class="skeleton-stats glass-card skeleton-breath" style="height:160rpx;"></view>
    <view class="skeleton-action glass-card skeleton-breath" style="height:120rpx;margin-top:20rpx;"></view>
    <view class="skeleton-action glass-card skeleton-breath" style="height:120rpx;margin-top:16rpx;"></view>
  </view>

  <!-- Error -->
  <view class="error-section" wx:if="{{!loading && error}}">
    <empty-state title="加载失败" desc="{{error}}" buttonText="重试" bind:action="retryLoad" />
  </view>

  <block wx:if="{{!loading && !error}}">
    <!-- Stats Cards -->
    <view class="stats-row fade-rise-soft">
      <view class="stat-card glass-card">
        <view class="stat-icon-wrap purple">
          <text>审</text>
        </view>
        <view class="stat-info">
          <text class="stat-value">{{pendingCount}}</text>
          <text class="stat-name">待审核动态</text>
        </view>
        <view class="stat-arrow" wx:if="{{pendingCount > 0}}">
          <text class="badge-dot"></text>
        </view>
      </view>
      <view class="stat-card glass-card">
        <view class="stat-icon-wrap green">
          <text>✓</text>
        </view>
        <view class="stat-info">
          <text class="stat-value">已开启</text>
          <text class="stat-name">审核队列</text>
        </view>
      </view>
    </view>

    <!-- Quick Actions -->
    <view class="actions-section fade-rise-soft">
      <text class="actions-title">快捷操作</text>

      <!-- Review Posts -->
      <view class="action-card glass-card tap-scale" hover-class="tap-hover" bindtap="goReview">
        <view class="action-icon-wrap pink">
          <text>审</text>
        </view>
        <view class="action-text">
          <text class="action-name">校园墙投稿审核</text>
          <text class="action-desc">逐条通过或拒绝投稿，通过后公开展示</text>
        </view>
        <view class="action-badge" wx:if="{{pendingCount > 0}}">
          <text>{{pendingCount}}</text>
        </view>
        <text class="action-chevron">›</text>
      </view>

      <!-- Refresh -->
      <view class="action-card glass-card tap-scale" hover-class="tap-hover" bindtap="refreshOverview">
        <view class="action-icon-wrap blue">
          <text>刷</text>
        </view>
        <view class="action-text">
          <text class="action-name">刷新管理数据</text>
          <text class="action-desc">重新拉取待审核数量，确认权限状态</text>
        </view>
        <text class="action-chevron">›</text>
      </view>
    </view>

    <!-- Module Tips -->
    <view class="tips-card glass-card fade-rise-soft">
      <text class="tips-title">模块管理</text>
      <text class="tips-desc">后端已提供 /api/modules 管理能力，可配置市场分类和校园墙频道。本页先提供核心审核入口，后续可扩展更多管理功能。</text>
    </view>
  </block>

  <theme-experience show="{{themeSheetOpen}}" minute="{{themeMinute}}" phase="{{themePhase}}" clock="{{themeClock}}" label="{{themeLabel}}" isAuto="{{themeIsAuto}}" bindclose="closeThemeExperience" bindscrub="onThemeScrub" bindselect="onThemeSelect" bindauto="onThemeAuto"></theme-experience>
</view>
`,"/pages/admin/index.wxss":`/* ===== Page Layout ===== */
.admin-page {
  min-height: 100vh;
  padding: 0 28rpx 60rpx;
  background:
    radial-gradient(circle at 88% 0%, rgba(255, 126, 199, 0.16), transparent 34%),
    linear-gradient(180deg, #f7f7ff 0%, #ffffff 100%);
}

/* ===== Hero Banner ===== */
.admin-hero {
  position: relative;
  margin-top: 20rpx;
  overflow: hidden;
  border-radius: 36rpx;
}
.hero-bg {
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, #7b61ff, #a78bfa 58%, #ff7ec7);
}
.hero-mascot {
  position: absolute;
  right: -8rpx;
  bottom: -12rpx;
  width: 200rpx;
  height: 180rpx;
  opacity: 0.88;
}
.hero-text {
  position: relative;
  z-index: 2;
  padding: 40rpx 32rpx;
}
.hero-kicker {
  display: block;
  color: rgba(255, 255, 255, 0.76);
  font-size: 22rpx;
  font-weight: 800;
}
.hero-title {
  display: block;
  margin-top: 10rpx;
  color: #ffffff;
  font-size: 44rpx;
  font-weight: 900;
}
.hero-desc {
  display: block;
  margin-top: 12rpx;
  color: rgba(255, 255, 255, 0.86);
  font-size: 25rpx;
  line-height: 1.6;
}

/* ===== Skeleton ===== */
.skeleton-wrap {
  margin-top: 20rpx;
}
.skeleton-stats,
.skeleton-action {
  border-radius: 32rpx;
}

/* ===== Error ===== */
.error-section {
  margin-top: 120rpx;
}

/* ===== Stats Row ===== */
.stats-row {
  display: flex;
  gap: 18rpx;
  margin-top: 20rpx;
}
.stat-card {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 26rpx 22rpx;
  position: relative;
}
.stat-icon-wrap {
  flex: none;
  width: 72rpx;
  height: 72rpx;
  border-radius: 22rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28rpx;
  font-weight: 900;
  color: #ffffff;
}
.stat-icon-wrap.purple {
  background: linear-gradient(135deg, #7b61ff, #a78bfa);
}
.stat-icon-wrap.green {
  background: linear-gradient(135deg, #6ee7b7, #22c55e);
}
.stat-icon-wrap.pink {
  background: linear-gradient(135deg, #ff7ec7, #ff4d7d);
}
.stat-info {
  flex: 1;
  min-width: 0;
}
.stat-value {
  display: block;
  color: #1e1e2e;
  font-size: 34rpx;
  font-weight: 900;
}
.stat-name {
  display: block;
  margin-top: 4rpx;
  color: #888888;
  font-size: 23rpx;
}
.stat-arrow {
  flex: none;
}
.badge-dot {
  display: block;
  width: 16rpx;
  height: 16rpx;
  border-radius: 50%;
  background: #ff4d7d;
  animation: publishBreath 2s ease-in-out infinite;
}

/* ===== Actions Section ===== */
.actions-section {
  margin-top: 28rpx;
}
.actions-title {
  display: block;
  margin-bottom: 18rpx;
  color: #1e1e2e;
  font-size: 32rpx;
  font-weight: 900;
}

.action-card {
  display: flex;
  align-items: center;
  gap: 20rpx;
  padding: 26rpx;
  margin-bottom: 16rpx;
}
.action-icon-wrap {
  flex: none;
  width: 80rpx;
  height: 80rpx;
  border-radius: 26rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 30rpx;
  font-weight: 900;
  color: #ffffff;
}
.action-icon-wrap.pink {
  background: linear-gradient(135deg, #ff7ec7, #ff4d7d);
}
.action-icon-wrap.blue {
  background: linear-gradient(135deg, #7b61ff, #7dd3fc);
}
.action-text {
  flex: 1;
  min-width: 0;
}
.action-name {
  display: block;
  color: #1e1e2e;
  font-size: 29rpx;
  font-weight: 900;
}
.action-desc {
  display: block;
  margin-top: 6rpx;
  color: #888888;
  font-size: 24rpx;
  line-height: 1.5;
}
.action-badge {
  flex: none;
  min-width: 44rpx;
  height: 44rpx;
  line-height: 44rpx;
  padding: 0 12rpx;
  border-radius: 999rpx;
  text-align: center;
  background: linear-gradient(135deg, #ff7ec7, #ff4d7d);
  color: #ffffff;
  font-size: 22rpx;
  font-weight: 900;
}
.action-chevron {
  flex: none;
  color: #b8b8c8;
  font-size: 36rpx;
  font-weight: 800;
}

/* ===== Tips Card ===== */
.tips-card {
  margin-top: 12rpx;
  padding: 28rpx;
}
.tips-title {
  display: block;
  color: #1e1e2e;
  font-size: 28rpx;
  font-weight: 900;
}
.tips-desc {
  display: block;
  margin-top: 10rpx;
  color: #888888;
  font-size: 24rpx;
  line-height: 1.65;
}
`,"/pages/admin/index.json":`{
  "navigationStyle": "custom",
  "navigationBarTitleText": "管理员中心",
  "usingComponents": {
    "ui-navbar": "/components/ui-navbar/index",
    "empty-state": "/components/empty-state/index"
  }
}
`,"/pages/merchant-list/index.wxml":`<view class="{{themeClass}} merchant-page" style="{{themeStyle}}"><view class="merchant-head"><view><text>校园商家</text><text>只展示已通过审核的真实商家</text></view><button bindtap="goApply">申请入驻</button></view><view class="state" wx:if="{{loading}}">加载中…</view><view class="state error" wx:elif="{{error}}" bindtap="loadData">{{error}} · 点击重试</view><view class="state" wx:elif="{{!items.length}}"><image src="assets/daylight/goose.png" mode="aspectFit"/><text>暂无已上线商家</text></view><view class="merchant-card" wx:for="{{items}}" wx:key="id"><image src="{{item.logoUrl || 'assets/daylight/goose.png'}}" mode="aspectFill"/><view><view><text>{{item.shopName}}</text><text wx:if="{{item.featured}}">推荐</text></view><text>{{item.address}}</text><text>{{item.description}}</text><text wx:if="{{item.promo}}">{{item.promo}}</text></view></view>
  <theme-experience show="{{themeSheetOpen}}" minute="{{themeMinute}}" phase="{{themePhase}}" clock="{{themeClock}}" label="{{themeLabel}}" isAuto="{{themeIsAuto}}" bindclose="closeThemeExperience" bindscrub="onThemeScrub" bindselect="onThemeSelect" bindauto="onThemeAuto"></theme-experience>
</view>
`,"/pages/merchant-list/index.wxss":`.merchant-page{min-height:100vh;padding:32rpx;background:var(--theme-bg)}.merchant-head{display:flex;align-items:center;justify-content:space-between}.merchant-head>view{display:flex;flex-direction:column}.merchant-head>view text:first-child{font-size:42rpx;font-weight:900}.merchant-head>view text:last-child{margin-top:8rpx;color:var(--theme-muted);font-size:20rpx}.merchant-head button{height:64rpx;padding:0 22rpx;border-radius:999rpx;color:#fff;background:var(--theme-primary);font-size:21rpx;line-height:64rpx}.merchant-card{display:flex;margin-top:22rpx;padding:20rpx;border-radius:30rpx;background:var(--theme-surface);box-shadow:0 14rpx 34rpx var(--theme-shadow)}.merchant-card>image{width:150rpx;height:150rpx;border-radius:24rpx;background:var(--theme-soft)}.merchant-card>view{display:flex;min-width:0;margin-left:20rpx;flex:1;flex-direction:column}.merchant-card>view>view{display:flex;align-items:center;gap:10rpx}.merchant-card>view>view text:first-child{font-size:28rpx;font-weight:900}.merchant-card>view>view text:last-child{padding:4rpx 10rpx;border-radius:999rpx;color:#8b5d26;background:#fff0d5;font-size:16rpx}.merchant-card>view>text{margin-top:8rpx;color:var(--theme-muted);font-size:20rpx;line-height:1.45}.merchant-card>view>text:last-child{color:var(--theme-primary-strong);font-weight:800}.state{display:flex;min-height:320rpx;margin-top:24rpx;align-items:center;justify-content:center;flex-direction:column;border-radius:28rpx;color:var(--theme-muted);background:var(--theme-surface)}.state image{width:180rpx;height:180rpx}.state.error{color:#a25f56}
`,"/pages/merchant-list/index.json":`{"navigationBarTitleText":"校园商家","enablePullDownRefresh":true}
`,"/pages/account-security/index.wxml":`<view class="{{themeClass}} page settings-page" style="{{themeStyle}}"><ui-navbar title="账号与安全" showBack="{{true}}"></ui-navbar><view class="settings-list"><view class="settings-item glass-card"><text class="settings-label">登录手机号</text><text class="settings-value">{{phoneMasked || '微信账号'}}</text></view><view class="settings-item glass-card"><text class="settings-label">账号状态</text><text class="settings-value">{{status === 'normal' ? '正常' : status}}</text></view><view class="settings-item glass-card tap-scale" bindtap="goChangePassword"><text class="settings-label">修改密码</text><text class="settings-arrow">›</text></view><view class="settings-item glass-card tap-scale" bindtap="goAgreement"><text class="settings-label">用户协议</text><text class="settings-arrow">›</text></view><view class="settings-item glass-card tap-scale" bindtap="goPrivacy"><text class="settings-label">隐私政策</text><text class="settings-arrow">›</text></view><view class="settings-item glass-card tap-scale" bindtap="doLogout"><text class="settings-label">退出登录</text><text class="settings-arrow">›</text></view><view class="settings-item glass-card tap-scale" bindtap="cancelAccount"><text class="settings-label" style="color:#E5484D">注销账号</text><text class="settings-arrow">›</text></view></view><view class="ui-safe-bottom"></view>
  <theme-experience show="{{themeSheetOpen}}" minute="{{themeMinute}}" phase="{{themePhase}}" clock="{{themeClock}}" label="{{themeLabel}}" isAuto="{{themeIsAuto}}" bindclose="closeThemeExperience" bindscrub="onThemeScrub" bindselect="onThemeSelect" bindauto="onThemeAuto"></theme-experience>
</view>
`,"/pages/account-security/index.wxss":`/* 复用设置页和全局组件样式。 */
`,"/pages/account-security/index.json":`{
  "navigationStyle": "custom"
}
`,"/pages/wall-publish/index.wxml":`<view class="{{themeClass}} page wall-publish-page fade-rise" style="{{themeStyle}}">
  <!-- Nav Bar -->
  <ui-navbar title="发布动态" bind:back="goBack" />

  <!-- Type Selector -->
  <view class="type-section glass-card fade-rise-soft">
    <text class="section-label">选择分类</text>
    <view class="type-grid">
      <view
        class="type-item {{type === item.key ? 'active' : ''}} tap-scale"
        hover-class="tap-hover"
        wx:for="{{typeOptions}}"
        wx:key="key"
        data-type="{{item.key}}"
        bindtap="selectType"
        style="--type-color: {{item.color}}"
      >
        <text class="type-icon">{{item.icon}}</text>
        <text class="type-name">{{item.name}}</text>
        <view class="type-check" wx:if="{{type === item.key}}">
          <text>✓</text>
        </view>
      </view>
    </view>
  </view>

  <!-- Content Input -->
  <view class="content-section glass-card fade-rise-soft">
    <view class="content-header">
      <text class="section-label">动态内容</text>
      <text class="char-count">{{contentLength}}/{{maxLength}}</text>
    </view>
    <textarea
      class="content-textarea"
      placeholder="分享校园新鲜事、活动通知、表白、求助、失物招领..."
      maxlength="{{maxLength}}"
      value="{{content}}"
      bindinput="onContentInput"
      auto-height
    />
  </view>

  <!-- Image Upload -->
  <view class="media-section glass-card fade-rise-soft">
    <view class="media-header">
      <text class="section-label">添加图片</text>
      <text class="media-count">{{images.length}}/{{maxImageCount}}</text>
    </view>
    <view class="media-grid">
      <view class="media-item stagger-item" wx:for="{{images}}" wx:key="tempFilePath" style="animation-delay: {{index * 0.04}}s">
        <image
          class="media-img tap-scale"
          hover-class="tap-hover"
          src="{{item.tempFilePath}}"
          mode="aspectFill"
          lazy-load
          data-url="{{item.tempFilePath}}"
          bindtap="previewImage"
        />
        <view class="media-delete tap-scale" hover-class="tap-hover" data-index="{{index}}" bindtap="deleteImage">
          <text>×</text>
        </view>
      </view>
      <view
        class="media-add tap-scale"
        hover-class="tap-hover"
        wx:if="{{images.length < maxImageCount}}"
        bindtap="chooseImages"
      >
        <text class="add-icon">+</text>
        <text class="add-text">添加</text>
      </view>
    </view>
  </view>

  <!-- Submit Button -->
  <button
    class="submit-btn tap-scale"
    hover-class="tap-hover"
    loading="{{submitting}}"
    disabled="{{submitting}}"
    bindtap="submitPost"
  >
    {{submitting ? '提交中...' : '提交审核'}}
  </button>

  <!-- Tips -->
  <view class="publish-tips">
    <text class="tip-text">发布后将由管理员审核，通过后公开展示</text>
  </view>

  <!-- Success Modal -->
  <success-modal show="{{showSuccess}}" title="已提交审核" description="管理员审核通过后将公开展示" />

  <theme-experience show="{{themeSheetOpen}}" minute="{{themeMinute}}" phase="{{themePhase}}" clock="{{themeClock}}" label="{{themeLabel}}" isAuto="{{themeIsAuto}}" bindclose="closeThemeExperience" bindscrub="onThemeScrub" bindselect="onThemeSelect" bindauto="onThemeAuto"></theme-experience>
</view>
`,"/pages/wall-publish/index.wxss":`/* ===== Page Layout ===== */
.wall-publish-page {
  min-height: 100vh;
  padding: 0 28rpx 60rpx;
  background:
    radial-gradient(circle at 12% 8%, rgba(167, 139, 250, 0.14), transparent 240rpx),
    radial-gradient(circle at 88% 18%, rgba(255, 126, 199, 0.12), transparent 250rpx),
    linear-gradient(180deg, #f7f7ff 0%, #ffffff 100%);
}

/* ===== Type Section ===== */
.type-section {
  margin-top: 20rpx;
  padding: 28rpx;
}
.section-label {
  display: block;
  color: #1e1e2e;
  font-size: 30rpx;
  font-weight: 900;
  margin-bottom: 20rpx;
}
.type-grid {
  display: flex;
  gap: 16rpx;
}
.type-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
  padding: 22rpx 8rpx;
  border-radius: 24rpx;
  background: #f7f7ff;
  position: relative;
  transition: all 0.24s ease;
}
.type-item.active {
  background: linear-gradient(135deg, rgba(123, 97, 255, 0.12), rgba(255, 126, 199, 0.08));
  box-shadow: 0 0 0 2rpx var(--type-color, #7b61ff);
}
.type-icon {
  font-size: 40rpx;
}
.type-name {
  color: #333333;
  font-size: 24rpx;
  font-weight: 800;
}
.type-item.active .type-name {
  color: var(--type-color, #7b61ff);
  font-weight: 900;
}
.type-check {
  position: absolute;
  top: -6rpx;
  right: -6rpx;
  width: 36rpx;
  height: 36rpx;
  line-height: 36rpx;
  text-align: center;
  border-radius: 50%;
  background: var(--type-color, #7b61ff);
  color: #ffffff;
  font-size: 20rpx;
  font-weight: 900;
}

/* ===== Content Section ===== */
.content-section {
  margin-top: 20rpx;
  padding: 28rpx;
}
.content-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.char-count {
  color: #b8b8c8;
  font-size: 22rpx;
  font-weight: 800;
}
.content-textarea {
  width: 100%;
  min-height: 320rpx;
  margin-top: 16rpx;
  padding: 22rpx;
  border-radius: 24rpx;
  color: #333333;
  background: #f7f7ff;
  font-size: 29rpx;
  line-height: 1.7;
}

/* ===== Media Section ===== */
.media-section {
  margin-top: 20rpx;
  padding: 28rpx;
}
.media-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.media-count {
  color: #b8b8c8;
  font-size: 22rpx;
  font-weight: 800;
}
.media-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 14rpx;
  margin-top: 18rpx;
}
.media-item {
  position: relative;
  flex: none;
  width: calc((100% - 28rpx) / 3);
}
.media-img {
  width: 100%;
  height: 200rpx;
  border-radius: 20rpx;
  background: #f3f0ff;
}
.media-delete {
  position: absolute;
  top: -10rpx;
  right: -10rpx;
  width: 40rpx;
  height: 40rpx;
  line-height: 38rpx;
  text-align: center;
  border-radius: 50%;
  background: #ef4444;
  color: #ffffff;
  font-size: 30rpx;
  font-weight: 900;
  box-shadow: 0 4rpx 12rpx rgba(239, 68, 68, 0.3);
}
.media-add {
  flex: none;
  width: calc((100% - 28rpx) / 3);
  height: 200rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  border-radius: 20rpx;
  background: #f7f7ff;
  border: 2rpx dashed rgba(123, 97, 255, 0.25);
}
.add-icon {
  color: #a78bfa;
  font-size: 52rpx;
  line-height: 1;
}
.add-text {
  color: #a78bfa;
  font-size: 23rpx;
  font-weight: 800;
}

/* ===== Submit Button ===== */
.submit-btn {
  width: 100%;
  height: 96rpx;
  line-height: 96rpx;
  margin-top: 32rpx;
  border-radius: 999rpx;
  color: #ffffff;
  background: linear-gradient(135deg, #7b61ff, #a78bfa 58%, #ff7ec7);
  box-shadow: 0 18rpx 48rpx rgba(123, 97, 255, 0.24);
  font-size: 30rpx;
  font-weight: 900;
}
.submit-btn[disabled] {
  opacity: 0.65;
}

/* ===== Tips ===== */
.publish-tips {
  margin-top: 24rpx;
  text-align: center;
}
.tip-text {
  color: #b8b8c8;
  font-size: 23rpx;
}
`,"/pages/wall-publish/index.json":`{
  "navigationStyle": "custom",
  "navigationBarTitleText": "发布动态",
  "usingComponents": {
    "ui-navbar": "/components/ui-navbar/index",
    "success-modal": "/components/success-modal/index"
  }
}
`,"/pages/my-submissions/index.wxml":`<view class="{{themeClass}} page my-submissions-page" style="{{themeStyle}}">
  <ui-navbar title="我的投稿" showBack="{{true}}"></ui-navbar>

  <!-- Loading State -->
  <view class="loading-area" wx:if="{{loading}}">
    <view class="skeleton-card skeleton-breath" wx:for="{{[1,2,3]}}" wx:key="*this"></view>
  </view>

  <!-- Empty State -->
  <view class="empty-area" wx:if="{{!loading && submissions.length === 0}}">
    <empty-state title="暂无投稿" desc="你还没有提交过投稿哦～" buttonText="去投稿" bindaction="goPublish"></empty-state>
  </view>

  <!-- Submissions List -->
  <view class="submissions-list" wx:if="{{!loading && submissions.length > 0}}">
    <view
      class="submission-item glass-card"
      wx:for="{{submissions}}"
      wx:key="id"
    >
      <view class="submission-header">
        <view class="submission-type" style="background: {{item.typeColor}};">
          <text>{{item.typeLabel}}</text>
        </view>
        <view class="submission-status status-{{item.status}}">
          <text>{{item.statusLabel}}</text>
        </view>
      </view>
      <view class="submission-content">
        <text class="submission-text">{{item.content}}</text>
      </view>
      <view class="submission-images" wx:if="{{item.images.length > 0}}">
        <image
          wx:for="{{item.images}}"
          wx:key="*this"
          wx:for-item="img"
          class="submission-image"
          src="{{img}}"
          mode="aspectFill"
        ></image>
      </view>
      <view class="submission-footer">
        <text class="submission-time">{{item.timeText}}</text>
        <button class="resubmit-button" wx:if="{{item.status === 'REJECTED'}}" data-id="{{item.id}}" data-type="{{item.contentType}}" bindtap="resubmit">修改并重新提交</button>
      </view>
      <view class="reject-reason" wx:if="{{item.status === 'REJECTED' && item.rejectReason}}"><text>驳回原因</text><text>{{item.rejectReason}}</text></view>
    </view>
  </view>

  <view class="ui-safe-bottom"></view>

  <theme-experience show="{{themeSheetOpen}}" minute="{{themeMinute}}" phase="{{themePhase}}" clock="{{themeClock}}" label="{{themeLabel}}" isAuto="{{themeIsAuto}}" bindclose="closeThemeExperience" bindscrub="onThemeScrub" bindselect="onThemeSelect" bindauto="onThemeAuto"></theme-experience>
</view>
`,"/pages/my-submissions/index.wxss":`.my-submissions-page {
  min-height: 100vh;
  background: var(--theme-bg-2);
  padding: 20rpx 28rpx;
  transition: background-color .8s ease;
}

.loading-area {
  padding: 40rpx 0;
}

.skeleton-card {
  height: 200rpx;
  background: var(--theme-soft);
  border-radius: 28rpx;
  margin-bottom: 20rpx;
}

.skeleton-breath {
  animation: breath 1.5s ease-in-out infinite;
}

@keyframes breath {
  0%, 100% { opacity: 0.6; }
  50% { opacity: 1; }
}

.empty-area {
  padding: 100rpx 0;
}

.submissions-list {
  padding-bottom: 40rpx;
}

.submission-item {
  padding: 28rpx;
  margin-bottom: 22rpx;
  border-radius: 30rpx;
  background: var(--theme-surface);
  border: 1rpx solid var(--theme-line);
  box-shadow: 0 14rpx 36rpx var(--theme-shadow);
}

.submission-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16rpx;
}

.submission-type {
  padding: 6rpx 16rpx;
  border-radius: 999rpx;
  font-size: 22rpx;
  color: #fff;
}

.submission-type text {
  color: #fff;
}

.submission-status {
  padding: 6rpx 16rpx;
  border-radius: 999rpx;
  font-size: 22rpx;
}

.submission-status text {
  font-size: 22rpx;
}

.status-PENDING {
  background: #FEF3C7;
  color: #D97706;
}

.status-PENDING text {
  color: #D97706;
}

.status-APPROVED {
  background: #D1FAE5;
  color: #059669;
}

.status-APPROVED text {
  color: #059669;
}

.status-REJECTED {
  background: #FEE2E2;
  color: #DC2626;
}

.status-REJECTED text {
  color: #DC2626;
}

.status-OFFLINE,
.status-DELETED { background: #EEF0F3; color: #667085; }
.status-OFFLINE text,
.status-DELETED text { color: #667085; }

.submission-content {
  margin-bottom: 16rpx;
}

.submission-text {
  font-size: 28rpx;
  color: var(--theme-text);
  line-height: 1.6;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  overflow: hidden;
}

.submission-images {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  margin-bottom: 16rpx;
}

.submission-image {
  width: 140rpx;
  height: 140rpx;
  border-radius: 12rpx;
  background: #F3F4F6;
}

.submission-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.submission-time {
  font-size: 22rpx;
  color: var(--theme-muted);
}

.resubmit-button { height: 58rpx; padding: 0 22rpx; border-radius: 999rpx; color: #fff; background: var(--theme-primary); font-size: 21rpx; font-weight: 800; line-height: 58rpx; }
.reject-reason { display: flex; margin-top: 18rpx; padding: 18rpx 20rpx; gap: 10rpx; border-radius: 20rpx; background: #fff1f1; flex-direction: column; }
.reject-reason text:first-child { color: #b34141; font-size: 20rpx; font-weight: 900; }
.reject-reason text:last-child { color: #8f4a4a; font-size: 22rpx; line-height: 1.5; }
@media (prefers-reduced-motion: reduce) { .my-submissions-page { transition: none; } }
`,"/pages/my-submissions/index.json":`{
  "enablePullDownRefresh": true,
  "usingComponents": {
    "ui-navbar": "/components/ui-navbar/index",
    "empty-state": "/components/empty-state/index"
  },
  "navigationBarTitleText": "我的投稿",
  "navigationStyle": "custom"
}
`,"/pages/search/index.wxml":`<view class="{{themeClass}} page search-page fade-rise" style="{{themeStyle}}">
  <!-- Nav Bar -->
  <ui-navbar title="搜索" bind:back="goBack" />

  <!-- Search Bar -->
  <view class="search-bar glass-card fade-rise-soft">
    <view class="search-input-wrap">
      <text class="search-icon">&#xe618;</text>
      <input
        class="search-input"
        placeholder="搜索帖子、商品、话题..."
        value="{{keyword}}"
        focus="{{true}}"
        confirm-type="search"
        bindinput="onKeywordInput"
        bindconfirm="submitSearch"
      />
      <text class="clear-icon" wx:if="{{keyword}}" bindtap="clearKeyword">×</text>
    </view>
    <button class="search-btn tap-scale" hover-class="tap-hover" bindtap="submitSearch">搜索</button>
  </view>

  <!-- Pre-search: History + Hot Topics -->
  <block wx:if="{{!searched}}">

    <!-- Search History -->
    <view class="section-block glass-card fade-rise-soft" wx:if="{{history.length}}">
      <view class="section-row">
        <text class="section-label">搜索历史</text>
        <view class="clear-btn tap-scale" hover-class="tap-hover" bindtap="clearHistory">
          <text>清空</text>
        </view>
      </view>
      <view class="tag-wrap">
        <view
          class="history-tag tap-scale"
          hover-class="tap-hover"
          wx:for="{{history}}"
          wx:key="*this"
          data-keyword="{{item}}"
          bindtap="tapHistory"
        >
          <text>{{item}}</text>
        </view>
      </view>
    </view>

    <!-- Hot Keywords -->
    <view class="section-block glass-card fade-rise-soft">
      <view class="section-row">
        <text class="section-label">热门搜索</text>
        <text class="section-hint">校园热搜</text>
      </view>
      <view class="tag-wrap">
        <view
          class="hot-tag hot-{{index % 4}} tap-scale"
          hover-class="tap-hover"
          wx:for="{{hotTopics}}"
          wx:key="*this"
          data-keyword="{{item}}"
          bindtap="tapTopic"
        >
          <text class="hot-rank" wx:if="{{index < 3}}">{{index + 1}}</text>
          <text>{{item}}</text>
        </view>
      </view>
    </view>

  </block>

  <!-- Post-search: Tabs + Results -->
  <block wx:if="{{searched}}">

    <!-- Type Tabs -->
    <view class="type-tabs fade-rise-soft">
      <view class="tab-item {{type === 'all' ? 'active' : ''}}" data-type="all" bindtap="switchType">
        <text>全部</text>
        <view class="tab-indicator" wx:if="{{type === 'all'}}"></view>
      </view>
      <view class="tab-item {{type === 'wall' ? 'active' : ''}}" data-type="wall" bindtap="switchType">
        <text>帖子</text>
        <view class="tab-indicator" wx:if="{{type === 'wall'}}"></view>
      </view>
      <view class="tab-item {{type === 'product' ? 'active' : ''}}" data-type="product" bindtap="switchType">
        <text>商品</text>
        <view class="tab-indicator" wx:if="{{type === 'product'}}"></view>
      </view>
    </view>

    <!-- Loading Skeleton -->
    <view class="skeleton-list" wx:if="{{loading}}">
      <view class="skeleton-item glass-card skeleton-breath stagger-item" wx:for="{{[1,2,3,4]}}" wx:key="*this" style="animation-delay: {{index * 0.06}}s; height:160rpx; margin-bottom:16rpx; border-radius:28rpx;"></view>
    </view>

    <!-- Error -->
    <view class="error-section" wx:if="{{!loading && error}}">
      <empty-state title="搜索失败" desc="{{error}}" buttonText="重试" bind:action="submitSearch" />
    </view>

    <!-- All Results (mixed) -->
    <view class="result-list" wx:if="{{!loading && !error && type === 'all' && results.length}}">
      <view
        class="result-card glass-card fade-rise-soft tap-scale stagger-item"
        hover-class="tap-hover"
        wx:for="{{results}}"
        wx:key="id"
        style="animation-delay: {{index * 0.04}}s"
        data-id="{{item.rawId}}"
        data-type="{{item.sourceType}}"
        bindtap="openResult"
      >
        <image
          class="result-thumb"
          src="{{item.images && item.images.length ? item.images[0] : 'assets/daylight/goose.png'}}"
          mode="aspectFill"
          lazy-load
        />
        <view class="result-info">
          <view class="result-top">
            <view class="result-badge badge-{{item.sourceType}}">
              <text>{{item.sourceType === 'product' ? '商品' : '帖子'}}</text>
            </view>
            <text class="result-title">{{item.title}}</text>
          </view>
          <text class="result-desc">{{item.description}}</text>
          <view class="result-bottom">
            <text class="result-price" wx:if="{{item.sourceType === 'product'}}">¥{{item.price}}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- Wall Results -->
    <view class="result-section" wx:if="{{!loading && !error && type === 'wall'}}">
      <block wx:if="{{wallResults.length}}">
        <post-card
          wx:for="{{wallResults}}"
          wx:key="id"
          post="{{item}}"
          class="stagger-item"
          style="animation-delay: {{index * 0.04}}s"
          data-id="{{item.id}}"
          bind:tap="openWallDetail"
          bindlike="onLikeWall"
          bindfavorite="onFavoriteWall"
        />
      </block>
    </view>

    <!-- Product Results -->
    <view class="result-section" wx:if="{{!loading && !error && type === 'product'}}">
      <block wx:if="{{productResults.length}}">
        <product-card
          wx:for="{{productResults}}"
          wx:key="id"
          product="{{item}}"
          class="stagger-item"
          style="animation-delay: {{index * 0.04}}s"
          data-id="{{item.id}}"
          bind:tap="openProductDetail"
          bindfavorite="onFavoriteProduct"
        />
      </block>
    </view>

    <!-- Empty Results -->
    <view class="empty-section" wx:if="{{!loading && !error && searched && !results.length}}">
      <empty-state title="没有找到相关内容" desc="换个关键词试试，比如「键盘」「八卦」「失物招领」" />
    </view>

    <!-- Empty filtered results -->
    <view class="empty-section" wx:if="{{!loading && !error && type === 'wall' && !wallResults.length && results.length}}">
      <empty-state title="没有相关帖子" desc="切换到「全部」或「商品」看看" />
    </view>
    <view class="empty-section" wx:if="{{!loading && !error && type === 'product' && !productResults.length && results.length}}">
      <empty-state title="没有相关商品" desc="切换到「全部」或「帖子」看看" />
    </view>

  </block>


  <theme-experience show="{{themeSheetOpen}}" minute="{{themeMinute}}" phase="{{themePhase}}" clock="{{themeClock}}" label="{{themeLabel}}" isAuto="{{themeIsAuto}}" bindclose="closeThemeExperience" bindscrub="onThemeScrub" bindselect="onThemeSelect" bindauto="onThemeAuto"></theme-experience>
</view>
`,"/pages/search/index.wxss":`/* ===== Page Layout ===== */
.search-page {
  min-height: 100vh;
  padding: 0 28rpx 60rpx;
  background:
    radial-gradient(circle at 84% 2%, rgba(255, 126, 199, 0.14), transparent 30%),
    linear-gradient(180deg, #f7f7ff 0%, #ffffff 100%);
}

/* ===== Search Bar ===== */
.search-bar {
  display: flex;
  align-items: center;
  gap: 14rpx;
  margin-top: 20rpx;
  padding: 14rpx;
}
.search-input-wrap {
  flex: 1;
  display: flex;
  align-items: center;
  height: 78rpx;
  padding: 0 22rpx;
  border-radius: 999rpx;
  background: #f7f7ff;
}
.search-icon {
  flex: none;
  color: #a78bfa;
  font-size: 28rpx;
  margin-right: 12rpx;
}
.search-input {
  flex: 1;
  color: #333333;
  font-size: 27rpx;
}
.clear-icon {
  flex: none;
  width: 36rpx;
  height: 36rpx;
  line-height: 34rpx;
  text-align: center;
  border-radius: 50%;
  background: #e5e5ee;
  color: #888888;
  font-size: 24rpx;
}
.search-btn {
  flex: none;
  width: 112rpx;
  height: 72rpx;
  line-height: 72rpx;
  border-radius: 999rpx;
  color: #ffffff;
  background: linear-gradient(135deg, #7b61ff, #a78bfa);
  font-size: 27rpx;
  font-weight: 900;
}

/* ===== Section Blocks (History + Hot) ===== */
.section-block {
  margin-top: 24rpx;
  padding: 28rpx;
}
.section-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20rpx;
}
.section-label {
  color: #1e1e2e;
  font-size: 31rpx;
  font-weight: 900;
}
.section-hint {
  color: #b8b8c8;
  font-size: 24rpx;
  font-weight: 800;
}
.clear-btn {
  padding: 6rpx 16rpx;
  border-radius: 999rpx;
  background: #f7f7ff;
  color: #b8b8c8;
  font-size: 23rpx;
  font-weight: 800;
}

/* ===== Tag Wraps ===== */
.tag-wrap {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}

/* ===== History Tags ===== */
.history-tag {
  padding: 12rpx 24rpx;
  border-radius: 999rpx;
  background: #f3f0ff;
  color: #7b61ff;
  font-size: 25rpx;
  font-weight: 800;
}

/* ===== Hot Tags ===== */
.hot-tag {
  display: flex;
  align-items: center;
  gap: 8rpx;
  padding: 12rpx 24rpx;
  border-radius: 999rpx;
  font-size: 25rpx;
  font-weight: 900;
}
.hot-rank {
  width: 32rpx;
  height: 32rpx;
  line-height: 32rpx;
  text-align: center;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.08);
  font-size: 20rpx;
  font-weight: 900;
}
.hot-0 {
  color: #7b61ff;
  background: #f3f0ff;
}
.hot-0 .hot-rank {
  background: #7b61ff;
  color: #ffffff;
}
.hot-1 {
  color: #ff7ec7;
  background: #fff0f8;
}
.hot-1 .hot-rank {
  background: #ff7ec7;
  color: #ffffff;
}
.hot-2 {
  color: #6ee7b7;
  background: #ecfdf5;
}
.hot-2 .hot-rank {
  background: #6ee7b7;
  color: #ffffff;
}
.hot-3 {
  color: #ffb347;
  background: #fff7e8;
}

/* ===== Type Tabs ===== */
.type-tabs {
  display: flex;
  gap: 0;
  margin-top: 24rpx;
  padding: 8rpx 0;
  border-bottom: 1rpx solid rgba(123, 97, 255, 0.06);
}
.tab-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16rpx 0;
  color: #888888;
  font-size: 28rpx;
  font-weight: 800;
  position: relative;
  transition: color 0.2s ease;
}
.tab-item.active {
  color: #7b61ff;
  font-weight: 900;
}
.tab-indicator {
  position: absolute;
  bottom: -1rpx;
  width: 48rpx;
  height: 6rpx;
  border-radius: 999rpx;
  background: linear-gradient(135deg, #7b61ff, #a78bfa);
}

/* ===== Skeleton ===== */
.skeleton-list {
  margin-top: 20rpx;
}

/* ===== Error / Empty Sections ===== */
.error-section,
.empty-section {
  margin-top: 120rpx;
}

/* ===== Result List (All / Mixed) ===== */
.result-list {
  margin-top: 20rpx;
}
.result-card {
  display: flex;
  gap: 18rpx;
  margin-bottom: 18rpx;
  padding: 18rpx;
}
.result-thumb {
  flex: none;
  width: 160rpx;
  height: 130rpx;
  border-radius: 22rpx;
  background: #f3f0ff;
}
.result-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.result-top {
  display: flex;
  align-items: center;
  gap: 10rpx;
}
.result-badge {
  flex: none;
  padding: 4rpx 14rpx;
  border-radius: 999rpx;
  color: #ffffff;
  font-size: 20rpx;
  font-weight: 900;
}
.badge-product {
  background: #ffb347;
}
.badge-wall {
  background: #7b61ff;
}
.result-title {
  flex: 1;
  min-width: 0;
  color: #1e1e2e;
  font-size: 28rpx;
  font-weight: 900;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.result-desc {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  margin-top: 8rpx;
  color: #888888;
  font-size: 24rpx;
  line-height: 1.5;
  overflow: hidden;
}
.result-bottom {
  margin-top: 6rpx;
}
.result-price {
  color: #ff4d7d;
  font-size: 29rpx;
  font-weight: 900;
}

/* ===== Result Section (filtered wall/product) ===== */
.result-section {
  margin-top: 20rpx;
}
`,"/pages/search/index.json":`{
  "navigationStyle": "custom",
  "navigationBarTitleText": "搜索",
  "usingComponents": {
    "ui-navbar": "/components/ui-navbar/index",
    "empty-state": "/components/empty-state/index",
    "post-card": "/components/post-card/index",
    "product-card": "/components/product-card/index"
  }
}
`,"/pages/activity-detail/index.wxml":`<view class="{{themeClass}} detail-page" style="{{themeStyle}}">
  <view class="state" wx:if="{{loading}}">加载中…</view>
  <view class="state" wx:elif="{{error}}" bindtap="loadData">{{error}} · 点击重试</view>
  <block wx:elif="{{item}}">
    <image class="detail-cover" src="{{item.coverUrl || 'assets/daylight/goose.png'}}" mode="aspectFill"/>
    <view class="detail-card">
      <view class="detail-title">
        <text>{{item.title}}</text>
        <button bindtap="toggleFavorite" loading="{{favoriting}}" disabled="{{favoriting}}">{{item.favorited?'已收藏':'收藏'}}</button>
      </view>
      <text class="detail-meta">{{item.location}} · {{item.participantCount}} 人报名</text>
      <view class="detail-tags">
        <text>{{item.categoryLabel}}</text>
        <text wx:if="{{item.points}}">+{{item.points}} 素拓</text>
      </view>
      <text class="section-title">活动介绍</text>
      <text class="detail-copy">{{item.description}}</text>
      <text class="section-title" wx:if="{{item.process}}">参与流程</text>
      <text class="detail-copy" wx:if="{{item.process}}">{{item.process}}</text>
    </view>
    <view class="bottom-action">
      <button bindtap="toggleRegister" loading="{{registering}}" disabled="{{registering}}">{{item.registered?'取消报名':'立即报名'}}</button>
    </view>
  </block>

  <theme-experience show="{{themeSheetOpen}}" minute="{{themeMinute}}" phase="{{themePhase}}" clock="{{themeClock}}" label="{{themeLabel}}" isAuto="{{themeIsAuto}}" bindclose="closeThemeExperience" bindscrub="onThemeScrub" bindselect="onThemeSelect" bindauto="onThemeAuto"></theme-experience>
</view>
`,"/pages/activity-detail/index.wxss":`.detail-page{min-height:100vh;padding:28rpx 28rpx 160rpx;background:var(--theme-bg)}.detail-cover{width:100%;height:360rpx;border-radius:34rpx;background:var(--theme-soft)}.detail-card{margin-top:22rpx;padding:28rpx;border-radius:30rpx;background:var(--theme-surface)}.detail-title{display:flex;align-items:center;justify-content:space-between}.detail-title>text{font-size:36rpx;font-weight:900}.detail-title button{height:58rpx;padding:0 22rpx;border:2rpx solid var(--theme-line);border-radius:999rpx;color:var(--theme-primary-strong);font-size:20rpx;line-height:54rpx}.detail-meta{display:block;margin-top:12rpx;color:var(--theme-muted);font-size:21rpx}.detail-tags{display:flex;margin-top:16rpx;gap:12rpx}.detail-tags text{padding:6rpx 14rpx;border-radius:999rpx;color:var(--theme-primary-strong);background:var(--theme-soft);font-size:18rpx}.section-title{display:block;margin-top:28rpx;font-size:26rpx;font-weight:900}.detail-copy{display:block;margin-top:12rpx;color:var(--theme-muted);font-size:22rpx;line-height:1.75}.state{display:flex;min-height:420rpx;align-items:center;justify-content:center;color:var(--theme-muted)}.bottom-action{position:fixed;right:0;bottom:0;left:0;padding:18rpx 28rpx calc(18rpx + env(safe-area-inset-bottom));background:var(--theme-surface);box-shadow:0 -10rpx 30rpx rgba(0,0,0,.07)}.bottom-action button{height:88rpx;border-radius:24rpx;color:#fff;background:var(--theme-primary);font-size:26rpx;font-weight:900;line-height:88rpx}
`,"/pages/activity-detail/index.json":`{"navigationBarTitleText":"活动详情"}
`,"/pages/register/index.wxml":`<view class="{{themeClass}} auth-page" style="{{themeStyle}}"><ui-navbar title="注册账号" showBack="{{true}}"></ui-navbar><view class="auth-hero"><image class="auth-goose" src="assets/daylight/goose.png" mode="aspectFit"/><text class="auth-title">加入校园鹅圈</text><text class="auth-subtitle">验证手机号并设置安全密码</text></view><view class="auth-card">
<view class="auth-field"><text class="auth-label">手机号</text><input type="number" maxlength="11" value="{{phone}}" data-field="phone" bindinput="onInput" placeholder="请输入手机号"/></view>
<view class="auth-field"><text class="auth-label">验证码</text><view class="auth-code-row"><input type="number" maxlength="6" value="{{code}}" data-field="code" bindinput="onInput" placeholder="6位验证码"/><button class="auth-code-btn" disabled="{{sending || countdown > 0}}" bindtap="requestCode">{{countdown ? countdown + 's' : '获取验证码'}}</button></view></view>
<view class="auth-field"><text class="auth-label">设置密码</text><view class="auth-password"><input password="{{!showPassword}}" maxlength="20" value="{{password}}" data-field="password" bindinput="onInput" placeholder="8-20位密码"/><text bindtap="togglePassword">{{showPassword ? '隐藏' : '显示'}}</text></view></view>
<view class="auth-field"><text class="auth-label">确认密码</text><input password="{{!showPassword}}" maxlength="20" value="{{confirmPassword}}" data-field="confirmPassword" bindinput="onInput" placeholder="再次输入密码"/></view>
<view class="auth-check-row"><view class="auth-check {{acceptedUserAgreement ? 'checked' : ''}}" data-field="acceptedUserAgreement" bindtap="toggleCheck">{{acceptedUserAgreement ? '✓' : ''}}</view><text>我已阅读并同意 <text bindtap="goAgreement">《用户协议》</text></text></view>
<view class="auth-check-row"><view class="auth-check {{acceptedPrivacyPolicy ? 'checked' : ''}}" data-field="acceptedPrivacyPolicy" bindtap="toggleCheck">{{acceptedPrivacyPolicy ? '✓' : ''}}</view><text>我已阅读并同意 <text bindtap="goPrivacy">《隐私政策》</text></text></view>
<button class="auth-primary" loading="{{submitting}}" disabled="{{submitting}}" bindtap="submit">注册并登录</button><view class="auth-skip" bindtap="goLogin">已有账号，去登录</view></view><view class="ui-safe-bottom"></view>
  <theme-experience show="{{themeSheetOpen}}" minute="{{themeMinute}}" phase="{{themePhase}}" clock="{{themeClock}}" label="{{themeLabel}}" isAuto="{{themeIsAuto}}" bindclose="closeThemeExperience" bindscrub="onThemeScrub" bindselect="onThemeSelect" bindauto="onThemeAuto"></theme-experience>
</view>
`,"/pages/register/index.wxss":`/* 使用全局账号表单样式。 */
`,"/pages/register/index.json":`{
  "navigationStyle": "custom"
}
`,"/pages/publish/index.wxml":`<view class="{{themeClass}} publish-page {{pageReady ? 'page-enter' : ''}}" style="{{themeStyle}}">
  <view class="status-bar-spacer" style="height: {{statusBarHeight}}px;"></view>
  <view class="publish-heading"><button wx:if="{{publishMode === 'form'}}" class="publish-back" bindtap="backToCenter">‹</button><view><text class="publish-heading-title">{{publishMode === 'center' ? '分享，让校园更有趣' : (publishType === 'wall' ? '发布校园动态' : '发布闲置好物')}}</text><text class="publish-heading-desc">{{publishMode === 'center' ? '把你的小发现，分享给身边的同学' : '认真填写，一次分享就能遇到同好'}}</text></view><button class="theme-toggle publish-theme-toggle" bindtap="openThemeExperience"><text>{{themeSymbol}}</text><text class="theme-live-label">{{themeLabel}}</text></button></view>
  <block wx:if="{{publishMode === 'center'}}">
    <view class="publish-welcome"><image src="assets/daylight/goose.png" mode="aspectFit" bindtap="onGooseTap" /><view><text>今天，想分享点什么？</text><text>一段日常、一件好物，或一个新计划。</text></view></view>
    <view class="publish-options">
      <button class="publish-option option-wall" data-type="wall" bindtap="openPublishForm"><view class="option-icon"><image src="assets/ui/icons/note-pencil.png" mode="aspectFit" /></view><view><text>发校园墙</text><text>分享新鲜事，找到同频的朋友</text></view><text class="option-arrow">↗</text></button>
      <button class="publish-option option-product" data-type="product" bindtap="openPublishForm"><view class="option-icon"><image src="assets/ui/icons/shopping-bag-open.png" mode="aspectFit" /></view><view><text>出闲置</text><text>让用不到的好物，继续被喜欢</text></view><text class="option-arrow">↗</text></button>
      <button class="publish-option" data-type="wall" data-wall-type="help" bindtap="openPublishForm"><view class="option-icon"><image src="assets/ui/icons/chat-circle.png" mode="aspectFit" /></view><view><text>找同学帮忙</text><text>学习搭子、失物招领、校园求助</text></view><text class="option-arrow">↗</text></button>
      <button class="publish-option" data-type="activity" bindtap="openPublishForm"><view class="option-icon"><image src="assets/ui/icons/bell.png" mode="aspectFit" /></view><view><text>发起校园活动</text><text>把共同的热爱，变成一场相聚</text></view><text class="option-arrow">↗</text></button>
    </view>
    <button class="publish-drafts" bindtap="goDrafts"><image src="assets/ui/icons/clock-counter-clockwise.png" mode="aspectFit" /><view><text>草稿箱</text><text>未完成的灵感，留着慢慢写</text></view><text>›</text></button>
    <view class="publish-rule"><text>小小的分享，也值得认真对待</text><text>尊重彼此，保护隐私。内容通过审核后会展示给同学们。</text></view>
  </block>
  <block wx:if="{{publishMode === 'form'}}">
    <view class="publish-form-card" wx:if="{{publishType === 'wall'}}">
      <text class="field-label">选择频道</text><view class="publish-chips"><button wx:for="{{wallTypeOptions}}" wx:key="key" class="publish-chip {{wallType === item.key ? 'selected' : ''}}" data-key="{{item.key}}" bindtap="selectWallType">{{item.name}}</button></view>
      <view class="field-top"><text class="field-label">想和同学们说什么？</text><text class="field-counter">{{wallContent.length}} / 500</text></view><textarea class="publish-textarea" maxlength="500" value="{{wallContent}}" bindinput="onWallContentInput" placeholder="记录校园日常，或者分享你的新发现…" />
      <view class="publish-media"><view class="publish-media-item" wx:for="{{wallImages}}" wx:key="tempFilePath"><image src="{{item.tempFilePath}}" mode="aspectFill" data-url="{{item.tempFilePath}}" bindtap="previewWallImage"/><button data-index="{{index}}" catchtap="removeWallImage" aria-label="移除图片">×</button></view><button class="publish-upload" wx:if="{{wallImages.length < maxImageCount}}" bindtap="chooseWallImages"><text>＋</text><text>添加图片</text></button></view><text class="field-help">选填，最多 {{maxImageCount}} 张；请勿上传个人隐私信息</text>
      <text class="field-label">话题（选填）</text><input class="publish-input" value="{{wallTopics}}" maxlength="50" bindinput="onWallTopicInput" placeholder="例如：期末搭子、校园随手拍" />
      <text class="field-label">地点（选填）</text><input class="publish-input" value="{{wallLocation}}" maxlength="80" bindinput="onWallLocationInput" placeholder="例如：图书馆、学校东门" />
      <view class="publish-switch"><view><text>匿名分享</text><text>公开页面隐藏你的昵称</text></view><switch checked="{{wallAnonymous}}" color="#477655" bindchange="toggleAnonymous" /></view>
    </view>
    <view class="publish-form-card" wx:else>
      <text class="field-label">商品图片</text><view class="publish-media"><view class="publish-media-item" wx:for="{{productImages}}" wx:key="tempFilePath"><image src="{{item.tempFilePath}}" mode="aspectFill" data-url="{{item.tempFilePath}}" bindtap="previewProductImage"/><button data-index="{{index}}" catchtap="removeProductImage" aria-label="移除图片">×</button></view><button class="publish-upload" wx:if="{{productImages.length < maxImageCount}}" bindtap="chooseProductImages"><text>＋</text><text>添加图片</text></button></view><text class="field-help">上传 1–{{maxImageCount}} 张实拍图，让好物更容易被发现</text>
      <text class="field-label">商品名称</text><input class="publish-input" maxlength="30" value="{{productTitle}}" bindinput="onProductTitleInput" placeholder="2–30 字，说清楚你想出售的好物" />
      <text class="field-label">商品分类</text><view class="publish-chips"><button wx:for="{{categories}}" wx:key="key" class="publish-chip {{productCategory === item.key ? 'selected' : ''}}" data-key="{{item.key}}" bindtap="selectCategory">{{item.name}}</button></view>
      <text class="field-label">出售价格（元）</text><input class="publish-input" type="digit" value="{{productPrice}}" bindinput="onProductPriceInput" placeholder="请输入价格，最多两位小数" />
      <text class="field-label">商品成色</text><view class="publish-chips"><button wx:for="{{conditionOptions}}" wx:key="key" class="publish-chip {{productCondition === item.key ? 'selected' : ''}}" data-key="{{item.key}}" bindtap="selectCondition">{{item.name}}</button></view>
      <text class="field-label">交易方式</text><view class="publish-chips"><button wx:for="{{tradeMethodOptions}}" wx:key="key" class="publish-chip {{productTradeMethod === item.key ? 'selected' : ''}}" data-key="{{item.key}}" bindtap="selectTradeMethod">{{item.name}}</button></view>
      <text class="field-label">取货地点（选填）</text><input class="publish-input" maxlength="80" value="{{productLocation}}" bindinput="onProductLocationInput" placeholder="例如：校内图书馆门口" />
      <view class="field-top"><text class="field-label">详细描述</text><text class="field-counter">{{productDesc.length}} / 500</text></view><textarea class="publish-textarea" maxlength="500" value="{{productDesc}}" bindinput="onProductDescInput" placeholder="介绍使用情况、配件和需要注意的地方，至少 5 个字…" />
    </view>
    <view class="publish-check"><text>发布前确认</text><text>✓ 信息真实　✓ 不含隐私　✓ 遵守校园规范</text><text>提交后进入审核，通过后公开展示。</text></view>
    <view class="publish-footer"><button class="publish-draft-button" disabled="{{submitting}}" bindtap="saveCurrentDraft">存草稿</button><button class="publish-submit" loading="{{submitting}}" disabled="{{submitting}}" bindtap="submitPublish">{{submitting ? '正在提交…' : '提交审核'}}</button></view>
  </block>
  <success-modal show="{{showSuccess}}" title="{{successTitle}}" description="{{successDesc}}" bindclose="onSuccessClose" bindaction1="onSuccessAction1" bindaction2="onSuccessAction2"></success-modal>
  <view class="ui-safe-bottom"></view>

  <theme-experience show="{{themeSheetOpen}}" minute="{{themeMinute}}" phase="{{themePhase}}" clock="{{themeClock}}" label="{{themeLabel}}" isAuto="{{themeIsAuto}}" bindclose="closeThemeExperience" bindscrub="onThemeScrub" bindselect="onThemeSelect" bindauto="onThemeAuto"></theme-experience>
</view>
`,"/pages/publish/index.wxss":`.publish-page{padding:24rpx 32rpx 0;background:var(--theme-bg)}.publish-heading{display:flex;align-items:center;gap:20rpx;margin-bottom:28rpx;min-height:86rpx}.publish-heading>view{display:flex;flex-direction:column;gap:10rpx}.publish-heading-title{font-size:38rpx;font-weight:700;line-height:1.4;letter-spacing:-1rpx}.publish-heading-desc{color:var(--theme-muted);font-size:22rpx;line-height:1.5}.publish-back{flex:none;display:flex;align-items:center;justify-content:center;width:80rpx;height:88rpx;font-size:50rpx;color:var(--theme-text);background:var(--theme-surface);border-radius:24rpx}.publish-welcome{display:flex;align-items:center;gap:12rpx;padding:24rpx;background:var(--theme-soft);border:1rpx solid var(--theme-line);border-radius:28rpx}.publish-welcome image{width:140rpx;height:150rpx;flex:none}.publish-welcome>view{display:flex;flex-direction:column;gap:14rpx}.publish-welcome text:first-child{font-size:29rpx;font-weight:650;line-height:1.4}.publish-welcome text:last-child{font-size:21rpx;line-height:1.7;color:var(--theme-muted)}.publish-options{display:flex;flex-direction:column;gap:18rpx;margin:28rpx 0}.publish-option{display:flex;align-items:center;gap:24rpx;min-height:150rpx;padding:24rpx;background:var(--theme-surface);border:1rpx solid var(--theme-line);border-radius:26rpx;text-align:left;line-height:1.5}.option-icon{width:78rpx;height:78rpx;border-radius:22rpx;background:var(--theme-soft);display:flex;align-items:center;justify-content:center;flex:none}.option-icon image{width:36rpx;height:36rpx;opacity:.75}.publish-option>view:nth-child(2){display:flex;flex:1;min-width:0;flex-direction:column;gap:8rpx}.publish-option>view:nth-child(2)>text:first-child{font-size:29rpx;font-weight:650;color:var(--theme-text)}.publish-option>view:nth-child(2)>text:last-child{font-size:21rpx;color:var(--theme-muted);white-space:normal}.option-arrow{color:var(--theme-primary-strong);font-size:32rpx}.publish-drafts{display:flex;align-items:center;gap:20rpx;width:100%;padding:20rpx 24rpx;border:1rpx solid var(--theme-line);background:var(--theme-surface);border-radius:24rpx;text-align:left;min-height:120rpx}.publish-drafts image{width:34rpx;height:34rpx}.publish-drafts>view{display:flex;flex:1;flex-direction:column;gap:6rpx}.publish-drafts>view text:first-child{font-size:26rpx;color:var(--theme-text);font-weight:600}.publish-drafts>view text:last-child{font-size:20rpx;color:var(--theme-muted)}.publish-drafts>text{font-size:36rpx;color:var(--theme-muted)}.publish-rule{padding:34rpx 8rpx;display:flex;flex-direction:column;gap:12rpx}.publish-rule text:first-child{font-size:23rpx;color:var(--theme-primary-strong);font-weight:600}.publish-rule text:last-child{font-size:21rpx;color:var(--theme-muted);line-height:1.75}.publish-form-card{padding:28rpx;background:var(--theme-surface);border:1rpx solid var(--theme-line);border-radius:28rpx}.field-label{display:block;font-size:26rpx;font-weight:600;color:var(--theme-text);margin:28rpx 0 18rpx}.field-label:first-child{margin-top:0}.publish-chips{display:flex;flex-wrap:wrap;gap:12rpx;margin-bottom:24rpx}.publish-chip{display:flex;align-items:center;justify-content:center;min-height:80rpx;padding:10rpx 20rpx;background:var(--theme-bg);border:1rpx solid var(--theme-line);border-radius:16rpx;font-size:23rpx;color:var(--theme-muted);line-height:1.4}.publish-chip.selected{background:var(--theme-soft);border-color:var(--theme-primary-strong);color:var(--theme-primary-strong);font-weight:600}.field-top{display:flex;justify-content:space-between;align-items:center}.field-counter{font-size:19rpx;color:var(--theme-muted)}.publish-input{display:block;width:100%;height:94rpx;padding:0 24rpx;border:1rpx solid var(--theme-line);border-radius:18rpx;background:var(--theme-bg);font-size:25rpx;color:var(--theme-text)}.publish-textarea{display:block;width:100%;min-height:250rpx;padding:22rpx 24rpx;background:var(--theme-bg);border:1rpx solid var(--theme-line);border-radius:20rpx;font-size:26rpx;line-height:1.7;color:var(--theme-text)}.publish-media{display:flex;flex-wrap:wrap;gap:16rpx;margin:24rpx 0 14rpx}.publish-upload,.publish-media-item{position:relative;width:164rpx;height:164rpx;background:var(--theme-bg);border:1rpx dashed var(--theme-line);border-radius:20rpx;overflow:hidden}.publish-upload{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6rpx;color:var(--theme-muted)}.publish-upload text:first-child{font-size:46rpx}.publish-upload text:last-child{font-size:21rpx}.publish-media-item image{width:100%;height:100%}.publish-media-item button{position:absolute;right:4rpx;top:4rpx;display:flex;align-items:center;justify-content:center;width:56rpx;height:56rpx;border-radius:50%;background:#2b3b31bd;color:#fcfdf9;font-size:30rpx}.field-help{display:block;font-size:20rpx;color:var(--theme-muted);line-height:1.7}.publish-switch{display:flex;align-items:center;justify-content:space-between;margin-top:28rpx;padding-top:24rpx;border-top:1rpx solid var(--theme-line)}.publish-switch>view{display:flex;flex-direction:column;gap:8rpx}.publish-switch>view text:first-child{font-size:25rpx}.publish-switch>view text:last-child{font-size:20rpx;color:var(--theme-muted)}.publish-check{display:flex;flex-direction:column;gap:10rpx;padding:28rpx 8rpx;font-size:21rpx;color:var(--theme-muted);line-height:1.65}.publish-check text:first-child{font-size:24rpx;font-weight:600;color:var(--theme-text)}.publish-footer{display:flex;gap:20rpx;position:sticky;bottom:0;z-index:10;padding:20rpx 0 calc(20rpx + env(safe-area-inset-bottom));background:var(--theme-bg);border-top:1rpx solid var(--theme-line)}.publish-footer button{display:flex;align-items:center;justify-content:center;min-height:92rpx;border-radius:22rpx;font-size:27rpx;line-height:1.4}.publish-draft-button{width:180rpx;background:var(--theme-surface);border:1rpx solid var(--theme-line);color:var(--theme-text)}.publish-submit{flex:1;background:var(--theme-primary-strong);color:#fcfdf9}.publish-footer button[disabled]{opacity:.55}.ui-safe-bottom{height:30rpx}
`,"/pages/publish/index.json":`{
  "navigationBarTitleText": "发布",
  "navigationStyle": "custom"
}
`,"/pages/profile/index.wxml":`<view class="{{themeClass}} profile-page {{pageReady ? 'page-enter' : ''}}" style="{{themeStyle}}">
  <view class="profile-header">
    <text class="profile-title">我的</text><button class="theme-toggle profile-theme-toggle" bindtap="openThemeExperience"><text>{{themeSymbol}}</text><text class="theme-live-label">{{themeLabel}}</text><text>⌄</text></button>
    <button class="message-button" bindtap="goMessages" aria-label="我的消息">
      <image src="assets/ui/icons/envelope-simple.png" mode="aspectFit" />
      <text class="message-badge" wx:if="{{stats.unreadMessageCount}}">{{stats.unreadMessageCount > 99 ? '99+' : stats.unreadMessageCount}}</text>
    </button>
  </view>

  <view class="companion-card">
    <image class="companion-image" bindtap="onGooseTap" src="{{themeHero}}" mode="aspectFill" />
    <view class="companion-copy">
      <text class="companion-title">{{themeGreeting}}</text>
      <text class="companion-desc">今天也去发现校园里的小美好吧</text>
      <text class="companion-time">{{themeClock}}</text>
    </view>
  </view>

  <view class="guest-panel" wx:if="{{!isLoggedIn}}">
    <image src="assets/daylight/goose.png" mode="aspectFit" />
    <view class="guest-copy"><text>登录后开启完整校园生活</text><text>查看投稿、收藏、消息和审核进度</text></view>
    <view class="guest-actions"><button bindtap="goLogin">登录</button><button class="secondary" bindtap="goRegister">注册</button></view>
  </view>

  <view class="identity-block" wx:else>
    <image class="identity-avatar" src="{{user.avatarUrl || 'assets/daylight/goose.png'}}" mode="aspectFill" />
    <view class="identity-copy">
      <view class="identity-name-row"><text class="identity-name">{{user.nickname}}</text><text class="verified-tag" wx:if="{{user.verified}}">已认证</text></view>
      <text class="identity-school">{{user.school || '未设置学校'}} · {{user.college || '未设置学院'}} · {{user.grade || '未设置年级'}}</text>
    </view>
    <button class="edit-button" bindtap="editProfile">编辑资料</button>
  </view>

  <view class="data-notice" wx:if="{{loadError}}" bindtap="retryLoad"><text>{{loadError}}</text><text>点击重试</text></view>
  <view class="loading-line" wx:if="{{loading}}"><text>鹅同学正在整理数据…</text></view>

  <view class="stats-strip">
    <button data-key="posts" bindtap="onStatTap"><text>{{stats.postCount}}</text><text>帖子</text></button>
    <button data-key="products" bindtap="onStatTap"><text>{{stats.productCount}}</text><text>商品</text></button>
    <button data-key="likes" bindtap="onStatTap"><text>{{stats.likeCount}}</text><text>获赞</text></button>
    <button data-key="following" bindtap="onStatTap"><text>{{stats.followCount}}</text><text>关注</text></button>
  </view>

  <view class="action-grid">
    <button class="action-card" wx:for="{{actionItems}}" wx:key="key" data-key="{{item.key}}" bindtap="onActionTap">
      <view class="action-copy"><text class="action-name">{{item.name}}</text><text class="action-desc">{{item.desc}}</text><text class="action-arrow">›</text></view>
      <image class="action-goose" src="{{item.image}}" mode="aspectFit" />
      <text class="action-badge" wx:if="{{item.badge}}">{{item.badge > 99 ? '99+' : item.badge}}</text>
    </button>
  </view>

  <view class="service-band">
    <button wx:for="{{services}}" wx:key="key" data-key="{{item.key}}" bindtap="onServiceTap">
      <image src="{{item.image}}" mode="aspectFit" />
      <view><text>{{item.name}}</text><text>{{item.desc}}</text></view>
      <text class="service-status" wx:if="{{item.key === 'activities'}}">{{stats.activityCount ? stats.activityCount + ' 个活动' : '去看看'}}</text>
      <text class="service-status merchant" wx:else>{{stats.merchantApplicationCount ? '查看申请' : '去申请'}}</text>
    </button>
  </view>

  <button class="certification-row" wx:if="{{isLoggedIn && !user.verified}}" bindtap="verifyStudent">
    <image src="assets/daylight/goose.png" mode="aspectFit" /><view><text>完成学生认证</text><text>点亮校园身份并提升账号可信度</text></view><image class="row-arrow" src="assets/ui/icons/caret-right.png" mode="aspectFit" />
  </button>

  <button class="logout-button" wx:if="{{isLoggedIn}}" bindtap="logout">退出登录</button>
  <view class="profile-safe-bottom"></view>

  <theme-experience show="{{themeSheetOpen}}" minute="{{themeMinute}}" phase="{{themePhase}}" clock="{{themeClock}}" label="{{themeLabel}}" isAuto="{{themeIsAuto}}" bindclose="closeThemeExperience" bindscrub="onThemeScrub" bindselect="onThemeSelect" bindauto="onThemeAuto"></theme-experience>
</view>
`,"/pages/profile/index.wxss":`.profile-page { min-height: 100vh; padding: 34rpx 32rpx 56rpx; background: var(--theme-bg-2); transition: background-color .8s ease, color .8s ease; }
.profile-header { display: flex; align-items: center; justify-content: space-between; min-height: 88rpx; }
.profile-title { color: var(--theme-text); font-size: 54rpx; font-weight: 900; letter-spacing: -2rpx; }
.message-button { position: relative; display: flex; width: 76rpx; height: 76rpx; align-items: center; justify-content: center; border: 1rpx solid rgba(255,255,255,.8); border-radius: 50%; background: var(--theme-surface); box-shadow: 0 14rpx 32rpx var(--theme-shadow); }
.message-button image { width: 34rpx; height: 34rpx; }
.message-badge,.action-badge { position: absolute; top: -6rpx; right: -2rpx; min-width: 34rpx; height: 34rpx; padding: 0 8rpx; border: 4rpx solid var(--theme-surface); border-radius: 999rpx; color: #fff; background: #ff4f6d; font-size: 19rpx; font-weight: 900; line-height: 28rpx; text-align: center; }
.companion-card { position: relative; height: 230rpx; margin-top: 18rpx; overflow: hidden; border-radius: 40rpx; box-shadow: 0 18rpx 46rpx rgba(161,129,81,.14); }
.companion-image { width: 100%; height: 100%; }
.companion-copy { position: absolute; top: 52rpx; right: 28rpx; display: flex; width: 58%; align-items: flex-start; flex-direction: column; }
.companion-title { color: #3b332d; font-size: 28rpx; font-weight: 900; line-height: 1.35; }
.companion-desc { margin-top: 9rpx; color: #74675d; font-size: 20rpx; line-height: 1.45; }
.companion-time { margin-top: 15rpx; padding: 6rpx 18rpx; border-radius: 999rpx; color: #627c51; background: rgba(255,255,255,.76); font-size: 25rpx; font-weight: 900; }
.guest-panel,.identity-block { display: flex; min-height: 138rpx; margin-top: 24rpx; align-items: center; border-bottom: 1rpx solid var(--theme-line); }
.guest-panel > image,.identity-avatar { flex: none; width: 104rpx; height: 104rpx; border: 8rpx solid rgba(255,255,255,.78); border-radius: 50%; background: var(--theme-soft); box-shadow: 0 10rpx 28rpx var(--theme-shadow); }
.guest-copy,.identity-copy { display: flex; min-width: 0; margin-left: 22rpx; flex: 1; flex-direction: column; }
.guest-copy text:first-child,.identity-name { color: var(--theme-text); font-size: 34rpx; font-weight: 900; }
.guest-copy text:last-child,.identity-school { margin-top: 9rpx; overflow: hidden; color: var(--theme-muted); font-size: 21rpx; line-height: 1.45; text-overflow: ellipsis; white-space: nowrap; }
.guest-actions { display: flex; gap: 10rpx; flex-direction: column; }
.guest-actions button,.edit-button { min-width: 112rpx; height: 58rpx; border: 2rpx solid var(--theme-line); border-radius: 999rpx; color: var(--theme-primary-strong); background: var(--theme-surface); font-size: 21rpx; font-weight: 800; line-height: 54rpx; }
.guest-actions button:first-child { color: #fff; border-color: var(--theme-primary); background: var(--theme-primary); }
.identity-name-row { display: flex; align-items: center; gap: 10rpx; }
.verified-tag { padding: 5rpx 12rpx; border-radius: 999rpx; color: #58784d; background: #e8f3df; font-size: 18rpx; font-weight: 800; }
.edit-button { min-width: 132rpx; }
.data-notice,.loading-line { display: flex; margin-top: 16rpx; padding: 15rpx 20rpx; justify-content: space-between; border-radius: 20rpx; color: #8b6242; background: #fff3e1; font-size: 20rpx; }
.loading-line { justify-content: center; color: var(--theme-muted); background: var(--theme-surface-soft); }
.stats-strip { display: grid; margin-top: 28rpx; padding: 22rpx 0; border: 2rpx solid var(--theme-line); border-radius: 30rpx; grid-template-columns: repeat(4,1fr); background: rgba(255,255,255,.72); }
.stats-strip button { position: relative; display: flex; min-height: 78rpx; align-items: center; justify-content: center; flex-direction: column; }
.stats-strip button + button::before { position: absolute; left: 0; width: 1rpx; height: 50rpx; background: var(--theme-line); content: ''; }
.stats-strip text:first-child { color: var(--theme-text); font-size: 35rpx; font-weight: 900; }
.stats-strip text:last-child { margin-top: 7rpx; color: var(--theme-muted); font-size: 20rpx; }
.action-grid { display: grid; margin-top: 28rpx; gap: 18rpx; grid-template-columns: repeat(2,1fr); }
.action-card { position: relative; display: flex; height: 190rpx; overflow: hidden; align-items: center; border: 1rpx solid rgba(255,255,255,.75); border-radius: 30rpx; background: var(--theme-surface); box-shadow: 0 13rpx 34rpx rgba(79,64,48,.08); text-align: left; transition: transform .18s ease, background-color .8s ease; }
.action-card:active { transform: scale(.98); }
.action-copy { position: relative; z-index: 2; display: flex; width: 54%; height: 100%; padding: 28rpx 0 24rpx 24rpx; align-items: flex-start; flex-direction: column; }
.action-name { color: var(--theme-text); font-size: 27rpx; font-weight: 900; }
.action-desc { margin-top: 9rpx; color: var(--theme-muted); font-size: 19rpx; line-height: 1.35; }
.action-arrow { display: flex; width: 36rpx; height: 36rpx; margin-top: auto; align-items: center; justify-content: center; border-radius: 50%; color: #fff; background: var(--theme-primary); font-size: 28rpx; line-height: 1; }
.action-goose { position: absolute; right: -4rpx; bottom: 0; width: 162rpx; height: 162rpx; }
.action-badge { top: 10rpx; right: 10rpx; }
.service-band { display: grid; margin-top: 28rpx; overflow: hidden; border: 2rpx solid var(--theme-line); border-radius: 32rpx; grid-template-columns: repeat(2,1fr); background: var(--theme-surface); }
.service-band button { position: relative; display: flex; min-height: 150rpx; padding: 18rpx 16rpx; align-items: center; text-align: left; }
.service-band button + button { border-left: 1rpx solid var(--theme-line); }
.service-band image { flex: none; width: 86rpx; height: 86rpx; }
.service-band button > view { display: flex; min-width: 0; flex: 1; flex-direction: column; }
.service-band button > view text:first-child { color: var(--theme-text); font-size: 24rpx; font-weight: 900; }
.service-band button > view text:last-child { margin-top: 7rpx; color: var(--theme-muted); font-size: 17rpx; line-height: 1.35; }
.service-status { position: absolute; right: 13rpx; bottom: 12rpx; padding: 5rpx 12rpx; border-radius: 999rpx; color: #58784d; background: #e7f2df; font-size: 16rpx; font-weight: 800; }
.service-status.merchant { color: #715caa; background: #efeafd; }
.certification-row { display: flex; width: 100%; min-height: 126rpx; margin-top: 24rpx; padding: 18rpx 22rpx; align-items: center; border: 2rpx solid var(--theme-line); border-radius: 28rpx; background: var(--theme-surface); text-align: left; }
.certification-row > image:first-child { width: 78rpx; height: 78rpx; }
.certification-row > view { display: flex; margin-left: 16rpx; flex: 1; flex-direction: column; }
.certification-row > view text:first-child { color: var(--theme-text); font-size: 24rpx; font-weight: 900; }
.certification-row > view text:last-child { margin-top: 6rpx; color: var(--theme-muted); font-size: 18rpx; }
.row-arrow { width: 24rpx; height: 24rpx; }
.logout-button { width: 100%; height: 82rpx; margin-top: 24rpx; border-radius: 24rpx; color: #a25f56; background: #fff4f1; font-size: 24rpx; font-weight: 800; line-height: 82rpx; }
.profile-safe-bottom { height: calc(42rpx + env(safe-area-inset-bottom)); }
.theme-night .profile-page { background: var(--theme-bg-2); }
.theme-night .action-card,.theme-night .service-band,.theme-night .stats-strip,.theme-night .identity-block { color: var(--theme-text); background: var(--theme-surface); }
@media (prefers-reduced-motion: reduce) { .profile-page,.action-card { transition: none; } }
`,"/pages/profile/index.json":`{
  "navigationBarTitleText": "我的",
  "navigationStyle": "custom",
  "backgroundColor": "#F7F7FF",
  "usingComponents": {
    "profile-card": "/components/profile-card/index"
  }
}
`,"/pages/merchant-apply/index.wxml":`<view class="{{themeClass}} apply-page" style="{{themeStyle}}">
  <view class="apply-hero">
    <view class="apply-hero-copy">
      <text class="apply-hero-title">校园商家入驻</text>
      <text class="apply-hero-desc">精准触达校内用户，审核进度全程可追踪</text>
      <text class="apply-hero-meta">提交申请 · 管理员审核 · 上线展示</text>
    </view>
    <image src="assets/daylight/goose.png" mode="aspectFit"/>
  </view>

  <view class="apply-benefits">
    <view><text class="benefit-icon">01</text><text class="benefit-title">精准触达</text><text class="benefit-desc">覆盖全校师生</text></view>
    <view><text class="benefit-icon">02</text><text class="benefit-title">低门槛</text><text class="benefit-desc">免费入驻推广</text></view>
    <view><text class="benefit-icon">03</text><text class="benefit-title">快速成交</text><text class="benefit-desc">学生即时触达</text></view>
  </view>

  <view class="application-list" wx:if="{{applications.length}}">
    <text class="section-title">我的申请</text>
    <button wx:for="{{applications}}" wx:key="id" data-id="{{item.id}}" bindtap="edit">
      <view><text>{{item.shopName}}</text><text>{{item.status === 'PENDING' ? '待审核' : item.status === 'APPROVED' ? '已通过' : item.status === 'REJECTED' ? '已拒绝' : '已下架'}}</text></view>
      <text wx:if="{{item.rejectReason}}">原因：{{item.rejectReason}}</text>
      <text>点击修改并重新提交</text>
    </button>
  </view>

  <form class="apply-form" bindsubmit="submit">
    <view class="form-title">
      <view>
        <text>{{editing ? '修改并重新提交' : '填写入驻资料'}}</text>
        <text class="form-subtitle">带 * 的项目为必填信息</text>
      </view>
      <button wx:if="{{editing}}" type="button" bindtap="cancelEdit">取消编辑</button>
    </view>

    <view class="form-tip">提交后由管理员审核，通过后即可在“周边推荐”中展示。</view>

    <view class="media-grid">
      <view class="media-field">
        <text class="form-label">店铺图标</text>
        <view class="merchant-logo" bindtap="chooseLogo">
          <image wx:if="{{logoFiles.length}}" src="{{logoFiles[0].tempFilePath}}" mode="aspectFill"/>
          <image wx:elif="{{editing.logoUrl}}" src="{{editing.logoUrl}}" mode="aspectFill"/>
          <view wx:else><text>＋</text><text>上传图标</text></view>
        </view>
        <button wx:if="{{logoFiles.length}}" class="media-remove" type="button" bindtap="removeLogo">移除</button>
      </view>
      <view class="media-field media-covers-field">
        <text class="form-label">门店图片（最多 4 张）</text>
        <view class="merchant-covers">
          <view class="cover-item" wx:for="{{coverFiles}}" wx:key="tempFilePath">
            <image src="{{item.tempFilePath}}" mode="aspectFill"/>
            <button type="button" data-index="{{index}}" bindtap="removeCover">×</button>
          </view>
          <button wx:if="{{coverFiles.length < 4}}" class="cover-add" type="button" bindtap="chooseCovers">＋</button>
        </view>
      </view>
    </view>

    <view class="form-field">
      <text class="form-label">店铺名称 <text class="required">*</text></text>
      <input name="shopName" value="{{editing.shopName}}" placeholder="如：校园奶茶铺" placeholder-class="form-placeholder"/>
    </view>

    <view class="form-field">
      <text class="form-label">经营分类 <text class="required">*</text></text>
      <picker range="{{categories}}" range-key="name" bindchange="selectCategory">
        <view class="picker-row"><text>{{category}}</text><text class="picker-arrow">⌄</text></view>
      </picker>
    </view>

    <view class="form-row">
      <view class="form-field">
        <text class="form-label">联系人 <text class="required">*</text></text>
        <input name="contactName" value="{{editing.contactName}}" placeholder="姓名" placeholder-class="form-placeholder"/>
      </view>
      <view class="form-field">
        <text class="form-label">联系电话 <text class="required">*</text></text>
        <input name="phone" value="{{editing.phone}}" type="number" placeholder="手机号" placeholder-class="form-placeholder"/>
      </view>
    </view>

    <view class="form-field">
      <text class="form-label">店铺地址 <text class="required">*</text></text>
      <input name="address" value="{{editing.address}}" placeholder="如：东区食堂旁" placeholder-class="form-placeholder"/>
    </view>

    <view class="form-field">
      <text class="form-label">优惠/促销信息</text>
      <input name="promo" value="{{editing.promo}}" placeholder="如：买一送一 / 满50减8" placeholder-class="form-placeholder"/>
    </view>

    <view class="form-field">
      <text class="form-label">店铺介绍 <text class="required">*</text></text>
      <textarea name="description" value="{{editing.description}}" placeholder="简要描述店铺特色、主营产品" placeholder-class="form-placeholder"/>
    </view>

    <button class="submit-button" form-type="submit" loading="{{submitting}}" disabled="{{submitting}}">{{editing ? '重新提交审核' : '提交入驻申请'}}</button>
  </form>

  <theme-experience show="{{themeSheetOpen}}" minute="{{themeMinute}}" phase="{{themePhase}}" clock="{{themeClock}}" label="{{themeLabel}}" isAuto="{{themeIsAuto}}" bindclose="closeThemeExperience" bindscrub="onThemeScrub" bindselect="onThemeSelect" bindauto="onThemeAuto"></theme-experience>
</view>
`,"/pages/merchant-apply/index.wxss":`.apply-page {
  min-height: 100vh;
  padding: 30rpx 30rpx calc(48rpx + env(safe-area-inset-bottom));
  color: var(--theme-text);
  background:
    radial-gradient(circle at 94% 0%, var(--theme-soft), transparent 360rpx),
    linear-gradient(180deg, var(--theme-bg), var(--theme-bg-mid) 38%, var(--theme-bg-lower) 72%, var(--theme-surface));
}

.apply-hero {
  position: relative;
  display: flex;
  min-height: 236rpx;
  padding: 38rpx 30rpx;
  align-items: center;
  overflow: hidden;
  border: 2rpx solid rgba(255,255,255,.2);
  border-radius: 42rpx;
  color: #fff;
  background: linear-gradient(135deg, #5f3fd5, #7c5ce7 52%, #bd5d9e 118%);
  box-shadow: 0 24rpx 54rpx rgba(66,41,149,.30);
}
.apply-hero::after {
  position: absolute;
  right: -70rpx;
  top: -90rpx;
  width: 280rpx;
  height: 280rpx;
  border-radius: 50%;
  background: rgba(255,255,255,.12);
  content: '';
}
.apply-hero-copy { position: relative; z-index: 2; display: flex; min-width: 0; flex: 1; flex-direction: column; }
.apply-hero-title { color: #fff; font-size: 38rpx; font-weight: 900; line-height: 1.28; }
.apply-hero-desc { max-width: 390rpx; margin-top: 12rpx; color: rgba(255,255,255,.9); font-size: 23rpx; font-weight: 650; line-height: 1.55; }
.apply-hero-meta { margin-top: 14rpx; color: rgba(255,255,255,.76); font-size: 19rpx; font-weight: 700; }
.apply-hero image { position: relative; z-index: 2; width: 176rpx; height: 176rpx; flex: none; filter: drop-shadow(0 18rpx 30rpx rgba(26,17,64,.26)); }

.apply-benefits { display: grid; gap: 16rpx; margin: 24rpx 0 30rpx; grid-template-columns: repeat(3, minmax(0,1fr)); }
.apply-benefits > view {
  display: flex;
  min-height: 178rpx;
  padding: 20rpx 10rpx 18rpx;
  align-items: center;
  flex-direction: column;
  border: 2rpx solid var(--theme-line);
  border-radius: 30rpx;
  color: #202338;
  background: #fff;
  box-shadow: 0 14rpx 34rpx rgba(33,28,76,.10);
}
.benefit-icon { display: grid; width: 58rpx; height: 58rpx; place-items: center; border-radius: 18rpx; color: #684ed1; background: #efeaff; font-size: 20rpx; font-weight: 900; line-height: 58rpx; text-align: center; }
.benefit-title { margin-top: 10rpx; color: #202338; font-size: 23rpx; font-weight: 900; }
.benefit-desc { margin-top: 5rpx; color: #646a7e; font-size: 18rpx; font-weight: 650; }

.section-title { display: block; margin: 30rpx 0 14rpx; color: var(--theme-text); font-size: 30rpx; font-weight: 900; }
.application-list button { display: flex; width: 100%; min-height: 122rpx; margin-top: 14rpx; padding: 22rpx; align-items: flex-start; flex-direction: column; border: 2rpx solid var(--theme-line); border-radius: 26rpx; color: var(--theme-text); background: var(--theme-surface); box-shadow: 0 12rpx 28rpx var(--theme-shadow); text-align: left; }
.application-list button > view { display: flex; width: 100%; justify-content: space-between; }
.application-list button > view text:first-child { font-size: 25rpx; font-weight: 900; }
.application-list button > view text:last-child { color: var(--theme-primary-strong); font-size: 20rpx; font-weight: 800; }
.application-list button > text { margin-top: 8rpx; color: var(--theme-muted); font-size: 19rpx; }

.apply-form {
  display: flex;
  margin-top: 28rpx;
  padding: 30rpx;
  gap: 28rpx;
  flex-direction: column;
  border: 2rpx solid var(--theme-line);
  border-radius: 40rpx;
  color: var(--theme-text);
  background: var(--theme-surface);
  box-shadow: 0 24rpx 56rpx var(--theme-shadow);
}
.form-title { display: flex; align-items: flex-start; justify-content: space-between; }
.form-title > view { display: flex; flex-direction: column; }
.form-title > view > text:first-child { color: var(--theme-text); font-size: 32rpx; font-weight: 900; }
.form-subtitle { margin-top: 8rpx; color: var(--theme-muted); font-size: 20rpx; font-weight: 600; }
.form-title button { width: auto; min-height: 58rpx; padding: 0 20rpx; border: 2rpx solid var(--theme-line); border-radius: 18rpx; color: var(--theme-primary-strong); background: var(--theme-soft); font-size: 20rpx; line-height: 58rpx; }
.form-tip { padding: 22rpx 24rpx; border: 2rpx solid #d9cff8; border-radius: 24rpx; color: #4b327e; background: #f1edff; font-size: 21rpx; font-weight: 700; line-height: 1.55; }

.media-grid { display: grid; gap: 20rpx; grid-template-columns: 190rpx minmax(0,1fr); }
.media-field { min-width: 0; }
.form-label { display: block; margin-bottom: 12rpx; color: var(--theme-text); font-size: 24rpx; font-weight: 850; }
.required { color: #e7465e; }
.merchant-logo { display: flex; width: 150rpx; height: 150rpx; overflow: hidden; align-items: center; justify-content: center; border: 3rpx dashed #8d75de; border-radius: 28rpx; background: #faf9ff; }
.merchant-logo image { width: 100%; height: 100%; }
.merchant-logo > view { display: flex; align-items: center; flex-direction: column; color: #5d4a98; font-size: 20rpx; font-weight: 700; }
.merchant-logo > view text:first-child { font-size: 42rpx; }
.media-remove { width: auto; margin: 8rpx 0 0; padding: 0 14rpx; color: #a1404e; background: transparent; font-size: 19rpx; line-height: 42rpx; }
.merchant-covers { display: flex; flex-wrap: wrap; gap: 14rpx; }
.cover-item,.cover-add { position: relative; width: 112rpx; height: 112rpx; margin: 0; border: 3rpx dashed #8d75de; border-radius: 22rpx; background: #faf9ff; }
.cover-item image { width: 100%; height: 100%; border-radius: 19rpx; }
.cover-item button { position: absolute; top: -10rpx; right: -10rpx; width: 38rpx; height: 38rpx; padding: 0; border: 2rpx solid #fff; border-radius: 50%; color: #fff; background: #c24d5f; font-size: 24rpx; line-height: 36rpx; }
.cover-add { color: #5d4a98; font-size: 42rpx; line-height: 108rpx; }

.form-field { display: flex; min-width: 0; flex-direction: column; }
.form-row { display: grid; gap: 20rpx; grid-template-columns: repeat(2, minmax(0,1fr)); }
.form-field input,
.form-field textarea,
.picker-row {
  width: 100%;
  min-height: 94rpx;
  padding: 24rpx;
  border: 2rpx solid #d8d9e8;
  border-radius: 24rpx;
  color: #171a2d;
  background: #fff;
  box-shadow: 0 8rpx 24rpx rgba(25,25,55,.06);
  font-size: 24rpx;
  font-weight: 600;
}
.form-field textarea { height: 210rpx; line-height: 1.6; }
.form-placeholder { color: #777d8e; }
.picker-row { display: flex; align-items: center; justify-content: space-between; }
.picker-arrow { color: #696f82; font-size: 28rpx; }
.submit-button { width: 100%; min-height: 94rpx; margin-top: 2rpx; border-radius: 26rpx; color: #fff; background: linear-gradient(135deg, #6947dc, #8a6bea); box-shadow: 0 18rpx 38rpx rgba(82,54,181,.34); font-size: 27rpx; font-weight: 900; line-height: 94rpx; }

.theme-night.apply-page {
  --theme-bg: #14172f;
  --theme-bg-mid: #1c2040;
  --theme-bg-lower: #202448;
  --theme-surface: #292e57;
  --theme-text: #f7f7ff;
  --theme-muted: #c3c6da;
  --theme-line: #4a5079;
  --theme-primary-strong: #8f7fe7;
  --theme-soft: #353a69;
}
.theme-night .apply-form { border-color: #4d527d; background: #24294f; box-shadow: 0 28rpx 64rpx rgba(5,7,24,.30); }
.theme-night .form-label,
.theme-night .form-title > view > text:first-child { color: #f8f7ff; }
.theme-night .form-title button { border-color: #686f9d; color: #f2efff; background: #353a69; }

@media (max-width: 350px) {
  .apply-page { padding-right: 22rpx; padding-left: 22rpx; }
  .apply-hero { padding-right: 22rpx; padding-left: 24rpx; }
  .apply-hero image { width: 142rpx; height: 142rpx; }
  .apply-benefits { gap: 10rpx; }
  .media-grid { grid-template-columns: 165rpx minmax(0,1fr); }
  .form-row { gap: 14rpx; }
}
`,"/pages/merchant-apply/index.json":`{"navigationBarTitleText":"商家入驻"}
`,"/pages/my-products/index.wxml":`<view class="{{themeClass}} my-products-page" style="{{themeStyle}}">
  <ui-navbar title="我的交易" showBack="{{true}}"></ui-navbar>

  <view class="trade-hero">
    <view>
      <text class="trade-title">校园二手交易</text>
      <text class="trade-desc">管理我的发布、购买和售出记录</text>
    </view>
    <button class="publish-btn" bindtap="goPublish">发布闲置</button>
  </view>

  <view class="trade-tabs">
    <view
      class="trade-tab {{activeTab === item.key ? 'active' : ''}}"
      wx:for="{{tabs}}"
      wx:key="key"
      data-key="{{item.key}}"
      bindtap="switchTab"
    >
      <text>{{item.name}}</text>
    </view>
  </view>

  <view class="loading-area" wx:if="{{loading}}">
    <view class="skeleton-card skeleton-breath" wx:for="{{[1,2,3]}}" wx:key="*this"></view>
  </view>

  <view class="empty-area" wx:if="{{!loading && activeTab === 'published' && products.length === 0}}">
    <empty-state title="暂无商品" desc="你还没有发布过二手商品" buttonText="去发布" bindaction="goPublish"></empty-state>
  </view>

  <view class="products-grid" wx:if="{{!loading && activeTab === 'published' && products.length > 0}}">
    <view
      class="product-card"
      wx:for="{{products}}"
      wx:key="id"
      bindtap="onProductTap"
      data-id="{{item.id || item.rawId}}"
    >
      <view class="product-image-wrap">
        <image class="product-image" src="{{item.cover}}" mode="aspectFill" lazy-load></image>
        <view class="product-condition"><text>{{item.conditionLabel}}</text></view>
      </view>
      <view class="product-info">
        <text class="product-title">{{item.title}}</text>
        <view class="product-price-row">
          <text class="product-price">¥{{item.price}}</text>
          <text class="product-original-price" wx:if="{{item.originalPrice}}">¥{{item.originalPrice}}</text>
        </view>
        <view class="product-stats">
          <text>{{item.status === 'ON_SALE' ? '在售' : item.statusLabel || '审核中'}}</text>
          <text>评论 {{item.commentCount || 0}}</text>
        </view>
      </view>
    </view>
  </view>

  <view class="empty-area" wx:if="{{!loading && activeTab !== 'published' && orders.length === 0}}">
    <empty-state title="暂无交易记录" desc="有交易意向后会显示在这里"></empty-state>
  </view>

  <view class="order-list" wx:if="{{!loading && activeTab !== 'published' && orders.length > 0}}">
    <view class="order-card" wx:for="{{orders}}" wx:key="id" data-id="{{item.productId}}" bindtap="onProductTap">
      <image class="order-cover" src="{{item.cover}}" mode="aspectFill" lazy-load></image>
      <view class="order-main">
        <view class="order-head">
          <text class="order-title">{{item.title}}</text>
          <text class="order-status">{{item.statusText}}</text>
        </view>
        <text class="order-sub">{{activeTab === 'bought' ? '卖家：' + item.sellerName : '买家：' + item.buyerName}}</text>
        <text class="order-price">¥{{item.price}}</text>
      </view>
    </view>
  </view>

  <view class="ui-safe-bottom"></view>

  <theme-experience show="{{themeSheetOpen}}" minute="{{themeMinute}}" phase="{{themePhase}}" clock="{{themeClock}}" label="{{themeLabel}}" isAuto="{{themeIsAuto}}" bindclose="closeThemeExperience" bindscrub="onThemeScrub" bindselect="onThemeSelect" bindauto="onThemeAuto"></theme-experience>
</view>
`,"/pages/my-products/index.wxss":`.my-products-page {
  min-height: 100vh;
  padding: 20rpx 28rpx;
  background:
    radial-gradient(circle at 88% 0%, rgba(90, 190, 255, 0.34), transparent 340rpx),
    linear-gradient(180deg, #eaf8ff 0%, #f8fbff 38%, #ffffff 100%);
}

.trade-hero {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 20rpx;
  padding: 28rpx;
  border-radius: 28rpx;
  background: linear-gradient(135deg, #dfffee, #f4fffb);
  box-shadow: 0 12rpx 34rpx rgba(32,191,114,.12);
}

.trade-title,
.trade-desc {
  display: block;
}

.trade-title {
  color: #07142f;
  font-size: 34rpx;
  font-weight: 1000;
}

.trade-desc {
  margin-top: 8rpx;
  color: #25835c;
  font-size: 24rpx;
  font-weight: 700;
}

.publish-btn {
  flex: none;
  height: 62rpx;
  padding: 0 26rpx;
  border-radius: 32rpx;
  color: #fff;
  background: linear-gradient(135deg, #34c5ff, #1f7cff);
  font-size: 24rpx;
  font-weight: 900;
}

.trade-tabs {
  display: flex;
  gap: 16rpx;
  margin-top: 20rpx;
  padding: 8rpx;
  border-radius: 34rpx;
  background: rgba(255,255,255,.72);
  box-shadow: 0 8rpx 24rpx rgba(51,116,189,.08);
}

.trade-tab {
  flex: 1;
  height: 56rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 28rpx;
  color: #60708c;
  font-size: 25rpx;
  font-weight: 900;
}

.trade-tab.active {
  color: #fff;
  background: linear-gradient(135deg, #34c5ff, #1f7cff);
}

.loading-area {
  padding: 34rpx 0;
}

.skeleton-card {
  height: 220rpx;
  margin-bottom: 20rpx;
  border-radius: 24rpx;
  background: rgba(255,255,255,.78);
}

.empty-area {
  padding: 90rpx 0;
}

.products-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18rpx;
  margin-top: 22rpx;
}

.product-card,
.order-card {
  overflow: hidden;
  border-radius: 22rpx;
  background: rgba(255,255,255,.96);
  box-shadow: 0 10rpx 30rpx rgba(51,116,189,.09);
}

.product-image-wrap {
  position: relative;
  height: 220rpx;
  background: #eef8ff;
}

.product-image {
  width: 100%;
  height: 100%;
}

.product-condition {
  position: absolute;
  right: 12rpx;
  top: 12rpx;
  padding: 5rpx 12rpx;
  border-radius: 10rpx;
  color: #18aa60;
  background: #ebfff1;
}

.product-condition text {
  color: #18aa60;
  font-size: 20rpx;
  font-weight: 900;
}

.product-info {
  padding: 16rpx;
}

.product-title {
  display: -webkit-box;
  height: 62rpx;
  overflow: hidden;
  color: #07142f;
  font-size: 24rpx;
  font-weight: 900;
  line-height: 1.3;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.product-price-row {
  display: flex;
  align-items: baseline;
  gap: 10rpx;
  margin-top: 10rpx;
}

.product-price {
  color: #ff202e;
  font-size: 32rpx;
  font-weight: 1000;
}

.product-original-price {
  color: #8a95a8;
  font-size: 21rpx;
  text-decoration: line-through;
}

.product-stats {
  display: flex;
  justify-content: space-between;
  margin-top: 8rpx;
  color: #60708c;
  font-size: 20rpx;
}

.order-list {
  display: flex;
  flex-direction: column;
  gap: 18rpx;
  margin-top: 22rpx;
}

.order-card {
  display: flex;
  gap: 18rpx;
  padding: 18rpx;
}

.order-cover {
  flex: none;
  width: 150rpx;
  height: 150rpx;
  border-radius: 18rpx;
  background: #eef8ff;
}

.order-main {
  flex: 1;
  min-width: 0;
}

.order-head {
  display: flex;
  gap: 12rpx;
  justify-content: space-between;
}

.order-title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  color: #07142f;
  font-size: 27rpx;
  font-weight: 900;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.order-status {
  flex: none;
  color: #1f7cff;
  font-size: 22rpx;
  font-weight: 900;
}

.order-sub {
  display: block;
  margin-top: 14rpx;
  color: #60708c;
  font-size: 23rpx;
}

.order-price {
  display: block;
  margin-top: 18rpx;
  color: #ff202e;
  font-size: 34rpx;
  font-weight: 1000;
}
`,"/pages/my-products/index.json":`{
  "usingComponents": {
    "ui-navbar": "/components/ui-navbar/index",
    "empty-state": "/components/empty-state/index"
  },
  "navigationBarTitleText": "我发布的二手",
  "navigationStyle": "custom"
}
`,"/pages/forgot-password/index.wxml":`<view class="{{themeClass}} auth-page" style="{{themeStyle}}"><ui-navbar title="找回密码" showBack="{{true}}"></ui-navbar><view class="auth-hero"><image class="auth-goose" src="assets/daylight/goose.png" mode="aspectFit"/><text class="auth-title">重新设置密码</text><text class="auth-subtitle">验证码通过后，所有旧登录凭证会立即失效</text></view><view class="auth-card"><view class="auth-field"><text class="auth-label">注册手机号</text><input type="number" maxlength="11" value="{{phone}}" data-field="phone" bindinput="onInput" placeholder="请输入注册手机号"/></view><view class="auth-field"><text class="auth-label">验证码</text><view class="auth-code-row"><input type="number" maxlength="6" value="{{code}}" data-field="code" bindinput="onInput" placeholder="6位验证码"/><button class="auth-code-btn" disabled="{{sending || countdown > 0}}" bindtap="requestCode">{{countdown ? countdown + 's' : '获取验证码'}}</button></view></view><view class="auth-field"><text class="auth-label">新密码</text><view class="auth-password"><input password="{{!showPassword}}" maxlength="20" value="{{password}}" data-field="password" bindinput="onInput" placeholder="8-20位密码"/><text bindtap="togglePassword">{{showPassword ? '隐藏' : '显示'}}</text></view></view><view class="auth-field"><text class="auth-label">确认新密码</text><input password="{{!showPassword}}" maxlength="20" value="{{confirmPassword}}" data-field="confirmPassword" bindinput="onInput" placeholder="再次输入新密码"/></view><button class="auth-primary" loading="{{submitting}}" disabled="{{submitting}}" bindtap="submit">确认重置</button></view>
  <theme-experience show="{{themeSheetOpen}}" minute="{{themeMinute}}" phase="{{themePhase}}" clock="{{themeClock}}" label="{{themeLabel}}" isAuto="{{themeIsAuto}}" bindclose="closeThemeExperience" bindscrub="onThemeScrub" bindselect="onThemeSelect" bindauto="onThemeAuto"></theme-experience>
</view>
`,"/pages/forgot-password/index.wxss":`/* 使用全局账号表单样式。 */
`,"/pages/forgot-password/index.json":`{
  "navigationStyle": "custom"
}
`,"/pages/my-favorites/index.wxml":`<view class="{{themeClass}} page my-favorites-page" style="{{themeStyle}}">
  <ui-navbar title="收藏夹" showBack="{{true}}"></ui-navbar>

  <!-- Loading State -->
  <view class="loading-area" wx:if="{{loading}}">
    <view class="skeleton-card skeleton-breath" wx:for="{{[1,2,3]}}" wx:key="*this"></view>
  </view>

  <!-- Empty State -->
  <view class="empty-area" wx:if="{{!loading && favorites.length === 0}}">
    <empty-state title="暂无收藏" desc="你还没有收藏过内容哦～" buttonText="去逛逛" bindaction="goHome"></empty-state>
  </view>

  <!-- Favorites List -->
  <view class="favorites-list" wx:if="{{!loading && favorites.length > 0}}">
    <view
      class="favorite-item glass-card"
      wx:for="{{favorites}}"
      wx:key="id"
      bindtap="onItemTap"
      data-id="{{item.rawId}}"
      data-type="{{item.sourceType}}"
    >
      <view class="favorite-image-wrap" wx:if="{{item.images.length > 0}}">
        <image
          class="favorite-image"
          src="{{item.images[0]}}"
          mode="aspectFill"
        ></image>
      </view>
      <view class="favorite-info">
        <view class="favorite-type" style="background: {{item.sourceType === 'wall' ? '#7B61FF' : '#FFB347'}};">
          <text>{{item.sourceType === 'wall' ? '帖子' : '商品'}}</text>
        </view>
        <text class="favorite-title">{{item.title}}</text>
        <text class="favorite-desc">{{item.description}}</text>
        <view class="favorite-meta">
          <text class="favorite-author">{{item.authorName}}</text>
          <text class="favorite-time">{{item.timeText}}</text>
        </view>
        <view class="favorite-stats">
          <text class="favorite-stat">❤ {{item.likeCount}}</text>
          <text class="favorite-stat"> {{item.commentCount}}</text>
          <text class="favorite-price" wx:if="{{item.price}}">¥{{item.price}}</text>
        </view>
      </view>
    </view>
  </view>

  <view class="ui-safe-bottom"></view>

  <theme-experience show="{{themeSheetOpen}}" minute="{{themeMinute}}" phase="{{themePhase}}" clock="{{themeClock}}" label="{{themeLabel}}" isAuto="{{themeIsAuto}}" bindclose="closeThemeExperience" bindscrub="onThemeScrub" bindselect="onThemeSelect" bindauto="onThemeAuto"></theme-experience>
</view>
`,"/pages/my-favorites/index.wxss":`.my-favorites-page {
  min-height: 100vh;
  background: #F7F7FF;
  padding: 20rpx 24rpx;
}

.loading-area {
  padding: 40rpx 0;
}

.skeleton-card {
  height: 200rpx;
  background: rgba(123, 97, 255, 0.08);
  border-radius: 16rpx;
  margin-bottom: 20rpx;
}

.skeleton-breath {
  animation: breath 1.5s ease-in-out infinite;
}

@keyframes breath {
  0%, 100% { opacity: 0.6; }
  50% { opacity: 1; }
}

.empty-area {
  padding: 100rpx 0;
}

.favorites-list {
  padding-bottom: 40rpx;
}

.favorite-item {
  display: flex;
  padding: 20rpx;
  margin-bottom: 20rpx;
  border-radius: 16rpx;
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(20px);
  border: 1rpx solid rgba(255, 255, 255, 0.5);
}

.favorite-image-wrap {
  width: 160rpx;
  height: 160rpx;
  border-radius: 12rpx;
  overflow: hidden;
  background: #F3F4F6;
  flex-shrink: 0;
  margin-right: 20rpx;
}

.favorite-image {
  width: 100%;
  height: 100%;
}

.favorite-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 160rpx;
}

.favorite-type {
  display: inline-block;
  padding: 4rpx 12rpx;
  border-radius: 12rpx;
  font-size: 20rpx;
  color: #fff;
  margin-bottom: 8rpx;
  width: fit-content;
}

.favorite-type text {
  color: #fff;
  font-size: 20rpx;
}

.favorite-title {
  font-size: 28rpx;
  font-weight: 500;
  color: #1F2937;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 1;
  overflow: hidden;
  margin-bottom: 8rpx;
}

.favorite-desc {
  font-size: 24rpx;
  color: #6B7280;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  margin-bottom: 8rpx;
}

.favorite-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8rpx;
}

.favorite-author {
  font-size: 22rpx;
  color: #9CA3AF;
}

.favorite-time {
  font-size: 22rpx;
  color: #9CA3AF;
}

.favorite-stats {
  display: flex;
  gap: 20rpx;
  align-items: center;
}

.favorite-stat {
  font-size: 20rpx;
  color: #9CA3AF;
}

.favorite-price {
  font-size: 28rpx;
  font-weight: 600;
  color: #7B61FF;
  margin-left: auto;
}
`,"/pages/my-favorites/index.json":`{
  "usingComponents": {
    "ui-navbar": "/components/ui-navbar/index",
    "empty-state": "/components/empty-state/index"
  },
  "navigationBarTitleText": "收藏夹",
  "navigationStyle": "custom"
}
`,"/pages/activities/index.wxml":`<view class="{{themeClass}} activities-page" style="{{themeStyle}}">
  <view class="activities-head fade-rise">
    <view class="activities-copy">
      <text class="activities-kicker">素拓活动</text>
      <text class="activities-title">校园活动</text>
      <text class="activities-subtitle">发现值得参与的校园时光，报名参与可获得素拓积分</text>
    </view>
    <button class="publish-entry tap-scale" bindtap="openPublish">发布活动</button>
  </view>

  <view class="state-card" wx:if="{{loading}}">
    <image src="assets/daylight/goose.png" mode="aspectFit" />
    <text>鹅同学正在寻找活动…</text>
  </view>
  <view class="state-card state-card--error" wx:elif="{{error}}" bindtap="loadData">
    <text>{{error}}</text>
    <text>点击重试</text>
  </view>
  <view class="state-card" wx:elif="{{!items.length}}">
    <image src="assets/daylight/goose.png" mode="aspectFit" />
    <text>暂时还没有已通过的活动</text>
    <text>你可以发布第一个校园活动</text>
  </view>

  <button class="activity-card tap-scale" wx:for="{{items}}" wx:key="id" data-id="{{item.id}}" bindtap="openDetail">
    <view class="activity-cover-wrap">
      <image src="{{item.coverUrl || 'assets/daylight/goose.png'}}" mode="aspectFill" />
      <text class="activity-point-badge" wx:if="{{item.points}}">+{{item.points}} 分</text>
    </view>
    <view class="activity-info">
      <view class="activity-title-row">
        <text class="activity-title">{{item.title}}</text>
      </view>
      <text class="activity-meta">{{item.location || '地点待定'}} · {{item.participantCount || 0}} 人报名</text>
      <text class="activity-desc">{{item.description}}</text>
      <view class="activity-tags">
        <text>{{item.categoryLabel || '校园活动'}}</text>
        <text>{{item.capacity ? '限 ' + item.capacity + ' 人' : '不限人数'}}</text>
      </view>
    </view>
  </button>

  <view class="modal" wx:if="{{showPublish}}">
    <view class="modal-mask" bindtap="closePublish"></view>
    <form class="publish-sheet" bindsubmit="submit">
      <view class="sheet-grabber"></view>
      <view class="sheet-head">
        <view class="sheet-title-block">
          <text class="sheet-kicker">统一审核发布</text>
          <text class="sheet-title">发布校园活动</text>
          <text class="sheet-desc">审核通过后展示到「素拓活动」页，学生报名参与可加分</text>
        </view>
        <button class="sheet-close tap-scale" bindtap="closePublish">关闭</button>
      </view>

      <view class="sheet-tip">
        <text class="sheet-tip-mark">i</text>
        <text>请填写真实时间、地点和流程，提交后进入统一审核队列。</text>
      </view>

      <view class="cover-picker tap-scale" bindtap="chooseCover">
        <image wx:if="{{coverFiles.length}}" src="{{coverFiles[0].tempFilePath}}" mode="aspectFill" />
        <view wx:else class="cover-empty">
          <text class="cover-plus">＋</text>
          <text class="cover-title">添加活动封面</text>
          <text class="cover-desc">建议使用横版校园照片或活动海报</text>
        </view>
      </view>
      <button wx:if="{{coverFiles.length}}" class="remove-cover" bindtap="removeCover">移除封面</button>

      <view class="field-group field-required">
        <text class="field-label">活动名称<text class="required-dot">*</text></text>
        <input class="sheet-input" name="title" placeholder="如：春日校园跑 · 一起撒野" placeholder-class="sheet-placeholder" maxlength="80" />
      </view>

      <view class="field-grid">
        <view class="field-group">
          <text class="field-label">活动类别</text>
          <picker range="{{categories}}" range-key="name" bindchange="selectCategory">
            <view class="picker-row">
              <text>{{selectedCategoryName}}</text>
              <text class="picker-arrow">⌄</text>
            </view>
          </picker>
        </view>
        <view class="field-group">
          <text class="field-label">素拓分</text>
          <input class="sheet-input" name="points" type="number" placeholder="默认 0" placeholder-class="sheet-placeholder" />
        </view>
      </view>

      <view class="field-group">
        <text class="field-label">人数上限</text>
        <input class="sheet-input" name="capacity" type="number" placeholder="不填则不限" placeholder-class="sheet-placeholder" />
      </view>

      <view class="field-grid">
        <view class="field-group field-required">
          <text class="field-label">活动日期<text class="required-dot">*</text></text>
          <picker mode="date" value="{{startDate}}" bindchange="onDate">
            <view class="picker-row">
              <text>{{startDate}}</text>
              <text class="picker-arrow">⌄</text>
            </view>
          </picker>
        </view>
        <view class="field-group field-required">
          <text class="field-label">开始时间<text class="required-dot">*</text></text>
          <picker mode="time" value="{{startTime}}" bindchange="onTime">
            <view class="picker-row">
              <text>{{startTime}}</text>
              <text class="picker-arrow">⌄</text>
            </view>
          </picker>
        </view>
      </view>

      <view class="field-group field-required">
        <text class="field-label">活动地点<text class="required-dot">*</text></text>
        <input class="sheet-input" name="location" placeholder="如：南区操场 / 学生活动中心" placeholder-class="sheet-placeholder" />
      </view>

      <view class="field-group field-required">
        <text class="field-label">活动描述<text class="required-dot">*</text></text>
        <textarea class="sheet-textarea" name="description" placeholder="写清楚活动亮点、参与方式和注意事项..." placeholder-class="sheet-placeholder" maxlength="2000" />
      </view>

      <view class="field-group">
        <text class="field-label">活动流程</text>
        <textarea class="sheet-textarea sheet-textarea--process" name="process" placeholder="如：线上报名 → 到场签到 → 参与活动 → 完成打卡加分" placeholder-class="sheet-placeholder" maxlength="2000" />
        <text class="field-hint">填写活动各环节流程，让参与者提前了解。</text>
      </view>

      <view class="sheet-action-bar">
        <button class="sheet-secondary tap-scale" bindtap="closePublish">稍后填写</button>
        <button class="submit-button sheet-submit tap-scale" form-type="submit" loading="{{submitting}}" disabled="{{submitting}}">
          {{submitting ? '提交中…' : '提交审核'}}
        </button>
      </view>
    </form>
  </view>

  <theme-experience show="{{themeSheetOpen}}" minute="{{themeMinute}}" phase="{{themePhase}}" clock="{{themeClock}}" label="{{themeLabel}}" isAuto="{{themeIsAuto}}" bindclose="closeThemeExperience" bindscrub="onThemeScrub" bindselect="onThemeSelect" bindauto="onThemeAuto"></theme-experience>
</view>
`,"/pages/activities/index.wxss":`.activities-page {
  min-height: 100vh;
  padding: 34rpx 28rpx calc(42rpx + env(safe-area-inset-bottom));
  color: var(--theme-text);
  background:
    radial-gradient(circle at 86% -4%, var(--theme-soft) 0, transparent 310rpx),
    linear-gradient(180deg, var(--theme-bg) 0%, var(--theme-bg-2) 48%, var(--theme-surface) 100%);
}

.activities-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 22rpx;
  min-height: 178rpx;
  padding: 30rpx 28rpx;
  border: 1rpx solid rgba(255, 255, 255, 0.72);
  border-radius: 38rpx;
  background:
    linear-gradient(135deg, rgba(255, 255, 255, 0.92), rgba(255, 255, 255, 0.70)),
    radial-gradient(circle at 94% 12%, var(--theme-soft), transparent 170rpx);
  box-shadow: 0 18rpx 48rpx var(--theme-shadow);
}

.activities-copy {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
}

.activities-kicker {
  align-self: flex-start;
  padding: 8rpx 16rpx;
  border: 1rpx solid var(--theme-line);
  border-radius: 999rpx;
  color: var(--theme-primary-strong);
  background: var(--theme-soft);
  font-size: 20rpx;
  font-weight: 900;
  line-height: 1;
}

.activities-title {
  margin-top: 18rpx;
  color: var(--theme-text);
  font-size: 42rpx;
  font-weight: 950;
  line-height: 1.15;
}

.activities-subtitle {
  margin-top: 10rpx;
  color: var(--theme-muted);
  font-size: 24rpx;
  font-weight: 650;
  line-height: 1.45;
}

.publish-entry {
  flex: none;
  min-width: 150rpx;
  height: 72rpx;
  padding: 0 26rpx;
  border-radius: 999rpx;
  color: #fff;
  background: linear-gradient(135deg, var(--theme-primary), var(--theme-primary-strong));
  box-shadow: 0 14rpx 30rpx var(--theme-shadow);
  font-size: 25rpx;
  font-weight: 900;
  line-height: 72rpx;
}

.activity-card {
  display: flex;
  width: 100%;
  min-height: 214rpx;
  margin-top: 24rpx;
  padding: 18rpx;
  border: 1rpx solid var(--theme-line);
  border-radius: 32rpx;
  background: var(--theme-surface);
  box-shadow: 0 16rpx 42rpx var(--theme-shadow);
  text-align: left;
}

.activity-cover-wrap {
  position: relative;
  flex: none;
  width: 174rpx;
  height: 174rpx;
  overflow: hidden;
  border-radius: 26rpx;
  background: var(--theme-soft);
}

.activity-cover-wrap image {
  width: 100%;
  height: 100%;
}

.activity-point-badge {
  position: absolute;
  right: 12rpx;
  bottom: 12rpx;
  padding: 6rpx 13rpx;
  border-radius: 999rpx;
  color: #fff;
  background: linear-gradient(135deg, var(--theme-accent), var(--theme-primary-strong));
  box-shadow: 0 8rpx 18rpx var(--theme-shadow);
  font-size: 19rpx;
  font-weight: 900;
  line-height: 1.1;
}

.activity-info {
  display: flex;
  min-width: 0;
  margin-left: 22rpx;
  flex: 1;
  flex-direction: column;
}

.activity-title-row {
  display: flex;
  align-items: flex-start;
  gap: 12rpx;
}

.activity-title {
  display: -webkit-box;
  overflow: hidden;
  color: var(--theme-text);
  font-size: 29rpx;
  font-weight: 950;
  line-height: 1.32;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.activity-meta,
.activity-desc {
  margin-top: 9rpx;
  color: var(--theme-muted);
  font-size: 22rpx;
  font-weight: 650;
  line-height: 1.42;
}

.activity-desc {
  display: -webkit-box;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.activity-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 10rpx;
  margin-top: auto;
  padding-top: 12rpx;
}

.activity-tags text {
  padding: 7rpx 14rpx;
  border: 1rpx solid var(--theme-line);
  border-radius: 999rpx;
  color: var(--theme-primary-strong);
  background: var(--theme-soft);
  font-size: 20rpx;
  font-weight: 850;
  line-height: 1.1;
}

.state-card {
  display: flex;
  min-height: 290rpx;
  margin-top: 28rpx;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 12rpx;
  border: 1rpx solid var(--theme-line);
  border-radius: 34rpx;
  color: var(--theme-muted);
  background: var(--theme-surface);
  box-shadow: 0 16rpx 42rpx var(--theme-shadow);
  font-size: 25rpx;
  font-weight: 750;
}

.state-card image {
  width: 142rpx;
  height: 142rpx;
}

.state-card text:first-of-type {
  color: var(--theme-text);
  font-size: 27rpx;
  font-weight: 900;
}

.state-card--error text:first-child {
  color: #d84a57;
}

.modal {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 50;
}

.modal-mask {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  background: rgba(25, 24, 42, 0.52);
  backdrop-filter: blur(10rpx);
}

.publish-sheet {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  max-height: 90vh;
  padding: 16rpx 28rpx calc(24rpx + env(safe-area-inset-bottom));
  overflow-y: auto;
  border: 1rpx solid rgba(255, 255, 255, 0.76);
  border-radius: 46rpx 46rpx 0 0;
  background:
    radial-gradient(circle at 94% 0%, var(--theme-soft), transparent 250rpx),
    var(--theme-surface);
  box-shadow: 0 -30rpx 80rpx rgba(28, 25, 56, 0.24);
}

.sheet-grabber {
  width: 76rpx;
  height: 8rpx;
  margin: 0 auto 24rpx;
  border-radius: 999rpx;
  background: var(--theme-line);
}

.sheet-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 22rpx;
}

.sheet-title-block {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
}

.sheet-kicker {
  align-self: flex-start;
  padding: 7rpx 14rpx;
  border-radius: 999rpx;
  color: var(--theme-primary-strong);
  background: var(--theme-soft);
  font-size: 20rpx;
  font-weight: 900;
  line-height: 1;
}

.sheet-title {
  margin-top: 16rpx;
  color: var(--theme-text);
  font-size: 38rpx;
  font-weight: 950;
  line-height: 1.18;
}

.sheet-desc {
  margin-top: 8rpx;
  color: var(--theme-muted);
  font-size: 23rpx;
  font-weight: 650;
  line-height: 1.45;
}

.sheet-close {
  flex: none;
  min-width: 88rpx;
  height: 58rpx;
  padding: 0 18rpx;
  border: 1rpx solid var(--theme-line);
  border-radius: 999rpx;
  color: var(--theme-primary-strong);
  background: var(--theme-surface);
  font-size: 22rpx;
  font-weight: 850;
  line-height: 58rpx;
}

.sheet-tip {
  display: flex;
  align-items: flex-start;
  gap: 14rpx;
  margin-top: 24rpx;
  padding: 18rpx 20rpx;
  border: 1rpx solid var(--theme-line);
  border-radius: 24rpx;
  color: var(--theme-primary-strong);
  background: var(--theme-soft);
  font-size: 23rpx;
  font-weight: 750;
  line-height: 1.55;
}

.sheet-tip-mark {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 34rpx;
  height: 34rpx;
  border-radius: 50%;
  color: #fff;
  background: var(--theme-primary-strong);
  font-size: 21rpx;
  font-weight: 900;
  line-height: 34rpx;
}

.cover-picker {
  display: flex;
  height: 238rpx;
  margin-top: 24rpx;
  overflow: hidden;
  align-items: center;
  justify-content: center;
  border: 2rpx dashed var(--theme-primary);
  border-radius: 30rpx;
  background: linear-gradient(135deg, var(--theme-soft), var(--theme-surface-soft));
}

.cover-picker image {
  width: 100%;
  height: 100%;
}

.cover-empty {
  display: flex;
  align-items: center;
  flex-direction: column;
  color: var(--theme-primary-strong);
  text-align: center;
}

.cover-plus {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 62rpx;
  height: 62rpx;
  border-radius: 20rpx;
  color: #fff;
  background: linear-gradient(135deg, var(--theme-primary), var(--theme-primary-strong));
  font-size: 44rpx;
  font-weight: 800;
  line-height: 62rpx;
}

.cover-title {
  margin-top: 14rpx;
  color: var(--theme-text);
  font-size: 25rpx;
  font-weight: 900;
}

.cover-desc {
  margin-top: 7rpx;
  color: var(--theme-muted);
  font-size: 21rpx;
  font-weight: 650;
}

.remove-cover {
  width: auto;
  margin: 12rpx 0 0 auto;
  padding: 0 18rpx;
  border-radius: 999rpx;
  color: #d84a57;
  background: rgba(216, 74, 87, 0.10);
  font-size: 21rpx;
  font-weight: 850;
  line-height: 48rpx;
}

.field-group {
  display: flex;
  margin-top: 24rpx;
  flex-direction: column;
  gap: 11rpx;
}

.field-grid {
  display: grid;
  gap: 18rpx;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
}

.field-label {
  color: var(--theme-text);
  font-size: 24rpx;
  font-weight: 900;
  line-height: 1.2;
}

.required-dot {
  margin-left: 4rpx;
  color: #ff4b6a;
}

.sheet-input,
.sheet-textarea,
.picker-row {
  width: 100%;
  border: 1rpx solid var(--theme-line);
  border-radius: 24rpx;
  color: var(--theme-text);
  background: var(--theme-surface-soft);
  box-shadow: 0 8rpx 20rpx rgba(30, 30, 46, 0.04);
  font-size: 26rpx;
  font-weight: 700;
}

.sheet-input,
.picker-row {
  display: flex;
  min-height: 88rpx;
  padding: 0 24rpx;
  align-items: center;
}

.picker-row {
  justify-content: space-between;
}

.picker-arrow {
  color: var(--theme-muted);
  font-size: 28rpx;
  line-height: 1;
}

.sheet-textarea {
  min-height: 176rpx;
  padding: 22rpx 24rpx;
  line-height: 1.62;
}

.sheet-textarea--process {
  min-height: 148rpx;
}

.sheet-placeholder {
  color: #7b8396;
  font-weight: 600;
}

.field-hint {
  color: var(--theme-muted);
  font-size: 21rpx;
  font-weight: 650;
  line-height: 1.45;
}

.sheet-action-bar {
  position: sticky;
  bottom: 0;
  z-index: 3;
  display: grid;
  gap: 18rpx;
  margin: 28rpx -4rpx 0;
  padding: 18rpx 4rpx 4rpx;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.06), var(--theme-surface) 32%);
  grid-template-columns: 180rpx minmax(0, 1fr);
}

.sheet-secondary,
.sheet-submit {
  min-height: 92rpx;
  border-radius: 26rpx;
  font-size: 27rpx;
  font-weight: 900;
  line-height: 92rpx;
}

.sheet-secondary {
  border: 1rpx solid var(--theme-line);
  color: var(--theme-primary-strong);
  background: var(--theme-surface-soft);
}

.sheet-submit {
  color: #fff;
  background: linear-gradient(135deg, var(--theme-primary), var(--theme-primary-strong));
  box-shadow: 0 16rpx 34rpx var(--theme-shadow);
}

.sheet-submit[disabled] {
  opacity: 0.68;
  box-shadow: none;
}

.theme-night.activities-page .activities-head,
.theme-night.activities-page .activity-card,
.theme-night.activities-page .state-card,
.theme-night.activities-page .publish-sheet {
  border-color: rgba(255, 255, 255, 0.10);
  background-color: var(--theme-surface);
}

.theme-night.activities-page .sheet-input,
.theme-night.activities-page .sheet-textarea,
.theme-night.activities-page .picker-row,
.theme-night.activities-page .sheet-close,
.theme-night.activities-page .sheet-secondary {
  border-color: rgba(255, 255, 255, 0.12);
  color: var(--theme-text);
  background: var(--theme-surface-soft);
}

.theme-night.activities-page .sheet-placeholder {
  color: #c9c5e4;
}

@media (max-width: 340px) {
  .activities-page {
    padding-right: 22rpx;
    padding-left: 22rpx;
  }

  .activities-head {
    align-items: flex-start;
    flex-direction: column;
  }

  .publish-entry {
    width: 100%;
  }

  .activity-cover-wrap {
    width: 150rpx;
    height: 150rpx;
  }

  .field-grid {
    grid-template-columns: 1fr;
  }
}
`,"/pages/activities/index.json":`{"navigationBarTitleText":"校园活动","enablePullDownRefresh":true}
`,"/pages/market/index.wxml":`<view class="{{themeClass}} page market-page {{pageReady ? 'page-enter' : ''}}" style="{{themeStyle}}">
  <view class="status-bar-spacer" style="height: {{statusBarHeight}}px;"></view>

  <view class="market-nav fade-rise">
    <text class="market-title">二手市场</text>
    <button class="theme-toggle" bindtap="openThemeExperience"><text class="theme-toggle-symbol">{{themeSymbol}}</text><view><text class="theme-live-label">{{themeLabel}}</text><text class="theme-live-clock">{{themeClock}}</text></view><text class="theme-toggle-chevron">⌄</text></button>
  </view>

  <view class="market-search-row fade-rise-soft">
    <view class="market-search">
      <text class="search-icon">⌕</text>
      <input
        class="search-input"
        value="{{keyword}}"
        placeholder="搜索商品、用户、关键词"
        confirm-type="search"
        bindinput="onKeywordInput"
        bindconfirm="searchProducts"
      />
      <text class="search-clear tap-scale" wx:if="{{keyword}}" bindtap="clearKeyword">清除</text>
    </view>
    <view class="my-deal-btn tap-scale" bindtap="goMyDeals">
      <text class="deal-icon">▣</text>
      <text>我的交易</text>
    </view>
  </view>

  <scroll-view class="category-tabs fade-rise-soft" scroll-x enhanced show-scrollbar="{{false}}">
    <view class="category-inner">
      <view
        class="category-tab {{activeCategory === item.key ? 'active' : ''}}"
        wx:for="{{categories}}"
        wx:key="key"
        data-item="{{item}}"
        bindtap="onCategorySelect"
      >
        <text>{{item.name}}</text>
      </view>
    </view>
  </scroll-view>

  <view class="sort-row fade-rise-soft">
    <view
      class="sort-pill {{activeFilter === item.key ? 'active' : ''}} tap-scale"
      wx:for="{{filters}}"
      wx:key="key"
      data-key="{{item.key}}"
      bindtap="switchFilter"
    >
      <text>{{item.name}}</text>
      <text class="sort-arrow" wx:if="{{item.key === 'price'}}">{{activeFilter === 'price' && priceSort === 'price_desc' ? '⌃' : '⌄'}}</text>
      <text class="sort-arrow" wx:else>⌄</text>
    </view>
    <view class="sort-pill filter-pill tap-scale" bindtap="openFilterPanel">
      <text>⌯ 筛选</text>
    </view>
  </view>

  <view class="merchant-ad fade-rise-soft tap-scale" bindtap="goToMerchants">
    <view class="merchant-ad-copy">
      <text class="merchant-ad-title">校园周边商家入驻</text>
      <text class="merchant-ad-desc">店铺推广 · 精准触达 · 快速成交</text>
      <view class="merchant-ad-btn">去看看 ▶</view>
    </view>
    <image class="merchant-ad-img" src="{{themeHero}}" mode="aspectFill" lazy-load />
  </view>

  <view class="product-grid" wx:if="{{!loading && !error && products.length > 0}}">
    <view class="product-column">
      <view wx:for="{{leftColumn}}" wx:key="id" class="stagger-item" data-id="{{item.id}}" catchtap="goToDetail">
        <product-card product="{{item}}" bindfavorite="onFavorite"></product-card>
      </view>
    </view>
    <view class="product-column">
      <view wx:for="{{rightColumn}}" wx:key="id" class="stagger-item" data-id="{{item.id}}" catchtap="goToDetail">
        <product-card product="{{item}}" bindfavorite="onFavorite"></product-card>
      </view>
    </view>
  </view>

  <view class="loading-area" wx:if="{{loading}}">
    <view class="product-grid">
      <view class="product-column">
        <view class="skeleton-card skeleton-breath" wx:for="{{[1,2,3]}}" wx:key="*this"></view>
      </view>
      <view class="product-column">
        <view class="skeleton-card skeleton-breath" wx:for="{{[1,2,3]}}" wx:key="*this"></view>
      </view>
    </view>
  </view>

  <view class="state-area" wx:if="{{!loading && error}}">
    <empty-state title="加载失败" desc="{{error}}" buttonText="重新加载" bindaction="refreshProducts"></empty-state>
  </view>

  <view class="state-area" wx:if="{{!loading && !error && products.length === 0}}">
    <empty-state title="暂无商品" desc="还没有同学发布闲置宝贝" buttonText="发布闲置" imageUrl="assets/daylight/goose.png" bindaction="goToPublish"></empty-state>
  </view>

  <view class="loading-more" wx:if="{{loadingMore}}"><text>加载中...</text></view>
  <view class="no-more" wx:if="{{!hasMore && products.length > 0}}"><text>— 已经到底啦 —</text></view>
  <view class="ui-safe-bottom"></view>

  <theme-experience show="{{themeSheetOpen}}" minute="{{themeMinute}}" phase="{{themePhase}}" clock="{{themeClock}}" label="{{themeLabel}}" isAuto="{{themeIsAuto}}" bindclose="closeThemeExperience" bindscrub="onThemeScrub" bindselect="onThemeSelect" bindauto="onThemeAuto"></theme-experience>
</view>



<view class="filter-mask" wx:if="{{showFilterPanel}}" bindtap="closeFilterPanel"></view>
<view class="filter-drawer" wx:if="{{showFilterPanel}}">
  <view class="drawer-handle"></view>
  <view class="drawer-head">
    <text class="drawer-title">筛选宝贝</text>
    <view class="drawer-close tap-scale" bindtap="closeFilterPanel"><text>关闭</text></view>
  </view>
  <view class="filter-section">
    <text class="filter-label">价格区间</text>
    <view class="price-filter-row">
      <input class="price-filter-input" type="digit" placeholder="最低价" value="{{minPrice}}" bindinput="onMinPriceInput" />
      <text class="price-separator">-</text>
      <input class="price-filter-input" type="digit" placeholder="最高价" value="{{maxPrice}}" bindinput="onMaxPriceInput" />
    </view>
  </view>
  <view class="filter-section">
    <text class="filter-label">商品成色</text>
    <view class="condition-filter-grid">
      <text
        class="condition-chip {{selectedCondition === item.key ? 'condition-active' : ''}}"
        wx:for="{{conditionOptions}}"
        wx:key="key"
        data-key="{{item.key}}"
        bindtap="selectCondition"
      >{{item.name}}</text>
    </view>
  </view>
  <view class="filter-section">
    <text class="filter-label">交易方式</text>
    <view class="condition-filter-grid">
      <text
        class="condition-chip {{selectedTradeMethod === item.key ? 'condition-active' : ''}}"
        wx:for="{{tradeMethodOptions}}"
        wx:key="key"
        data-key="{{item.key}}"
        bindtap="selectTradeMethod"
      >{{item.name}}</text>
    </view>
  </view>
  <view class="switch-row tap-scale" bindtap="toggleOnlyWithImages">
    <view>
      <text class="switch-title">只看有图商品</text>
      <text class="switch-desc">浏览更真实的闲置内容</text>
    </view>
    <view class="switch-track {{onlyWithImages ? 'switch-on' : ''}}"><view class="switch-thumb"></view></view>
  </view>
  <view class="drawer-actions">
    <button class="drawer-btn reset" bindtap="resetFilters">重置</button>
    <button class="drawer-btn primary" bindtap="applyFilters">确定筛选</button>
  </view>
</view>
`,"/pages/market/index.wxss":`.market-page {
  min-height: 100vh;
  padding: 0 30rpx;
  overflow: hidden;
  background:
    radial-gradient(circle at 0% 0%, rgba(110, 231, 183, .28), transparent 300rpx),
    radial-gradient(circle at 92% 0%, rgba(71, 178, 255, .42), transparent 340rpx),
    linear-gradient(180deg, #e3f6ff 0%, #f8fbff 36%, #f7f9ff 100%);
}
.market-nav { position: relative; display: flex; align-items: center; justify-content: center; padding-top: 18rpx; height: 84rpx; }
.market-title { color: #07142f; font-size: 42rpx; font-weight: 1000; }
.capsule-menu { position: absolute; right: 0; top: 14rpx; display: flex; align-items: center; gap: 16rpx; height: 58rpx; padding: 0 22rpx; border-radius: 30rpx; background: rgba(255,255,255,.68); box-shadow: 0 10rpx 30rpx rgba(31,124,255,.12); font-size: 26rpx; font-weight: 900; }
.capsule-menu view { width: 2rpx; height: 28rpx; background: rgba(7,20,47,.12); }
.market-search-row { display: flex; gap: 18rpx; align-items: center; margin-top: 20rpx; }
.market-search { flex: 1; height: 74rpx; display: flex; align-items: center; padding: 0 24rpx; border-radius: 40rpx; background: rgba(255,255,255,.94); box-shadow: 0 14rpx 36rpx rgba(51,116,189,.12); }
.search-icon { color: #667087; font-size: 40rpx; margin-right: 12rpx; }
.search-input { flex: 1; min-width: 0; height: 74rpx; color: #07142f; font-size: 27rpx; }
.search-clear { flex: none; color: #1f7cff; font-size: 22rpx; font-weight: 800; }
.my-deal-btn { flex: none; height: 74rpx; display: flex; align-items: center; gap: 10rpx; padding: 0 24rpx; border: 1rpx solid rgba(32,191,114,.25); border-radius: 40rpx; color: #07142f; background: rgba(255,255,255,.86); font-size: 26rpx; font-weight: 900; box-shadow: 0 12rpx 30rpx rgba(32,191,114,.08); }
.deal-icon { color: #20bf72; }
.category-tabs { margin-top: 22rpx; white-space: nowrap; }
.category-inner { display: inline-flex; align-items: center; justify-content: space-between; min-width: 100%; }
.category-tab { position: relative; height: 66rpx; min-width: 82rpx; padding: 0 10rpx; display: flex; align-items: center; justify-content: center; color: #07142f; font-size: 29rpx; font-weight: 900; }
.category-tab.active::after { content: ''; position: absolute; left: 22rpx; right: 22rpx; bottom: 0; height: 8rpx; border-radius: 8rpx; background: #21bfa0; }
.sort-row { display: flex; align-items: center; justify-content: space-between; gap: 34rpx; margin-top: 18rpx; }
.sort-pill { flex: none; min-width: 130rpx; height: 58rpx; padding: 0 22rpx; display: flex; align-items: center; justify-content: center; gap: 8rpx; border: 1rpx solid rgba(7,20,47,.08); border-radius: 30rpx; background: rgba(255,255,255,.82); color: #07142f; font-size: 25rpx; box-shadow: 0 8rpx 24rpx rgba(51,116,189,.06); }
.sort-pill.active { color: #1f7cff; box-shadow: 0 10rpx 24rpx rgba(31,124,255,.1); }
.filter-pill { margin-left: auto; }
.sort-arrow { color: #8a95a8; font-size: 20rpx; }
.merchant-ad { position: relative; display: flex; align-items: center; justify-content: space-between; height: 148rpx; margin-top: 22rpx; padding: 0 28rpx; border-radius: 26rpx; overflow: hidden; background: linear-gradient(135deg, #ddffef, #f6fffb); box-shadow: 0 12rpx 34rpx rgba(32,191,114,.12); }
.merchant-ad-copy { z-index: 2; display: flex; flex-direction: column; }
.merchant-ad-title { color: #0b8e4b; font-size: 34rpx; font-weight: 1000; }
.merchant-ad-desc { margin-top: 6rpx; color: #25835c; font-size: 22rpx; font-weight: 700; }
.merchant-ad-btn { width: 130rpx; height: 42rpx; margin-top: 12rpx; display: flex; align-items: center; justify-content: center; border-radius: 22rpx; color: #fff; background: linear-gradient(135deg, #21c36d, #0f9851); font-size: 21rpx; font-weight: 900; }
.merchant-ad-img { position: absolute; right: 0; top: 0; width: 48%; height: 100%; opacity: .7; }
.product-grid { display: flex; gap: 18rpx; margin-top: 22rpx; padding-bottom: 18rpx; }
.product-column { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 18rpx; }
.loading-area { margin-top: 22rpx; }
.skeleton-card { height: 330rpx; margin-bottom: 18rpx; border-radius: 26rpx; background: rgba(255,255,255,.86); }
.state-area { margin-top: 60rpx; }
.loading-more, .no-more { padding: 30rpx 0; text-align: center; color: #8b96aa; font-size: 24rpx; }
.filter-mask { position: fixed; inset: 0; z-index: 70; background: rgba(7,20,47,.24); }
.filter-drawer { position: fixed; left: 0; right: 0; bottom: 0; z-index: 80; padding: 18rpx 28rpx calc(36rpx + env(safe-area-inset-bottom)); border-radius: 42rpx 42rpx 0 0; background: #fff; box-shadow: 0 -20rpx 60rpx rgba(51,116,189,.18); animation: drawerIn .26s cubic-bezier(.25,1,.5,1) both; }
@keyframes drawerIn { from { transform: translate3d(0,100%,0); } to { transform: translate3d(0,0,0); } }
.drawer-handle { width: 72rpx; height: 8rpx; margin: 0 auto 24rpx; border-radius: 8rpx; background: #dbe7f2; }
.drawer-head { display: flex; align-items: center; justify-content: space-between; }
.drawer-title { color: #07142f; font-size: 34rpx; font-weight: 1000; }
.drawer-close { color: #1f7cff; font-size: 25rpx; font-weight: 800; }
.filter-section { margin-top: 28rpx; }
.filter-label { color: #07142f; font-size: 28rpx; font-weight: 900; }
.price-filter-row { display: flex; align-items: center; gap: 14rpx; margin-top: 16rpx; }
.price-filter-input { flex: 1; height: 76rpx; padding: 0 24rpx; border-radius: 22rpx; background: #f5f8fc; color: #07142f; font-size: 26rpx; }
.price-separator { color: #9aa5b8; }
.condition-filter-grid { display: flex; flex-wrap: wrap; gap: 14rpx; margin-top: 16rpx; }
.condition-chip { padding: 16rpx 24rpx; border-radius: 26rpx; background: #f5f8fc; color: #667087; font-size: 24rpx; }
.condition-chip.condition-active { color: #1f7cff; background: #e9f3ff; box-shadow: inset 0 0 0 2rpx rgba(31,124,255,.3); }
.switch-row { display: flex; align-items: center; justify-content: space-between; margin-top: 28rpx; padding: 22rpx 0; }
.switch-title { display: block; color: #07142f; font-size: 27rpx; font-weight: 900; }
.switch-desc { display: block; margin-top: 6rpx; color: #8b96aa; font-size: 23rpx; }
.switch-track { width: 88rpx; height: 50rpx; padding: 4rpx; border-radius: 26rpx; background: #dce3ec; transition: background .2s ease; }
.switch-track.switch-on { background: #1f7cff; }
.switch-thumb { width: 42rpx; height: 42rpx; border-radius: 50%; background: #fff; box-shadow: 0 4rpx 12rpx rgba(0,0,0,.12); transition: transform .2s ease; }
.switch-track.switch-on .switch-thumb { transform: translate3d(38rpx,0,0); }
.drawer-actions { display: flex; gap: 18rpx; margin-top: 26rpx; }
.drawer-btn { flex: 1; height: 82rpx; border-radius: 42rpx; font-size: 28rpx; font-weight: 900; }
.drawer-btn.reset { color: #1f7cff; background: #e9f3ff; }
.drawer-btn.primary { color: #fff; background: linear-gradient(135deg, #34c5ff, #1f7cff); box-shadow: 0 14rpx 36rpx rgba(31,124,255,.22); }

/* 高对比视觉层：页面背景、筛选控件、Banner 与商品卡分成清晰三级。 */
.market-page {
  background:
    radial-gradient(circle at 92% 0%, var(--theme-soft), transparent 360rpx),
    linear-gradient(180deg, var(--theme-bg), var(--theme-bg-mid) 36%, var(--theme-bg-lower) 72%, var(--theme-surface));
}
.market-nav { justify-content: space-between; height: 94rpx; }
.market-title { color: var(--theme-text); font-size: 44rpx; font-weight: 900; letter-spacing: -1rpx; }
.market-search,
.my-deal-btn {
  height: 84rpx;
  border: 2rpx solid var(--theme-line);
  border-radius: 28rpx;
  color: var(--theme-text);
  background: var(--theme-surface);
  box-shadow: 0 12rpx 30rpx var(--theme-shadow);
}
.search-input { height: 84rpx; color: var(--theme-text); font-size: 28rpx; font-weight: 600; }
.my-deal-btn { padding: 0 20rpx; font-size: 24rpx; }
.category-tabs {
  padding: 8rpx;
  border: 2rpx solid var(--theme-line);
  border-radius: 28rpx;
  background: var(--theme-surface);
}
.category-tab { height: 64rpx; border-radius: 20rpx; color: var(--theme-muted); font-size: 27rpx; font-weight: 750; }
.category-tab.active { color: #fff; background: var(--theme-primary-strong); box-shadow: 0 8rpx 20rpx var(--theme-shadow); }
.category-tab.active::after { display: none; }
.sort-row { gap: 14rpx; }
.sort-pill {
  flex: 1;
  min-width: 0;
  height: 68rpx;
  padding: 0 12rpx;
  border: 2rpx solid var(--theme-line);
  border-radius: 22rpx;
  color: var(--theme-text);
  background: var(--theme-surface);
  box-shadow: 0 8rpx 20rpx var(--theme-shadow);
  font-size: 23rpx;
  font-weight: 800;
}
.sort-pill.active { color: #fff; border-color: var(--theme-primary-strong); background: var(--theme-primary-strong); }
.merchant-ad {
  height: 184rpx;
  border: 2rpx solid #9de7ca;
  border-radius: 34rpx;
  background: linear-gradient(135deg, #e5fbf1, #c9f3df);
  box-shadow: 0 18rpx 42rpx rgba(14,116,82,.16);
}
.merchant-ad-title { color: #0b5f43; font-size: 32rpx; font-weight: 900; }
.merchant-ad-desc { color: #286c55; font-size: 23rpx; font-weight: 700; }
.merchant-ad-btn { color: #fff; background: #087a52; box-shadow: 0 10rpx 24rpx rgba(8,122,82,.22); }
.product-grid { gap: 22rpx; margin-top: 26rpx; }
.product-column { gap: 22rpx; }

.theme-night.market-page {
  --theme-bg: #14172f;
  --theme-bg-mid: #1c2040;
  --theme-bg-lower: #202448;
  --theme-surface: #292e57;
  --theme-surface-soft: #252a50;
  --theme-text: #f7f7ff;
  --theme-muted: #c3c6da;
  --theme-line: #4a5079;
  --theme-primary-strong: #7f6de0;
}
.theme-night .market-search,
.theme-night .my-deal-btn,
.theme-night .category-tabs,
.theme-night .sort-pill {
  border-color: #4d527d;
  color: #f7f7ff;
  background: #292e57;
  box-shadow: 0 14rpx 34rpx rgba(5,7,24,.25);
}
.theme-night .category-tab { color: #c8cbe0; }
.theme-night .category-tab.active,
.theme-night .sort-pill.active { color: #fff; background: #7664d6; }
`,"/pages/market/index.json":`{
  "navigationBarTitleText": "二手市场",
  "navigationStyle": "custom",
  "enablePullDownRefresh": true,
  "backgroundColor": "#F7F7FF",
  "backgroundColorTop": "#F7F7FF",
  "backgroundColorBottom": "#F7F7FF"
}
`,"/pages/my-likes-received/index.wxml":`<view class="{{themeClass}} page my-likes-received-page" style="{{themeStyle}}">
  <ui-navbar title="收到的赞" showBack="{{true}}"></ui-navbar>

  <!-- Empty State -->
  <view class="empty-area" wx:if="{{!loading && likesReceived.length === 0}}">
    <empty-state title="暂无获赞" desc="你发布的内容还没有收到赞哦～" buttonText="去发布" bindaction="goPublish"></empty-state>
  </view>

  <!-- Likes Received List -->
  <view class="likes-list" wx:if="{{!loading && likesReceived.length > 0}}">
    <view
      class="like-item glass-card"
      wx:for="{{likesReceived}}"
      wx:key="id"
      bindtap="onItemTap"
      data-id="{{item.rawId}}"
      data-type="{{item.sourceType}}"
    >
      <view class="like-image-wrap" wx:if="{{item.images.length > 0}}">
        <image
          class="like-image"
          src="{{item.images[0]}}"
          mode="aspectFill"
        ></image>
      </view>
      <view class="like-info">
        <view class="like-type" style="background: {{item.sourceType === 'wall' ? '#7B61FF' : '#FFB347'}};">
          <text>{{item.sourceType === 'wall' ? '帖子' : '商品'}}</text>
        </view>
        <text class="like-title">{{item.title}}</text>
        <text class="like-desc">{{item.description}}</text>
        <view class="like-stats">
          <text class="like-stat">❤ {{item.likeCount}}</text>
          <text class="like-stat"> {{item.commentCount}}</text>
          <text class="like-price" wx:if="{{item.price}}">¥{{item.price}}</text>
        </view>
      </view>
    </view>
  </view>

  <view class="ui-safe-bottom"></view>

  <theme-experience show="{{themeSheetOpen}}" minute="{{themeMinute}}" phase="{{themePhase}}" clock="{{themeClock}}" label="{{themeLabel}}" isAuto="{{themeIsAuto}}" bindclose="closeThemeExperience" bindscrub="onThemeScrub" bindselect="onThemeSelect" bindauto="onThemeAuto"></theme-experience>
</view>
`,"/pages/my-likes-received/index.wxss":`.my-likes-received-page {
  min-height: 100vh;
  background: #F7F7FF;
  padding: 20rpx 24rpx;
}

.empty-area {
  padding: 100rpx 0;
}

.likes-list {
  padding-bottom: 40rpx;
}

.like-item {
  display: flex;
  padding: 20rpx;
  margin-bottom: 20rpx;
  border-radius: 16rpx;
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(20px);
  border: 1rpx solid rgba(255, 255, 255, 0.5);
}

.like-image-wrap {
  width: 160rpx;
  height: 160rpx;
  border-radius: 12rpx;
  overflow: hidden;
  background: #F3F4F6;
  flex-shrink: 0;
  margin-right: 20rpx;
}

.like-image {
  width: 100%;
  height: 100%;
}

.like-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 160rpx;
}

.like-type {
  display: inline-block;
  padding: 4rpx 12rpx;
  border-radius: 12rpx;
  font-size: 20rpx;
  color: #fff;
  margin-bottom: 8rpx;
  width: fit-content;
}

.like-type text {
  color: #fff;
  font-size: 20rpx;
}

.like-title {
  font-size: 28rpx;
  font-weight: 500;
  color: #1F2937;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 1;
  overflow: hidden;
  margin-bottom: 8rpx;
}

.like-desc {
  font-size: 24rpx;
  color: #6B7280;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  margin-bottom: 8rpx;
}

.like-stats {
  display: flex;
  gap: 20rpx;
  align-items: center;
}

.like-stat {
  font-size: 20rpx;
  color: #9CA3AF;
}

.like-price {
  font-size: 28rpx;
  font-weight: 600;
  color: #7B61FF;
  margin-left: auto;
}
`,"/pages/my-likes-received/index.json":`{
  "usingComponents": {
    "ui-navbar": "/components/ui-navbar/index",
    "empty-state": "/components/empty-state/index"
  },
  "navigationBarTitleText": "收到的赞",
  "navigationStyle": "custom"
}
`,"/pages/my-history/index.wxml":`<view class="{{themeClass}} page my-history-page" style="{{themeStyle}}">
  <ui-navbar title="浏览记录" showBack="{{true}}"></ui-navbar>

  <!-- Loading State -->
  <view class="loading-area" wx:if="{{loading}}">
    <view class="skeleton-card skeleton-breath" wx:for="{{[1,2,3]}}" wx:key="*this"></view>
  </view>

  <!-- Empty State -->
  <view class="empty-area" wx:if="{{!loading && history.length === 0}}">
    <empty-state title="暂无浏览记录" desc="你还没有浏览过内容哦～" buttonText="去逛逛" bindaction="goHome"></empty-state>
  </view>

  <!-- History List -->
  <view class="history-list" wx:if="{{!loading && history.length > 0}}">
    <view
      class="history-item glass-card"
      wx:for="{{history}}"
      wx:key="id"
      bindtap="onItemTap"
      data-id="{{item.rawId}}"
      data-type="{{item.sourceType}}"
    >
      <view class="history-image-wrap" wx:if="{{item.images.length > 0}}">
        <image
          class="history-image"
          src="{{item.images[0]}}"
          mode="aspectFill"
        ></image>
      </view>
      <view class="history-info">
        <view class="history-type" style="background: {{item.sourceType === 'wall' ? '#7B61FF' : '#FFB347'}};">
          <text>{{item.sourceType === 'wall' ? '帖子' : '商品'}}</text>
        </view>
        <text class="history-title">{{item.title}}</text>
        <text class="history-desc">{{item.description}}</text>
        <view class="history-meta">
          <text class="history-author">{{item.authorName}}</text>
          <text class="history-time">{{item.timeText}}</text>
        </view>
        <view class="history-stats">
          <text class="history-stat">❤ {{item.likeCount}}</text>
          <text class="history-stat"> {{item.commentCount}}</text>
          <text class="history-price" wx:if="{{item.price}}">¥{{item.price}}</text>
        </view>
      </view>
    </view>
  </view>

  <view class="ui-safe-bottom"></view>

  <theme-experience show="{{themeSheetOpen}}" minute="{{themeMinute}}" phase="{{themePhase}}" clock="{{themeClock}}" label="{{themeLabel}}" isAuto="{{themeIsAuto}}" bindclose="closeThemeExperience" bindscrub="onThemeScrub" bindselect="onThemeSelect" bindauto="onThemeAuto"></theme-experience>
</view>
`,"/pages/my-history/index.wxss":`.my-history-page {
  min-height: 100vh;
  background: #F7F7FF;
  padding: 20rpx 24rpx;
}

.loading-area {
  padding: 40rpx 0;
}

.skeleton-card {
  height: 200rpx;
  background: rgba(123, 97, 255, 0.08);
  border-radius: 16rpx;
  margin-bottom: 20rpx;
}

.skeleton-breath {
  animation: breath 1.5s ease-in-out infinite;
}

@keyframes breath {
  0%, 100% { opacity: 0.6; }
  50% { opacity: 1; }
}

.empty-area {
  padding: 100rpx 0;
}

.history-list {
  padding-bottom: 40rpx;
}

.history-item {
  display: flex;
  padding: 20rpx;
  margin-bottom: 20rpx;
  border-radius: 16rpx;
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(20px);
  border: 1rpx solid rgba(255, 255, 255, 0.5);
}

.history-image-wrap {
  width: 160rpx;
  height: 160rpx;
  border-radius: 12rpx;
  overflow: hidden;
  background: #F3F4F6;
  flex-shrink: 0;
  margin-right: 20rpx;
}

.history-image {
  width: 100%;
  height: 100%;
}

.history-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 160rpx;
}

.history-type {
  display: inline-block;
  padding: 4rpx 12rpx;
  border-radius: 12rpx;
  font-size: 20rpx;
  color: #fff;
  margin-bottom: 8rpx;
  width: fit-content;
}

.history-type text {
  color: #fff;
  font-size: 20rpx;
}

.history-title {
  font-size: 28rpx;
  font-weight: 500;
  color: #1F2937;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 1;
  overflow: hidden;
  margin-bottom: 8rpx;
}

.history-desc {
  font-size: 24rpx;
  color: #6B7280;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  margin-bottom: 8rpx;
}

.history-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8rpx;
}

.history-author {
  font-size: 22rpx;
  color: #9CA3AF;
}

.history-time {
  font-size: 22rpx;
  color: #9CA3AF;
}

.history-stats {
  display: flex;
  gap: 20rpx;
  align-items: center;
}

.history-stat {
  font-size: 20rpx;
  color: #9CA3AF;
}

.history-price {
  font-size: 28rpx;
  font-weight: 600;
  color: #7B61FF;
  margin-left: auto;
}
`,"/pages/my-history/index.json":`{
  "usingComponents": {
    "ui-navbar": "/components/ui-navbar/index",
    "empty-state": "/components/empty-state/index"
  },
  "navigationBarTitleText": "浏览记录",
  "navigationStyle": "custom"
}
`,"/pages/change-password/index.wxml":`<view class="{{themeClass}} auth-page" style="{{themeStyle}}"><ui-navbar title="修改密码" showBack="{{true}}"></ui-navbar><view class="auth-hero"><text class="auth-title">更新登录密码</text><text class="auth-subtitle">修改成功后，所有设备需要重新登录</text></view><view class="auth-card"><view class="auth-field"><text class="auth-label">原密码</text><input password="{{!showPassword}}" value="{{oldPassword}}" data-field="oldPassword" bindinput="onInput" placeholder="请输入原密码"/></view><view class="auth-field"><text class="auth-label">新密码</text><view class="auth-password"><input password="{{!showPassword}}" maxlength="20" value="{{password}}" data-field="password" bindinput="onInput" placeholder="8-20位密码"/><text bindtap="togglePassword">{{showPassword ? '隐藏' : '显示'}}</text></view></view><view class="auth-field"><text class="auth-label">确认新密码</text><input password="{{!showPassword}}" maxlength="20" value="{{confirmPassword}}" data-field="confirmPassword" bindinput="onInput" placeholder="再次输入新密码"/></view><button class="auth-primary" loading="{{submitting}}" disabled="{{submitting}}" bindtap="submit">保存新密码</button></view>
  <theme-experience show="{{themeSheetOpen}}" minute="{{themeMinute}}" phase="{{themePhase}}" clock="{{themeClock}}" label="{{themeLabel}}" isAuto="{{themeIsAuto}}" bindclose="closeThemeExperience" bindscrub="onThemeScrub" bindselect="onThemeSelect" bindauto="onThemeAuto"></theme-experience>
</view>
`,"/pages/change-password/index.wxss":`/* 使用全局账号表单样式。 */
`,"/pages/change-password/index.json":`{
  "navigationStyle": "custom"
}
`,"/pages/login/index.wxml":`<view class="{{themeClass}} auth-page" style="{{themeStyle}}">
  <ui-navbar title="{{mode === 'certification' ? '校园认证' : '账号登录'}}" showBack="{{true}}"></ui-navbar>
  <view class="auth-hero">
    <image class="auth-goose" src="assets/daylight/goose.png" mode="aspectFit" />
    <text class="auth-title">{{mode === 'certification' ? '完成校园身份认证' : '欢迎回来，鹅同学'}}</text>
    <text class="auth-subtitle">{{mode === 'certification' ? '认证后发布和交易更可信' : '登录后即可发布、点赞、收藏和管理内容'}}</text>
  </view>

  <view class="auth-card" wx:if="{{mode !== 'certification'}}">
    <view class="auth-field"><text class="auth-label">手机号</text><input type="number" maxlength="11" value="{{phone}}" data-field="phone" bindinput="onInput" placeholder="请输入注册手机号" /></view>
    <view class="auth-field"><text class="auth-label">密码</text><view class="auth-password"><input password="{{!showPassword}}" maxlength="20" value="{{password}}" data-field="password" bindinput="onInput" placeholder="请输入密码" /><text bindtap="togglePassword">{{showPassword ? '隐藏' : '显示'}}</text></view></view>
    <button class="auth-primary" loading="{{loading}}" disabled="{{loading}}" bindtap="submitPhoneLogin">手机号登录</button>
    <view class="auth-between"><text bindtap="goRegister">注册账号</text><text bindtap="goForgot">忘记密码</text></view>
    <view class="auth-divider"><text>或</text></view>
    <button class="auth-secondary" loading="{{loading}}" disabled="{{loading}}" bindtap="handleWechatLogin">微信一键登录</button>
    <view class="auth-check-row">
      <view class="auth-check {{acceptedUserAgreement ? 'checked' : ''}}" data-field="acceptedUserAgreement" bindtap="toggleCheck">{{acceptedUserAgreement ? '✓' : ''}}</view>
      <view>我已阅读并同意 <text bindtap="goAgreement">《用户协议》</text></view>
    </view>
    <view class="auth-check-row auth-check-row-compact">
      <view class="auth-check {{acceptedPrivacyPolicy ? 'checked' : ''}}" data-field="acceptedPrivacyPolicy" bindtap="toggleCheck">{{acceptedPrivacyPolicy ? '✓' : ''}}</view>
      <view>我已阅读并同意 <text bindtap="goPrivacy">《隐私政策》</text></view>
    </view>
  </view>

  <view class="auth-card" wx:else>
    <view class="auth-field"><text class="auth-label">真实姓名</text><input value="{{certForm.realName}}" data-field="realName" bindinput="onCertInput" placeholder="请输入真实姓名" /></view>
    <view class="auth-field"><text class="auth-label">学号</text><input value="{{certForm.credential}}" data-field="credential" bindinput="onCertInput" placeholder="请输入学号" /></view>
    <view class="auth-field"><text class="auth-label">学校</text><input value="{{certForm.school}}" data-field="school" bindinput="onCertInput" placeholder="请输入学校全称" /></view>
    <view class="auth-field"><text class="auth-label">学院</text><input value="{{certForm.college}}" data-field="college" bindinput="onCertInput" placeholder="请输入学院（选填）" /></view>
    <view class="auth-field"><text class="auth-label">专业</text><input value="{{certForm.major}}" data-field="major" bindinput="onCertInput" placeholder="请输入专业（选填）" /></view>
    <view class="auth-field"><text class="auth-label">年级</text><input value="{{certForm.grade}}" data-field="grade" bindinput="onCertInput" placeholder="请输入年级（选填）" /></view>
    <button class="auth-secondary" loading="{{certUploading}}" disabled="{{certUploading}}" bindtap="chooseCertificationEvidence">{{certForm.assetIds.length ? '证明材料已上传，点击更换' : '上传学生证或校园证明'}}</button>
    <button class="auth-primary" loading="{{certSubmitting}}" disabled="{{certSubmitting}}" bindtap="submitCertification">提交认证</button>
    <text class="auth-subtitle">提交后由平台后台人工审核，审核通过前可浏览公开内容但不能互动。</text>
  </view>
  <view class="auth-skip" bindtap="goBack">暂不登录，先浏览公开内容</view>
  <view class="ui-safe-bottom"></view>

  <theme-experience show="{{themeSheetOpen}}" minute="{{themeMinute}}" phase="{{themePhase}}" clock="{{themeClock}}" label="{{themeLabel}}" isAuto="{{themeIsAuto}}" bindclose="closeThemeExperience" bindscrub="onThemeScrub" bindselect="onThemeSelect" bindauto="onThemeAuto"></theme-experience>
</view>
`,"/pages/login/index.wxss":`.auth-check-row-compact { margin-top: 12rpx; }
`,"/pages/login/index.json":`{
  "navigationStyle": "custom",
  "navigationBarTitleText": "登录",
  "usingComponents": {
    "ui-navbar": "/components/ui-navbar/index"
  }
}
`,"/pages/user-agreement/index.wxml":`<view class="{{themeClass}} auth-page" style="{{themeStyle}}"><ui-navbar title="用户协议" showBack="{{true}}"></ui-navbar><view class="legal-card">
<text class="auth-title">校园综合服务平台用户协议</text>
<text>版本：{{legal.agreementVersion}}　运营主体：{{legal.operatorName || '正式发布前配置运营公司全称'}}</text>
<text>本平台为单校校园信息交流、活动报名和闲置物品线下撮合服务。公开内容允许游客浏览，发布、评论、私信、报名和交易等互动功能仅向后台人工校园认证通过的用户开放。</text>
<text>用户不得发布违法违规、侵权、诈骗、低俗、骚扰、虚假交易或泄露他人个人信息的内容。平台采用先审后展示，并可根据违规程度采取拒绝发布、删除、禁言、冻结或封禁等措施。</text>
<text>二手交易仅提供信息和意向记录，不提供支付、资金托管、担保或分账。买卖双方应线下验货并谨慎交易，不向陌生人预付资金。</text>
<text>平台提供举报与申诉渠道。用户对内容或账号处置有异议，可通过举报入口或隐私政策列明的联系渠道申请复核。</text>
<text>用户应妥善保管账号，不得出借、冒用他人校园身份或规避封禁。账号注销后将无法继续登录，依法需要保存的安全与争议记录除外。</text>
<text>本协议的更新会以显著方式通知；涉及处理目的、方式或个人信息种类的重要变化，将依法重新取得同意。</text>
</view>
  <theme-experience show="{{themeSheetOpen}}" minute="{{themeMinute}}" phase="{{themePhase}}" clock="{{themeClock}}" label="{{themeLabel}}" isAuto="{{themeIsAuto}}" bindclose="closeThemeExperience" bindscrub="onThemeScrub" bindselect="onThemeSelect" bindauto="onThemeAuto"></theme-experience>
</view>
`,"/pages/user-agreement/index.wxss":`/* 使用全局法律文档样式。 */
`,"/pages/user-agreement/index.json":`{
  "navigationStyle": "custom"
}
`},window.CAMPUS_SNAPSHOT={"/api/wall/posts":{code:0,message:"ok",data:{items:[{id:1,authorId:5,type:"confession",title:null,topic:null,content:"今天在图书馆看到一个穿白裙子的女生在看《百年孤独》，阳光透过窗户洒在她脸上，真的好美。有没有人认识计算机学院的大三女生呀？",images:["assets/daylight/morning.jpg"],isAnonymous:!1,location:null,campus:null,visibility:"public",status:"APPROVED",reviewedById:1,reviewedAt:"2026-12-06T13:26:40.819Z",rejectReason:null,createdAt:"2026-12-06T13:05:25.480Z",updatedAt:"2026-12-06T13:40:25.486Z",author:{id:5,nickname:"鹅同学",avatarUrl:"assets/daylight/goose.png"},typeLabel:"表白墙",likeCount:2,commentCount:2,favoriteCount:0,liked:!1,favorited:!1},{id:2,authorId:2,type:"help",title:null,topic:null,content:"有没有学数据结构的大佬？期末大作业的红黑树实现搞不懂了，左旋右旋总是出问题😭 求带飞，可以请喝奶茶！",images:["assets/daylight/noon.jpg"],isAnonymous:!1,location:null,campus:null,visibility:"public",status:"APPROVED",reviewedById:1,reviewedAt:"2026-12-06T13:26:40.819Z",rejectReason:null,createdAt:"2026-12-06T12:30:25.481Z",updatedAt:"2026-12-06T13:40:25.482Z",author:{id:2,nickname:"小李",avatarUrl:"assets/daylight/goose.png"},typeLabel:"求助",likeCount:1,commentCount:2,favoriteCount:0,liked:!1,favorited:!1},{id:3,authorId:3,type:"notice",title:null,topic:null,content:"【重要通知】下周三下午2点在体育馆有校园歌手大赛决赛，入围的12位选手已经确定，欢迎大家来现场观看！凭学生证免费入场～",images:["assets/daylight/night.jpg"],isAnonymous:!1,location:null,campus:null,visibility:"public",status:"APPROVED",reviewedById:1,reviewedAt:"2026-12-06T13:26:40.819Z",rejectReason:null,createdAt:"2026-12-06T11:55:25.482Z",updatedAt:"2026-12-06T13:40:25.482Z",author:{id:3,nickname:"小明同学",avatarUrl:"assets/daylight/goose.png"},typeLabel:"校园动态",likeCount:3,commentCount:1,favoriteCount:0,liked:!1,favorited:!1},{id:4,authorId:4,type:"lost_found",title:null,topic:null,content:"在三教302教室捡到一个蓝色水杯，上面贴了一个可爱的猫咪贴纸。失主请联系我，放在三教前台了！",images:["assets/daylight/morning.jpg"],isAnonymous:!1,location:null,campus:null,visibility:"public",status:"APPROVED",reviewedById:1,reviewedAt:"2026-12-06T13:26:40.819Z",rejectReason:null,createdAt:"2026-12-06T11:20:25.482Z",updatedAt:"2026-12-06T13:40:25.483Z",author:{id:4,nickname:"小红学姐",avatarUrl:"assets/daylight/goose.png"},typeLabel:"失物招领",likeCount:0,commentCount:0,favoriteCount:0,liked:!1,favorited:!1},{id:5,authorId:3,type:"confession",title:null,topic:null,content:"毕业季到了，想对大学四年说一声谢谢。谢谢室友们的陪伴，谢谢食堂阿姨每次都多打一勺菜，谢谢图书馆闭馆音乐陪我度过的每一个夜晚。未来可期，我们顶峰相见！🎓",images:["assets/daylight/noon.jpg"],isAnonymous:!1,location:null,campus:null,visibility:"public",status:"APPROVED",reviewedById:1,reviewedAt:"2026-12-06T13:26:40.819Z",rejectReason:null,createdAt:"2026-12-06T10:45:25.482Z",updatedAt:"2026-12-06T13:40:25.483Z",author:{id:3,nickname:"小明同学",avatarUrl:"assets/daylight/goose.png"},typeLabel:"表白墙",likeCount:3,commentCount:2,favoriteCount:0,liked:!1,favorited:!1}],total:5,page:1,pageSize:20,channel:"recommend",sort:"latest"}},"/api/wall/posts/1":{code:0,message:"ok",data:{id:1,authorId:5,type:"confession",title:null,topic:null,content:"今天在图书馆看到一个穿白裙子的女生在看《百年孤独》，阳光透过窗户洒在她脸上，真的好美。有没有人认识计算机学院的大三女生呀？",images:["assets/daylight/morning.jpg"],isAnonymous:!1,location:null,campus:null,visibility:"public",status:"APPROVED",reviewedById:1,reviewedAt:"2026-12-06T13:26:40.819Z",rejectReason:null,createdAt:"2026-12-06T13:05:25.480Z",updatedAt:"2026-12-06T13:40:25.486Z",author:{id:5,nickname:"鹅同学",avatarUrl:"assets/daylight/goose.png"},typeLabel:"表白墙",likeCount:2,commentCount:2,favoriteCount:0,liked:!1,favorited:!1}},"/api/wall/posts/1/comments":{code:0,data:[],message:"ok"},"/api/wall/posts/2":{code:0,message:"ok",data:{id:2,authorId:2,type:"help",title:null,topic:null,content:"有没有学数据结构的大佬？期末大作业的红黑树实现搞不懂了，左旋右旋总是出问题😭 求带飞，可以请喝奶茶！",images:["assets/daylight/noon.jpg"],isAnonymous:!1,location:null,campus:null,visibility:"public",status:"APPROVED",reviewedById:1,reviewedAt:"2026-12-06T13:26:40.819Z",rejectReason:null,createdAt:"2026-12-06T12:30:25.481Z",updatedAt:"2026-12-06T13:40:25.482Z",author:{id:2,nickname:"小李",avatarUrl:"assets/daylight/goose.png"},typeLabel:"求助",likeCount:1,commentCount:2,favoriteCount:0,liked:!1,favorited:!1}},"/api/wall/posts/2/comments":{code:0,data:[],message:"ok"},"/api/wall/posts/3":{code:0,message:"ok",data:{id:3,authorId:3,type:"notice",title:null,topic:null,content:"【重要通知】下周三下午2点在体育馆有校园歌手大赛决赛，入围的12位选手已经确定，欢迎大家来现场观看！凭学生证免费入场～",images:["assets/daylight/night.jpg"],isAnonymous:!1,location:null,campus:null,visibility:"public",status:"APPROVED",reviewedById:1,reviewedAt:"2026-12-06T13:26:40.819Z",rejectReason:null,createdAt:"2026-12-06T11:55:25.482Z",updatedAt:"2026-12-06T13:40:25.482Z",author:{id:3,nickname:"小明同学",avatarUrl:"assets/daylight/goose.png"},typeLabel:"校园动态",likeCount:3,commentCount:1,favoriteCount:0,liked:!1,favorited:!1}},"/api/wall/posts/3/comments":{code:0,data:[],message:"ok"},"/api/wall/posts/4":{code:0,message:"ok",data:{id:4,authorId:4,type:"lost_found",title:null,topic:null,content:"在三教302教室捡到一个蓝色水杯，上面贴了一个可爱的猫咪贴纸。失主请联系我，放在三教前台了！",images:["assets/daylight/morning.jpg"],isAnonymous:!1,location:null,campus:null,visibility:"public",status:"APPROVED",reviewedById:1,reviewedAt:"2026-12-06T13:26:40.819Z",rejectReason:null,createdAt:"2026-12-06T11:20:25.482Z",updatedAt:"2026-12-06T13:40:25.483Z",author:{id:4,nickname:"小红学姐",avatarUrl:"assets/daylight/goose.png"},typeLabel:"失物招领",likeCount:0,commentCount:0,favoriteCount:0,liked:!1,favorited:!1}},"/api/wall/posts/4/comments":{code:0,data:[],message:"ok"},"/api/wall/posts/5":{code:0,message:"ok",data:{id:5,authorId:3,type:"confession",title:null,topic:null,content:"毕业季到了，想对大学四年说一声谢谢。谢谢室友们的陪伴，谢谢食堂阿姨每次都多打一勺菜，谢谢图书馆闭馆音乐陪我度过的每一个夜晚。未来可期，我们顶峰相见！🎓",images:["assets/daylight/noon.jpg"],isAnonymous:!1,location:null,campus:null,visibility:"public",status:"APPROVED",reviewedById:1,reviewedAt:"2026-12-06T13:26:40.819Z",rejectReason:null,createdAt:"2026-12-06T10:45:25.482Z",updatedAt:"2026-12-06T13:40:25.483Z",author:{id:3,nickname:"小明同学",avatarUrl:"assets/daylight/goose.png"},typeLabel:"表白墙",likeCount:3,commentCount:2,favoriteCount:0,liked:!1,favorited:!1}},"/api/wall/posts/5/comments":{code:0,data:[],message:"ok"},"/api/products":{code:0,message:"ok",data:{items:[{id:1,sellerId:5,title:"iPad Air 5 64G WiFi版",price:"2800",originalPrice:null,negotiable:!1,description:"去年双十一买的，一直贴膜带壳使用，无任何划痕和磕碰。配件齐全：原装充电器、数据线、说明书。送一个磁吸保护壳。毕业出清，价格可小刀。",categoryKey:"digital",conditionKey:"like_new",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T12:55:25.473Z",updatedAt:"2026-12-06T13:40:25.487Z",seller:{id:5,nickname:"鹅同学",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/tablet.jpg"],tags:[],conditionLabel:"几乎全新",categoryLabel:"数码",tradeMethodLabel:"自提",likeCount:2,commentCount:3,favoriteCount:0,viewCount:1,liked:!1,favorited:!1,sellerName:"鹅同学",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"},{id:2,sellerId:2,title:"小米台灯 Pro 护眼灯",price:"80",originalPrice:null,negotiable:!1,description:"宿舍神器！用了两个学期，功能完好，三档调光。搬家带不走了，便宜出。自提可以送到宿舍楼下。",categoryKey:"life",conditionKey:"good",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T12:10:25.475Z",updatedAt:"2026-12-06T13:40:25.476Z",seller:{id:2,nickname:"小李",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/lamp.jpg"],tags:[],conditionLabel:"9成新",categoryLabel:"生活",tradeMethodLabel:"自提",likeCount:2,commentCount:0,favoriteCount:0,viewCount:0,liked:!1,favorited:!1,sellerName:"小李",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"},{id:3,sellerId:2,title:"帆布通勤包 · 干净无破损",price:"45",originalPrice:null,negotiable:!1,description:"日常上课用的帆布包，容量充足，可以放教材和水杯。已清洗干净，校内见面交易。",categoryKey:"life",conditionKey:"new",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T11:25:25.476Z",updatedAt:"2026-12-06T13:40:25.488Z",seller:{id:2,nickname:"小李",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/bag.jpg"],tags:[],conditionLabel:"全新",categoryLabel:"生活",tradeMethodLabel:"自提",likeCount:0,commentCount:0,favoriteCount:0,viewCount:0,liked:!1,favorited:!1,sellerName:"小李",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"},{id:4,sellerId:3,title:"高等数学同济第七版上下册",price:"35",originalPrice:null,negotiable:!1,description:"大一用的高数教材，上下两册打包出。书内有少量铅笔笔记，不影响使用。考研的同学必备！",categoryKey:"book",conditionKey:"good",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T10:40:25.477Z",updatedAt:"2026-12-06T13:40:25.477Z",seller:{id:3,nickname:"小明同学",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/books.jpg"],tags:[],conditionLabel:"9成新",categoryLabel:"书籍",tradeMethodLabel:"自提",likeCount:1,commentCount:1,favoriteCount:0,viewCount:1,liked:!1,favorited:!1,sellerName:"小明同学",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"},{id:5,sellerId:3,title:"考研英语真题全套 2015-2024",price:"25",originalPrice:null,negotiable:!1,description:"张剑黄皮书考研英语一真题，包含详细解析。已上岸，传递好运！有少量标注但不影响做题。",categoryKey:"book",conditionKey:"fair",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T09:55:25.477Z",updatedAt:"2026-12-06T13:40:25.478Z",seller:{id:3,nickname:"小明同学",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/books.jpg"],tags:[],conditionLabel:"8成新",categoryLabel:"书籍",tradeMethodLabel:"自提",likeCount:0,commentCount:0,favoriteCount:0,viewCount:0,liked:!1,favorited:!1,sellerName:"小明同学",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"},{id:6,sellerId:4,title:"索尼 WH-1000XM4 降噪耳机",price:"1200",originalPrice:null,negotiable:!1,description:"图书馆学习必备降噪耳机，音质超好。使用一年，耳罩有轻微使用痕迹但不影响佩戴舒适度。原装充电线和收纳盒都在。",categoryKey:"digital",conditionKey:"good",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T09:10:25.478Z",updatedAt:"2026-12-06T13:40:25.479Z",seller:{id:4,nickname:"小红学姐",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/headphones.jpg"],tags:[],conditionLabel:"9成新",categoryLabel:"数码",tradeMethodLabel:"自提",likeCount:2,commentCount:1,favoriteCount:0,viewCount:0,liked:!1,favorited:!1,sellerName:"小红学姐",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"}],total:6,page:1,pageSize:20,category:"all",sort:"comprehensive",condition:"all",tradeMethod:"all",onlyWithImages:!1}},"/api/products/1":{code:0,message:"ok",data:{id:1,sellerId:5,title:"iPad Air 5 64G WiFi版",price:"2800",originalPrice:null,negotiable:!1,description:"去年双十一买的，一直贴膜带壳使用，无任何划痕和磕碰。配件齐全：原装充电器、数据线、说明书。送一个磁吸保护壳。毕业出清，价格可小刀。",categoryKey:"digital",conditionKey:"like_new",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T12:55:25.473Z",updatedAt:"2026-12-06T13:40:25.487Z",seller:{id:5,nickname:"鹅同学",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/tablet.jpg"],tags:[],conditionLabel:"几乎全新",categoryLabel:"数码",tradeMethodLabel:"自提",likeCount:2,commentCount:3,favoriteCount:0,viewCount:1,liked:!1,favorited:!1,sellerName:"鹅同学",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院",sellerStats:{productCount:1,completedOrderCount:0,replyRate:"98%"},relatedProducts:[{id:6,sellerId:4,title:"索尼 WH-1000XM4 降噪耳机",price:"1200",originalPrice:null,negotiable:!1,description:"图书馆学习必备降噪耳机，音质超好。使用一年，耳罩有轻微使用痕迹但不影响佩戴舒适度。原装充电线和收纳盒都在。",categoryKey:"digital",conditionKey:"good",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T09:10:25.478Z",updatedAt:"2026-12-06T13:40:25.479Z",seller:{id:4,nickname:"小红学姐",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/headphones.jpg"],tags:[],conditionLabel:"9成新",categoryLabel:"数码",tradeMethodLabel:"自提",likeCount:2,commentCount:1,favoriteCount:0,viewCount:0,liked:!1,favorited:!1,sellerName:"小红学姐",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"}]}},"/api/products/1/comments":{code:0,data:[],message:"ok"},"/api/products/1/recommendations":{code:0,message:"ok",data:{items:[{id:1,sellerId:5,title:"iPad Air 5 64G WiFi版",price:"2800",originalPrice:null,negotiable:!1,description:"去年双十一买的，一直贴膜带壳使用，无任何划痕和磕碰。配件齐全：原装充电器、数据线、说明书。送一个磁吸保护壳。毕业出清，价格可小刀。",categoryKey:"digital",conditionKey:"like_new",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T12:55:25.473Z",updatedAt:"2026-12-06T13:40:25.487Z",seller:{id:5,nickname:"鹅同学",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/tablet.jpg"],tags:[],conditionLabel:"几乎全新",categoryLabel:"数码",tradeMethodLabel:"自提",likeCount:2,commentCount:3,favoriteCount:0,viewCount:1,liked:!1,favorited:!1,sellerName:"鹅同学",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"},{id:2,sellerId:2,title:"小米台灯 Pro 护眼灯",price:"80",originalPrice:null,negotiable:!1,description:"宿舍神器！用了两个学期，功能完好，三档调光。搬家带不走了，便宜出。自提可以送到宿舍楼下。",categoryKey:"life",conditionKey:"good",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T12:10:25.475Z",updatedAt:"2026-12-06T13:40:25.476Z",seller:{id:2,nickname:"小李",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/lamp.jpg"],tags:[],conditionLabel:"9成新",categoryLabel:"生活",tradeMethodLabel:"自提",likeCount:2,commentCount:0,favoriteCount:0,viewCount:0,liked:!1,favorited:!1,sellerName:"小李",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"},{id:3,sellerId:2,title:"帆布通勤包 · 干净无破损",price:"45",originalPrice:null,negotiable:!1,description:"日常上课用的帆布包，容量充足，可以放教材和水杯。已清洗干净，校内见面交易。",categoryKey:"life",conditionKey:"new",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T11:25:25.476Z",updatedAt:"2026-12-06T13:40:25.488Z",seller:{id:2,nickname:"小李",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/bag.jpg"],tags:[],conditionLabel:"全新",categoryLabel:"生活",tradeMethodLabel:"自提",likeCount:0,commentCount:0,favoriteCount:0,viewCount:0,liked:!1,favorited:!1,sellerName:"小李",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"},{id:4,sellerId:3,title:"高等数学同济第七版上下册",price:"35",originalPrice:null,negotiable:!1,description:"大一用的高数教材，上下两册打包出。书内有少量铅笔笔记，不影响使用。考研的同学必备！",categoryKey:"book",conditionKey:"good",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T10:40:25.477Z",updatedAt:"2026-12-06T13:40:25.477Z",seller:{id:3,nickname:"小明同学",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/books.jpg"],tags:[],conditionLabel:"9成新",categoryLabel:"书籍",tradeMethodLabel:"自提",likeCount:1,commentCount:1,favoriteCount:0,viewCount:1,liked:!1,favorited:!1,sellerName:"小明同学",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"},{id:5,sellerId:3,title:"考研英语真题全套 2015-2024",price:"25",originalPrice:null,negotiable:!1,description:"张剑黄皮书考研英语一真题，包含详细解析。已上岸，传递好运！有少量标注但不影响做题。",categoryKey:"book",conditionKey:"fair",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T09:55:25.477Z",updatedAt:"2026-12-06T13:40:25.478Z",seller:{id:3,nickname:"小明同学",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/books.jpg"],tags:[],conditionLabel:"8成新",categoryLabel:"书籍",tradeMethodLabel:"自提",likeCount:0,commentCount:0,favoriteCount:0,viewCount:0,liked:!1,favorited:!1,sellerName:"小明同学",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"},{id:6,sellerId:4,title:"索尼 WH-1000XM4 降噪耳机",price:"1200",originalPrice:null,negotiable:!1,description:"图书馆学习必备降噪耳机，音质超好。使用一年，耳罩有轻微使用痕迹但不影响佩戴舒适度。原装充电线和收纳盒都在。",categoryKey:"digital",conditionKey:"good",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T09:10:25.478Z",updatedAt:"2026-12-06T13:40:25.479Z",seller:{id:4,nickname:"小红学姐",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/headphones.jpg"],tags:[],conditionLabel:"9成新",categoryLabel:"数码",tradeMethodLabel:"自提",likeCount:2,commentCount:1,favoriteCount:0,viewCount:0,liked:!1,favorited:!1,sellerName:"小红学姐",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"}],total:6,page:1,pageSize:20,category:"all",sort:"comprehensive",condition:"all",tradeMethod:"all",onlyWithImages:!1}},"/api/products/2":{code:0,message:"ok",data:{id:2,sellerId:2,title:"小米台灯 Pro 护眼灯",price:"80",originalPrice:null,negotiable:!1,description:"宿舍神器！用了两个学期，功能完好，三档调光。搬家带不走了，便宜出。自提可以送到宿舍楼下。",categoryKey:"life",conditionKey:"good",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T12:10:25.475Z",updatedAt:"2026-12-06T13:40:25.476Z",seller:{id:2,nickname:"小李",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/lamp.jpg"],tags:[],conditionLabel:"9成新",categoryLabel:"生活",tradeMethodLabel:"自提",likeCount:2,commentCount:0,favoriteCount:0,viewCount:0,liked:!1,favorited:!1,sellerName:"小李",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院",sellerStats:{productCount:2,completedOrderCount:0,replyRate:"98%"},relatedProducts:[{id:3,sellerId:2,title:"帆布通勤包 · 干净无破损",price:"45",originalPrice:null,negotiable:!1,description:"日常上课用的帆布包，容量充足，可以放教材和水杯。已清洗干净，校内见面交易。",categoryKey:"life",conditionKey:"new",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T11:25:25.476Z",updatedAt:"2026-12-06T13:40:25.488Z",seller:{id:2,nickname:"小李",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/bag.jpg"],tags:[],conditionLabel:"全新",categoryLabel:"生活",tradeMethodLabel:"自提",likeCount:0,commentCount:0,favoriteCount:0,viewCount:0,liked:!1,favorited:!1,sellerName:"小李",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"},{id:4,sellerId:3,title:"高等数学同济第七版上下册",price:"35",originalPrice:null,negotiable:!1,description:"大一用的高数教材，上下两册打包出。书内有少量铅笔笔记，不影响使用。考研的同学必备！",categoryKey:"book",conditionKey:"good",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T10:40:25.477Z",updatedAt:"2026-12-06T13:40:25.477Z",seller:{id:3,nickname:"小明同学",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/books.jpg"],tags:[],conditionLabel:"9成新",categoryLabel:"书籍",tradeMethodLabel:"自提",likeCount:1,commentCount:1,favoriteCount:0,viewCount:1,liked:!1,favorited:!1,sellerName:"小明同学",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"},{id:6,sellerId:4,title:"索尼 WH-1000XM4 降噪耳机",price:"1200",originalPrice:null,negotiable:!1,description:"图书馆学习必备降噪耳机，音质超好。使用一年，耳罩有轻微使用痕迹但不影响佩戴舒适度。原装充电线和收纳盒都在。",categoryKey:"digital",conditionKey:"good",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T09:10:25.478Z",updatedAt:"2026-12-06T13:40:25.479Z",seller:{id:4,nickname:"小红学姐",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/headphones.jpg"],tags:[],conditionLabel:"9成新",categoryLabel:"数码",tradeMethodLabel:"自提",likeCount:2,commentCount:1,favoriteCount:0,viewCount:0,liked:!1,favorited:!1,sellerName:"小红学姐",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"}]}},"/api/products/2/comments":{code:0,data:[],message:"ok"},"/api/products/2/recommendations":{code:0,message:"ok",data:{items:[{id:1,sellerId:5,title:"iPad Air 5 64G WiFi版",price:"2800",originalPrice:null,negotiable:!1,description:"去年双十一买的，一直贴膜带壳使用，无任何划痕和磕碰。配件齐全：原装充电器、数据线、说明书。送一个磁吸保护壳。毕业出清，价格可小刀。",categoryKey:"digital",conditionKey:"like_new",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T12:55:25.473Z",updatedAt:"2026-12-06T13:40:25.487Z",seller:{id:5,nickname:"鹅同学",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/tablet.jpg"],tags:[],conditionLabel:"几乎全新",categoryLabel:"数码",tradeMethodLabel:"自提",likeCount:2,commentCount:3,favoriteCount:0,viewCount:1,liked:!1,favorited:!1,sellerName:"鹅同学",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"},{id:2,sellerId:2,title:"小米台灯 Pro 护眼灯",price:"80",originalPrice:null,negotiable:!1,description:"宿舍神器！用了两个学期，功能完好，三档调光。搬家带不走了，便宜出。自提可以送到宿舍楼下。",categoryKey:"life",conditionKey:"good",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T12:10:25.475Z",updatedAt:"2026-12-06T13:40:25.476Z",seller:{id:2,nickname:"小李",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/lamp.jpg"],tags:[],conditionLabel:"9成新",categoryLabel:"生活",tradeMethodLabel:"自提",likeCount:2,commentCount:0,favoriteCount:0,viewCount:0,liked:!1,favorited:!1,sellerName:"小李",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"},{id:3,sellerId:2,title:"帆布通勤包 · 干净无破损",price:"45",originalPrice:null,negotiable:!1,description:"日常上课用的帆布包，容量充足，可以放教材和水杯。已清洗干净，校内见面交易。",categoryKey:"life",conditionKey:"new",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T11:25:25.476Z",updatedAt:"2026-12-06T13:40:25.488Z",seller:{id:2,nickname:"小李",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/bag.jpg"],tags:[],conditionLabel:"全新",categoryLabel:"生活",tradeMethodLabel:"自提",likeCount:0,commentCount:0,favoriteCount:0,viewCount:0,liked:!1,favorited:!1,sellerName:"小李",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"},{id:4,sellerId:3,title:"高等数学同济第七版上下册",price:"35",originalPrice:null,negotiable:!1,description:"大一用的高数教材，上下两册打包出。书内有少量铅笔笔记，不影响使用。考研的同学必备！",categoryKey:"book",conditionKey:"good",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T10:40:25.477Z",updatedAt:"2026-12-06T13:40:25.477Z",seller:{id:3,nickname:"小明同学",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/books.jpg"],tags:[],conditionLabel:"9成新",categoryLabel:"书籍",tradeMethodLabel:"自提",likeCount:1,commentCount:1,favoriteCount:0,viewCount:1,liked:!1,favorited:!1,sellerName:"小明同学",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"},{id:5,sellerId:3,title:"考研英语真题全套 2015-2024",price:"25",originalPrice:null,negotiable:!1,description:"张剑黄皮书考研英语一真题，包含详细解析。已上岸，传递好运！有少量标注但不影响做题。",categoryKey:"book",conditionKey:"fair",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T09:55:25.477Z",updatedAt:"2026-12-06T13:40:25.478Z",seller:{id:3,nickname:"小明同学",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/books.jpg"],tags:[],conditionLabel:"8成新",categoryLabel:"书籍",tradeMethodLabel:"自提",likeCount:0,commentCount:0,favoriteCount:0,viewCount:0,liked:!1,favorited:!1,sellerName:"小明同学",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"},{id:6,sellerId:4,title:"索尼 WH-1000XM4 降噪耳机",price:"1200",originalPrice:null,negotiable:!1,description:"图书馆学习必备降噪耳机，音质超好。使用一年，耳罩有轻微使用痕迹但不影响佩戴舒适度。原装充电线和收纳盒都在。",categoryKey:"digital",conditionKey:"good",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T09:10:25.478Z",updatedAt:"2026-12-06T13:40:25.479Z",seller:{id:4,nickname:"小红学姐",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/headphones.jpg"],tags:[],conditionLabel:"9成新",categoryLabel:"数码",tradeMethodLabel:"自提",likeCount:2,commentCount:1,favoriteCount:0,viewCount:0,liked:!1,favorited:!1,sellerName:"小红学姐",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"}],total:6,page:1,pageSize:20,category:"all",sort:"comprehensive",condition:"all",tradeMethod:"all",onlyWithImages:!1}},"/api/products/3":{code:0,message:"ok",data:{id:3,sellerId:2,title:"帆布通勤包 · 干净无破损",price:"45",originalPrice:null,negotiable:!1,description:"日常上课用的帆布包，容量充足，可以放教材和水杯。已清洗干净，校内见面交易。",categoryKey:"life",conditionKey:"new",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T11:25:25.476Z",updatedAt:"2026-12-06T13:40:25.488Z",seller:{id:2,nickname:"小李",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/bag.jpg"],tags:[],conditionLabel:"全新",categoryLabel:"生活",tradeMethodLabel:"自提",likeCount:0,commentCount:0,favoriteCount:0,viewCount:0,liked:!1,favorited:!1,sellerName:"小李",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院",sellerStats:{productCount:2,completedOrderCount:0,replyRate:"98%"},relatedProducts:[{id:2,sellerId:2,title:"小米台灯 Pro 护眼灯",price:"80",originalPrice:null,negotiable:!1,description:"宿舍神器！用了两个学期，功能完好，三档调光。搬家带不走了，便宜出。自提可以送到宿舍楼下。",categoryKey:"life",conditionKey:"good",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T12:10:25.475Z",updatedAt:"2026-12-06T13:40:25.476Z",seller:{id:2,nickname:"小李",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/lamp.jpg"],tags:[],conditionLabel:"9成新",categoryLabel:"生活",tradeMethodLabel:"自提",likeCount:2,commentCount:0,favoriteCount:0,viewCount:0,liked:!1,favorited:!1,sellerName:"小李",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"}]}},"/api/products/3/comments":{code:0,data:[],message:"ok"},"/api/products/3/recommendations":{code:0,message:"ok",data:{items:[{id:1,sellerId:5,title:"iPad Air 5 64G WiFi版",price:"2800",originalPrice:null,negotiable:!1,description:"去年双十一买的，一直贴膜带壳使用，无任何划痕和磕碰。配件齐全：原装充电器、数据线、说明书。送一个磁吸保护壳。毕业出清，价格可小刀。",categoryKey:"digital",conditionKey:"like_new",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T12:55:25.473Z",updatedAt:"2026-12-06T13:40:25.487Z",seller:{id:5,nickname:"鹅同学",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/tablet.jpg"],tags:[],conditionLabel:"几乎全新",categoryLabel:"数码",tradeMethodLabel:"自提",likeCount:2,commentCount:3,favoriteCount:0,viewCount:1,liked:!1,favorited:!1,sellerName:"鹅同学",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"},{id:2,sellerId:2,title:"小米台灯 Pro 护眼灯",price:"80",originalPrice:null,negotiable:!1,description:"宿舍神器！用了两个学期，功能完好，三档调光。搬家带不走了，便宜出。自提可以送到宿舍楼下。",categoryKey:"life",conditionKey:"good",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T12:10:25.475Z",updatedAt:"2026-12-06T13:40:25.476Z",seller:{id:2,nickname:"小李",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/lamp.jpg"],tags:[],conditionLabel:"9成新",categoryLabel:"生活",tradeMethodLabel:"自提",likeCount:2,commentCount:0,favoriteCount:0,viewCount:0,liked:!1,favorited:!1,sellerName:"小李",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"},{id:3,sellerId:2,title:"帆布通勤包 · 干净无破损",price:"45",originalPrice:null,negotiable:!1,description:"日常上课用的帆布包，容量充足，可以放教材和水杯。已清洗干净，校内见面交易。",categoryKey:"life",conditionKey:"new",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T11:25:25.476Z",updatedAt:"2026-12-06T13:40:25.488Z",seller:{id:2,nickname:"小李",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/bag.jpg"],tags:[],conditionLabel:"全新",categoryLabel:"生活",tradeMethodLabel:"自提",likeCount:0,commentCount:0,favoriteCount:0,viewCount:0,liked:!1,favorited:!1,sellerName:"小李",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"},{id:4,sellerId:3,title:"高等数学同济第七版上下册",price:"35",originalPrice:null,negotiable:!1,description:"大一用的高数教材，上下两册打包出。书内有少量铅笔笔记，不影响使用。考研的同学必备！",categoryKey:"book",conditionKey:"good",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T10:40:25.477Z",updatedAt:"2026-12-06T13:40:25.477Z",seller:{id:3,nickname:"小明同学",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/books.jpg"],tags:[],conditionLabel:"9成新",categoryLabel:"书籍",tradeMethodLabel:"自提",likeCount:1,commentCount:1,favoriteCount:0,viewCount:1,liked:!1,favorited:!1,sellerName:"小明同学",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"},{id:5,sellerId:3,title:"考研英语真题全套 2015-2024",price:"25",originalPrice:null,negotiable:!1,description:"张剑黄皮书考研英语一真题，包含详细解析。已上岸，传递好运！有少量标注但不影响做题。",categoryKey:"book",conditionKey:"fair",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T09:55:25.477Z",updatedAt:"2026-12-06T13:40:25.478Z",seller:{id:3,nickname:"小明同学",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/books.jpg"],tags:[],conditionLabel:"8成新",categoryLabel:"书籍",tradeMethodLabel:"自提",likeCount:0,commentCount:0,favoriteCount:0,viewCount:0,liked:!1,favorited:!1,sellerName:"小明同学",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"},{id:6,sellerId:4,title:"索尼 WH-1000XM4 降噪耳机",price:"1200",originalPrice:null,negotiable:!1,description:"图书馆学习必备降噪耳机，音质超好。使用一年，耳罩有轻微使用痕迹但不影响佩戴舒适度。原装充电线和收纳盒都在。",categoryKey:"digital",conditionKey:"good",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T09:10:25.478Z",updatedAt:"2026-12-06T13:40:25.479Z",seller:{id:4,nickname:"小红学姐",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/headphones.jpg"],tags:[],conditionLabel:"9成新",categoryLabel:"数码",tradeMethodLabel:"自提",likeCount:2,commentCount:1,favoriteCount:0,viewCount:0,liked:!1,favorited:!1,sellerName:"小红学姐",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"}],total:6,page:1,pageSize:20,category:"all",sort:"comprehensive",condition:"all",tradeMethod:"all",onlyWithImages:!1}},"/api/products/4":{code:0,message:"ok",data:{id:4,sellerId:3,title:"高等数学同济第七版上下册",price:"35",originalPrice:null,negotiable:!1,description:"大一用的高数教材，上下两册打包出。书内有少量铅笔笔记，不影响使用。考研的同学必备！",categoryKey:"book",conditionKey:"good",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T10:40:25.477Z",updatedAt:"2026-12-06T13:40:25.477Z",seller:{id:3,nickname:"小明同学",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/books.jpg"],tags:[],conditionLabel:"9成新",categoryLabel:"书籍",tradeMethodLabel:"自提",likeCount:1,commentCount:1,favoriteCount:0,viewCount:1,liked:!1,favorited:!1,sellerName:"小明同学",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院",sellerStats:{productCount:2,completedOrderCount:0,replyRate:"98%"},relatedProducts:[{id:2,sellerId:2,title:"小米台灯 Pro 护眼灯",price:"80",originalPrice:null,negotiable:!1,description:"宿舍神器！用了两个学期，功能完好，三档调光。搬家带不走了，便宜出。自提可以送到宿舍楼下。",categoryKey:"life",conditionKey:"good",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T12:10:25.475Z",updatedAt:"2026-12-06T13:40:25.476Z",seller:{id:2,nickname:"小李",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/lamp.jpg"],tags:[],conditionLabel:"9成新",categoryLabel:"生活",tradeMethodLabel:"自提",likeCount:2,commentCount:0,favoriteCount:0,viewCount:0,liked:!1,favorited:!1,sellerName:"小李",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"},{id:5,sellerId:3,title:"考研英语真题全套 2015-2024",price:"25",originalPrice:null,negotiable:!1,description:"张剑黄皮书考研英语一真题，包含详细解析。已上岸，传递好运！有少量标注但不影响做题。",categoryKey:"book",conditionKey:"fair",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T09:55:25.477Z",updatedAt:"2026-12-06T13:40:25.478Z",seller:{id:3,nickname:"小明同学",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/books.jpg"],tags:[],conditionLabel:"8成新",categoryLabel:"书籍",tradeMethodLabel:"自提",likeCount:0,commentCount:0,favoriteCount:0,viewCount:0,liked:!1,favorited:!1,sellerName:"小明同学",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"},{id:6,sellerId:4,title:"索尼 WH-1000XM4 降噪耳机",price:"1200",originalPrice:null,negotiable:!1,description:"图书馆学习必备降噪耳机，音质超好。使用一年，耳罩有轻微使用痕迹但不影响佩戴舒适度。原装充电线和收纳盒都在。",categoryKey:"digital",conditionKey:"good",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T09:10:25.478Z",updatedAt:"2026-12-06T13:40:25.479Z",seller:{id:4,nickname:"小红学姐",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/headphones.jpg"],tags:[],conditionLabel:"9成新",categoryLabel:"数码",tradeMethodLabel:"自提",likeCount:2,commentCount:1,favoriteCount:0,viewCount:0,liked:!1,favorited:!1,sellerName:"小红学姐",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"}]}},"/api/products/4/comments":{code:0,data:[],message:"ok"},"/api/products/4/recommendations":{code:0,message:"ok",data:{items:[{id:1,sellerId:5,title:"iPad Air 5 64G WiFi版",price:"2800",originalPrice:null,negotiable:!1,description:"去年双十一买的，一直贴膜带壳使用，无任何划痕和磕碰。配件齐全：原装充电器、数据线、说明书。送一个磁吸保护壳。毕业出清，价格可小刀。",categoryKey:"digital",conditionKey:"like_new",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T12:55:25.473Z",updatedAt:"2026-12-06T13:40:25.487Z",seller:{id:5,nickname:"鹅同学",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/tablet.jpg"],tags:[],conditionLabel:"几乎全新",categoryLabel:"数码",tradeMethodLabel:"自提",likeCount:2,commentCount:3,favoriteCount:0,viewCount:1,liked:!1,favorited:!1,sellerName:"鹅同学",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"},{id:2,sellerId:2,title:"小米台灯 Pro 护眼灯",price:"80",originalPrice:null,negotiable:!1,description:"宿舍神器！用了两个学期，功能完好，三档调光。搬家带不走了，便宜出。自提可以送到宿舍楼下。",categoryKey:"life",conditionKey:"good",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T12:10:25.475Z",updatedAt:"2026-12-06T13:40:25.476Z",seller:{id:2,nickname:"小李",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/lamp.jpg"],tags:[],conditionLabel:"9成新",categoryLabel:"生活",tradeMethodLabel:"自提",likeCount:2,commentCount:0,favoriteCount:0,viewCount:0,liked:!1,favorited:!1,sellerName:"小李",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"},{id:3,sellerId:2,title:"帆布通勤包 · 干净无破损",price:"45",originalPrice:null,negotiable:!1,description:"日常上课用的帆布包，容量充足，可以放教材和水杯。已清洗干净，校内见面交易。",categoryKey:"life",conditionKey:"new",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T11:25:25.476Z",updatedAt:"2026-12-06T13:40:25.488Z",seller:{id:2,nickname:"小李",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/bag.jpg"],tags:[],conditionLabel:"全新",categoryLabel:"生活",tradeMethodLabel:"自提",likeCount:0,commentCount:0,favoriteCount:0,viewCount:0,liked:!1,favorited:!1,sellerName:"小李",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"},{id:4,sellerId:3,title:"高等数学同济第七版上下册",price:"35",originalPrice:null,negotiable:!1,description:"大一用的高数教材，上下两册打包出。书内有少量铅笔笔记，不影响使用。考研的同学必备！",categoryKey:"book",conditionKey:"good",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T10:40:25.477Z",updatedAt:"2026-12-06T13:40:25.477Z",seller:{id:3,nickname:"小明同学",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/books.jpg"],tags:[],conditionLabel:"9成新",categoryLabel:"书籍",tradeMethodLabel:"自提",likeCount:1,commentCount:1,favoriteCount:0,viewCount:1,liked:!1,favorited:!1,sellerName:"小明同学",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"},{id:5,sellerId:3,title:"考研英语真题全套 2015-2024",price:"25",originalPrice:null,negotiable:!1,description:"张剑黄皮书考研英语一真题，包含详细解析。已上岸，传递好运！有少量标注但不影响做题。",categoryKey:"book",conditionKey:"fair",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T09:55:25.477Z",updatedAt:"2026-12-06T13:40:25.478Z",seller:{id:3,nickname:"小明同学",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/books.jpg"],tags:[],conditionLabel:"8成新",categoryLabel:"书籍",tradeMethodLabel:"自提",likeCount:0,commentCount:0,favoriteCount:0,viewCount:0,liked:!1,favorited:!1,sellerName:"小明同学",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"},{id:6,sellerId:4,title:"索尼 WH-1000XM4 降噪耳机",price:"1200",originalPrice:null,negotiable:!1,description:"图书馆学习必备降噪耳机，音质超好。使用一年，耳罩有轻微使用痕迹但不影响佩戴舒适度。原装充电线和收纳盒都在。",categoryKey:"digital",conditionKey:"good",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T09:10:25.478Z",updatedAt:"2026-12-06T13:40:25.479Z",seller:{id:4,nickname:"小红学姐",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/headphones.jpg"],tags:[],conditionLabel:"9成新",categoryLabel:"数码",tradeMethodLabel:"自提",likeCount:2,commentCount:1,favoriteCount:0,viewCount:0,liked:!1,favorited:!1,sellerName:"小红学姐",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"}],total:6,page:1,pageSize:20,category:"all",sort:"comprehensive",condition:"all",tradeMethod:"all",onlyWithImages:!1}},"/api/products/5":{code:0,message:"ok",data:{id:5,sellerId:3,title:"考研英语真题全套 2015-2024",price:"25",originalPrice:null,negotiable:!1,description:"张剑黄皮书考研英语一真题，包含详细解析。已上岸，传递好运！有少量标注但不影响做题。",categoryKey:"book",conditionKey:"fair",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T09:55:25.477Z",updatedAt:"2026-12-06T13:40:25.478Z",seller:{id:3,nickname:"小明同学",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/books.jpg"],tags:[],conditionLabel:"8成新",categoryLabel:"书籍",tradeMethodLabel:"自提",likeCount:0,commentCount:0,favoriteCount:0,viewCount:0,liked:!1,favorited:!1,sellerName:"小明同学",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院",sellerStats:{productCount:2,completedOrderCount:0,replyRate:"98%"},relatedProducts:[{id:4,sellerId:3,title:"高等数学同济第七版上下册",price:"35",originalPrice:null,negotiable:!1,description:"大一用的高数教材，上下两册打包出。书内有少量铅笔笔记，不影响使用。考研的同学必备！",categoryKey:"book",conditionKey:"good",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T10:40:25.477Z",updatedAt:"2026-12-06T13:40:25.477Z",seller:{id:3,nickname:"小明同学",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/books.jpg"],tags:[],conditionLabel:"9成新",categoryLabel:"书籍",tradeMethodLabel:"自提",likeCount:1,commentCount:1,favoriteCount:0,viewCount:1,liked:!1,favorited:!1,sellerName:"小明同学",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"}]}},"/api/products/5/comments":{code:0,data:[],message:"ok"},"/api/products/5/recommendations":{code:0,message:"ok",data:{items:[{id:1,sellerId:5,title:"iPad Air 5 64G WiFi版",price:"2800",originalPrice:null,negotiable:!1,description:"去年双十一买的，一直贴膜带壳使用，无任何划痕和磕碰。配件齐全：原装充电器、数据线、说明书。送一个磁吸保护壳。毕业出清，价格可小刀。",categoryKey:"digital",conditionKey:"like_new",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T12:55:25.473Z",updatedAt:"2026-12-06T13:40:25.487Z",seller:{id:5,nickname:"鹅同学",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/tablet.jpg"],tags:[],conditionLabel:"几乎全新",categoryLabel:"数码",tradeMethodLabel:"自提",likeCount:2,commentCount:3,favoriteCount:0,viewCount:1,liked:!1,favorited:!1,sellerName:"鹅同学",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"},{id:2,sellerId:2,title:"小米台灯 Pro 护眼灯",price:"80",originalPrice:null,negotiable:!1,description:"宿舍神器！用了两个学期，功能完好，三档调光。搬家带不走了，便宜出。自提可以送到宿舍楼下。",categoryKey:"life",conditionKey:"good",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T12:10:25.475Z",updatedAt:"2026-12-06T13:40:25.476Z",seller:{id:2,nickname:"小李",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/lamp.jpg"],tags:[],conditionLabel:"9成新",categoryLabel:"生活",tradeMethodLabel:"自提",likeCount:2,commentCount:0,favoriteCount:0,viewCount:0,liked:!1,favorited:!1,sellerName:"小李",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"},{id:3,sellerId:2,title:"帆布通勤包 · 干净无破损",price:"45",originalPrice:null,negotiable:!1,description:"日常上课用的帆布包，容量充足，可以放教材和水杯。已清洗干净，校内见面交易。",categoryKey:"life",conditionKey:"new",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T11:25:25.476Z",updatedAt:"2026-12-06T13:40:25.488Z",seller:{id:2,nickname:"小李",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/bag.jpg"],tags:[],conditionLabel:"全新",categoryLabel:"生活",tradeMethodLabel:"自提",likeCount:0,commentCount:0,favoriteCount:0,viewCount:0,liked:!1,favorited:!1,sellerName:"小李",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"},{id:4,sellerId:3,title:"高等数学同济第七版上下册",price:"35",originalPrice:null,negotiable:!1,description:"大一用的高数教材，上下两册打包出。书内有少量铅笔笔记，不影响使用。考研的同学必备！",categoryKey:"book",conditionKey:"good",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T10:40:25.477Z",updatedAt:"2026-12-06T13:40:25.477Z",seller:{id:3,nickname:"小明同学",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/books.jpg"],tags:[],conditionLabel:"9成新",categoryLabel:"书籍",tradeMethodLabel:"自提",likeCount:1,commentCount:1,favoriteCount:0,viewCount:1,liked:!1,favorited:!1,sellerName:"小明同学",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"},{id:5,sellerId:3,title:"考研英语真题全套 2015-2024",price:"25",originalPrice:null,negotiable:!1,description:"张剑黄皮书考研英语一真题，包含详细解析。已上岸，传递好运！有少量标注但不影响做题。",categoryKey:"book",conditionKey:"fair",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T09:55:25.477Z",updatedAt:"2026-12-06T13:40:25.478Z",seller:{id:3,nickname:"小明同学",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/books.jpg"],tags:[],conditionLabel:"8成新",categoryLabel:"书籍",tradeMethodLabel:"自提",likeCount:0,commentCount:0,favoriteCount:0,viewCount:0,liked:!1,favorited:!1,sellerName:"小明同学",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"},{id:6,sellerId:4,title:"索尼 WH-1000XM4 降噪耳机",price:"1200",originalPrice:null,negotiable:!1,description:"图书馆学习必备降噪耳机，音质超好。使用一年，耳罩有轻微使用痕迹但不影响佩戴舒适度。原装充电线和收纳盒都在。",categoryKey:"digital",conditionKey:"good",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T09:10:25.478Z",updatedAt:"2026-12-06T13:40:25.479Z",seller:{id:4,nickname:"小红学姐",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/headphones.jpg"],tags:[],conditionLabel:"9成新",categoryLabel:"数码",tradeMethodLabel:"自提",likeCount:2,commentCount:1,favoriteCount:0,viewCount:0,liked:!1,favorited:!1,sellerName:"小红学姐",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"}],total:6,page:1,pageSize:20,category:"all",sort:"comprehensive",condition:"all",tradeMethod:"all",onlyWithImages:!1}},"/api/products/6":{code:0,message:"ok",data:{id:6,sellerId:4,title:"索尼 WH-1000XM4 降噪耳机",price:"1200",originalPrice:null,negotiable:!1,description:"图书馆学习必备降噪耳机，音质超好。使用一年，耳罩有轻微使用痕迹但不影响佩戴舒适度。原装充电线和收纳盒都在。",categoryKey:"digital",conditionKey:"good",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T09:10:25.478Z",updatedAt:"2026-12-06T13:40:25.479Z",seller:{id:4,nickname:"小红学姐",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/headphones.jpg"],tags:[],conditionLabel:"9成新",categoryLabel:"数码",tradeMethodLabel:"自提",likeCount:2,commentCount:1,favoriteCount:0,viewCount:0,liked:!1,favorited:!1,sellerName:"小红学姐",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院",sellerStats:{productCount:1,completedOrderCount:0,replyRate:"98%"},relatedProducts:[{id:1,sellerId:5,title:"iPad Air 5 64G WiFi版",price:"2800",originalPrice:null,negotiable:!1,description:"去年双十一买的，一直贴膜带壳使用，无任何划痕和磕碰。配件齐全：原装充电器、数据线、说明书。送一个磁吸保护壳。毕业出清，价格可小刀。",categoryKey:"digital",conditionKey:"like_new",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T12:55:25.473Z",updatedAt:"2026-12-06T13:40:25.487Z",seller:{id:5,nickname:"鹅同学",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/tablet.jpg"],tags:[],conditionLabel:"几乎全新",categoryLabel:"数码",tradeMethodLabel:"自提",likeCount:2,commentCount:3,favoriteCount:0,viewCount:1,liked:!1,favorited:!1,sellerName:"鹅同学",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"},{id:2,sellerId:2,title:"小米台灯 Pro 护眼灯",price:"80",originalPrice:null,negotiable:!1,description:"宿舍神器！用了两个学期，功能完好，三档调光。搬家带不走了，便宜出。自提可以送到宿舍楼下。",categoryKey:"life",conditionKey:"good",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T12:10:25.475Z",updatedAt:"2026-12-06T13:40:25.476Z",seller:{id:2,nickname:"小李",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/lamp.jpg"],tags:[],conditionLabel:"9成新",categoryLabel:"生活",tradeMethodLabel:"自提",likeCount:2,commentCount:0,favoriteCount:0,viewCount:0,liked:!1,favorited:!1,sellerName:"小李",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"},{id:4,sellerId:3,title:"高等数学同济第七版上下册",price:"35",originalPrice:null,negotiable:!1,description:"大一用的高数教材，上下两册打包出。书内有少量铅笔笔记，不影响使用。考研的同学必备！",categoryKey:"book",conditionKey:"good",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T10:40:25.477Z",updatedAt:"2026-12-06T13:40:25.477Z",seller:{id:3,nickname:"小明同学",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/books.jpg"],tags:[],conditionLabel:"9成新",categoryLabel:"书籍",tradeMethodLabel:"自提",likeCount:1,commentCount:1,favoriteCount:0,viewCount:1,liked:!1,favorited:!1,sellerName:"小明同学",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"}]}},"/api/products/6/comments":{code:0,data:[],message:"ok"},"/api/products/6/recommendations":{code:0,message:"ok",data:{items:[{id:1,sellerId:5,title:"iPad Air 5 64G WiFi版",price:"2800",originalPrice:null,negotiable:!1,description:"去年双十一买的，一直贴膜带壳使用，无任何划痕和磕碰。配件齐全：原装充电器、数据线、说明书。送一个磁吸保护壳。毕业出清，价格可小刀。",categoryKey:"digital",conditionKey:"like_new",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T12:55:25.473Z",updatedAt:"2026-12-06T13:40:25.487Z",seller:{id:5,nickname:"鹅同学",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/tablet.jpg"],tags:[],conditionLabel:"几乎全新",categoryLabel:"数码",tradeMethodLabel:"自提",likeCount:2,commentCount:3,favoriteCount:0,viewCount:1,liked:!1,favorited:!1,sellerName:"鹅同学",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"},{id:2,sellerId:2,title:"小米台灯 Pro 护眼灯",price:"80",originalPrice:null,negotiable:!1,description:"宿舍神器！用了两个学期，功能完好，三档调光。搬家带不走了，便宜出。自提可以送到宿舍楼下。",categoryKey:"life",conditionKey:"good",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T12:10:25.475Z",updatedAt:"2026-12-06T13:40:25.476Z",seller:{id:2,nickname:"小李",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/lamp.jpg"],tags:[],conditionLabel:"9成新",categoryLabel:"生活",tradeMethodLabel:"自提",likeCount:2,commentCount:0,favoriteCount:0,viewCount:0,liked:!1,favorited:!1,sellerName:"小李",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"},{id:3,sellerId:2,title:"帆布通勤包 · 干净无破损",price:"45",originalPrice:null,negotiable:!1,description:"日常上课用的帆布包，容量充足，可以放教材和水杯。已清洗干净，校内见面交易。",categoryKey:"life",conditionKey:"new",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T11:25:25.476Z",updatedAt:"2026-12-06T13:40:25.488Z",seller:{id:2,nickname:"小李",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/bag.jpg"],tags:[],conditionLabel:"全新",categoryLabel:"生活",tradeMethodLabel:"自提",likeCount:0,commentCount:0,favoriteCount:0,viewCount:0,liked:!1,favorited:!1,sellerName:"小李",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"},{id:4,sellerId:3,title:"高等数学同济第七版上下册",price:"35",originalPrice:null,negotiable:!1,description:"大一用的高数教材，上下两册打包出。书内有少量铅笔笔记，不影响使用。考研的同学必备！",categoryKey:"book",conditionKey:"good",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T10:40:25.477Z",updatedAt:"2026-12-06T13:40:25.477Z",seller:{id:3,nickname:"小明同学",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/books.jpg"],tags:[],conditionLabel:"9成新",categoryLabel:"书籍",tradeMethodLabel:"自提",likeCount:1,commentCount:1,favoriteCount:0,viewCount:1,liked:!1,favorited:!1,sellerName:"小明同学",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"},{id:5,sellerId:3,title:"考研英语真题全套 2015-2024",price:"25",originalPrice:null,negotiable:!1,description:"张剑黄皮书考研英语一真题，包含详细解析。已上岸，传递好运！有少量标注但不影响做题。",categoryKey:"book",conditionKey:"fair",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T09:55:25.477Z",updatedAt:"2026-12-06T13:40:25.478Z",seller:{id:3,nickname:"小明同学",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/books.jpg"],tags:[],conditionLabel:"8成新",categoryLabel:"书籍",tradeMethodLabel:"自提",likeCount:0,commentCount:0,favoriteCount:0,viewCount:0,liked:!1,favorited:!1,sellerName:"小明同学",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"},{id:6,sellerId:4,title:"索尼 WH-1000XM4 降噪耳机",price:"1200",originalPrice:null,negotiable:!1,description:"图书馆学习必备降噪耳机，音质超好。使用一年，耳罩有轻微使用痕迹但不影响佩戴舒适度。原装充电线和收纳盒都在。",categoryKey:"digital",conditionKey:"good",tradeMethod:"offline",location:"图书馆门口",campus:"校内",status:"ON_SALE",reviewStatus:"APPROVED",reviewedById:null,reviewedAt:null,rejectReason:null,createdAt:"2026-12-06T09:10:25.478Z",updatedAt:"2026-12-06T13:40:25.479Z",seller:{id:4,nickname:"小红学姐",avatarUrl:"assets/daylight/goose.png",verified:!0,school:"示例大学",college:"计算机学院"},images:["assets/daylight/headphones.jpg"],tags:[],conditionLabel:"9成新",categoryLabel:"数码",tradeMethodLabel:"自提",likeCount:2,commentCount:1,favoriteCount:0,viewCount:0,liked:!1,favorited:!1,sellerName:"小红学姐",sellerAvatar:"assets/daylight/goose.png",sellerVerified:!0,sellerSchool:"示例大学",sellerCollege:"计算机学院"}],total:6,page:1,pageSize:20,category:"all",sort:"comprehensive",condition:"all",tradeMethod:"all",onlyWithImages:!1}},"/api/activities":{code:0,message:"ok",data:{items:[{id:1,organizerId:5,title:"校园摄影漫步 · 定格冬日的光",category:"culture",points:2,capacity:30,startAt:"2026-12-09T13:26:41.112Z",endAt:"2026-12-09T15:26:41.112Z",location:"图书馆南门集合",description:"带上你的手机或相机，一起记录校园里的光影。零基础也欢迎参加，沿途分享拍摄技巧。",process:null,coverUrl:"assets/daylight/noon.jpg",images:[],status:"APPROVED",rejectReason:null,reviewedAt:null,createdAt:"2026-12-06T13:26:41.113Z",updatedAt:"2026-12-06T13:26:41.113Z",organizer:{id:5,nickname:"鹅同学",avatarUrl:"assets/daylight/goose.png",school:"示例大学",verified:!0},participantCount:0,favoriteCount:0,registered:!1,favorited:!1},{id:2,organizerId:5,title:"周末羽毛球友谊赛",category:"sport",points:2,capacity:24,startAt:"2026-12-11T13:26:41.112Z",endAt:null,location:"学校体育馆",description:"以球会友，轻松运动。欢迎不同水平的同学报名参加。",process:null,coverUrl:"assets/daylight/noon.jpg",images:[],status:"APPROVED",rejectReason:null,reviewedAt:null,createdAt:"2026-12-06T13:26:41.113Z",updatedAt:"2026-12-06T13:26:41.113Z",organizer:{id:5,nickname:"鹅同学",avatarUrl:"assets/daylight/goose.png",school:"示例大学",verified:!0},participantCount:0,favoriteCount:0,registered:!1,favorited:!1}],total:2,page:1,pageSize:20}},"/api/activities/1":{code:0,message:"ok",data:{id:1,organizerId:5,title:"校园摄影漫步 · 定格冬日的光",category:"culture",points:2,capacity:30,startAt:"2026-12-09T13:26:41.112Z",endAt:"2026-12-09T15:26:41.112Z",location:"图书馆南门集合",description:"带上你的手机或相机，一起记录校园里的光影。零基础也欢迎参加，沿途分享拍摄技巧。",process:null,coverUrl:"assets/daylight/noon.jpg",images:[],status:"APPROVED",rejectReason:null,reviewedAt:null,createdAt:"2026-12-06T13:26:41.113Z",updatedAt:"2026-12-06T13:26:41.113Z",organizer:{id:5,nickname:"鹅同学",avatarUrl:"assets/daylight/goose.png",school:"示例大学",verified:!0},participantCount:0,favoriteCount:0,registered:!1,favorited:!1}},"/api/activities/2":{code:0,message:"ok",data:{id:2,organizerId:5,title:"周末羽毛球友谊赛",category:"sport",points:2,capacity:24,startAt:"2026-12-11T13:26:41.112Z",endAt:null,location:"学校体育馆",description:"以球会友，轻松运动。欢迎不同水平的同学报名参加。",process:null,coverUrl:"assets/daylight/noon.jpg",images:[],status:"APPROVED",rejectReason:null,reviewedAt:null,createdAt:"2026-12-06T13:26:41.113Z",updatedAt:"2026-12-06T13:26:41.113Z",organizer:{id:5,nickname:"鹅同学",avatarUrl:"assets/daylight/goose.png",school:"示例大学",verified:!0},participantCount:0,favoriteCount:0,registered:!1,favorited:!1}},"/api/merchants":{code:0,message:"ok",data:{items:[{id:1,ownerId:5,shopName:"转角咖啡",category:"food",logoUrl:"assets/daylight/goose.png",coverUrls:["assets/daylight/noon.jpg"],promo:"学生专享 9 折",description:"课间的一杯咖啡，和朋友一起小坐。凭学生证享专属优惠。",featured:!0,status:"APPROVED",rejectReason:null,reviewedAt:null,createdAt:"2026-12-06T13:26:41.114Z",updatedAt:"2026-12-06T13:26:41.114Z",owner:{id:5,nickname:"鹅同学",avatarUrl:"assets/daylight/goose.png",verified:!0}}],total:1,page:1,pageSize:20}},"/api/merchants/1":{code:0,message:"ok",data:{id:1,ownerId:5,shopName:"转角咖啡",category:"food",logoUrl:"assets/daylight/goose.png",coverUrls:["assets/daylight/noon.jpg"],promo:"学生专享 9 折",description:"课间的一杯咖啡，和朋友一起小坐。凭学生证享专属优惠。",featured:!0,status:"APPROVED",rejectReason:null,reviewedAt:null,createdAt:"2026-12-06T13:26:41.114Z",updatedAt:"2026-12-06T13:26:41.114Z",owner:{id:5,nickname:"鹅同学",avatarUrl:"assets/daylight/goose.png",verified:!0}}},"/api/ads":{code:0,data:[],message:"ok"},"/api/modules":{code:0,data:[],message:"ok"}};
