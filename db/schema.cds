namespace reinyan.x;
using { cuid, managed } from '@sap/cds/common';

@assert.unique: {
  handle: [ handle ]
}
entity Users : cuid {
  handle       : String(30) not null;
  displayName  : String(50);
  bio          : String(500);
  avatar       : LargeString;
  bannerImage  : LargeString;
  password     : String(255);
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

entity Messages : cuid, managed {
  sender      : Association to Users;
  receiver    : Association to Users;
  content     : String(1000);
}