exports.up = (pgm) => {
  pgm.createTable('documents', {
    id: 'id',
    user_id: { type: 'integer', references: 'users', notNull: true },
    original_name: { type: 'varchar(255)', notNull: true },
    file_name: { type: 'varchar(255)', notNull: true, unique: true },
    file_path: { type: 'text', notNull: true },
    file_size: { type: 'bigint' },
    mime_type: { type: 'varchar(100)' },
    created_at: { type: 'timestamp', default: pgm.func('current_timestamp') },
  });
};

exports.down = (pgm) => {
  pgm.dropTable('documents');
};