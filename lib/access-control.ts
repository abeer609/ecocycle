import { createAccessControl } from "better-auth/plugins/access";

const statement = {
  user: [
    "create",
    "list",
    "set-role",
    "ban",
    "impersonate",
    "impersonate-admins",
    "delete",
    "set-password",
    "set-email",
    "set-phone",
    "get",
    "update",
  ],
  session: ["list", "revoke", "delete"],
};

export const ac = createAccessControl(statement);

export const adminRole = ac.newRole({
  user: [...statement.user],
  session: [...statement.session],
});

export const operatorRole = ac.newRole({
  user: [],
  session: [],
});

export const customerRole = ac.newRole({
  user: [],
  session: [],
});

export const appRoles = {
  admin: adminRole,
  operator: operatorRole,
  customer: customerRole,
};
