// 最終版 firestore.rules のエミュレーター検証（本番非接続・demo-gurupo-qa のみ）
// 認証用の環境変数は使わない。firebase deploy は行わない。
//
// uid について:
// キムラタカトシの実 uid は作業跡・照合メモから見つからなかったため、テスト用の仮 uid で同じ形を再現している。
// Bot用「木村」（タスク記載の uid。ローカルファイルでは再確認できず）は、最初の管理者ではない管理者役の仮 uid で再現する。
// 本番の値は書き込まない。
//
// 画面との整合（#20 / #28 / 現行 AdminPanel.tsx・authService.updateMemberAccess）:
// 承認は { approved: true }、権限変更は { role }、停止・再開は { active }。本人更新は botMeetEnabled / botMeetLink のみ。
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import {
  doc, getDoc, getDocs, collection, setDoc, updateDoc, addDoc, deleteDoc, deleteField,
  runTransaction, writeBatch, serverTimestamp, setLogLevel,
} from 'firebase/firestore';
setLogLevel('silent');

const RULES = process.env.RULES || new URL('../firestore.rules', import.meta.url).pathname;
const PROJECT = 'demo-gurupo-qa';
let env;
const ISO = '2026-12-05T10:00:00.000Z';
const FUT = '2027-01-01T00:00:00.000Z';
const dbOf = (uid) => env.authenticatedContext(uid).firestore();
const anon = () => env.unauthenticatedContext().firestore();

const profile = (uid, over = {}) => ({
  uid, name: 'T ' + uid, email: uid + '@example.com', role: 'member', approved: false,
  active: true, loginMethod: 'email', createdAt: ISO, ...over,
});
const invite = (code, over = {}) => ({
  code, createdByUid: 'riku', createdByName: 'りく', maxUses: 20, usedCount: 0,
  expiresAt: FUT, revoked: false, createdAt: ISO, ...over,
});

async function seed({ bootstrap = true } = {}) {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    if (bootstrap) await setDoc(doc(db, 'meta', 'bootstrap'), { firstAdminUid: 'riku', createdAt: ISO });
    await setDoc(doc(db, 'users', 'riku'), profile('riku', { role: 'admin', approved: true }));
    await setDoc(doc(db, 'users', 'adm2'), profile('adm2', { role: 'admin', approved: true }));
    await setDoc(doc(db, 'users', 'mgr'), profile('mgr', { role: 'manager', approved: true }));
    await setDoc(doc(db, 'users', 'mem'), profile('mem', { approved: true }));
    await setDoc(doc(db, 'users', 'mem2'), profile('mem2', { approved: true }));
    await setDoc(doc(db, 'users', 'pend'), profile('pend', { approved: false }));
    await setDoc(doc(db, 'users', 'inact'), profile('inact', { approved: true, active: false }));
    await setDoc(doc(db, 'invites', 'GOOD'), invite('GOOD'));
    await setDoc(doc(db, 'invites', 'UNLIM'), invite('UNLIM', { maxUses: null }));
    await setDoc(doc(db, 'invites', 'REVOKED'), invite('REVOKED', { revoked: true }));
    await setDoc(doc(db, 'invites', 'FULL'), invite('FULL', { maxUses: 2, usedCount: 2 }));
    await setDoc(doc(db, 'invites', 'LAST'), invite('LAST', { maxUses: 2, usedCount: 1 }));
    await setDoc(doc(db, 'stores', 's1'), { name: 'S1', ownerUid: 'mem', status: '未対応' });
    await setDoc(doc(db, 'stores', 's2'), { name: 'S2', ownerUid: 'mem2', status: '未対応' });
    await setDoc(doc(db, 'recordings', 'r1'), { ownerUid: 'mem', title: 'r1' });
  });
}

// アプリ (authService.ensureUserProfile) と同じ形のトランザクション。mode: 'new' = 提案どおりの画面側
async function registerTx(db, uid, code, { extra = {}, override = {}, invUpdate, skipInv = false, skipUser = false } = {}) {
  const userRef = doc(db, 'users', uid);
  const invRef = code ? doc(db, 'invites', code) : null;
  return runTransaction(db, async (tx) => {
    await tx.get(userRef);
    await tx.get(doc(db, 'meta', 'bootstrap'));
    let inv;
    if (invRef) { inv = (await tx.get(invRef)).data(); }
    if (invRef && !skipInv) tx.update(invRef, invUpdate ?? { usedCount: (inv?.usedCount ?? 0) + 1 });
    if (!skipUser) tx.set(userRef, { ...profile(uid, code ? { inviteCode: code } : {}), ...extra, ...override });
  });
}

describe(`最終版 firestore.rules [${RULES}]`, function () {
  this.timeout(30000);
  before(async () => {
    for (const k of ['GOOGLE_APPLICATION_CREDENTIALS', 'FIREBASE_TOKEN']) assert.equal(process.env[k], undefined);
    env = await initializeTestEnvironment({
      projectId: PROJECT,
      firestore: { rules: fs.readFileSync(RULES, 'utf8'), host: '127.0.0.1', port: Number(process.env.FIRESTORE_EMULATOR_PORT || 8099) },
    });
  });
  after(async () => { await env?.cleanup(); });
  beforeEach(async () => { await seed(); });

  // ---- 公開前確認（仮 uid。画面が実際に書く項目で確かめる） ----
  const FIRST = 'uid-kimura-takatoshi'; // キムラタカトシ役（仮）
  const BOT_ADMIN = 'uid-bot-kimura'; // firstAdmin ではない管理者（Bot用「木村」/アプリエンジニア役の仮）
  const MGR = 'uid-manager';
  const MEM = 'uid-member-approved';
  const PEND = 'uid-member-pending';
  async function seedPublishCheck() {
    await env.clearFirestore();
    await env.withSecurityRulesDisabled(async (ctx) => {
      const db = ctx.firestore();
      await setDoc(doc(db, 'meta', 'bootstrap'), { firstAdminUid: FIRST, createdAt: ISO });
      await setDoc(doc(db, 'users', FIRST), profile(FIRST, { name: 'キムラタカトシ', role: 'admin', approved: true }));
      await setDoc(doc(db, 'users', BOT_ADMIN), profile(BOT_ADMIN, { name: 'アプリエンジニア', role: 'admin', approved: true }));
      await setDoc(doc(db, 'users', MGR), profile(MGR, { role: 'manager', approved: true }));
      await setDoc(doc(db, 'users', MEM), profile(MEM, { approved: true }));
      await setDoc(doc(db, 'users', PEND), profile(PEND, { approved: false }));
      await setDoc(doc(db, 'stores', 's-pub'), { name: 'S', ownerUid: MEM, status: '未対応' });
      await setDoc(doc(db, 'schedules', 'sch-pub'), { ownerUid: MEM, title: '予定' });
      await setDoc(doc(db, 'visits', 'v-pub'), { ownerUid: MEM, title: '訪問' });
      await setDoc(doc(db, 'announcements', 'a-pub'), { title: 'お知らせ', body: 'b' });
      await setDoc(doc(db, 'recordings', 'r-pub'), { ownerUid: MEM, title: '録音' });
    });
  }

  describe('公開前確認: firstAdminUid＝キムラタカトシ役（仮uid）', () => {
    beforeEach(async () => { await seedPublishCheck(); });

    it('A1 キムラタカトシ役: 参加待ちの承認（画面どおり { approved: true }）が通る', async () => {
      await assertSucceeds(updateDoc(doc(dbOf(FIRST), 'users', PEND), { approved: true }));
    });
    it('A2 キムラタカトシ役: 他ユーザーの権限変更（画面どおり { role }）が通る', async () => {
      await assertSucceeds(updateDoc(doc(dbOf(FIRST), 'users', MEM), { role: 'manager' }));
      await assertSucceeds(updateDoc(doc(dbOf(FIRST), 'users', MGR), { role: 'admin' }));
    });
    it('A3 firstAdminでない管理者（Bot用「木村」役）: 承認も権限変更も拒否', async () => {
      await assertFails(updateDoc(doc(dbOf(BOT_ADMIN), 'users', PEND), { approved: true }));
      await assertFails(updateDoc(doc(dbOf(BOT_ADMIN), 'users', MEM), { role: 'admin' }));
      await assertFails(updateDoc(doc(dbOf(BOT_ADMIN), 'users', MEM), { role: 'manager' }));
    });
    it('A4 一般メンバー: 承認も権限変更も拒否', async () => {
      await assertFails(updateDoc(doc(dbOf(MEM), 'users', PEND), { approved: true }));
      await assertFails(updateDoc(doc(dbOf(MEM), 'users', MEM), { role: 'manager' }));
      await assertFails(updateDoc(doc(dbOf(MEM), 'users', FIRST), { role: 'member' }));
    });
    it('A5 未承認ユーザー: 承認も権限変更も拒否（自分の approved を true にするのも拒否）', async () => {
      await assertFails(updateDoc(doc(dbOf(PEND), 'users', PEND), { approved: true }));
      await assertFails(updateDoc(doc(dbOf(PEND), 'users', MEM), { role: 'admin' }));
      await assertFails(updateDoc(doc(dbOf(PEND), 'users', PEND), { role: 'admin' }));
    });
    it('A6 全承認済みメンバー（isActiveApproved）の閲覧は通る。未承認は一覧・他人の業務データは拒否', async () => {
      for (const uid of [FIRST, BOT_ADMIN, MGR, MEM]) {
        await assertSucceeds(getDocs(collection(dbOf(uid), 'users')));
        await assertSucceeds(getDoc(doc(dbOf(uid), 'users', PEND)));
        await assertSucceeds(getDoc(doc(dbOf(uid), 'stores', 's-pub')));
        await assertSucceeds(getDoc(doc(dbOf(uid), 'schedules', 'sch-pub')));
        await assertSucceeds(getDoc(doc(dbOf(uid), 'visits', 'v-pub')));
        await assertSucceeds(getDoc(doc(dbOf(uid), 'announcements', 'a-pub')));
        await assertSucceeds(getDoc(doc(dbOf(uid), 'recordings', 'r-pub')));
      }
      await assertFails(getDocs(collection(dbOf(PEND), 'users')));
      await assertFails(getDoc(doc(dbOf(PEND), 'stores', 's-pub')));
      await assertFails(getDoc(doc(dbOf(PEND), 'schedules', 'sch-pub')));
      await assertFails(getDoc(doc(dbOf(PEND), 'visits', 'v-pub')));
      await assertFails(getDoc(doc(dbOf(PEND), 'announcements', 'a-pub')));
      await assertFails(getDoc(doc(dbOf(PEND), 'recordings', 'r-pub')));
      // 未承認でも自分の users ドキュメントは get できる（現行どおり）
      await assertSucceeds(getDoc(doc(dbOf(PEND), 'users', PEND)));
    });
    it('A7 画面の停止・再開 { active }: キムラタカトシ役は通る。他の管理者は最初の管理者以外なら通る', async () => {
      await assertSucceeds(updateDoc(doc(dbOf(FIRST), 'users', MEM), { active: false }));
      await assertSucceeds(updateDoc(doc(dbOf(BOT_ADMIN), 'users', MEM), { active: true }));
      await assertFails(updateDoc(doc(dbOf(BOT_ADMIN), 'users', FIRST), { active: false }));
      await assertFails(updateDoc(doc(dbOf(MEM), 'users', MEM), { active: false }));
    });
  });


  describe('項目1: 自分で approved/role/active を上げられない', () => {
    it('1a create: role=admin, approved=true（bootstrap 済み）を拒否', async () => {
      await assertFails(setDoc(doc(dbOf('new1'), 'users', 'new1'), profile('new1', { role: 'admin', approved: true })));
    });
    it('1b create: role=member, approved=true を拒否', async () => {
      await assertFails(setDoc(doc(dbOf('new1'), 'users', 'new1'), profile('new1', { approved: true })));
    });
    it('1c create: role=admin, approved=false を拒否', async () => {
      await assertFails(setDoc(doc(dbOf('new1'), 'users', 'new1'), profile('new1', { role: 'admin' })));
    });
    it('1d create: role=manager を拒否', async () => {
      await assertFails(setDoc(doc(dbOf('new1'), 'users', 'new1'), profile('new1', { role: 'manager' })));
    });
    it('1e create: active=false を拒否 / 余計な項目(isAdmin)を拒否 / uid 不一致を拒否', async () => {
      await assertFails(setDoc(doc(dbOf('new1'), 'users', 'new1'), profile('new1', { active: false })));
      await assertFails(setDoc(doc(dbOf('new1'), 'users', 'new1'), { ...profile('new1'), isAdmin: true }));
      await assertFails(setDoc(doc(dbOf('new1'), 'users', 'new1'), profile('other')));
      await assertFails(setDoc(doc(dbOf('new1'), 'users', 'new2'), profile('new2')));
    });
    it('1f create: 未承認メンバー（招待なし）は通る', async () => {
      await assertSucceeds(setDoc(doc(dbOf('new1'), 'users', 'new1'), profile('new1')));
    });
    it('1g create: 未ログインは拒否', async () => {
      await assertFails(setDoc(doc(anon(), 'users', 'new1'), profile('new1')));
    });
    it('1h update: 未承認ユーザーが自分の approved を true に（旧アプリの tx.update 相当）を拒否', async () => {
      await assertFails(updateDoc(doc(dbOf('pend'), 'users', 'pend'), { approved: true }));
    });
    it('1i update: member が自分の role を admin/manager に、approved を false にするのを拒否', async () => {
      await assertFails(updateDoc(doc(dbOf('mem'), 'users', 'mem'), { role: 'admin' }));
      await assertFails(updateDoc(doc(dbOf('mem'), 'users', 'mem'), { role: 'manager' }));
      await assertFails(updateDoc(doc(dbOf('mem'), 'users', 'mem'), { approved: false }));
    });
    it('1j update: 自分の active / uid / inviteCode / createdAt の変更を拒否', async () => {
      await assertFails(updateDoc(doc(dbOf('inact'), 'users', 'inact'), { active: true }));
      await assertFails(updateDoc(doc(dbOf('mem'), 'users', 'mem'), { active: false }));
      await assertFails(updateDoc(doc(dbOf('mem'), 'users', 'mem'), { uid: 'riku' }));
      await assertFails(updateDoc(doc(dbOf('mem'), 'users', 'mem'), { inviteCode: 'GOOD' }));
      await assertFails(updateDoc(doc(dbOf('mem'), 'users', 'mem'), { createdAt: '2020-01-01' }));
    });
    it('1k update: approved / role を deleteField で消すのを拒否', async () => {
      await assertFails(updateDoc(doc(dbOf('mem'), 'users', 'mem'), { approved: deleteField() }));
      await assertFails(updateDoc(doc(dbOf('mem'), 'users', 'mem'), { role: deleteField() }));
    });
    it('1l update: setDoc(merge) / 全置換で権限を上げるのを拒否', async () => {
      await assertFails(setDoc(doc(dbOf('pend'), 'users', 'pend'), { approved: true }, { merge: true }));
      await assertFails(setDoc(doc(dbOf('mem'), 'users', 'mem'), profile('mem', { role: 'admin', approved: true })));
    });
    it('1m update: 他人の doc は member / manager / 未承認とも更新不可', async () => {
      await assertFails(updateDoc(doc(dbOf('mem'), 'users', 'pend'), { approved: true }));
      await assertFails(updateDoc(doc(dbOf('mgr'), 'users', 'pend'), { approved: true }));
      await assertFails(updateDoc(doc(dbOf('pend'), 'users', 'mem'), { name: 'x' }));
    });
    it('1n delete: 本人・member・他の管理者は自分/他人の doc を削除できない（りくさんは可）', async () => {
      await assertFails(deleteDoc(doc(dbOf('mem'), 'users', 'mem')));
      await assertFails(deleteDoc(doc(dbOf('adm2'), 'users', 'mem')));
      await assertFails(deleteDoc(doc(dbOf('adm2'), 'users', 'adm2')));
      await assertSucceeds(deleteDoc(doc(dbOf('riku'), 'users', 'mem2')));
    });
    it('1o 削除→再作成で承認を回避できない（削除は不可なので再作成も不可）', async () => {
      await assertFails(deleteDoc(doc(dbOf('pend'), 'users', 'pend')));
      await assertFails(setDoc(doc(dbOf('pend'), 'users', 'pend'), profile('pend', { approved: true })));
    });
  });

  describe('項目2: 新規作成＋招待 usedCount +1（同一トランザクション/バッチ）', () => {
    it('2a アプリ同形の runTransaction（招待あり・未承認・inviteCode 付き）が通る', async () => {
      await assertSucceeds(registerTx(dbOf('new1'), 'new1', 'GOOD'));
      await env.withSecurityRulesDisabled(async (c) => {
        assert.equal((await getDoc(doc(c.firestore(), 'invites', 'GOOD'))).data().usedCount, 1);
        const u = (await getDoc(doc(c.firestore(), 'users', 'new1'))).data();
        assert.equal(u.approved, false); assert.equal(u.role, 'member'); assert.equal(u.inviteCode, 'GOOD');
      });
    });
    it('2b writeBatch でも通る / maxUses=null の招待でも通る / 最後の1枠(LAST)でも通る', async () => {
      const db = dbOf('new1');
      const b = writeBatch(db);
      b.update(doc(db, 'invites', 'GOOD'), { usedCount: 1 });
      b.set(doc(db, 'users', 'new1'), profile('new1', { inviteCode: 'GOOD' }));
      await assertSucceeds(b.commit());
      await assertSucceeds(registerTx(dbOf('new2'), 'new2', 'UNLIM'));
      await assertSucceeds(registerTx(dbOf('new3'), 'new3', 'LAST'));
    });
    it('2c +2 を拒否 / -1 を拒否 / 同値(+0)を拒否', async () => {
      await assertFails(registerTx(dbOf('new1'), 'new1', 'GOOD', { invUpdate: { usedCount: 2 } }));
      await assertFails(registerTx(dbOf('new1'), 'new1', 'LAST', { invUpdate: { usedCount: 0 } }));
      await assertFails(registerTx(dbOf('new1'), 'new1', 'GOOD', { invUpdate: { usedCount: 0 } }));
    });
    it('2d usedCount 以外の項目の同時変更を拒否（maxUses/revoked/expiresAt/code/createdByUid）', async () => {
      for (const extra of [{ maxUses: 999 }, { revoked: true }, { expiresAt: '2099-01-01T00:00:00Z' }, { code: 'X' }, { createdByUid: 'new1' }]) {
        await assertFails(registerTx(dbOf('new1'), 'new1', 'GOOD', { invUpdate: { usedCount: 1, ...extra } }));
      }
      await assertFails(registerTx(dbOf('new1'), 'new1', 'GOOD', { invUpdate: { maxUses: 999 } }));
    });
    it('2e ユーザー作成なし（invite +1 のみ）を拒否: 未登録 uid / 既存ユーザー / 未承認 / 未ログイン', async () => {
      await assertFails(updateDoc(doc(dbOf('new1'), 'invites', 'GOOD'), { usedCount: 1 }));
      await assertFails(updateDoc(doc(dbOf('mem'), 'invites', 'GOOD'), { usedCount: 1 }));
      await assertFails(updateDoc(doc(dbOf('pend'), 'invites', 'GOOD'), { usedCount: 1 }));
      await assertFails(updateDoc(doc(anon(), 'invites', 'GOOD'), { usedCount: 1 }));
    });
    it('2f 既存ユーザーが（ログイン時に）招待コード +1 する旧アプリ挙動は拒否される（画面側修正が前提）', async () => {
      const db = dbOf('mem');
      await assertFails(runTransaction(db, async (tx) => {
        const s = await tx.get(doc(db, 'invites', 'GOOD'));
        tx.update(doc(db, 'invites', 'GOOD'), { usedCount: s.data().usedCount + 1 });
      }));
    });
    it('2g 招待 +1 と一緒に approved:true / admin で作るのを拒否（旧アプリの自動承認相当）', async () => {
      await assertFails(registerTx(dbOf('new1'), 'new1', 'GOOD', { override: { approved: true } }));
      await assertFails(registerTx(dbOf('new1'), 'new1', 'GOOD', { override: { role: 'admin', approved: true } }));
    });
    it('2h 作成のみ（招待 +1 なしで inviteCode だけ書く）を拒否', async () => {
      await assertFails(registerTx(dbOf('new1'), 'new1', 'GOOD', { skipInv: true }));
    });
    it('2i 別々の2つの tx（先に invite、後で user）は拒否 / 逆順(user→invite)も拒否', async () => {
      await assertFails(updateDoc(doc(dbOf('new1'), 'invites', 'GOOD'), { usedCount: 1 }));
      await assertFails(setDoc(doc(dbOf('new1'), 'users', 'new1'), profile('new1', { inviteCode: 'GOOD' })));
      await assertFails(updateDoc(doc(dbOf('new1'), 'invites', 'GOOD'), { usedCount: 1 }));
    });
    it('2j 同じ新規ユーザーが2つ目の招待も +1（2回消費）を拒否', async () => {
      const db = dbOf('new1');
      const b = writeBatch(db);
      b.update(doc(db, 'invites', 'GOOD'), { usedCount: 1 });
      b.update(doc(db, 'invites', 'UNLIM'), { usedCount: 1 });
      b.set(doc(db, 'users', 'new1'), profile('new1', { inviteCode: 'GOOD' }));
      await assertFails(b.commit());
    });
  });

  describe('項目3: 招待コード不一致 / revoked / 上限', () => {
    it('3a 不一致（user.inviteCode と invite の id が違う）を拒否', async () => {
      await assertFails(registerTx(dbOf('new1'), 'new1', 'GOOD', { override: { inviteCode: 'UNLIM' } }));
    });
    it('3b 存在しない招待コードを拒否（invite 更新）', async () => {
      const db = dbOf('new1');
      const b = writeBatch(db);
      b.update(doc(db, 'invites', 'NOPE'), { usedCount: 1 });
      b.set(doc(db, 'users', 'new1'), profile('new1', { inviteCode: 'NOPE' }));
      await assertFails(b.commit());
    });
    it('3c revoked を拒否', async () => {
      await assertFails(registerTx(dbOf('new1'), 'new1', 'REVOKED'));
    });
    it('3d usedCount >= maxUses を拒否（FULL: 2/2）。usedCount > maxUses も拒否', async () => {
      await assertFails(registerTx(dbOf('new1'), 'new1', 'FULL'));
      await env.withSecurityRulesDisabled(async (c) => setDoc(doc(c.firestore(), 'invites', 'OVER'), invite('OVER', { maxUses: 2, usedCount: 5 })));
      await assertFails(registerTx(dbOf('new1'), 'new1', 'OVER'));
    });
    it('3e 招待の usedCount に Number 以外/ユーザー inviteCode 欠落 を拒否', async () => {
      await assertFails(registerTx(dbOf('new1'), 'new1', 'GOOD', { invUpdate: { usedCount: '1' } }));
      const db = dbOf('new1');
      const b = writeBatch(db);
      b.update(doc(db, 'invites', 'GOOD'), { usedCount: 1 });
      b.set(doc(db, 'users', 'new1'), profile('new1'));
      await assertFails(b.commit());
    });
    it('3f 期限切れ（expiresAt が過去の ISO 文字列）は rules では拒否されない【既知・画面側のみ】', async () => {
      await env.withSecurityRulesDisabled(async (c) => setDoc(doc(c.firestore(), 'invites', 'OLD'), invite('OLD', { expiresAt: '2020-01-01T00:00:00.000Z' })));
      await assertSucceeds(registerTx(dbOf('new1'), 'new1', 'OLD'));
    });
    it('3g 招待 get は未ログインでも可（validateInviteCode）/ list は管理者のみ', async () => {
      await assertSucceeds(getDoc(doc(anon(), 'invites', 'GOOD')));
      await assertFails(getDocs(collection(dbOf('mem'), 'invites')));
      await assertSucceeds(getDocs(collection(dbOf('adm2'), 'invites')));
    });
  });

  describe('項目4: 最初の管理者だけが承認・role 変更', () => {
    it('4a りくさん: 承認 / role 変更 / active 変更が通る', async () => {
      await assertSucceeds(updateDoc(doc(dbOf('riku'), 'users', 'pend'), { approved: true }));
      await assertSucceeds(updateDoc(doc(dbOf('riku'), 'users', 'mem'), { role: 'manager' }));
      await assertSucceeds(updateDoc(doc(dbOf('riku'), 'users', 'mem2'), { active: false }));
      await assertSucceeds(updateDoc(doc(dbOf('riku'), 'users', 'mgr'), { role: 'admin', approved: true }));
    });
    it('4b 他の管理者: approved / role の変更を拒否（他人・自分とも）', async () => {
      await assertFails(updateDoc(doc(dbOf('adm2'), 'users', 'pend'), { approved: true }));
      await assertFails(updateDoc(doc(dbOf('adm2'), 'users', 'mem'), { role: 'manager' }));
      await assertFails(updateDoc(doc(dbOf('adm2'), 'users', 'mem'), { role: 'admin' }));
      await assertFails(updateDoc(doc(dbOf('adm2'), 'users', 'mem'), { approved: false }));
      await assertFails(updateDoc(doc(dbOf('adm2'), 'users', 'adm2'), { role: 'member' }));
      await assertFails(updateDoc(doc(dbOf('adm2'), 'users', 'inact'), { uid: 'x' }));
      await assertFails(updateDoc(doc(dbOf('adm2'), 'users', 'pend'), { inviteCode: 'GOOD' }));
    });
    it('4c 他の管理者: りくさんの doc は何も変えられない（停止・降格・名前変更）', async () => {
      await assertFails(updateDoc(doc(dbOf('adm2'), 'users', 'riku'), { active: false }));
      await assertFails(updateDoc(doc(dbOf('adm2'), 'users', 'riku'), { role: 'member' }));
      await assertFails(updateDoc(doc(dbOf('adm2'), 'users', 'riku'), { name: 'x' }));
      await assertFails(deleteDoc(doc(dbOf('adm2'), 'users', 'riku')));
    });
    it('4d 他の管理者: active の変更と名前変更（approved/role 以外）は通る【提案どおり】', async () => {
      await assertSucceeds(updateDoc(doc(dbOf('adm2'), 'users', 'mem'), { active: false }));
      await assertSucceeds(updateDoc(doc(dbOf('adm2'), 'users', 'pend'), { name: 'renamed' }));
    });
    it('4e manager / member / 未承認 / 停止中: 承認・role 変更を拒否', async () => {
      for (const u of ['mgr', 'mem', 'pend', 'inact']) {
        await assertFails(updateDoc(doc(dbOf(u), 'users', 'pend'), { approved: true }));
        await assertFails(updateDoc(doc(dbOf(u), 'users', 'mem2'), { role: 'admin' }));
      }
    });
    it('4f bootstrap がない/壊れているとき: りくさんでも他人の承認は通らない（fail-closed）', async () => {
      await env.withSecurityRulesDisabled(async (c) => deleteDoc(doc(c.firestore(), 'meta', 'bootstrap')));
      await assertFails(updateDoc(doc(dbOf('riku'), 'users', 'pend'), { approved: true }));
      await assertFails(updateDoc(doc(dbOf('adm2'), 'users', 'pend'), { name: 'x' })); // firstAdminUid() が読めない
    });
    it('4g 停止中のりくさん（active=false）は承認できない', async () => {
      await env.withSecurityRulesDisabled(async (c) => updateDoc(doc(c.firestore(), 'users', 'riku'), { active: false }));
      await assertFails(updateDoc(doc(dbOf('riku'), 'users', 'pend'), { approved: true }));
    });
    it('4h 承認済みの他の管理者に昇格後でも、りくさん以外は承認できない / 「元の管理者」になりすまし uid も不可', async () => {
      await assertSucceeds(updateDoc(doc(dbOf('riku'), 'users', 'mem'), { role: 'admin' }));
      await assertFails(updateDoc(doc(dbOf('mem'), 'users', 'pend'), { approved: true }));
    });
    it('4i meta/bootstrap の書き換え・削除は全員拒否（りくさんも）', async () => {
      await assertFails(updateDoc(doc(dbOf('riku'), 'meta', 'bootstrap'), { firstAdminUid: 'adm2' }));
      await assertFails(updateDoc(doc(dbOf('adm2'), 'meta', 'bootstrap'), { firstAdminUid: 'adm2' }));
      await assertFails(deleteDoc(doc(dbOf('riku'), 'meta', 'bootstrap')));
      await assertFails(setDoc(doc(dbOf('adm2'), 'meta', 'bootstrap'), { firstAdminUid: 'adm2' }));
    });
    it('4j invites: 他の管理者の取り消し(revoked)は通る / usedCount・code の管理者変更は拒否 / 作成・削除は管理者のみ', async () => {
      await assertSucceeds(updateDoc(doc(dbOf('adm2'), 'invites', 'GOOD'), { revoked: true }));
      await assertFails(updateDoc(doc(dbOf('adm2'), 'invites', 'GOOD'), { usedCount: 5 }));
      await assertFails(updateDoc(doc(dbOf('adm2'), 'invites', 'GOOD'), { code: 'Z' }));
      await assertSucceeds(setDoc(doc(dbOf('adm2'), 'invites', 'NEWC'), invite('NEWC', { createdByUid: 'adm2' })));
      await assertFails(setDoc(doc(dbOf('mgr'), 'invites', 'NEWD'), invite('NEWD')));
      await assertFails(deleteDoc(doc(dbOf('mem'), 'invites', 'GOOD')));
      await assertSucceeds(deleteDoc(doc(dbOf('adm2'), 'invites', 'GOOD')));
    });
  });

  describe('項目5: 本人の botMeet 保存・recordings 作成（承認済み・有効）', () => {
    const rec = (uid) => ({
      title: 't', ownerUid: uid, ownerName: 'n', recordedAt: ISO, interviewDate: '2026-12-05', durationSec: 10,
      audioUrl: '', storagePath: '', mimeType: 'audio/mp4', recordingType: 'full', status: 'processing',
      storeId: 's1', storeName: 'S1', transcript: '', summaryPoints: [], selectedProducts: [], tasks: [], analysisError: '',
    });
    it('5a botMeet 設定の本人更新（botMeetEnabled / botMeetLink。src/lib/botMeet.ts:137-140）が通る', async () => {
      await assertSucceeds(updateDoc(doc(dbOf('mem'), 'users', 'mem'), { botMeetEnabled: true, botMeetLink: 'https://meet.google.com/abc-defg-hij' }));
      await assertSucceeds(updateDoc(doc(dbOf('mem'), 'users', 'mem'), { botMeetEnabled: false }));
      await assertSucceeds(updateDoc(doc(dbOf('adm2'), 'users', 'adm2'), { botMeetEnabled: false, botMeetLink: '' }));
      await assertSucceeds(updateDoc(doc(dbOf('riku'), 'users', 'riku'), { botMeetEnabled: false, botMeetLink: '' }));
    });
    it('5b recordings 作成（本人 ownerUid）が通る: 承認済みの member / manager（他人の ownerUid は manager のみ）', async () => {
      await assertSucceeds(addDoc(collection(dbOf('mem'), 'recordings'), rec('mem')));
      await assertSucceeds(addDoc(collection(dbOf('mem'), 'recordings'), { ...rec('mem'), source: 'bot', transcriptPending: true, botSessionId: 'x' }));
      await assertFails(addDoc(collection(dbOf('mem'), 'recordings'), rec('mem2')));
      await assertSucceeds(addDoc(collection(dbOf('mgr'), 'recordings'), rec('mem')));
    });
    it('5c recordings 更新（本人）が通る', async () => {
      await assertSucceeds(updateDoc(doc(dbOf('mem'), 'recordings', 'r1'), { outcome: '成約' }));
      await assertFails(updateDoc(doc(dbOf('mem2'), 'recordings', 'r1'), { outcome: '成約' }));
    });
    it('5d 未承認（pend）・停止中（inact）は recordings 作成が拒否される（現行どおり）', async () => {
      await assertFails(addDoc(collection(dbOf('pend'), 'recordings'), rec('pend')));
      await assertFails(addDoc(collection(dbOf('inact'), 'recordings'), rec('inact')));
      await assertFails(addDoc(collection(anon(), 'recordings'), rec('mem')));
    });
    it('5e 未承認/停止中の botMeetEnabled/botMeetLink（本人 doc 更新）は通る', async () => {
      await assertSucceeds(updateDoc(doc(dbOf('pend'), 'users', 'pend'), { botMeetEnabled: true, botMeetLink: 'https://meet.google.com/abc-defg-hij' }));
      await assertSucceeds(updateDoc(doc(dbOf('inact'), 'users', 'inact'), { botMeetEnabled: true }));
    });
  });

  describe('項目6: 最初の1人の bootstrap', () => {
    const boot = async (uid, { userOver = {}, bootOver = {}, bootstrapOnly = false, userOnly = false } = {}) => {
      const db = dbOf(uid);
      const b = writeBatch(db);
      if (!userOnly) b.set(doc(db, 'meta', 'bootstrap'), { firstAdminUid: uid, createdAt: serverTimestamp(), ...bootOver });
      if (!bootstrapOnly) b.set(doc(db, 'users', uid), profile(uid, { role: 'admin', approved: true, ...userOver }));
      return b.commit();
    };
    beforeEach(async () => { await env.clearFirestore(); });
    it('6a 空DB: runTransaction（アプリ同形: bootstrap→user）で最初の1人が admin/approved で作れる', async () => {
      const db = dbOf('first');
      await assertSucceeds(runTransaction(db, async (tx) => {
        const bs = await tx.get(doc(db, 'meta', 'bootstrap'));
        await tx.get(doc(db, 'users', 'first'));
        assert.equal(bs.exists(), false);
        tx.set(doc(db, 'meta', 'bootstrap'), { firstAdminUid: 'first', createdAt: serverTimestamp() });
        tx.set(doc(db, 'users', 'first'), profile('first', { role: 'admin', approved: true }));
      }));
    });
    it('6b 空DB: 最初の1人が存在しない招待コード付きなら拒否 / 招待なしの member は通る', async () => {
      await assertFails(boot('first', { userOver: { inviteCode: 'GOOD' } }));
      await env.clearFirestore();
      await assertSucceeds(setDoc(doc(dbOf('m1'), 'users', 'm1'), profile('m1')));
    });
    it('6c 空DB: bootstrap の firstAdminUid が他人 / user が admin でない / user なし/ bootstrap なしの admin 作成 を拒否', async () => {
      await assertFails(boot('first', { bootOver: { firstAdminUid: 'someoneelse' } }));
      await assertFails(boot('first', { userOver: { role: 'member', approved: true } }));
      await assertFails(boot('first', { userOver: { role: 'member', approved: false } })); // bootstrap だけ作って member
      await assertFails(boot('first', { bootstrapOnly: true }));
      await assertFails(boot('first', { userOnly: true })); // bootstrap なし admin
      await assertFails(boot('first', { userOver: { approved: false } })); // admin だが未承認
    });
    it('6d 2人目の bootstrap 試行（admin 存在後）を拒否: bootstrap ごと / admin user 単独 / bootstrap 単独', async () => {
      await seed();
      await assertFails(boot('evil'));
      await assertFails(boot('evil', { bootstrapOnly: true }));
      await assertFails(boot('evil', { userOnly: true }));
      await assertFails(setDoc(doc(dbOf('evil'), 'users', 'evil'), profile('evil', { role: 'admin', approved: true })));
      await assertFails(setDoc(doc(dbOf('mem'), 'meta', 'bootstrap'), { firstAdminUid: 'mem' }));
    });
    it('6e 未ログインは bootstrap 作成不可 / get は signed-in のみ', async () => {
      await assertFails(setDoc(doc(anon(), 'meta', 'bootstrap'), { firstAdminUid: 'x' }));
      await seed();
      await assertSucceeds(getDoc(doc(dbOf('new1'), 'meta', 'bootstrap')));
      await assertFails(getDoc(doc(anon(), 'meta', 'bootstrap')));
    });
    it('6f 空DB の競合: 1人目成立後の2人目は拒否', async () => {
      await assertSucceeds(boot('first'));
      await assertFails(boot('second'));
      await assertSucceeds(setDoc(doc(dbOf('second'), 'users', 'second'), profile('second')));
    });
    it('6g 空DB: 最初の1人が存在する招待を usedCount+1 と同じ処理で使うなら通る（循環失敗しない）', async () => {
      await env.withSecurityRulesDisabled(async (c) => {
        await setDoc(doc(c.firestore(), 'invites', 'GOOD'), invite('GOOD'));
      });
      const db = dbOf('first');
      const b = writeBatch(db);
      b.set(doc(db, 'meta', 'bootstrap'), { firstAdminUid: 'first', createdAt: serverTimestamp() });
      b.set(doc(db, 'users', 'first'), profile('first', { role: 'admin', approved: true, inviteCode: 'GOOD' }));
      b.update(doc(db, 'invites', 'GOOD'), { usedCount: 1 });
      await assertSucceeds(b.commit());
    });
  });

  describe('回帰: その他のアプリ書き込み（stores/schedules/visits/announcements）と読み取り', () => {
    it('R1 users の get（自分・未作成の自分・承認済みの他人）/ list', async () => {
      await assertSucceeds(getDoc(doc(dbOf('new1'), 'users', 'new1')));
      await assertSucceeds(getDoc(doc(dbOf('pend'), 'users', 'pend')));
      await assertFails(getDoc(doc(dbOf('pend'), 'users', 'mem')));
      await assertSucceeds(getDoc(doc(dbOf('mem'), 'users', 'mem2')));
      await assertSucceeds(getDocs(collection(dbOf('mem'), 'users')));
      await assertFails(getDocs(collection(dbOf('pend'), 'users')));
    });
    it('R2 stores: 読み/本人の更新/ handling* だけの他人更新 / 他人の status 更新は拒否', async () => {
      await assertSucceeds(getDoc(doc(dbOf('mem'), 'stores', 's2')));
      await assertFails(getDoc(doc(dbOf('pend'), 'stores', 's2')));
      await assertSucceeds(updateDoc(doc(dbOf('mem'), 'stores', 's1'), { status: '対応中' }));
      await assertSucceeds(updateDoc(doc(dbOf('mem'), 'stores', 's2'), { handlingUid: 'mem', handlingName: 'n', handlingStartedAt: ISO }));
      await assertFails(updateDoc(doc(dbOf('mem'), 'stores', 's2'), { status: '成約' }));
      await assertSucceeds(addDoc(collection(dbOf('mem'), 'stores'), { name: 'n', ownerUid: 'mem' }));
      await assertFails(addDoc(collection(dbOf('mem'), 'stores'), { name: 'n', ownerUid: 'mem2' }));
    });
    it('R3 schedules / visits / announcements(reads)', async () => {
      await assertSucceeds(addDoc(collection(dbOf('mem'), 'schedules'), { ownerUid: 'mem', date: '2026-12-06' }));
      await assertSucceeds(addDoc(collection(dbOf('mem'), 'visits'), { ownerUid: 'mem' }));
      await assertFails(addDoc(collection(dbOf('mem'), 'announcements'), { title: 'x' }));
      await assertSucceeds(addDoc(collection(dbOf('mgr'), 'announcements'), { title: 'x' }));
      await assertSucceeds(setDoc(doc(dbOf('mem'), 'announcements', 'a1', 'reads', 'mem'), { readAt: ISO }));
      await assertFails(setDoc(doc(dbOf('mem'), 'announcements', 'a1', 'reads', 'mem2'), { readAt: ISO }));
      await assertFails(addDoc(collection(dbOf('pend'), 'schedules'), { ownerUid: 'pend' }));
    });
  });

  describe('参考（提案どおりの挙動を記録・不具合ではない）', () => {
    it('X1 本人更新の許可リスト外（email/name/loginMethod/任意の新キー）を拒否', async () => {
      await assertFails(updateDoc(doc(dbOf('pend'), 'users', 'pend'), { email: 'x@example.com', loginMethod: 'google', foo: 'bar' }));
    });
    it('X2 りくさん自身が自分を降格/停止できる（ロックアウト可能。復旧は本番コンソールのみ）', async () => {
      await assertSucceeds(updateDoc(doc(dbOf('riku'), 'users', 'riku'), { role: 'member' }));
    });
    it('X3 存在しない招待コード付きの新規作成を拒否', async () => {
      await assertFails(setDoc(doc(dbOf('new1'), 'users', 'new1'), profile('new1', { inviteCode: 'NOSUCHCODE' })));
    });
    it('X4 未ログイン/未承認でも invites の get は可（既存仕様）: createdByUid 等が見える', async () => {
      await assertSucceeds(getDoc(doc(anon(), 'invites', 'REVOKED')));
    });
  });

  describe('項目7: QA指摘の追加（存在しない招待 / usedCount+1 必須 / 本人 allow-list）', () => {
    it('7a 存在しない招待コードで users を作るのを拒否（invite 更新なし）', async () => {
      await assertFails(setDoc(doc(dbOf('new1'), 'users', 'new1'), profile('new1', { inviteCode: 'NOSUCHCODE' })));
    });
    it('7b 招待コード付きだが usedCount+1 なしの作成を拒否', async () => {
      await assertFails(registerTx(dbOf('new1'), 'new1', 'GOOD', { skipInv: true }));
      await assertFails(setDoc(doc(dbOf('new2'), 'users', 'new2'), profile('new2', { inviteCode: 'GOOD' })));
    });
    it('7c 本人更新で許可リスト外のキー（name / email / loginMethod / ネストした botMeet / foo）を拒否', async () => {
      await assertFails(updateDoc(doc(dbOf('mem'), 'users', 'mem'), { name: '新しい名前' }));
      await assertFails(updateDoc(doc(dbOf('mem'), 'users', 'mem'), { email: 'x@example.com' }));
      await assertFails(updateDoc(doc(dbOf('mem'), 'users', 'mem'), { loginMethod: 'google' }));
      await assertFails(updateDoc(doc(dbOf('mem'), 'users', 'mem'), { botMeet: { enabled: true, meetLink: 'https://meet.google.com/abc-defg-hij' } }));
      await assertFails(updateDoc(doc(dbOf('mem'), 'users', 'mem'), { foo: 'bar' }));
      await assertFails(updateDoc(doc(dbOf('pend'), 'users', 'pend'), { name: 'x' }));
      await assertFails(updateDoc(doc(dbOf('mgr'), 'users', 'mgr'), { email: 'y@example.com' }));
    });
    it('7d botMeet 保存（botMeetEnabled / botMeetLink）は本人更新として通る', async () => {
      await assertSucceeds(updateDoc(doc(dbOf('mem'), 'users', 'mem'), { botMeetEnabled: true, botMeetLink: 'https://meet.google.com/abc-defg-hij' }));
      await assertSucceeds(updateDoc(doc(dbOf('mem'), 'users', 'mem'), { botMeetLink: '' }));
      await assertSucceeds(updateDoc(doc(dbOf('pend'), 'users', 'pend'), { botMeetEnabled: false }));
    });
    it('7e 招待なしの未承認メンバー作成は、これまでどおり通る', async () => {
      await assertSucceeds(setDoc(doc(dbOf('new1'), 'users', 'new1'), profile('new1')));
    });
    it('7f 招待あり＋usedCount ちょうど +1 の同一トランザクションは、これまでどおり通る（循環失敗しない）', async () => {
      await assertSucceeds(registerTx(dbOf('new1'), 'new1', 'GOOD'));
    });
  });
});
