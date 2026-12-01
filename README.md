# gell-user

Application users for gell.

* `domain/`: `WEB#USER`, `WEB#GUEST` and `WEB#ROLE` session types
* `dynamodb/queries`: `roles.user` named query
* `event/`: user and role events (`user.add`, `user.invite`, `user.update`, `role.assign`, `role.unassign`, `browser.authorize`, `guest.initiate`)
* `snapshot/user`: `user` snapshot, returning a USER with its roles and active sessions
* `index-user`: `$userIndex` future, looking up USERs by id

Code migrated from `gell-web` (`user/`, `domain/user`, `domain/guest`, `domain/role`, `dynamodb/queries`).
