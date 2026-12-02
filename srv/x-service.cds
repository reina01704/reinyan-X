using { reinyan.x as db } from '../db/schema';

service ReinyanXService @(path: '/api') {
  entity Posts as projection on db.Posts;
  // パスワードだけは外部に返さないように除外
  entity Users as projection on db.Users excluding { password };

  action register(handle: String, displayName: String, password: String, avatar: String) returns {
    ID: UUID;
    handle: String;
    displayName: String;
    avatar: String;
  };

  action login(handle: String, password: String) returns {
    ID: UUID;
    handle: String;
    displayName: String;
    avatar: String;
  };
}
