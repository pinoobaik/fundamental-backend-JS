exports.up = (pgm) => {
  pgm.createTable('jobs', {
    id: 'id',
    company_id: { type: 'integer', references: 'companies', notNull: true },
    category_id: { type: 'integer', references: 'categories', notNull: true },
    title: { type: 'varchar(255)', notNull: true },
    description: { type: 'text' },
    job_type: { type: 'varchar(50)' },
    experience_level: { type: 'varchar(50)' },
    location_type: { type: 'varchar(50)' },
    location_city: { type: 'varchar(100)' },
    salary_min: { type: 'bigint' },
    salary_max: { type: 'bigint' },
    is_salary_visible: { type: 'boolean', default: false },
    status: { type: 'varchar(20)', default: 'open' },
    created_at: { type: 'timestamp', default: pgm.func('current_timestamp') },
    updated_at: { type: 'timestamp', default: pgm.func('current_timestamp') },
  });
};

exports.down = (pgm) => {
  pgm.dropTable('jobs');
};