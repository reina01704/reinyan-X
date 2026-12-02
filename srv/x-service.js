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

  this.on('register', async (req) => {
    const handle = normalizeHandle(req.data.handle);
    const displayName = String(req.data.displayName || '').trim();
    const password = String(req.data.password || '').trim();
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

  // 大文字・小文字を区別せず検索し、原因が分かるエラーを返す
  this.on('login', async (req) => {
    const handle = normalizeHandle(req.data.handle);
    const password = String(req.data.password || '').trim();

    if (!handle || !password) {
      return req.error(400, 'ユーザーIDとパスワードを入力してください。');
    }

    const allUsers = await SELECT.from(dbUsers);
    const user = allUsers.find(u => (u.handle || '').toLowerCase() === handle.toLowerCase());

    if (!user) {
      return req.error(400, `アカウント「${handle}」が見つかりません。新規登録から作成してください。`);
    }
    if (user.password !== hashPassword(password)) {
      return req.error(400, 'パスワードが間違っています。');
    }

    return {
      ID: user.ID,
      handle: user.handle,
      displayName: user.displayName,
      avatar: user.avatar || '🐾'
    };
  });
});