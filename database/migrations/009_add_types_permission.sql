-- Permiso para administrar los tipos de producto (solo administradores). Solo agrega.
INSERT INTO permissions (slug, name, module) VALUES ('types.manage', 'Administrar tipos de producto', 'catalogo');
INSERT INTO role_permissions (role_id, permission_id)
    SELECT r.id, p.id FROM roles r, permissions p WHERE r.slug = 'admin' AND p.slug = 'types.manage';
