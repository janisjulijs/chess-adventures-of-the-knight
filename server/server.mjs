// Custom Floors server: accounts, published floors, search, reports and moderation.
// No packages to install: Node 22.13+ and the game's own engine.js next to this file.
import http from 'node:http';
import net from 'node:net';
import tls from 'node:tls';
import {readFileSync, existsSync, mkdirSync, readdirSync, unlinkSync, chmodSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {randomBytes, randomInt, scrypt, timingSafeEqual, createHash, randomUUID} from 'node:crypto';
import {promisify} from 'node:util';
import {DatabaseSync} from 'node:sqlite';

const here = dirname(fileURLToPath(import.meta.url)), env = process.env;
const DATA = env.KNIGHT_DATA || join(here, 'data'), PORT = +(env.KNIGHT_PORT || 8787);
const DAY = 864e5, HIDE_AT = 3, PAGE = 24, A_DAY = 10, DEV = (env.KNIGHT_DEV || 'pleiades').toLowerCase();
mkdirSync(DATA, {recursive: true, mode: 0o700});
process.umask(0o077);
const db = new DatabaseSync(join(DATA, 'knight.db'));
db.exec(`pragma journal_mode=WAL; pragma foreign_keys=ON; pragma busy_timeout=5000;
create table if not exists users(id text primary key, name text not null, lname text not null unique, email text not null unique, pass text not null, ok integer not null default 0, admin integer not null default 0, banned integer not null default 0, at integer not null);
create table if not exists sessions(hash text primary key, user text not null references users(id) on delete cascade, at integer not null);
create table if not exists codes(user text not null references users(id) on delete cascade, kind text not null, hash text not null, tries integer not null default 0, at integer not null, primary key(user,kind));
create table if not exists floors(id text primary key, user text not null references users(id) on delete cascade, name text not null, search text not null, land integer not null, w integer not null, h integer not null, def text not null, sig text not null, turns integer not null, moves text not null, plays integer not null default 0, wins integer not null default 0, reports integer not null default 0, state text not null default 'new', at integer not null);
create index if not exists floors_new on floors(state, at desc);
create index if not exists floors_sig on floors(sig);
create table if not exists reports(floor text not null references floors(id) on delete cascade, who text not null, why text not null, at integer not null, primary key(floor, who));
create table if not exists plays(floor text not null references floors(id) on delete cascade, who text not null, won integer not null default 0, primary key(floor, who));
create table if not exists log(at integer not null, who text not null, act text not null, what text not null);`);
// 2.8: likes, and the time the developer liked a floor
{ const has = db.prepare('pragma table_info(floors)').all().map(c => c.name); for (const c of ['likes', 'dev']) if (!has.includes(c)) db.exec(`alter table floors add column ${c} integer not null default 0`) }
db.exec(`create table if not exists likes(floor text not null references floors(id) on delete cascade, who text not null, user text references users(id) on delete cascade, ip text not null, at integer not null, primary key(floor, who));
create index if not exists likes_user on likes(user);
create index if not exists floors_likes on floors(likes desc);
create index if not exists floors_search on floors(search);
create trigger if not exists like_in after insert on likes begin update floors set likes=likes+1 where id=new.floor; end;
create index if not exists log_who on log(who, act, at);
create trigger if not exists like_out after delete on likes begin update floors set likes=likes-1 where id=old.floor; end;`);
if (!db.prepare('pragma table_info(plays)').all().some(c => c.name === 'ip')) db.exec(`alter table plays add column ip text not null default ''`);
// 2.8.2: names a moderator changed. The old one still logs its owner in, and nobody else can take it.
db.exec('create table if not exists olds(lname text primary key, user text not null references users(id) on delete cascade, at integer not null)');
if (!db.prepare('pragma table_info(users)').all().some(c => c.name === 'told')) db.exec(`alter table users add column told text not null default ''`);
try { chmodSync(join(DATA, 'knight.db'), 0o600) } catch {}
const Q = {}, q = s => Q[s] ??= db.prepare(s), one = (s, ...a) => q(s).get(...a), all = (s, ...a) => q(s).all(...a), run = (s, ...a) => q(s).run(...a);
const {proves} = new Function(readFileSync(existsSync(join(here, 'engine.js')) ? join(here, 'engine.js') : join(here, '../src/engine.js'), 'utf8') + ';return{proves}')();

class Oops extends Error { constructor(code, status = 400) { super(code); this.status = status } }
const need = (x, code, status) => { if (!x) throw new Oops(code, status) };
// Two floors are the same if the ground, the things on it and the enemies with their routes are the same. The order they were put down in doesn't matter.
const mark = d => sha(JSON.stringify([d.map, d.foes.map(f => f.join(' ')).sort()]));
const sha = s => createHash('sha256').update(s).digest('hex');

// ---- Passwords: salted scrypt, a few at a time so a flood of logins can't use up the memory
const kdf = promisify(scrypt), COST = {N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024};
let busy = 0; const line = [];
async function hashIt(pw, salt) { if (busy >= 2) { need(line.length < 40, 'busy', 503); await new Promise(r => line.push(r)) } busy++; try { return await kdf(pw.normalize('NFKC'), salt, 32, COST) } finally { busy--; line.shift()?.() } }
const seal = async pw => { const s = randomBytes(16); return s.toString('hex') + ':' + (await hashIt(pw, s)).toString('hex') };
const fits = async (pw, sealed) => { const [s, h] = sealed.split(':'); return timingSafeEqual(await hashIt(pw, Buffer.from(s, 'hex')), Buffer.from(h, 'hex')) };
const DUMMY = await seal(randomBytes(12).toString('hex'));

// ---- Limits per address and per account, kept in memory
const hits = new Map();
function limit(key, n, ms) { const now = Date.now(), a = (hits.get(key) || []).filter(t => t > now - ms); need(a.length < n, 'slow', 429); a.push(now); hits.set(key, a) }
setInterval(() => { const now = Date.now(); for (const [k, a] of hits) if (a.at(-1) < now - DAY) hits.delete(k); run('delete from sessions where at<?', now - 180 * DAY); run('delete from codes where at<?', now - 36e5); run('delete from users where ok=0 and at<?', now - 7 * DAY) }, 36e5).unref();

// ---- Words nobody should read on a floor or in a name. Digits that stand in for letters are read as letters.
const RUDE = ['fuck', 'fuk', 'shit', 'cunt', 'nigger', 'nigga', 'faggot', 'bitch', 'whore', 'pussy', 'penis', 'vagina', 'porn', 'hitler', 'blowjob', 'rapist', 'retard', 'pizd', 'dirsa', 'pimpis', 'хуй', 'хуе', 'пизд', 'бляд', 'ебат', 'пидор', 'suka blyat'].map(w => w.replace(/ /g, ''));
const plain = s => s.toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '').replace(/[013457@$!|]/g, c => ({0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', '@': 'a', $: 's', '!': 'i', '|': 'i'})[c]).replace(/[^\p{L}]/gu, '');
const rude = s => { const p = plain(s), z = p.replace(/(.)\1+/gu, '$1'); return RUDE.some(w => p.includes(w) || z.includes(w.replace(/(.)\1+/gu, '$1')) && w.length > 4) };

// ---- Mail, only if an address to send from is set. Works with Amazon SES or any mailbox (SMTP, port 465 or 587).
const MAIL = env.SMTP_HOST ? {host: env.SMTP_HOST, port: +(env.SMTP_PORT || 465), user: env.SMTP_USER, pass: env.SMTP_PASS, from: env.MAIL_FROM, bare: env.SMTP_BARE === '1'} : null;
function mail(to, subject, text) { return new Promise((yes, no) => {
  let buf = '', wait, sock; const M = MAIL, stop = e => { clearTimeout(timer); sock?.destroy(); no(e) }, timer = setTimeout(() => stop(new Error('mail timeout')), 15000);
  const hook = s => { sock = s; s.setEncoding('utf8'); s.on('error', stop); s.on('data', d => { buf += d; const m = buf.match(/^(?:\d{3}-.*\r?\n)*(\d{3}) .*\r?\n/); if (m) { buf = ''; const w = wait; wait = null; w?.(m[1]) } }) };
  const get = ok => new Promise((r, x) => { wait = c => ok.includes(c) ? r() : x(new Error('mail said ' + c)) }), say = (l, ok) => { const p = get(ok); sock.write(l + '\r\n'); return p };
  (async () => { const safe = M.port === 465 && !M.bare; hook(safe ? tls.connect({host: M.host, port: M.port, servername: M.host}) : net.connect(M.port, M.host)); await get(['220']); await say('EHLO knight', ['250']);
    if (!safe && !M.bare) { await say('STARTTLS', ['220']); sock.removeAllListeners('data'); hook(tls.connect({socket: sock, servername: M.host})); await say('EHLO knight', ['250']) }
    if (M.user) { await say('AUTH LOGIN', ['334']); await say(Buffer.from(M.user).toString('base64'), ['334']); await say(Buffer.from(M.pass).toString('base64'), ['235']) }
    await say(`MAIL FROM:<${M.from}>`, ['250']); await say(`RCPT TO:<${to}>`, ['250', '251']); await say('DATA', ['354']);
    await say([`From: Chess Adventures of the Knight <${M.from}>`, `To: <${to}>`, `Subject: ${subject}`, `Date: ${new Date().toUTCString()}`, `Message-ID: <${randomUUID()}@${M.from.split('@')[1]}>`, 'MIME-Version: 1.0', 'Content-Type: text/plain; charset=utf-8', '', text, '.'].join('\r\n'), ['250']);
    clearTimeout(timer); sock.end('QUIT\r\n'); yes() })().catch(stop) }) }
async function sendCode(u, kind) { limit('mail:' + u.id, 4, 36e5); const c = String(randomInt(1e6)).padStart(6, '0'); run('insert or replace into codes(user,kind,hash,tries,at) values(?,?,?,0,?)', u.id, kind, sha(u.id + kind + c), Date.now());
  await mail(u.email, kind === 'new' ? `${c} is your code` : `${c} resets your password`, `Hi ${u.name},\r\n\r\nYour code is ${c}. Type it in the game. It works for one hour.\r\n\r\nIf this wasn't you, you can ignore this email.`) }
function useCode(u, kind, code) { const c = u && one('select * from codes where user=? and kind=?', u.id, kind); need(c && c.at > Date.now() - 36e5 && c.tries < 6, 'code'); run('update codes set tries=tries+1 where user=? and kind=?', u.id, kind); need(c.hash === sha(u.id + kind + String(code)), 'code'); run('delete from codes where user=? and kind=?', u.id, kind) }

// ---- What people may send
const text = (v, max) => { need(typeof v === 'string' && v.length <= max, 'bad'); return v };
const goodName = v => { const n = text(v, 40).trim(); need(/^[A-Za-z0-9_]{3,16}$/.test(n), 'name'); need(!rude(n), 'rude'); return n };
const goodMail = v => { const e = text(v, 200).trim().toLowerCase(); need(e.length < 120 && /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(e), 'email'); return e };
const goodPass = v => { need(typeof v === 'string' && v.length >= 8 && v.length <= 100, 'pass'); return v };
// Everything put on the board: enemies, and every square that isn't plain floor, a gap, the start or the exit
const thingsIn = d => d.foes.length + d.map.join('').replace(/[. SE]/g, '').length;
const goodTitle = v => { const name = text(v, 60).replace(/[\s\p{C}]+/gu, ' ').trim(); need(name && [...name].length <= 24, 'title'); need(!rude(name), 'rude'); return name };
function goodFloor(b) {
  const name = goodTitle(b.name);
  const {land, w, h, map, foes, moves} = b, int = (v, a, z) => Number.isInteger(v) && v >= a && v <= z; need(int(land, 0, 9) && int(w, 3, 12) && int(h, 3, 12), 'bad');
  need(Array.isArray(map) && map.length === h && map.every(r => typeof r === 'string' && r.length === w && /^[. #SEcKGHRQP>v<^TBbIMLuU]+$/.test(r)), 'bad');
  const m = map.join(''); need(m.split('S').length === 2 && m.split('E').length <= 2 && [1, 3].includes(m.split('P').length), 'bad');
  need(Array.isArray(foes) && foes.length <= 14 && foes.every(f => Array.isArray(f) && f.length === 2 && /^[prbnqk]$/.test(f[0]) && typeof f[1] === 'string' && f[1].length < 120 && /^\d{1,2},\d{1,2}( \d{1,2},\d{1,2}){0,14}( ~)?$/.test(f[1]) && f[1].replace(' ~', '').split(' ').every(c => { const [x, y] = c.split(',').map(Number); return x < w && y < h })), 'bad');
  need(Array.isArray(moves) && moves.length > 0 && moves.length <= 400 && moves.every(a => a === 'wait' || Array.isArray(a) && a.length === 2 && int(a[0], 0, 11) && int(a[1], 0, 11)), 'bad');
  const def = {map, foes: foes.map(f => [f[0], f[1]])}; let won = false; try { won = proves(def, moves) } catch {} need(won, 'unproven');
  return {name, land, w, h, def: JSON.stringify(def), sig: mark(def), things: thingsIn(def), turns: moves.length, moves: JSON.stringify(moves)} }

const open = u => { const t = randomBytes(32).toString('base64url'); run('insert into sessions(hash,user,at) values(?,?,?)', sha(t), u.id, Date.now()); return {token: t, ...face(u)} };
const face = u => ({name: u.name, admin: !!u.admin, banned: !!u.banned});
const row = (f, me) => ({id: f.id, name: f.name, by: f.by, land: f.land, w: f.w, h: f.h, ...JSON.parse(f.def), turns: f.turns, moves: JSON.parse(f.moves), plays: f.plays, wins: f.wins, likes: f.likes, dev: f.dev > 0, at: f.at, mine: !!me && f.user === me.id, ...(me ? {liked: !!one('select 1 from likes where floor=? and who=?', f.id, 'u:' + me.id)} : {}), ...(me?.admin ? {reports: f.reports, state: f.state} : {})});
const LIST = 'select f.*, u.name as by from floors f join users u on u.id=f.user';
for (const f of all('select id, def, sig from floors')) { const m = mark(JSON.parse(f.def)); if (m !== f.sig) run('update floors set sig=? where id=?', m, f.id) }
const UP = `f.state in ('new','ok') and u.banned=0`;
// The sections of Custom Floors: what may be in each, and in what order
const SORT = {new: ['', 'f.at desc'], top: ['', 'f.plays desc, f.at desc'], liked: [' and f.likes>0', 'f.likes desc, f.plays desc, f.at desc'], dev: [' and f.dev>0', 'f.dev desc']};
const mineOf = (me, n, from = 0) => all(LIST + ' where f.user=? order by f.at desc, f.id limit ? offset ?', me.id, n, from).map(f => ({...row(f, me), down: f.state === 'down' || f.state === 'held'}));
const BAD = `(f.state='held' or (f.state='new' and f.reports>0))`;
const badOf = (me, n, from = 0) => all(LIST + ` where ${BAD} order by f.reports desc, f.at desc, f.id limit ? offset ?`, n, from).map(f => ({...row(f, me), why: all('select why, count(*) n from reports where floor=? group by why', f.id)}));
// Two floors can't share a name. Capital letters don't make it another name.
const used = n => !!one(`select 1 from floors where search=? and state<>'down'`, n.toLowerCase());
const signed = c => { need(c.me, 'login', 401); return c.me }, boss = c => { need(c.me?.admin, 'no', 403); return c.me };
const note = (u, act, what) => run('insert into log(at,who,act,what) values(?,?,?,?)', Date.now(), u, act, what);

// Is this username someone's, now or before a moderator changed it? Returns that account.
const byName = l => one('select * from users where lname=?', l) || one('select u.* from olds o join users u on u.id=o.user where o.lname=?', l);
// What a moderator changed, kept until the player has seen it
const tell = (id, f) => { const t = JSON.parse(one('select told from users where id=?', id).told || '{}'); f(t); run('update users set told=? where id=?', JSON.stringify(t), id) };
function newTitle(f, v, by) { const name = goodTitle(v), l = name.toLowerCase(); need(!one(`select 1 from floors where search=? and state<>'down' and id<>?`, l, f.id), 'named'); if (name === f.name) return name;
  db.exec('begin'); try { run('update floors set name=?, search=? where id=?', name, l, f.id); if (by.id !== f.user) tell(f.user, t => { t.floors = [...(t.floors || []).filter(q => q[0] !== f.id), [f.id, name]].slice(-5) }); note(by.name, 'title', `${f.name} -> ${name}`); db.exec('commit') } catch (e) { db.exec('rollback'); throw e } return name }
function newName(u, v, by) { need(!u.admin, 'no', 403); const name = goodName(v), l = name.toLowerCase(), o = byName(l); need(!o || o.id === u.id, 'taken'); if (name === u.name) return name;
  db.exec('begin'); try { run('delete from olds where lname=? and user=?', l, u.id); if (l !== u.lname) run('insert or replace into olds(lname,user,at) values(?,?,?)', u.lname, u.id, Date.now()); run('update users set name=?, lname=? where id=?', name, l, u.id); tell(u.id, t => { t.name = name }); note(by.name, 'player', `${u.name} -> ${name}`); db.exec('commit') } catch (e) { db.exec('rollback'); throw e } return name }

const API = {
  'GET /health': () => ({ok: true}),
  'GET /floors': c => { limit('list:' + c.ip, 240, 6e4); const p = c.query, s = (p.get('q') || '').slice(0, 40).toLowerCase().trim(), page = Math.min(200, Math.max(0, p.get('page') | 0)), sort = p.get('sort'), like = '%' + s.replace(/[\\%_]/g, '\\$&') + '%';
    const me0 = c.me && {me: {name: c.me.name, ...(c.me.told ? {told: JSON.parse(c.me.told)} : {}), ...(c.me.admin ? {waiting: one(`select count(*) n from floors f where ${BAD}`).n} : {})}}, out = (n, floors) => ({floors, pages: Math.ceil(n / PAGE), more: (page + 1) * PAGE < n, ...me0}), from = page * PAGE;
    if (sort === 'mine') { const me = signed(c); return p.get('all') ? {floors: mineOf(me, 300), pages: 1, more: false} : out(one('select count(*) n from floors where user=?', me.id).n, mineOf(me, PAGE, from)) }
    if (sort === 'reported') { const me = boss(c); return out(one(`select count(*) n from floors f where ${BAD}`).n, badOf(me, PAGE, from)) }
    const [only, order] = SORT[Object.hasOwn(SORT, sort) ? sort : 'new'], where = ` where ${UP}${only} and (f.search like ? escape '\\' or u.lname like ? escape '\\')`;
    return out(one('select count(*) n from floors f join users u on u.id=f.user' + where, like, like).n, all(LIST + where + ` order by ${order}, f.id limit ? offset ?`, like, like, PAGE, from).map(f => row(f, c.me))) },
  'GET /names': c => { limit('name:' + c.ip, 120, 6e4); return {used: (c.query.get('n') || '').slice(0, 600).split('|').slice(0, 12).filter(n => n && used(n.trim()))} },
  'POST /seen': c => { run(`update users set told='' where id=?`, signed(c).id); return {} },
  'GET /me': c => ({...face(signed(c)), mail: !!MAIL}),
  'POST /signup': async (c, b) => { limit('try:' + c.ip, 30, 36e5); const name = goodName(b.name), email = goodMail(b.email), pass = goodPass(b.password); need(b.agree === true, 'agree');
    need(!byName(name.toLowerCase()), 'taken'); need(!one('select 1 from users where email=?', email), 'used'); limit('new:' + c.ip, 15, DAY);
    const u = {id: randomUUID(), name, email}, sealed = await seal(pass); try { run('insert into users(id,name,lname,email,pass,ok,at) values(?,?,?,?,?,?,?)', u.id, name, name.toLowerCase(), email, sealed, MAIL ? 0 : 1, Date.now()) } catch { throw new Oops('taken') }
    if (!MAIL) return open(one('select * from users where id=?', u.id));
    try { await sendCode(u, 'new') } catch (e) { run('delete from users where id=?', u.id); console.error('mail:', e.message); throw new Oops('mail', 503) } return {verify: true, email} },
  'POST /verify': (c, b) => { limit('code:' + c.ip, 30, 36e5); const u = one('select * from users where email=?', goodMail(b.email)); useCode(u, 'new', b.code); run('update users set ok=1 where id=?', u.id); return open(u) },
  'POST /login': async (c, b) => { const id = text(b.who, 200).trim().toLowerCase(), pw = text(b.password, 200); limit('login:' + c.ip, 30, 9e5); limit('login:' + id, 12, 9e5); const u = one('select * from users where email=?', id) || byName(id), ok = await fits(pw, u ? u.pass : DUMMY); need(u && ok, 'wrong', 401);
    if (!u.ok && MAIL) { await sendCode(u, 'new').catch(e => { if (e instanceof Oops) throw e; throw new Oops('mail', 503) }); return {verify: true, email: u.email} } return open(u) },
  'POST /logout': c => { if (c.me) run('delete from sessions where hash=?', c.hash); return {} },
  'POST /forgot': async (c, b) => { need(MAIL, 'nomail'); limit('forgot:' + c.ip, 8, 36e5); const u = one('select * from users where email=?', goodMail(b.email)); if (u) sendCode(u, 'reset').catch(e => console.error('mail:', e.message)); return {} },
  'POST /reset': async (c, b) => { limit('code:' + c.ip, 30, 36e5); const pass = goodPass(b.password), u = one('select * from users where email=?', goodMail(b.email)); useCode(u, 'reset', b.code); run('update users set pass=?, ok=1 where id=?', await seal(pass), u.id); run('delete from sessions where user=?', u.id); return open(u) },
  'POST /leave': async (c, b) => { const me = signed(c); limit('login:' + me.id, 12, 9e5); need(await fits(text(b.password, 200), me.pass), 'wrong', 401); if (me.lname === DEV) run('update floors set dev=0'); run('delete from users where id=?', me.id); return {} },
  'POST /publish': (c, b) => { const me = signed(c); need(!me.banned, 'banned', 403); limit('pub:' + me.id, 40, 36e5); const f = goodFloor(b), old = b.old ? one('select * from floors where id=? and user=?', text(b.old, 60), me.id) : null;
    // a published floor never changes. Versions before 2.8 could edit it: the same floor stays as it is, a changed one becomes a new floor
    const late = !(b.v >= 2); if (late && old && old.sig === f.sig && old.state !== 'down') return {id: old.id};
    const twin = one('select * from floors where sig=?', f.sig); need(!twin, twin?.state === 'down' ? 'removed' : 'copy'); need(late || f.things >= Math.max(f.w, f.h), 'few'); need(Math.max(one('select count(*) n from floors where user=? and at>?', me.id, Date.now() - DAY).n, one(`select count(*) n from log where who=? and act='post' and at>?`, me.id, Date.now() - DAY).n) < A_DAY, late ? 'slow' : 'daily', 429); need(one('select count(*) n from floors where user=?', me.id).n < 300, 'full');
    need(!old || old.state !== 'down', 'removed'); if (late) { const base = f.name.replace(/ \d+$/, ''); for (let n = 2; used(f.name); n++) f.name = [...base].slice(0, 23 - String(n).length).join('').trim() + ' ' + n } need(!used(f.name), 'named');
    const id = randomBytes(9).toString('base64url'); run('insert into floors(id,user,name,search,land,w,h,def,sig,turns,moves,state,at) values(?,?,?,?,?,?,?,?,?,?,?,?,?)', id, me.id, f.name, f.name.toLowerCase(), f.land, f.w, f.h, f.def, f.sig, f.turns, f.moves, old?.state === 'held' ? 'held' : 'new', Date.now()); note(me.id, 'post', id);   // deleting a floor doesn't give the day's turn back
    return {id} },
  'POST /remove': (c, b) => { const me = signed(c), f = one('select * from floors where id=? and user=?', text(b.id, 60), me.id); need(f, 'gone', 404); if (f.state !== 'down') run('delete from floors where id=?', f.id); return {} },
  // One play and one win per player, however often they play. Without an account the phone is the player, and one address counts as ten at most.
  'POST /played': (c, b) => { limit('play:' + c.ip, 240, 36e5); const f = one(`select id from floors where id=? and state in ('new','ok')`, text(b.id, 60)); if (!f) return {}; const phone = 'd:' + sha('play' + text(b.device ?? '', 80)).slice(0, 32), w = c.me ? 'u:' + c.me.id : phone, ip = sha('p' + c.ip).slice(0, 32), won = b.won === true ? 1 : 0;
    const p = one('select who, won from plays where floor=? and who in (?,?) order by won desc', f.id, w, phone);
    if (!p) { if (!c.me && one(`select count(*) n from plays where floor=? and ip=? and who like 'd:%'`, f.id, ip).n >= 10) return {}; run('insert into plays(floor,who,won,ip) values(?,?,?,?)', f.id, w, won, ip); run('update floors set plays=plays+1, wins=wins+? where id=?', won, f.id) } else if (won && !p.won) { run('update plays set won=1 where floor=? and who=?', f.id, p.who); run('update floors set wins=wins+1 where id=?', f.id) } return {} },
  // A like, or taking it back. Without an account it belongs to the phone, and one address can't give a floor more than five.
  'POST /like': (c, b) => { limit('like:' + c.ip, 120, 36e5); const f = one(LIST + ` where f.id=? and ${UP}`, text(b.id, 60)); need(f, 'gone', 404); const me = c.me; need(!me?.banned, 'banned', 403); need(!me || f.user !== me.id, 'own'); need(/^[a-z0-9]{12,60}$/.test(text(b.device ?? '', 80)), 'bad');
    const phone = 'd:' + sha('like' + b.device).slice(0, 32), w = me ? 'u:' + me.id : phone, ip = sha('l' + c.ip).slice(0, 32), dev = me?.lname === DEV;
    run('delete from likes where floor=? and who in (?,?)', f.id, w, phone);
    if (b.on === true) { need(me || one('select count(*) n from likes where floor=? and ip=? and user is null', f.id, ip).n < 5, 'slow', 429); run('insert into likes(floor,who,user,ip,at) values(?,?,?,?,?)', f.id, w, me?.id ?? null, ip, Date.now()) }
    if (dev) run('update floors set dev=? where id=?', b.on === true ? Date.now() : 0, f.id); const n = one('select likes, dev from floors where id=?', f.id); return {likes: n.likes, dev: n.dev > 0} },
  'POST /report': (c, b) => { limit('rep:' + c.ip, 15, DAY); need(['name', 'drawing', 'player', 'other'].includes(b.why), 'bad'); const f = one(`select * from floors where id=? and state in ('new','ok')`, text(b.id, 60)); need(f, 'gone', 404);
    // one report per account or per address, so one person can't hide a floor alone
    const r = run('insert or ignore into reports(floor,who,why,at) values(?,?,?,?)', f.id, c.me ? 'u:' + c.me.id : 'i:' + sha('r' + c.ip).slice(0, 32), b.why, Date.now()); if (r.changes) { run('update floors set reports=reports+1 where id=?', f.id); if (f.state === 'new' && f.reports + 1 >= HIDE_AT) run(`update floors set state='held' where id=?`, f.id) } return {} },
  'POST /mod': (c, b) => { const me = boss(c), f = one('select * from floors where id=?', text(b.id, 60)); need(f, 'gone', 404); const u = one('select * from users where id=?', f.user);
    if (b.act === 'ok') { run(`update floors set state='ok', reports=0 where id=?`, f.id); run('delete from reports where floor=?', f.id) } else if (b.act === 'down') run(`update floors set state='down' where id=?`, f.id);
    else if (b.act === 'title') return {name: newTitle(f, b.name, me)}; else if (b.act === 'player') return {name: newName(u, b.name, me)};
    else if (b.act === 'ban') { need(!u.admin, 'no', 403); run(`update floors set state='down' where id=?`, f.id); run('update users set banned=1 where id=?', u.id); run('delete from sessions where user=?', u.id) } else throw new Oops('bad'); note(me.name, b.act, `${f.name} by ${u.name}`); return {} },
};

function backup() { const dir = join(DATA, 'backups'); mkdirSync(dir, {recursive: true}); const file = join(dir, new Date().toISOString().slice(0, 10) + '.db'); try { unlinkSync(file) } catch {} db.exec(`vacuum into '${file.replace(/'/g, "''")}'`); const L = readdirSync(dir).filter(f => /^\d{4}-\d\d-\d\d\.db$/.test(f)).sort(); for (const f of L.slice(0, -14)) unlinkSync(join(dir, f)); return file }

// ---- Typed on the server itself: node server.mjs admin NAME
const CMD = {
  admin: n => run('update users set admin=1 where lname=?', n).changes ? n + ' can now remove floors and ban people' : 'No such name',
  unadmin: n => run('update users set admin=0 where lname=?', n).changes ? 'Done' : 'No such name',
  ban: n => { const u = one('select id from users where lname=?', n); if (!u) return 'No such name'; run('update users set banned=1 where id=?', u.id); run('delete from sessions where user=?', u.id); return 'Banned ' + n },
  unban: n => run('update users set banned=0 where lname=?', n).changes ? 'Done' : 'No such name',
  password: async n => { const u = one('select id from users where lname=?', n); if (!u) return 'No such name'; const p = randomBytes(6).toString('base64url'); run('update users set pass=? where id=?', await seal(p), u.id); run('delete from sessions where user=?', u.id); return `New password for ${n}: ${p}` },
  list: () => all('select name, admin, banned, (select count(*) from floors f where f.user=users.id) floors from users order by at desc limit 100').map(u => `${u.name}  ${u.floors} floors${u.admin ? '  admin' : ''}${u.banned ? '  banned' : ''}`).join('\n') || 'Nobody yet',
  rename: (n, to) => { const u = byName(n); return u ? `${u.name} is now ${newName(u, to, {id: '', name: 'server'})}` : 'No such name' },
  floor: (n, to) => { const f = one(`select * from floors where search=? and state<>'down'`, n); return f ? `${f.name} is now ${newTitle(f, to, {id: '', name: 'server'})}` : 'No such floor' },
  reports: () => badOf({admin: 1, id: ''}, 100).map(f => `${f.name}  by ${f.by}  ${f.why.map(w => w.why + ' ' + w.n).join(', ')}${f.state === 'held' ? '  (hidden)' : ''}`).join('\n') || 'No reports',
  renames: () => all(`select * from log where act in ('title','player') order by at desc limit 50`).map(l => `${new Date(l.at).toISOString().slice(0, 16).replace('T', ' ')}  ${l.act === 'title' ? 'floor' : 'player'}  ${l.what}  (${l.who})`).join('\n') || 'Nothing renamed yet',
  backup: () => 'Saved ' + backup(),
};
const [, , cmd, arg = '', to = ''] = process.argv;
if (cmd) { console.log(Object.hasOwn(CMD, cmd) ? await (async () => CMD[cmd](arg.toLowerCase(), to))().catch(e => { if (e instanceof Oops) return {taken: 'That username is taken', named: 'Another floor has that name', rude: 'That name has a rude word in it', name: 'A username is 3 to 16 letters, numbers or _', title: 'A floor name is 1 to 24 characters', no: 'Admins keep their name'}[e.message] || e.message; throw e }) : 'Commands: ' + Object.keys(CMD).join(', ')); process.exit(0) }

const HEAD = {'content-type': 'application/json; charset=utf-8', 'access-control-allow-origin': '*', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff'};
const server = http.createServer(async (req, res) => {
  const send = (st, o) => { res.writeHead(st, HEAD); res.end(JSON.stringify(o)) };
  if (req.method === 'OPTIONS') { res.writeHead(204, {...HEAD, 'access-control-allow-methods': 'GET, POST', 'access-control-allow-headers': 'authorization, content-type', 'access-control-max-age': '86400'}); res.end(); return }
  try { const url = new URL(req.url, 'http://x'), f = Object.hasOwn(API, req.method + ' ' + url.pathname) && API[req.method + ' ' + url.pathname]; need(f, 'nothing', 404);
    // only Caddy on this machine can reach us, and it puts the real address last
    const c = {query: url.searchParams, ip: (req.headers['x-forwarded-for'] || '').split(',').pop().trim() || req.socket.remoteAddress, me: null}, t = /^Bearer ([\w-]{20,100})$/.exec(req.headers.authorization || '')?.[1];
    if (t) { c.hash = sha(t); const s = one('select * from sessions where hash=?', c.hash); if (s) { c.me = one('select * from users where id=?', s.user); if (s.at < Date.now() - DAY) run('update sessions set at=? where hash=?', Date.now(), c.hash) } }
    let b = {}; if (req.method === 'POST') { const P = []; let n = 0; for await (const d of req) { n += d.length; need(n <= 32768, 'big', 413); P.push(d) } try { b = JSON.parse(Buffer.concat(P).toString() || '{}') } catch { throw new Oops('bad') } need(b && typeof b === 'object' && !Array.isArray(b), 'bad') }
    send(200, await f(c, b))
  } catch (e) { if (e instanceof Oops) send(e.status, {error: e.message}); else { console.error(e); if (!res.headersSent) send(500, {error: 'server'}) } }
});
server.requestTimeout = 15000; server.headersTimeout = 10000;
server.listen(PORT, '127.0.0.1', () => console.log('Custom Floors on', PORT, MAIL ? 'with email codes' : 'without email'));
setInterval(backup, DAY).unref();
for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => { server.close(() => { db.close(); process.exit(0) }); setTimeout(() => process.exit(0), 3000).unref() });
