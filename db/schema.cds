namespace reinyan.x;
using { cuid, managed } from '@sap/cds/common';

entity Users : cuid {
  handle       : String(30);
  displayName  : String(50);
  bio          : String(500);
  avatar       : String(10);
  password     : String(100);
  ownerHandle  : String(30);
  isSubAccount : Boolean default false;
  isFollowing  : Boolean default false;
  followers    : Integer default 0;
  posts        : Association to many Posts on posts.author = $self;
}

entity Posts : cuid, managed {
  author      : Association to Users;
  content     : String(500);
  imageUrl    : LargeString;
  likes       : Integer default 0;
  likedBy     : LargeString;
  parentId    : UUID;
}
