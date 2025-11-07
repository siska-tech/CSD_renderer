diagram: er
nodes:
  user:
    label: |-
      |md
        **USER**
        - `id`: int (PK)
        - `username`: string
        - `email`: string
      |
    shape: sql_table
  profile:
    label: |-
      |md
        **PROFILE**
        - `id`: int (PK)
        - `user_id`: int (FK)
        - `bio`: string
      |
    shape: sql_table
  post:
    label: |-
      |md
        **POST**
        - `id`: int (PK)
        - `user_id`: int (FK)
        - `title`: string
        - `content`: text
      |
    shape: sql_table
  comment:
    label: |-
      |md
        **COMMENT**
        - `id`: int (PK)
        - `post_id`: int (FK)
        - `user_id`: int (FK)
        - `body`: text
      |
    shape: sql_table
edges:
  - from: profile
    to: user
    label: has one
  - from: post
    to: user
    label: has many
  - from: comment
    to: post
    label: has many
  - from: comment
    to: user
    label: creates

