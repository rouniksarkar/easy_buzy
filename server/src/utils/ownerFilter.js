export const ownerFilter = (user) =>
    user.role === "admin" ? {} : { [user.role]: user.id };