exports.up = (pgm) => {
  pgm.addColumn('companies', {
    user_id: { type: 'integer', references: 'users', onDelete: 'SET NULL' }
  });
};

exports.down = (pgm) => {
  pgm.dropColumn('companies', 'user_id');
};