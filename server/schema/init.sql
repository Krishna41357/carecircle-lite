CREATE TABLE care_recipients (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name text NOT NULL
);

CREATE TABLE family_members (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name text NOT NULL
);

CREATE TABLE care_tasks (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    recipient_id integer NOT NULL REFERENCES care_recipients(id),
    title text NOT NULL CHECK (length(btrim(title)) > 0),
    due_at timestamptz NOT NULL,
    status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'done')),
    completed_by integer REFERENCES family_members(id),
    completed_at timestamptz,
    CHECK (
        (status = 'pending' AND completed_by IS NULL AND completed_at IS NULL)
        OR (status = 'done' AND completed_by IS NOT NULL AND completed_at IS NOT NULL)
    )
);

INSERT INTO care_recipients (name) VALUES ('Mum');
INSERT INTO family_members (name) VALUES ('Ravi'), ('Meera');
