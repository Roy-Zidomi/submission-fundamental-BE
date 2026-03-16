/* eslint-disable camelcase */

exports.shorthands = undefined;

exports.up = (pgm) => {
  pgm.createType("employment_type", [
    "full-time",
    "part-time",
    "contract",
    "internship",
    "freelance",
  ]);

  pgm.createType("application_status", [
    "pending",
    "reviewed",
    "interview",
    "accepted",
    "rejected",
  ]);

  pgm.createTable("users", {
    id: {
      type: "uuid",
      primaryKey: true,
    },
    full_name: {
      type: "varchar(100)",
      notNull: true,
    },
    email: {
      type: "varchar(120)",
      notNull: true,
      unique: true,
    },
    password_hash: {
      type: "text",
      notNull: true,
    },
    phone: {
      type: "varchar(30)",
    },
    headline: {
      type: "varchar(200)",
    },
    created_at: {
      type: "timestamp",
      notNull: true,
      default: pgm.func("NOW()"),
    },
    updated_at: {
      type: "timestamp",
      notNull: true,
      default: pgm.func("NOW()"),
    },
  });

  pgm.createTable("authentications", {
    token: {
      type: "text",
      primaryKey: true,
    },
    created_at: {
      type: "timestamp",
      notNull: true,
      default: pgm.func("NOW()"),
    },
  });

  pgm.createTable("companies", {
    id: {
      type: "uuid",
      primaryKey: true,
    },
    name: {
      type: "varchar(120)",
      notNull: true,
      unique: true,
    },
    description: {
      type: "text",
    },
    website: {
      type: "varchar(255)",
    },
    location: {
      type: "varchar(120)",
    },
    created_by: {
      type: "uuid",
      notNull: true,
      references: "users(id)",
      onDelete: "CASCADE",
    },
    created_at: {
      type: "timestamp",
      notNull: true,
      default: pgm.func("NOW()"),
    },
    updated_at: {
      type: "timestamp",
      notNull: true,
      default: pgm.func("NOW()"),
    },
  });

  pgm.createTable("categories", {
    id: {
      type: "uuid",
      primaryKey: true,
    },
    name: {
      type: "varchar(80)",
      notNull: true,
      unique: true,
    },
    description: {
      type: "text",
    },
    created_at: {
      type: "timestamp",
      notNull: true,
      default: pgm.func("NOW()"),
    },
    updated_at: {
      type: "timestamp",
      notNull: true,
      default: pgm.func("NOW()"),
    },
  });

  pgm.createTable("jobs", {
    id: {
      type: "uuid",
      primaryKey: true,
    },
    title: {
      type: "varchar(150)",
      notNull: true,
    },
    description: {
      type: "text",
      notNull: true,
    },
    company_id: {
      type: "uuid",
      notNull: true,
      references: "companies(id)",
      onDelete: "CASCADE",
    },
    category_id: {
      type: "uuid",
      notNull: true,
      references: "categories(id)",
      onDelete: "RESTRICT",
    },
    location: {
      type: "varchar(120)",
    },
    employment_type: {
      type: "employment_type",
      notNull: true,
      default: "full-time",
    },
    salary_min: {
      type: "integer",
      check: "salary_min >= 0",
    },
    salary_max: {
      type: "integer",
      check: "salary_max >= 0",
    },
    is_active: {
      type: "boolean",
      notNull: true,
      default: true,
    },
    created_by: {
      type: "uuid",
      notNull: true,
      references: "users(id)",
      onDelete: "CASCADE",
    },
    created_at: {
      type: "timestamp",
      notNull: true,
      default: pgm.func("NOW()"),
    },
    updated_at: {
      type: "timestamp",
      notNull: true,
      default: pgm.func("NOW()"),
    },
  });

  pgm.createTable("applications", {
    id: {
      type: "uuid",
      primaryKey: true,
    },
    user_id: {
      type: "uuid",
      notNull: true,
      references: "users(id)",
      onDelete: "CASCADE",
    },
    job_id: {
      type: "uuid",
      notNull: true,
      references: "jobs(id)",
      onDelete: "CASCADE",
    },
    status: {
      type: "application_status",
      notNull: true,
      default: "pending",
    },
    cover_letter: {
      type: "text",
    },
    created_at: {
      type: "timestamp",
      notNull: true,
      default: pgm.func("NOW()"),
    },
    updated_at: {
      type: "timestamp",
      notNull: true,
      default: pgm.func("NOW()"),
    },
  });

  pgm.addConstraint(
    "applications",
    "applications_user_job_unique",
    "UNIQUE(user_id, job_id)"
  );

  pgm.createTable("bookmarks", {
    id: {
      type: "uuid",
      primaryKey: true,
    },
    user_id: {
      type: "uuid",
      notNull: true,
      references: "users(id)",
      onDelete: "CASCADE",
    },
    job_id: {
      type: "uuid",
      notNull: true,
      references: "jobs(id)",
      onDelete: "CASCADE",
    },
    created_at: {
      type: "timestamp",
      notNull: true,
      default: pgm.func("NOW()"),
    },
  });

  pgm.addConstraint(
    "bookmarks",
    "bookmarks_user_job_unique",
    "UNIQUE(user_id, job_id)"
  );

  pgm.createTable("documents", {
    id: {
      type: "uuid",
      primaryKey: true,
    },
    user_id: {
      type: "uuid",
      notNull: true,
      references: "users(id)",
      onDelete: "CASCADE",
    },
    file_name: {
      type: "varchar(255)",
      notNull: true,
    },
    original_name: {
      type: "varchar(255)",
      notNull: true,
    },
    mime_type: {
      type: "varchar(120)",
      notNull: true,
    },
    file_size: {
      type: "integer",
      notNull: true,
    },
    storage_path: {
      type: "varchar(255)",
      notNull: true,
    },
    created_at: {
      type: "timestamp",
      notNull: true,
      default: pgm.func("NOW()"),
    },
  });

  pgm.createIndex("jobs", "title");
  pgm.createIndex("companies", "name");
};

exports.down = (pgm) => {
  pgm.dropTable("documents");
  pgm.dropTable("bookmarks");
  pgm.dropTable("applications");
  pgm.dropTable("jobs");
  pgm.dropTable("categories");
  pgm.dropTable("companies");
  pgm.dropTable("authentications");
  pgm.dropTable("users");
  pgm.dropType("application_status");
  pgm.dropType("employment_type");
};
