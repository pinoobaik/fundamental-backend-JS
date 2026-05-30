exports.up = (pgm) => {
  pgm.createTable('authentications', {
    token: { type: 'text', notNull: true },
    user_id: { type: 'integer', references: 'users', notNull: true },
    created_at: { type: 'timestamp', default: pgm.func('current_timestamp') },
  });
  pgm.addConstraint('authentications', 'pk_token', 'PRIMARY KEY (token)');
};

exports.down = (pgm) => {
  pgm.dropTable('authentications');
};