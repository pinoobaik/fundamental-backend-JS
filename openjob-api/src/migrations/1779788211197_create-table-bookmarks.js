exports.up = (pgm) => {
  pgm.createTable('bookmarks', {
    id: 'id',
    user_id: { type: 'integer', references: 'users', notNull: true },
    job_id: { type: 'integer', references: 'jobs', notNull: true },
    created_at: { type: 'timestamp', default: pgm.func('current_timestamp') },
  });
  pgm.addConstraint('bookmarks', 'unique_user_job', 'UNIQUE(user_id, job_id)');
};

exports.down = (pgm) => {
  pgm.dropTable('bookmarks');
};