exports.up = (pgm) => {
  pgm.createTable('applications', {
    id: 'id',
    user_id: { type: 'integer', references: 'users', notNull: true },
    job_id: { type: 'integer', references: 'jobs', notNull: true },
    status: { type: 'varchar(20)', notNull: true, default: 'pending' },
    created_at: { type: 'timestamp', default: pgm.func('current_timestamp') },
    updated_at: { type: 'timestamp', default: pgm.func('current_timestamp') },
  });
};

exports.down = (pgm) => {
  pgm.dropTable('applications');
};