using { reinyan.x as db } from '../db/schema';

service ReinyanXService @(path: '/api') {
  entity Posts as projection on db.Posts;
  entity Users as projection on db.Users;
}
