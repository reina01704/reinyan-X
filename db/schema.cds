namespace reinyan.x;
using { cuid, managed } from '@sap/cds/common';

@assert.unique: {
  handle: [ handle ]
}
entity Users : cuid {
  handle       : String(30) not null;   // 重複禁止のユーザーID（例: @reinyan）
  displayName  : String(50);            // 表示名（例: れいにゃん / 被ってもOK）
  bio          : String(500);
  avatar       : String(10);
  password     : String(255);           // 暗号化したパスワードを保存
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