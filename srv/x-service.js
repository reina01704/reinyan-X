import cds from '@sap/cds';
import crypto from 'crypto';

const { SELECT, INSERT } = cds.ql;

function hashPassword(password) {
  return crypto.createHash('sha256').update(String(password)).digest('hex');
}

function normalizeHandle(raw) {
  const cleaned = String(raw || '').trim().replace(/^@+/, '');
  return cleaned ? '@' + cleaned : '';
}

export default cds.service.impl(async function () {
  const dbUsers = cds.entities('reinyan.x').Users;

  // 新規アカウント登録（handleの重複を禁止）
  this.on('register', async (req) => {
    const handle = normalizeHandle(req.data.handle);
    const displayName = String(req.data.displayName || '').trim();
    const password = String(req.data.password || '');
    const avatar = String(req.data.avatar || '🐾').trim() || '🐾';

    if (!handle || handle.length < 2) {
      return req.error(400, 'ユーザーID（@〇〇）を入力してください。');
    }
    if (!displayName) {
      return req.error(400, '表示名を入力してください。');
    }
    if (password.length < 4) {
      return req.error(400, 'パスワードは4文字以上にしてください。');
    }

    // すでに同じ handle が存在するかチェック（大文字小文字を区別せず重複防止）
    const allUsers = await SELECT.from(dbUsers).columns('handle');
    const exists = allUsers.some(u => (u.handle || '').toLowerCase() === handle.toLowerCase());
    if (exists) {
      return req.error(409, `ユーザーID「${handle}」はすでに使われています。別のIDにしてください。`);
    }

    const newId = cds.utils.uuid();
    await INSERT.into(dbUsers).entries({
      ID: newId,
      handle,
      displayName,
      avatar,
      password: hashPassword(password),
      bio: '',
      isSubAccount: false,
      isFollowing: false,
      followers: 0
    });

    return { ID: newId, handle, displayName, avatar };
  });

  // ログイン処理
  this.on('login', async (req) => {
    const handle = normalizeHandle(req.data.handle);
    const password = String(req.data.password || '');

    if (!handle || !password) {
      return req.error(400, 'ユーザーIDとパスワードを入力してください。');
    }

    const user = await SELECT.one.from(dbUsers).where({ handle });
    if (!user || user.password !== hashPassword(password)) {
      return req.error(400, 'ユーザーIDまたはパスワードが間違っています。');
    }

    return {
      ID: user.ID,
      handle: user.handle,
      displayName: user.displayName,
      avatar: user.avatar || '🐾'
    };
  });
});