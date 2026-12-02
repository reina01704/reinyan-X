using { reinyan.x as db } from '../db/schema';

service ReinyanXService @(path: '/api') {
  entity Posts as projection on db.Posts;
  entity Users as projection on db.Users excluding { password };
  entity Messages as projection on db.Messages;

  action register(handle: String, displayName: String, password: String, avatar: LargeString) returns {
    ID: UUID;
    handle: String;
    displayName: String;
    avatar: LargeString;
  };

  action login(handle: String, password: String) returns {
    ID: UUID;
    handle: String;
    displayName: String;
    avatar: LargeString;
  };
}